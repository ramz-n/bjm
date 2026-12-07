import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@libsql/client/web";

const db = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
});

function isAuthorized(req: VercelRequest): boolean {
    const serverSecret = process.env.ADMIN_SECRET;
    if (!serverSecret) return false;

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) return false;

    const providedSecret = authHeader.slice(7).trim();
    return providedSecret === serverSecret;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method === "GET") {
        try {
            const result = await db.execute(
                "SELECT id, title, event_date, event_time, description FROM events ORDER BY event_date ASC, event_time ASC",
            );
            return res.status(200).json(result.rows);
        } catch (error) {
            console.error("Fetch events error:", error);
            return res.status(500).json({ error: "Failed to load events" });
        }
    }

    if (!isAuthorized(req)) {
        return res
            .status(401)
            .json({ error: "Invalid or missing admin password" });
    }

    if (req.method === "POST") {
        const { action, title, event_date, event_time, description } = req.body;

        if (action === "verify") {
            return res.status(200).json({ authenticated: true });
        }

        if (!title || !event_date || !event_time) {
            return res
                .status(400)
                .json({ error: "Title, date, and time are required" });
        }

        try {
            const result = await db.execute({
                sql: "INSERT INTO events (title, event_date, event_time, description) VALUES (?, ?, ?, ?)",
                args: [title, event_date, event_time, description || ""],
            });
            return res
                .status(201)
                .json({ success: true, id: Number(result.lastInsertRowid) });
        } catch (error) {
            return res.status(500).json({ error: "Failed to create event" });
        }
    }

    if (req.method === "PUT") {
        const { id, title, event_date, event_time, description } = req.body;
        if (!id || !title || !event_date || !event_time) {
            return res
                .status(400)
                .json({ error: "ID, title, date, and time are required" });
        }

        try {
            await db.execute({
                sql: "UPDATE events SET title = ?, event_date = ?, event_time = ?, description = ? WHERE id = ?",
                args: [title, event_date, event_time, description || "", id],
            });
            return res.status(200).json({ success: true });
        } catch (error) {
            return res.status(500).json({ error: "Failed to update event" });
        }
    }

    if (req.method === "DELETE") {
        const { id } = req.body;
        if (!id) {
            return res.status(400).json({ error: "Event ID is required" });
        }

        try {
            await db.execute({
                sql: "DELETE FROM events WHERE id = ?",
                args: [id],
            });
            return res.status(200).json({ success: true });
        } catch (error) {
            return res.status(500).json({ error: "Failed to delete event" });
        }
    }

    return res.status(405).json({ error: "Method not allowed" });
}
