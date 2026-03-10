'use client';

import Link from 'next/link';

export default function DashboardHero() {
    return (
        <div className="hero-gradient animate-slide-up shadow-2xl shadow-indigo-200">
            <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/90">Hospital Command Center Active</span>
                </div>
                <h2 className="text-5xl font-black mb-4 leading-tight tracking-tighter">
                    Good Morning,<br />
                    <span className="text-indigo-200">Dr. Kanfade</span>
                </h2>
                <p className="text-lg text-indigo-100 font-medium opacity-90 leading-relaxed mb-10">
                    Welcome back to VitalSync. Your clinical dashboard is synchronized with real-time patient data and AWS S3 storage.
                </p>
                <div className="flex gap-4">
                    <Link href="/add-patient" className="btn-primary bg-white text-indigo-600 hover:bg-slate-50 hover:text-indigo-700 hover:shadow-xl hover:shadow-white/10">
                        Register New Patient
                    </Link>
                    <div className="px-6 py-3 rounded-xl border border-white/20 bg-white/5 text-sm font-bold flex items-center gap-2 backdrop-blur-sm text-white">
                        <span>🛡️</span> HIPAA Secure S3
                    </div>
                </div>
            </div>

            {/* Abstract Decorative Elements */}
            <div className="absolute top-0 right-0 w-1/3 h-full opacity-20 pointer-events-none">
                <div className="absolute top-10 right-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 right-20 w-48 h-48 bg-indigo-300 rounded-full blur-2xl"></div>
            </div>
        </div>
    );
}
