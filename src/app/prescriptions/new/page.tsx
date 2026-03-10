"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/ToastProvider";
import PatientSearchSelect from "@/components/patients/PatientSearchSelect";
import PrescriptionPreview from "@/components/prescriptions/PrescriptionPreview";

type Medicine = {
  name: string;
  dosage: string;
  route: string;
  frequency: string;
  duration: string;
  instructions: string;
};

const ROUTES = ["Oral", "Topical", "IV", "IM", "Subcutaneous", "Inhaled"];
const FREQ = [
  "Once a day",
  "Twice a day",
  "Three times a day",
  "Every 6 hours",
  "Every 8 hours",
  "At bedtime",
  "As needed",
];

export default function NewPrescriptionPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [patientId, setPatientId] = useState<string>("");
  const [diagnosis, setDiagnosis] = useState("");
  const [instructions, setInstructions] = useState("");
  const [followUpDate, setFollowUpDate] = useState<string>("");
  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: "", dosage: "", route: "Oral", frequency: "Once a day", duration: "", instructions: "" },
  ]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = useMemo(() => {
    return !!patientId && diagnosis.trim().length > 0 && medicines.some((m) => m.name.trim());
  }, [patientId, diagnosis, medicines]);

  async function submit() {
    try {
      setSubmitting(true);
      const res = await fetch("/api/v2/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          diagnosis,
          medicines: medicines.filter((m) => m.name.trim()),
          instructions: instructions || null,
          followUpDate: followUpDate || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to create");
      }
      toast({ title: "Prescription created", variant: "success" });
      router.push("/prescriptions");
    } catch (e: any) {
      toast({ title: "Create failed", message: e?.message, variant: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Write prescription</h1>
          <p className="text-sm text-slate-600">A simple, print-friendly prescription layout.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Preview
          </button>
          <button
            type="button"
            disabled={!canSubmit || submitting}
            onClick={submit}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? "Saving…" : "Submit"}
          </button>
        </div>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <section className="space-y-2">
          <p className="text-sm font-medium text-slate-900">Patient</p>
          <PatientSearchSelect onSelect={setPatientId} placeholder="Search patient…" />
          {patientId ? <p className="text-xs text-slate-500">Selected: {patientId}</p> : null}
        </section>

        <section className="space-y-2">
          <p className="text-sm font-medium text-slate-900">Diagnosis</p>
          <textarea
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
          />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-900">Medicines</p>
            <button
              type="button"
              onClick={() =>
                setMedicines((prev) => [
                  ...prev,
                  { name: "", dosage: "", route: "Oral", frequency: "Once a day", duration: "", instructions: "" },
                ])
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Add medicine
            </button>
          </div>

          <div className="space-y-3">
            {medicines.map((m, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                  <Field label="Name" className="md:col-span-2">
                    <input
                      value={m.name}
                      onChange={(e) =>
                        setMedicines((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                      }
                      className="input"
                    />
                  </Field>
                  <Field label="Dosage">
                    <input
                      value={m.dosage}
                      onChange={(e) =>
                        setMedicines((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, dosage: e.target.value } : x)),
                        )
                      }
                      className="input"
                      placeholder="500mg"
                    />
                  </Field>
                  <Field label="Route">
                    <select
                      value={m.route}
                      onChange={(e) =>
                        setMedicines((prev) => prev.map((x, i) => (i === idx ? { ...x, route: e.target.value } : x)))
                      }
                      className="input"
                    >
                      {ROUTES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Frequency">
                    <select
                      value={m.frequency}
                      onChange={(e) =>
                        setMedicines((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, frequency: e.target.value } : x)),
                        )
                      }
                      className="input"
                    >
                      {FREQ.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Duration">
                    <input
                      value={m.duration}
                      onChange={(e) =>
                        setMedicines((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, duration: e.target.value } : x)),
                        )
                      }
                      className="input"
                      placeholder="5 days"
                    />
                  </Field>
                  <Field label="Instructions" className="md:col-span-6">
                    <input
                      value={m.instructions}
                      onChange={(e) =>
                        setMedicines((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, instructions: e.target.value } : x)),
                        )
                      }
                      className="input"
                      placeholder="After meals"
                    />
                  </Field>
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setMedicines((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    disabled={medicines.length === 1}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">General instructions (optional)</p>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-900">Follow-up date (optional)</p>
            <input
              type="date"
              value={followUpDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </section>
      </div>

      {previewOpen ? (
        <div className="fixed inset-0 z-[95] bg-black/30 p-4 overflow-auto">
          <div className="mx-auto w-full max-w-3xl space-y-3">
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPreviewOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <PrescriptionPreview
              doctorName={"Dr. Kanfade"}
              specialization={"General Physician"}
              patientName={patientId || "—"}
              patientAge={"—"}
              patientGender={"—"}
              diagnosis={diagnosis || "—"}
              medicines={medicines.filter((m) => m.name.trim())}
              instructions={instructions || null}
              followUpDate={followUpDate || null}
            />
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          background: white;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
          border-color: #6366f1;
        }
      `}</style>
    </main>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <label className="text-xs font-medium text-slate-700">{label}</label>
      {children}
    </div>
  );
}

