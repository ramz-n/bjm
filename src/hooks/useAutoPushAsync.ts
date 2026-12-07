import { useEffect } from "react";
import { syncPushSubscription } from "../utils/pushNotifications";

export function useAutoPushSync() {
    useEffect(() => {
        if (!("Notification" in window) || !("serviceWorker" in navigator))
            return;

        // If permission is already granted, silently ensure Turso has their latest token
        if (Notification.permission === "granted") {
            syncPushSubscription().catch(console.error);
        }
    }, []);
}
