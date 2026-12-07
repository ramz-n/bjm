import { useState, useEffect, useCallback } from "react";
import type { MasjidEvent } from "../../types/masjid";

interface EventManagerProps {
    adminSecret: string;
}

interface EventFormState {
    title: string;
    event_date: string;
    event_time: string;
    description: string;
}

const EMPTY_FORM: EventFormState = {
    title: "",
    event_date: "",
    event_time: "",
    description: "",
};

export function EventManager({ adminSecret }: EventManagerProps) {
    const [events, setEvents] = useState<MasjidEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [editingId, setEditingId] = useState<number | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [form, setForm] = useState<EventFormState>(EMPTY_FORM);
    const [sendPushOnSave, setSendPushOnSave] = useState(true);

    const [feedback, setFeedback] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const showFeedback = (type: "success" | "error", text: string) => {
        setFeedback({ type, text });
        setTimeout(() => setFeedback(null), 4000);
    };

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/events");
            if (!res.ok) throw new Error("Failed to load events");
            const data = await res.json();
            setEvents(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch events error:", err);
            showFeedback("error", "Could not load scheduled events.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const resetForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
    };

    const updateField = <K extends keyof EventFormState>(
        field: K,
        value: EventFormState[K],
    ) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = async (e: any) => {
        e.preventDefault();
        setIsSaving(true);
        setFeedback(null);

        const isEditing = editingId !== null;
        const trimmedTitle = form.title.trim();
        const trimmedDesc = form.description.trim();

        try {
            const res = await fetch("/api/events", {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminSecret}`,
                },
                body: JSON.stringify({
                    id: editingId,
                    title: trimmedTitle,
                    event_date: form.event_date,
                    event_time: form.event_time,
                    description: trimmedDesc,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to save event.");
            }

            if (!isEditing && sendPushOnSave) {
                await fetch("/api/notify", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        adminSecret,
                        title: `New Event: ${trimmedTitle}`,
                        body: `${form.event_date} at ${form.event_time}${
                            trimmedDesc ? ` - ${trimmedDesc}` : ""
                        }`,
                        url: "/",
                    }),
                });
            }

            resetForm();
            await fetchEvents();
            showFeedback(
                "success",
                isEditing
                    ? "Event updated!"
                    : sendPushOnSave
                      ? "Event saved & notification sent!"
                      : "Event saved!",
            );
        } catch (err: any) {
            showFeedback("error", err.message || "Something went wrong.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleEdit = (ev: MasjidEvent) => {
        setEditingId(ev.id);
        setConfirmDeleteId(null);
        setForm({
            title: ev.title,
            event_date: ev.event_date,
            event_time: ev.event_time,
            description: ev.description || "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id: number) => {
        try {
            const res = await fetch("/api/events", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminSecret}`,
                },
                body: JSON.stringify({ id }),
            });

            if (!res.ok) throw new Error("Failed to delete event.");

            if (editingId === id) resetForm();
            setConfirmDeleteId(null);
            await fetchEvents();
            showFeedback("success", "Event deleted.");
        } catch (err: any) {
            showFeedback("error", err.message || "Could not delete event.");
        }
    };

    return (
        <div className="space-y-6">
            <form
                onSubmit={handleSave}
                className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-primary">
                        {editingId ? "Edit Event" : "Add New Event"}
                    </h2>
                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-sm font-medium text-gray-500 hover:text-gray-800 underline"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">
                        Event Title
                    </label>
                    <input
                        type="text"
                        required
                        placeholder="e.g., Eid Prayer, Quran Class, etc."
                        value={form.title}
                        onChange={(e) => updateField("title", e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-semibold text-gray-600 mb-1">
                            Date
                        </label>
                        <input
                            type="date"
                            required
                            value={form.event_date}
                            onChange={(e) =>
                                updateField("event_date", e.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-600 mb-1">
                            Time
                        </label>
                        <input
                            type="time"
                            required
                            value={form.event_time}
                            onChange={(e) =>
                                updateField("event_time", e.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">
                        Description (Optional)
                    </label>
                    <textarea
                        rows={2}
                        placeholder="Speaker name, hall, notes..."
                        value={form.description}
                        onChange={(e) =>
                            updateField("description", e.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                {!editingId && (
                    <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none pt-1">
                        <input
                            type="checkbox"
                            checked={sendPushOnSave}
                            onChange={(e) =>
                                setSendPushOnSave(e.target.checked)
                            }
                            className="h-4 w-4 rounded border-gray-300 text-emerald-700 focus:ring-primary"
                        />
                        Notify subscribed phones when saved
                    </label>
                )}

                <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full cursor-pointer bg-primary hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold py-3 rounded-lg transition"
                >
                    {isSaving
                        ? "Saving..."
                        : editingId
                          ? "Update Event"
                          : "Save Event"}
                </button>

                {feedback && (
                    <div
                        className={`p-3 rounded-lg text-sm text-center font-medium ${
                            feedback.type === "success"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-red-50 text-red-800 border border-red-200"
                        }`}
                    >
                        {feedback.text}
                    </div>
                )}
            </form>

            <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                    <h3 className="text-sm font-bold text-gray-500 tracking-wider">
                        Scheduled Events ({events.length})
                    </h3>
                    <button
                        type="button"
                        onClick={fetchEvents}
                        className="cursor-pointer text-sm text-emerald-700 font-medium hover:underline"
                    >
                        Refresh
                    </button>
                </div>

                {isLoading ? (
                    <div className="bg-white p-6 rounded-xl text-center text-sm text-gray-400">
                        Loading events...
                    </div>
                ) : events.length === 0 ? (
                    <div className="bg-white p-6 rounded-xl border border-gray-100 text-center text-sm text-gray-400">
                        No events scheduled yet. Add one above!
                    </div>
                ) : (
                    events.map((ev) => {
                        const isBeingEdited = editingId === ev.id;
                        const isConfirmingDelete = confirmDeleteId === ev.id;
                        return (
                            <div
                                key={ev.id}
                                className={`bg-white p-4 rounded-xl shadow-sm border transition ${isBeingEdited ? "border-emerald-500 ring-1 ring-emerald-500" : "border-gray-100"}`}
                            >
                                <div>
                                    {ev.title}
                                    {ev.event_date} • {ev.event_time}
                                    {ev.description && (
                                        <p className="text-sm text-gray-600">
                                            {ev.description}
                                        </p>
                                    )}
                                </div>
                                <div className="pt-3 flex gap-1">
                                    {isConfirmingDelete ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(ev.id)
                                                }
                                                className="cursor-pointer px-4 py-1.5 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                                            >
                                                Confirm
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConfirmDeleteId(null)
                                                }
                                                className="cursor-pointer px-4 py-1.5 text-sm font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(ev)}
                                                className="cursor-pointer px-4 py-1.5 text-sm font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConfirmDeleteId(ev.id)
                                                }
                                                className="cursor-pointer px-4 py-1.5 text-sm font-semibold bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
