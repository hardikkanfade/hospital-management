"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import FileUploadZone from "@/components/ui/FileUploadZone";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";

type Doc = { name: string; s3Key: string; type: string; uploadedAt: string; url?: string };
type Patient = {
  patientId: string;
  name: string;
  age: number;
  gender: string;
  dateOfBirth: string;
  phone: string;
  email: string | null;
  bloodGroup: string;
  address: string;
  city: string;
  pincode: string;
  allergies: string | null;
  chronicConditions: string | null;
  emergencyContact: string | null;
  emergencyPhone: string | null;
  height: number | null;
  weight: number | null;
  profilePhotoKey: string | null;
  photoUrl?: string | null;
  documents: Doc[];
  createdAt: string;
  updatedAt: string;
};

export default function PatientDetailPage() {
  const { toast } = useToast();
  const params = useParams<{ patientId: string }>();
  const router = useRouter();
  const patientId = params.patientId;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function load() {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch(`/api/v2/patients/${patientId}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load patient");
      const data = (await res.json()) as Patient;
      setPatient(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [patientId]);

  const infoRows = useMemo(() => {
    if (!patient) return [];
    return [
      ["Patient ID", patient.patientId],
      ["Age", String(patient.age)],
      ["Gender", patient.gender],
      ["Blood group", patient.bloodGroup],
      ["Phone", patient.phone],
      ["Email", patient.email ?? "—"],
      ["Address", `${patient.address}, ${patient.city} ${patient.pincode}`],
      ["Allergies", patient.allergies ?? "—"],
      ["Chronic conditions", patient.chronicConditions ?? "—"],
      ["Emergency contact", patient.emergencyContact ?? "—"],
      ["Emergency phone", patient.emergencyPhone ?? "—"],
      ["Height", patient.height ? `${patient.height} cm` : "—"],
      ["Weight", patient.weight ? `${patient.weight} kg` : "—"],
    ] as Array<[string, string]>;
  }, [patient]);

  async function uploadDocument(file: File) {
    try {
      setUploadingDoc(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/v2/patients/${patientId}/upload-document`, { method: "POST", body: fd });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Upload failed");
      }
      toast({ title: "Document uploaded", variant: "success" });
      await load();
    } catch (e: any) {
      toast({ title: "Upload failed", message: e?.message, variant: "error" });
    } finally {
      setUploadingDoc(false);
    }
  }

  async function deleteDocument(s3Key: string) {
    try {
      const res = await fetch(`/api/v2/patients/${patientId}/documents`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ s3Key }),
      });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Document removed", variant: "success" });
      await load();
    } catch (e: any) {
      toast({ title: "Delete failed", message: e?.message, variant: "error" });
    }
  }

  async function uploadPhoto(file: File) {
    try {
      setUploadingPhoto(true);
      const fd = new FormData();
      fd.append("photo", file);
      const res = await fetch(`/api/v2/patients/${patientId}/profile-photo`, { method: "POST", body: fd });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Upload failed");
      }
      toast({ title: "Photo updated", variant: "success" });
      await load();
    } catch (e: any) {
      toast({ title: "Upload failed", message: e?.message, variant: "error" });
    } finally {
      setUploadingPhoto(false);
    }
  }

  if (loading) {
    return (
      <main className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
        Loading patient…
      </main>
    );
  }

  if (error || !patient) {
    return (
      <EmptyState
        icon="!"
        title="Couldn’t load patient"
        message={error ?? "Not found"}
        actionLabel="Retry"
        onAction={load}
      />
    );
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs text-slate-500">
            <Link className="hover:text-slate-900" href="/patients2">
              Patients
            </Link>{" "}
            / <span className="text-slate-700">{patient.patientId}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">{patient.name}</h1>
          <p className="text-sm text-slate-600">Last updated {new Date(patient.updatedAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push(`/patients2/${patient.patientId}/edit`)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Edit
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-900">Profile photo</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {patient.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={patient.photoUrl} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-medium text-slate-700">
                    {patient.name?.[0]}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <FileUploadZone
                  label={uploadingPhoto ? "Uploading…" : "Upload new photo"}
                  accept={{ "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] }}
                  maxMB={5}
                  onFileSelect={uploadPhoto}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-900">Patient info</p>
            <div className="mt-4 space-y-3">
              {infoRows.map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4">
                  <p className="text-xs text-slate-500">{k}</p>
                  <p className="text-sm font-medium text-slate-900 text-right">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-900">Documents</p>
              <span className="text-xs text-slate-500">{patient.documents?.length ?? 0} files</span>
            </div>

            <div className="mt-4">
              <FileUploadZone
                label={uploadingDoc ? "Uploading…" : "Upload document"}
                accept={{
                  "application/pdf": [".pdf"],
                  "image/jpeg": [".jpg", ".jpeg"],
                  "image/png": [".png"],
                }}
                maxMB={10}
                onFileSelect={uploadDocument}
              />
            </div>

            <div className="mt-5 space-y-2">
              {patient.documents?.length ? (
                patient.documents.map((d) => (
                  <div
                    key={d.s3Key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{d.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {d.type.toUpperCase()} • {new Date(d.uploadedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Download
                      </a>
                      <button
                        onClick={() => deleteDocument(d.s3Key)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
                  No documents yet.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-900">Coming next</p>
            <p className="mt-1 text-sm text-slate-600">
              Prescriptions, appointments and lab notes will appear here under tabs.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

