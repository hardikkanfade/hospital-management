"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreatePatientInputSchema, type CreatePatientInput } from "@/lib/schemas";
import { useToast } from "@/components/ui/ToastProvider";

export default function NewPatientPage() {
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreatePatientInput>({
    resolver: zodResolver(CreatePatientInputSchema) as any,
    defaultValues: {
      email: null,
      allergies: null,
      chronicConditions: null,
      emergencyContact: null,
      emergencyPhone: null,
      height: null,
      weight: null,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await fetch("/api/v2/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to create patient");
      }
      toast({ title: "Patient created", variant: "success" });
      router.push("/patients2");
    } catch (e: any) {
      toast({ title: "Create failed", message: e?.message, variant: "error" });
    }
  });

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Add new patient</h1>
        <p className="text-sm text-slate-600">Personal info, contact details, and medical history.</p>
      </header>

      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-8">
        <section className="space-y-4">
          <h2 className="text-sm font-medium text-slate-900">Personal info</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Full name" error={errors.name?.message}>
              <input className="input" {...register("name")} />
            </Field>
            <Field label="Age" error={errors.age?.message}>
              <input type="number" className="input" {...register("age")} />
            </Field>
            <Field label="Gender" error={errors.gender?.message}>
              <select className="input" {...register("gender")}>
                <option value="">Select…</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </Field>
            <Field label="Blood group" error={errors.bloodGroup?.message as any}>
              <select className="input" {...register("bloodGroup")}>
                <option value="">Select…</option>
                {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-medium text-slate-900">Contact details</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Phone" error={errors.phone?.message}>
              <input className="input" {...register("phone")} />
            </Field>
            <Field label="Email (optional)" error={errors.email?.message as any}>
              <input className="input" {...register("email")} />
            </Field>
            <Field label="Address" error={errors.address?.message}>
              <input className="input" {...register("address")} />
            </Field>
            <Field label="City" error={errors.city?.message}>
              <input className="input" {...register("city")} />
            </Field>
            <Field label="Pincode" error={errors.pincode?.message}>
              <input className="input" {...register("pincode")} />
            </Field>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-medium text-slate-900">Medical history</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Allergies (optional)" error={errors.allergies?.message as any}>
              <input className="input" {...register("allergies")} />
            </Field>
            <Field label="Chronic conditions (optional)" error={errors.chronicConditions?.message as any}>
              <input className="input" {...register("chronicConditions")} />
            </Field>
            <Field label="Emergency contact (optional)" error={errors.emergencyContact?.message as any}>
              <input className="input" {...register("emergencyContact")} />
            </Field>
            <Field label="Emergency phone (optional)" error={errors.emergencyPhone?.message as any}>
              <input className="input" {...register("emergencyPhone")} />
            </Field>
            <Field label="Height (cm, optional)" error={errors.height?.message as any}>
              <input type="number" className="input" {...register("height")} />
            </Field>
            <Field label="Weight (kg, optional)" error={errors.weight?.message as any}>
              <input type="number" className="input" {...register("weight")} />
            </Field>
          </div>
        </section>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push("/patients2")}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-70"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving…" : "Create patient"}
          </button>
        </div>
      </form>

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
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-slate-700">{label}</label>
      {children}
      {error ? <p className="text-xs text-rose-700">{error}</p> : null}
    </div>
  );
}

