import { useState } from "react";

interface AdminLoginProps {
    onSuccess: (secret: string) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
    const [secretInput, setSecretInput] = useState("");
    const [authError, setAuthError] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);

    const handleLogin = async (e: any) => {
        e.preventDefault();
        const trimmed = secretInput.trim();
        if (!trimmed) return;

        setIsVerifying(true);
        setAuthError("");

        try {
            const res = await fetch("/api/events", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${trimmed}`,
                },
                body: JSON.stringify({ action: "verify" }),
            });

            if (!res.ok) {
                throw new Error("Incorrect admin password.");
            }

            sessionStorage.setItem("barkati_admin_secret", trimmed);
            onSuccess(trimmed);
        } catch (err: any) {
            setAuthError(err.message || "Authentication failed.");
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <div className="mb-5">
                    <h1 className="text-xl font-bold text-primary">
                        Barkati Masjid Admin
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Enter password to manage events and alerts.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            autoFocus
                            value={secretInput}
                            onChange={(e) => setSecretInput(e.target.value)}
                            placeholder="Enter password"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary-600"
                        />
                    </div>

                    {authError && (
                        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                            {authError}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isVerifying}
                        className="w-full bg-primary cursor-pointer hover:bg-emerald-800 disabled:bg-primary/50 text-white font-semibold py-2.5 rounded-lg transition"
                    >
                        {isVerifying ? "Verifying..." : "Login"}
                    </button>
                </form>
            </div>
        </div>
    );
}
