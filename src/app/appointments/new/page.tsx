"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PatientSearchSelect from "@/components/patients/PatientSearchSelect";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";

const TYPES = ["Consultation", "Follow-up", "Emergency", "Routine Check-up"];

export default function NewAppointmentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [duration, setDuration] = useState(30);
  const [type, setType] = useState("Consultation");
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [notes, setNotes] = useState("");
  const [slots, setSlots] = useState<{ allSlots: string[]; bookedSlots: string[]; availableSlots: string[] } | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [slot, setSlot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slotError, setSlotError] = useState<string | null>(null);

  async function loadSlots() {
    try {
      setSlotError(null);
      setLoadingSlots(true);
      const qs = new URLSearchParams({ date, duration: String(duration) });
      const res = await fetch(`/api/v2/appointments/slots?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load slots");
      const data = await res.json();
      setSlots(data);
      if (slot && data.bookedSlots.includes(slot)) setSlot("");
    } catch (e: any) {
      setSlotError(e?.message ?? "Failed to load slots");
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    loadSlots();
  }, [date, duration]);

  const minDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  async function submit() {
    try {
      setSubmitting(true);
      const res = await fetch("/api/v2/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          date,
          timeSlot: slot,
          duration,
          type,
          chiefComplaint: chiefComplaint || null,
          notes: notes || null,
        }),
      });
      if (res.status === 409) {
        const data = await res.json().catch(() => ({}));
        toast({ title: "Slot booked", message: data?.error ?? "Pick another slot.", variant: "error" });
        await loadSlots();
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to create appointment");
      }
      toast({ title: "Appointment booked", variant: "success" });
      router.push("/appointments");
    } catch (e: any) {
      toast({ title: "Booking failed", message: e?.message, variant: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = !!patientId && !!date && !!slot && !!type && !submitting;

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Book appointment</h1>
        <p className="text-sm text-slate-600">Select a patient, date and a free slot.</p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <section className="space-y-2">
          <p className="text-sm font-medium text-slate-900">Patient</p>
          <PatientSearchSelect onSelect={setPatientId} />
          {patientId ? <p className="text-xs text-slate-500">Selected: {patientId}</p> : null}
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">Date</p>
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">Duration</p>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {[15, 30, 45, 60].map((d) => (
                <option key={d} value={d}>
                  {d} minutes
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">Type</p>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-sm font-medium text-slate-900">Time slot</p>
          {loadingSlots ? (
            <p className="text-sm text-slate-600">Loading slots…</p>
          ) : slotError ? (
            <EmptyState icon="!" title="Couldn’t load slots" message={slotError} actionLabel="Retry" onAction={loadSlots} />
          ) : (
            <div className="flex flex-wrap gap-2">
              {slots?.allSlots.map((s) => {
                const booked = slots.bookedSlots.includes(s);
                const selected = slot === s;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={booked}
                    onClick={() => setSlot(s)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      booked
                        ? "border-slate-200 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                        : selected
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">Chief complaint (optional)</p>
            <textarea
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">Notes (optional)</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>
        </section>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push("/appointments")}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? "Booking…" : "Book"}
          </button>
        </div>
      </div>
    </main>
  );
}

