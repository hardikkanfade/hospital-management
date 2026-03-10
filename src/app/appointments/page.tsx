"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import LoadingTable from "@/components/ui/LoadingTable";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

type Appointment = {
  appointmentId: string;
  patientName: string;
  type: string;
  chiefComplaint: string | null;
  status: string;
  timeSlot: string;
  date: string;
};

export default function AppointmentsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<string>("");

  async function load() {
    try {
      setError(null);
      setLoading(true);
      const qs = new URLSearchParams();
      if (date) qs.set("date", date);
      if (status) qs.set("status", status);
      const res = await fetch(`/api/v2/appointments?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load appointments");
      const data = (await res.json()) as Appointment[];
      setItems(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [date, status]);

  async function updateStatus(appointmentId: string, next: string) {
    try {
      const res = await fetch(`/api/v2/appointments/${appointmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast({ title: "Updated", variant: "success" });
      await load();
    } catch (e: any) {
      toast({ title: "Update failed", message: e?.message, variant: "error" });
    }
  }

  const title = useMemo(() => {
    const d = new Date(`${date}T00:00:00`);
    return d.toLocaleDateString();
  }, [date]);

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Appointments</h1>
          <p className="text-sm text-slate-600">{title}</p>
        </div>
        <Link
          href="/appointments/new"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Book appointment
        </Link>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All statuses</option>
            <option value="SCHEDULED">SCHEDULED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="NO_SHOW">NO_SHOW</option>
          </select>
        </div>
        {error ? (
          <button
            onClick={load}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Retry
          </button>
        ) : null}
      </div>

      {loading ? (
        <LoadingTable columns={6} rows={6} />
      ) : error ? (
        <EmptyState icon="!" title="Couldn’t load appointments" message={error} actionLabel="Retry" onAction={load} />
      ) : items.length === 0 ? (
        <EmptyState icon="📅" title="No appointments" message="No appointments for this date." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid grid-cols-6 gap-4 border-b border-slate-100 bg-slate-50 px-6 py-3 text-xs font-medium text-slate-600">
            <div>Time</div>
            <div className="col-span-2">Patient</div>
            <div>Type</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((a) => (
              <div key={a.appointmentId} className="grid grid-cols-6 gap-4 px-6 py-4 text-sm">
                <div className="font-medium text-slate-900">{a.timeSlot}</div>
                <div className="col-span-2">
                  <p className="font-medium text-slate-900">{a.patientName}</p>
                  {a.chiefComplaint ? <p className="text-xs text-slate-500 truncate">{a.chiefComplaint}</p> : null}
                </div>
                <div className="text-slate-700">{a.type}</div>
                <div><StatusBadge status={a.status} /></div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => updateStatus(a.appointmentId, "COMPLETED")}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Complete
                  </button>
                  <button
                    onClick={() => updateStatus(a.appointmentId, "NO_SHOW")}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    No-show
                  </button>
                  <button
                    onClick={() => updateStatus(a.appointmentId, "CANCELLED")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

