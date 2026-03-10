"use client";

const MAP: Record<string, string> = {
  SCHEDULED: "bg-blue-50 text-blue-700 border-blue-100",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-100",
  CANCELLED: "bg-rose-50 text-rose-700 border-rose-100",
  NO_SHOW: "bg-amber-50 text-amber-700 border-amber-100",
  Normal: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Abnormal: "bg-amber-50 text-amber-700 border-amber-100",
  Critical: "bg-rose-50 text-rose-700 border-rose-100",
};

export default function StatusBadge({ status }: { status: string }) {
  const cls = MAP[status] ?? "bg-slate-50 text-slate-700 border-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}

