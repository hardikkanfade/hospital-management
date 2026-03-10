'use client';

import Link from 'next/link';

export default function DashboardHero() {
    return (
        <div className="hero-gradient animate-slide-up shadow-lg shadow-indigo-500/20">
            <div className="relative z-10 max-w-2xl space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/10 backdrop-blur-md border border-white/15">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] font-medium text-indigo-50">
                        Morning list ready • All wards
                    </span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-semibold mb-1 leading-tight tracking-tight">
                    Daily overview
                    <span className="block text-indigo-100 text-base font-normal mt-2">
                        See who is admitted, what was updated last, and what needs attention.
                    </span>
                </h2>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center pt-1">
                    <Link
                        href="/add-patient"
                        className="btn-primary bg-white text-slate-900 hover:bg-slate-50 hover:text-slate-900 hover:shadow-lg hover:shadow-slate-900/10"
                    >
                        Add new patient
                    </Link>
                    <p className="flex items-center gap-2 text-sm text-indigo-100/90">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/20 text-[11px]">
                            i
                        </span>
                        Documents are stored securely and can be downloaded from each patient file.
                    </p>
                </div>
            </div>
        </div>
    );
}
