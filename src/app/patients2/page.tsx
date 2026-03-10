"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import LoadingTable from "@/components/ui/LoadingTable";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";

type Patient = {
  patientId: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
};

export default function PatientsPage() {
  const { toast } = useToast();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch("/api/v2/patients", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load patients");
      const data = (await res.json()) as Patient[];
      setPatients(data);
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
    if (!q) return patients;
    return patients.filter((p) => `${p.patientId} ${p.name} ${p.phone}`.toLowerCase().includes(q));
  }, [patients, query]);

  async function doDelete(patientId: string) {
    try {
      setDeleting(true);
      const res = await fetch(`/api/v2/patients/${patientId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Patient deleted", variant: "success" });
      setConfirmId(null);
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
          <h1 className="text-2xl font-semibold text-slate-900">Patients</h1>
          <p className="text-sm text-slate-600">Manage patient profiles stored in S3.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/patients2/new"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Add new patient
          </Link>
        </div>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, phone or ID"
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
        <EmptyState
          icon="!"
          title="Couldn’t load patients"
          message={error}
          actionLabel="Retry"
          onAction={load}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="👤"
          title="No patients"
          message="Add your first patient to get started."
          actionLabel="Add new patient"
          onAction={() => (window.location.href = "/patients2/new")}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid grid-cols-6 gap-4 border-b border-slate-100 bg-slate-50 px-6 py-3 text-xs font-medium text-slate-600">
            <div>ID</div>
            <div className="col-span-2">Name</div>
            <div>Age</div>
            <div>Gender</div>
            <div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <div key={p.patientId} className="grid grid-cols-6 gap-4 px-6 py-4 text-sm">
                <div className="font-mono text-xs text-slate-700">{p.patientId}</div>
                <div className="col-span-2 font-medium text-slate-900">{p.name}</div>
                <div className="text-slate-700">{p.age}</div>
                <div className="text-slate-700">{p.gender}</div>
                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/patients2/${p.patientId}`}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    aria-label="View"
                  >
                    View
                  </Link>
                  <Link
                    href={`/patients2/${p.patientId}/edit`}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    aria-label="Edit"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => setConfirmId(p.patientId)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    aria-label="Delete"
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
        isOpen={!!confirmId}
        title="Delete patient?"
        description="This will delete the patient JSON and all uploaded files under their folder."
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && doDelete(confirmId)}
        isLoading={deleting}
      />
    </main>
  );
}

