import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@libsql/client";
import webpush from "web-push";

const db = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
});

webpush.setVapidDetails(
    "mailto:admin@barkatimasjid.com",
    process.env.VITE_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { adminSecret, title, body, url } = req.body;

    if (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET) {
        return res
            .status(401)
            .json({ error: "Unauthorized: Incorrect admin password" });
    }

    try {
        const result = await db.execute(
            "SELECT id, endpoint, p256dh, auth FROM subscriptions",
        );
        const payload = JSON.stringify({ title, body, url: url || "/" });

        const sendPromises = result.rows.map(async (row) => {
            const pushSubscription = {
                endpoint: row.endpoint as string,
                keys: {
                    p256dh: row.p256dh as string,
                    auth: row.auth as string,
                },
            };

            try {
                await webpush.sendNotification(pushSubscription, payload);
            } catch (err: any) {
                // Remove invalid/unsubscribed devices (HTTP 410 Gone or 404)
                if (err.statusCode === 410 || err.statusCode === 404) {
                    await db.execute({
                        sql: "DELETE FROM subscriptions WHERE id = ?",
                        args: [row.id],
                    });
                }
            }
        });

        await Promise.all(sendPromises);
        return res
            .status(200)
            .json({ success: true, count: result.rows.length });
    } catch (error) {
        console.error("Notification broadcast error:", error);
        return res.status(500).json({ error: "Failed to send notifications" });
    }
}
