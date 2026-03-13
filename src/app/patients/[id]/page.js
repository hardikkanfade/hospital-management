'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function PatientDetailPage({ params }) {
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState('');
    const [id, setId] = useState(null);

    useEffect(() => {
        const unwrapParams = async () => {
            const resolvedParams = await params;
            setId(resolvedParams.id);
        };
        unwrapParams();
    }, [params]);

    const fetchPatient = async () => {
        if (!id) return;
        try {
            const res = await fetch(`/api/patients/${id}`);
            if (res.ok) {
                const data = await res.json();
                setPatient(data);
            } else {
                setMessage('Patient record missing in S3');
            }
        } catch (err) {
            setMessage('Network error accessing clinical file');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatient();
    }, [id]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUpdating(true);
        setMessage('');

        const formData = new FormData(e.target);

        try {
            const res = await fetch(`/api/patients/${id}`, {
                method: 'PUT',
                body: formData,
            });

            const data = await res.json();
            if (data.success) {
                setMessage('Medical record updated successfully');
                fetchPatient();
                e.target.reset();
            } else {
                setMessage('Update failed: ' + data.error);
            }
        } catch (err) {
            setMessage('S3 Synchronization error');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest animate-pulse">Syncing with AWS S3...</p>
        </div>
    );

    if (!patient && !loading) return (
        <div className="text-center py-20 bg-red-50/50 border border-red-100 rounded-[2.5rem] p-12 animate-slide-up">
            <div className="text-6xl mb-6">⚠️</div>
            <h2 className="text-xl font-black text-red-900 mb-2 uppercase tracking-tight">Record Access Failed</h2>
            <p className="text-sm text-red-700 font-bold opacity-70 mb-8 uppercase tracking-wide">The requested medical file could not be retrieved from the cloud storage.</p>
            <Link href="/" className="px-8 py-4 bg-white ring-1 ring-red-200 text-red-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 transition-all">Return to Command Center</Link>
        </div>
    );

    return (
        <main className="pb-20 animate-slide-up">
            <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-[0.2em] mb-4">
                        <Link href="/" className="hover:text-indigo-800 transition-colors">Command Center</Link>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-400">Clinical Record</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-3xl shadow-2xl shadow-indigo-200">
                            {patient.gender === 'Male' ? '👨‍⚕️' : '👩‍⚕️'}
                        </div>
                        <div>
                            <h1 className="text-5xl font-black text-slate-900 tracking-tighter leading-none">{patient.name}</h1>
                            <p className="text-sm text-slate-400 font-bold mt-3 flex items-center gap-2 uppercase tracking-wide">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                Clinical ID #{patient.id.split('-')[0]} • Active Record
                            </p>
                        </div>
                    </div>
                </div>

                <Link href="/" className="px-8 py-4 rounded-2xl bg-white border border-slate-200 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm">
                    Close Clinical File
                </Link>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Profile Details */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="card border-none ring-1 ring-slate-200/50 shadow-sm p-8">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                            <span className="w-1 h-3 bg-indigo-600 rounded-full"></span>
                            Clinical Profile
                        </h3>
                        <div className="space-y-6">
                            {[
                                { label: 'Patient Age', value: `${patient.age} Yrs`, icon: '🎂' },
                                { label: 'Reported Gender', value: patient.gender, icon: '🧬' },
                                { label: 'Contact Bridge', value: patient.contact, icon: '📱' },
                                { label: 'Initial Entry', value: new Date(patient.registeredAt).toLocaleDateString(), icon: '🗓️' },
                            ].map((stat, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 group hover:bg-white hover:ring-1 hover:ring-slate-200 transition-all">
                                    <div className="flex items-center gap-3">
                                        <span className="opacity-50 text-xs">{stat.icon}</span>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{stat.label}</span>
                                    </div>
                                    <span className="text-xs font-black text-slate-900">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card bg-indigo-600 text-white border-none shadow-2xl shadow-indigo-200 p-8 relative overflow-hidden group">
                        <div className="relative z-10">
                            <h3 className="text-[10px] font-black opacity-60 uppercase tracking-[.2em] mb-2">Network Status</h3>
                            <p className="text-2xl font-black mb-6 tracking-tight">S3 Synchronized</p>
                            <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                                <div className="h-full w-full bg-white opacity-80 rounded-full"></div>
                            </div>
                            <p className="text-[10px] font-black uppercase mt-6 opacity-60 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                End-to-End Encryption Verified
                            </p>
                        </div>
                        <div className="absolute -right-4 -bottom-4 text-9xl opacity-10 group-hover:scale-110 transition-transform">🛰️</div>
                    </div>
                </div>

                {/* Action Center - Modern Scroll View */}
                <div className="lg:col-span-8 space-y-10">
                    {/* Test Results */}
                    <section className="card border-none ring-1 ring-slate-200/50 shadow-sm p-8">
                        <div className="flex items-center justify-between mb-10">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-1 h-4 bg-emerald-500 rounded-full"></span>
                                Clinical Artifacts
                            </h3>
                            <span className="px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-tight">
                                {patient.signedTestResults?.length || 0} Objects in S3
                            </span>
                        </div>

                        {patient.signedTestResults?.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {patient.signedTestResults.map((result, idx) => {
                                    const isImage = result.key.toLowerCase().endsWith('.jpg') || result.key.toLowerCase().endsWith('.jpeg');
                                    return (
                                        <a
                                            key={idx}
                                            href={result.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group p-6 rounded-3xl bg-slate-50 border border-transparent hover:border-indigo-100 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all flex items-center gap-5"
                                        >
                                            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl group-hover:scale-110 transition-transform ring-1 ring-slate-100">
                                                {isImage ? '🖼️' : '📄'}
                                            </div>
                                            <div className="flex-1 overflow-hidden">
                                                <p className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">OBJ_{result.key.split('-').pop().slice(0, 8)}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{result.key.split('.').pop()} Resource</p>
                                            </div>
                                            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                                ↓
                                            </div>
                                        </a>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                <span className="text-4xl block mb-4 grayscale opacity-30">📂</span>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Zero Records Found in S3</p>
                            </div>
                        )}
                    </section>

                    {/* Update Section */}
                    <section className="card border-none ring-1 ring-slate-200/50 shadow-sm p-8">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-10 flex items-center gap-2">
                            <span className="w-1 h-4 bg-pink-500 rounded-full"></span>
                            Modify Clinical Record
                        </h3>
                        <form onSubmit={handleUpdate} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Reference</label>
                                    <input name="contact" type="text" defaultValue={patient.contact} className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-4" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Verified Age</label>
                                    <input name="age" type="number" defaultValue={patient.age} className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-4" />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Append New Clinical Artifacts</label>
                                <div className="p-8 border-2 border-dashed border-slate-200 rounded-[2rem] bg-slate-50/50 hover:bg-slate-50 hover:border-indigo-300 transition-all cursor-pointer relative group">
                                    <input
                                        name="newTestResults"
                                        type="file"
                                        multiple
                                        accept=".pdf,.jpeg,.jpg"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    <div className="flex flex-col items-center text-center">
                                        <span className="text-3xl mb-3 group-hover:scale-110 transition-transform">📤</span>
                                        <p className="text-xs font-black text-slate-600 uppercase tracking-tight">Push new artifacts to S3</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-2">Maximum 5 additional files</p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4">
                                <button type="submit" disabled={updating} className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:translate-y-0">
                                    {updating ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            <span className="uppercase tracking-[0.2em] text-xs">Syncing Medical Vault...</span>
                                        </>
                                    ) : (
                                        <span className="uppercase tracking-[0.2em] text-xs">Commit Updates to Cloud</span>
                                    )}
                                </button>
                            </div>

                            {message && (
                                <div className={`p-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center animate-slide-up shadow-sm ${message.includes('fail') ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                    }`}>
                                    {message}
                                </div>
                            )}
                        </form>
                    </section>
                </div>
            </div>
        </main>
    );
}
