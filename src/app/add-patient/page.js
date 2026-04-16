'use client';

import PatientForm from '@/components/PatientForm';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AddPatientPage() {
    const router = useRouter();

    const handlePatientAdded = () => {
        router.push('/');
    };

    return (
        <main className="animate-slide-up pb-20">
            <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500 bg-opacity-10 border border-indigo-500 border-opacity-20 mb-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Registry Workspace</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter">
                        Register <span className="text-indigo-400">New Patient</span>
                    </h1>
                    <p className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-wide">
                        Secure AWS S3 Medical Record Synchronization
                    </p>
                </div>
                <Link href="/" className="text-[10px] font-black uppercase text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-2 mb-1">
                    ← Back to Command Center
                </Link>
            </header>

            <PatientForm onPatientAdded={handlePatientAdded} />
        </main>
    );
}
