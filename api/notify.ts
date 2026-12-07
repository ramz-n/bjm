import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@libsql/client/web";
import webpush from "web-push";

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { adminSecret, title, body, url } = req.body || {};

    if (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET) {
        return res
            .status(401)
            .json({ error: "Unauthorized: Incorrect admin password" });
    }

    if (!process.env.VITE_VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
        return res
            .status(500)
            .json({ error: "Server misconfigured: Missing VAPID keys" });
    }

    webpush.setVapidDetails(
        "mailto:admin@barkatimasjid.com",
        process.env.VITE_VAPID_PUBLIC_KEY,
        process.env.VAPID_PRIVATE_KEY,
    );

    const db = createClient({
        url: process.env.TURSO_DATABASE_URL!,
        authToken: process.env.TURSO_AUTH_TOKEN!,
    });

    try {
        const result = await db.execute(
            "SELECT id, endpoint, p256dh, auth FROM subscriptions",
        );
        const payload = JSON.stringify({ title, body, url: url || "/" });

        let sent = 0;

        await Promise.all(
            result.rows.map(async (row) => {
                const pushSubscription = {
                    endpoint: row.endpoint as string,
                    keys: {
                        p256dh: row.p256dh as string,
                        auth: row.auth as string,
                    },
                };

                try {
                    await webpush.sendNotification(pushSubscription, payload);
                    sent++;
                } catch (err: any) {
                    if (err.statusCode === 410 || err.statusCode === 404) {
                        await db.execute({
                            sql: "DELETE FROM subscriptions WHERE id = ?",
                            args: [row.id],
                        });
                    } else {
                        console.error("Push error for sub:", row.id, err);
                    }
                }
            }),
        );

        return res
            .status(200)
            .json({ success: true, sent, total: result.rows.length });
    } catch (error) {
        console.error("Notification broadcast error:", error);
        return res.status(500).json({ error: "Failed to send notifications" });
    }
}
