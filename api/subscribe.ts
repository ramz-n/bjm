import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@libsql/client/web";

const db = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { endpoint, keys } = req.body;
    if (!endpoint || !keys?.p256dh || !keys?.auth) {
        return res.status(400).json({ error: "Invalid subscription payload" });
    }

    try {
        await db.execute({
            sql: `INSERT INTO subscriptions (endpoint, p256dh, auth)
            VALUES (?, ?, ?)
            ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth`,
            args: [endpoint, keys.p256dh, keys.auth],
        });

        return res.status(201).json({ success: true });
    } catch (error) {
        console.error("DB insert error:", error);
        return res.status(500).json({ error: "Failed to save subscription" });
    }
}
