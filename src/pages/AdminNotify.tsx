import { useState } from "react";

export default function AdminNotify() {
    const [adminSecret, setAdminSecret] = useState(
        () => sessionStorage.getItem("barkati_admin_secret") || "",
    );
    const [title, setTitle] = useState("Barkati Masjid");
    const [body, setBody] = useState("");
    const [url, setUrl] = useState("/");
    const [status, setStatus] = useState<{
        type: "idle" | "loading" | "success" | "error";
        message: string;
    }>({ type: "idle", message: "" });

    const handleSend = async (e: any) => {
        e.preventDefault();
        if (!adminSecret.trim() || !body.trim()) return;

        setStatus({ type: "loading", message: "Sending notifications..." });

        try {
            const response = await fetch("/api/notify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    adminSecret: adminSecret.trim(),
                    title: title.trim(),
                    body: body.trim(),
                    url: url.trim() || "/",
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to send notification");
            }

            // Remember secret for this browser tab session
            sessionStorage.setItem("barkati_admin_secret", adminSecret.trim());

            setStatus({
                type: "success",
                message: `Notification sent to ${data.count} subscribed device(s)!`,
            });
            setBody(""); // Clear message field after sending
        } catch (err: any) {
            setStatus({
                type: "error",
                message: err.message || "Something went wrong.",
            });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-6">
                <h1 className="text-xl font-bold text-gray-900 mb-1">
                    Barkati Masjid — Send Alert
                </h1>
                <p className="text-sm text-gray-500 mb-6">
                    Broadcast a push notification to all installed apps.
                </p>

                <form onSubmit={handleSend} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Admin Secret
                        </label>
                        <input
                            type="password"
                            required
                            value={adminSecret}
                            onChange={(e) => setAdminSecret(e.target.value)}
                            placeholder="Enter ADMIN_SECRET"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Notification Title
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Jummah Timing Update"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Message
                        </label>
                        <textarea
                            required
                            rows={3}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            placeholder="Write your announcement here..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Open Page on Tap (Optional)
                        </label>
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="/"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={status.type === "loading"}
                        className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold py-3 rounded-lg transition"
                    >
                        {status.type === "loading"
                            ? "Sending..."
                            : "Send Notification"}
                    </button>
                </form>

                {status.message && (
                    <div
                        className={`mt-4 p-3 rounded-lg text-sm ${
                            status.type === "success"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : status.type === "error"
                                  ? "bg-red-50 text-red-800 border border-red-200"
                                  : "bg-gray-100 text-gray-700"
                        }`}
                    >
                        {status.message}
                    </div>
                )}
            </div>
        </div>
    );
}
