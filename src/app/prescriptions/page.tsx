"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import LoadingTable from "@/components/ui/LoadingTable";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import PrescriptionPreview from "@/components/prescriptions/PrescriptionPreview";

type Prescription = {
  prescriptionId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  medicines: any[];
  instructions: string | null;
  followUpDate: string | null;
  createdAt: string;
};

export default function PrescriptionsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ prescriptionId: string; patientId: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState<Prescription | null>(null);
  const [query, setQuery] = useState("");

  async function load() {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch("/api/v2/prescriptions", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load prescriptions");
      const data = (await res.json()) as Prescription[];
      setItems(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) => `${r.prescriptionId} ${r.patientName} ${r.diagnosis}`.toLowerCase().includes(q));
  }, [items, query]);

  async function doDelete() {
    if (!confirm) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/v2/prescriptions/${confirm.prescriptionId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: confirm.patientId }),
      });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Prescription deleted", variant: "success" });
      setConfirm(null);
      await load();
    } catch (e: any) {
      toast({ title: "Delete failed", message: e?.message, variant: "error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Prescriptions</h1>
          <p className="text-sm text-slate-600">Stored as JSON in S3.</p>
        </div>
        <Link
          href="/prescriptions/new"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Write prescription
        </Link>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by Rx ID, patient, or diagnosis"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 sm:max-w-md"
        />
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
        <EmptyState icon="!" title="Couldn’t load prescriptions" message={error} actionLabel="Retry" onAction={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="No prescriptions"
          message="Write the first prescription to see it here."
          actionLabel="Write prescription"
          onAction={() => (window.location.href = "/prescriptions/new")}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid grid-cols-6 gap-4 border-b border-slate-100 bg-slate-50 px-6 py-3 text-xs font-medium text-slate-600">
            <div>Rx ID</div>
            <div className="col-span-2">Patient</div>
            <div>Diagnosis</div>
            <div>Date</div>
            <div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <div key={r.prescriptionId} className="grid grid-cols-6 gap-4 px-6 py-4 text-sm">
                <div className="font-mono text-xs text-slate-700">{r.prescriptionId}</div>
                <div className="col-span-2 font-medium text-slate-900">{r.patientName}</div>
                <div className="text-slate-700 truncate">{r.diagnosis}</div>
                <div className="text-slate-700">{new Date(r.createdAt).toLocaleDateString()}</div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setPreview(r)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View
                  </button>
                  <button
                    onClick={() => setConfirm({ prescriptionId: r.prescriptionId, patientId: r.patientId })}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!confirm}
        title="Delete prescription?"
        description="This will permanently delete the prescription JSON."
        onCancel={() => setConfirm(null)}
        onConfirm={doDelete}
        isLoading={deleting}
      />

      {preview ? (
        <div className="fixed inset-0 z-[95] bg-black/30 p-4 overflow-auto">
          <div className="mx-auto w-full max-w-3xl space-y-3">
            <div className="flex justify-end">
              <button
                onClick={() => setPreview(null)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <PrescriptionPreview
              doctorName={preview.doctorName}
              patientName={preview.patientName}
              patientAge={"—"}
              patientGender={"—"}
              diagnosis={preview.diagnosis}
              medicines={preview.medicines as any}
              instructions={preview.instructions}
              followUpDate={preview.followUpDate}
            />
          </div>
        </div>
      ) : null}
    </main>
  );
}

