"use client";

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
  instructions: string;
};

export default function PrescriptionPreview({
  doctorName,
  specialization,
  patientName,
  patientAge,
  patientGender,
  diagnosis,
  medicines,
  instructions,
  followUpDate,
}: {
  doctorName: string;
  specialization?: string;
  patientName: string;
  patientAge: string;
  patientGender: string;
  diagnosis: string;
  medicines: Medicine[];
  instructions?: string | null;
  followUpDate?: string | null;
}) {
  const dateStr = new Date().toLocaleDateString();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-lg font-semibold text-slate-900">{doctorName}</p>
          <p className="text-sm text-slate-600">{specialization ?? "General Physician"}</p>
        </div>
        <div className="text-right text-sm text-slate-600">
          <p>{dateStr}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-sm md:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">Patient</p>
          <p className="font-medium text-slate-900">{patientName}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Age / Gender</p>
          <p className="font-medium text-slate-900">
            {patientAge} / {patientGender}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Diagnosis</p>
          <p className="font-medium text-slate-900">{diagnosis}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="text-3xl font-bold text-slate-900">℞</div>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
        <div className="grid grid-cols-6 gap-3 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-600">
          <div className="col-span-2">Medicine</div>
          <div>Dosage</div>
          <div>Frequency</div>
          <div>Duration</div>
          <div>Route</div>
        </div>
        <div className="divide-y divide-slate-100">
          {medicines.map((m, idx) => (
            <div key={idx} className="grid grid-cols-6 gap-3 px-4 py-3 text-sm">
              <div className="col-span-2 font-medium text-slate-900">{m.name}</div>
              <div className="text-slate-700">{m.dosage}</div>
              <div className="text-slate-700">{m.frequency}</div>
              <div className="text-slate-700">{m.duration}</div>
              <div className="text-slate-700">{m.route}</div>
              {m.instructions ? (
                <div className="col-span-6 -mt-1 text-xs text-slate-500">
                  Notes: {m.instructions}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {instructions ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">General instructions</p>
          <p className="mt-1 text-sm text-slate-800 whitespace-pre-wrap">{instructions}</p>
        </div>
      ) : null}

      {followUpDate ? (
        <div className="mt-4 text-sm text-slate-700">
          Follow-up: <span className="font-medium text-slate-900">{followUpDate}</span>
        </div>
      ) : null}

      <div className="mt-8 flex items-end justify-between gap-6">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 print:hidden"
        >
          Print
        </button>
        <div className="text-right">
          <div className="h-px w-40 bg-slate-300" />
          <p className="mt-2 text-xs text-slate-500">Doctor signature</p>
        </div>
      </div>
    </div>
  );
}

