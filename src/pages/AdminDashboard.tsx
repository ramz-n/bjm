import { useState } from "react";
import { AdminLogin } from "../components/admin/AdminLogin";
import { EventManager } from "../components/admin/EventManager";
import { PushBroadcaster } from "../components/admin/PushBroadcaster";

export default function AdminDashboard() {
    const [adminSecret, setAdminSecret] = useState<string | null>(() =>
        sessionStorage.getItem("barkati_admin_secret"),
    );
    const [activeTab, setActiveTab] = useState<"events" | "notify">("events");

    const handleLogout = () => {
        sessionStorage.removeItem("barkati_admin_secret");
        setAdminSecret(null);
    };

    if (!adminSecret) {
        return <AdminLogin onSuccess={setAdminSecret} />;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 pb-24">
            <div className="max-w-lg mx-auto">
                <header className="flex items-center justify-between py-2 mb-4">
                    <div>
                        <h1 className="text-xl font-bold text-primary">
                            Barkati Admin Dashboard
                        </h1>
                        <p className="text-xs text-gray-500">
                            Events & Push Notifications
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="cursor-pointer px-3 py-1.5 text-xs font-semibold text-red-500 bg-white border border-gray-200 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition"
                    >
                        Logout
                    </button>
                </header>

                <div className="grid grid-cols-2 gap-1.5 bg-gray-200/80 p-1 rounded-xl mb-6">
                    <button
                        type="button"
                        onClick={() => setActiveTab("events")}
                        className={`py-2.5 text-sm font-semibold rounded-lg transition ${
                            activeTab === "events"
                                ? "bg-white text-emerald-800 shadow-sm"
                                : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Manage Events
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("notify")}
                        className={`py-2.5 text-sm font-semibold rounded-lg transition ${
                            activeTab === "notify"
                                ? "bg-white text-emerald-800 shadow-sm"
                                : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Send Alert
                    </button>
                </div>

                {activeTab === "events" ? (
                    <EventManager adminSecret={adminSecret} />
                ) : (
                    <PushBroadcaster adminSecret={adminSecret} />
                )}
            </div>
        </div>
    );
}
