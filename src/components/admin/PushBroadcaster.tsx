import { useState } from "react";

interface PushBroadcasterProps {
    adminSecret: string;
}

export function PushBroadcaster({ adminSecret }: PushBroadcasterProps) {
    const [pushTitle, setPushTitle] = useState("Barkati Masjid");
    const [pushBody, setPushBody] = useState("");
    const [pushUrl, setPushUrl] = useState("/");
    const [isSendingPush, setIsSendingPush] = useState(false);
    const [pushStatus, setPushStatus] = useState<{
        type: "success" | "error" | "";
        text: string;
    }>({ type: "", text: "" });

    const handleSendPush = async (e: any) => {
        e.preventDefault();
        if (!pushBody.trim()) return;

        setIsSendingPush(true);
        setPushStatus({ type: "", text: "" });

        try {
            const res = await fetch("/api/notify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    adminSecret,
                    title: pushTitle.trim() || "Barkati Masjid",
                    body: pushBody.trim(),
                    url: pushUrl.trim() || "/",
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to send notification");
            }

            setPushStatus({
                type: "success",
                text: `Notification sent to ${data.count} subscribed device(s)!`,
            });
            setPushBody("");
            setTimeout(() => setPushStatus({ type: "", text: "" }), 4000);
        } catch (err: any) {
            setPushStatus({
                type: "error",
                text: err.message || "Failed to send alert.",
            });
        } finally {
            setIsSendingPush(false);
        }
    };

    return (
        <form
            onSubmit={handleSendPush}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4"
        >
            <div>
                <h2 className="text-base font-bold text-gray-900">
                    Send Custom Announcement
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                    Broadcast a push notification immediately to all installed
                    apps.
                </p>
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Notification Title
                </label>
                <input
                    type="text"
                    required
                    value={pushTitle}
                    onChange={(e) => setPushTitle(e.target.value)}
                    placeholder="e.g., Jummah Khutbah Reminder"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Message
                </label>
                <textarea
                    required
                    rows={3}
                    value={pushBody}
                    onChange={(e) => setPushBody(e.target.value)}
                    placeholder="Write your announcement message..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Target Page URL (Optional)
                </label>
                <input
                    type="text"
                    value={pushUrl}
                    onChange={(e) => setPushUrl(e.target.value)}
                    placeholder="/"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
            </div>

            <button
                type="submit"
                disabled={isSendingPush}
                className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold py-3 rounded-lg transition"
            >
                {isSendingPush ? "Sending Alert..." : "Send Push Notification"}
            </button>

            {pushStatus.text && (
                <div
                    className={`p-3 rounded-lg text-sm text-center font-medium ${
                        pushStatus.type === "success"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-red-50 text-red-800 border border-red-200"
                    }`}
                >
                    {pushStatus.text}
                </div>
            )}
        </form>
    );
}
