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

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 gap-3 text-sm text-slate-500">
                <div className="w-9 h-9 border-4 border-indigo-500/40 border-t-indigo-600 rounded-full animate-spin" />
                <p>Loading patient file…</p>
            </div>
        );
    }

    if (!patient && !loading) {
        return (
            <div className="text-center py-20 bg-red-50/60 border border-red-100 rounded-3xl p-10 animate-slide-up">
                <h2 className="text-xl font-semibold text-red-900 mb-2">Record not found</h2>
                <p className="text-sm text-red-800/80 mb-6">
                    We could not retrieve this patient from storage. The record may have been moved or deleted.
                </p>
                <Link
                    href="/"
                    className="inline-flex items-center justify-center px-5 py-2.5 bg-white border border-red-200 text-red-700 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
                >
                    Back to patients
                </Link>
            </div>
        );
    }

    return (
        <main className="pb-20 animate-slide-up">
            <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="flex items-center gap-2 text-[12px] text-slate-500 mb-3">
                        <Link href="/" className="hover:text-slate-900 transition-colors">
                            Patients
                        </Link>
                        <span className="text-slate-300">/</span>
                        <span>Details</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-lg text-white shadow-md shadow-indigo-200">
                            {patient.name[0]}
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-snug">
                                {patient.name}
                            </h1>
                            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                <span>Patient ID</span>
                                <span className="font-mono text-xs text-slate-700">
                                    {patient.id.split('-')[0]}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                <Link
                    href="/"
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm"
                >
                    Back to list
                </Link>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Profile Details */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="card border-none ring-1 ring-slate-200/50 shadow-sm p-8">
                        <h3 className="text-sm font-medium text-slate-800 mb-6 flex items-center gap-2">
                            <span className="w-1 h-4 bg-indigo-600 rounded-full" />
                            Patient summary
                        </h3>
                        <div className="space-y-6">
                            {[
                                { label: 'Age', value: `${patient.age}`, icon: '' },
                                { label: 'Gender', value: patient.gender, icon: '' },
                                { label: 'Contact', value: patient.contact, icon: '' },
                                { label: 'First recorded', value: new Date(patient.registeredAt).toLocaleDateString(), icon: '' },
                            ].map((stat, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 group hover:bg-white hover:ring-1 hover:ring-slate-200 transition-all"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-medium text-slate-600">
                                            {stat.label}
                                        </span>
                                    </div>
                                    <span className="text-sm font-medium text-slate-900">
                                        {stat.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card bg-indigo-600 text-white border-none shadow-2xl shadow-indigo-200 p-8 relative overflow-hidden group">
                        <div className="relative z-10">
                            <h3 className="text-xs font-medium opacity-75 mb-1">Storage</h3>
                            <p className="text-xl font-semibold mb-5 tracking-tight">
                                Documents saved
                            </p>
                            <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                                <div className="h-full w-full bg-white opacity-80 rounded-full" />
                            </div>
                            <p className="text-[11px] font-normal mt-5 opacity-75 flex items-center gap-2">
                                Files are stored securely and can be downloaded from the list on the right.
                            </p>
                        </div>
                        <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full border border-white/20 opacity-20" />
                    </div>
                </div>

                {/* Action Center - Modern Scroll View */}
                <div className="lg:col-span-8 space-y-10">
                    {/* Test Results */}
                    <section className="card border-none ring-1 ring-slate-200/50 shadow-sm p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                                <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                                Documents
                            </h3>
                            <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-[11px] font-medium">
                                {patient.signedTestResults?.length || 0} file
                                {(patient.signedTestResults?.length || 0) === 1 ? '' : 's'}
                            </span>
                        </div>

                        {patient.signedTestResults?.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {patient.signedTestResults.map((result, idx) => {
                                    const isImage = result.key.toLowerCase().endsWith('.jpg') || result.key.toLowerCase().endsWith('.jpeg');
                                    return (
                                        <a
                                            key={idx}
                                            href={result.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-100 hover:bg-white hover:shadow-md hover:shadow-indigo-500/5 transition-all flex items-center gap-4"
                                        >
                                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-xs font-medium text-slate-700 group-hover:scale-105 transition-transform ring-1 ring-slate-100">
                                                {isImage ? 'IMG' : 'PDF'}
                                            </div>
                                            <div className="flex-1 overflow-hidden">
                                                <p className="text-xs font-medium text-slate-900 truncate">
                                                    {result.key.split('/').pop()}
                                                </p>
                                                <p className="text-[11px] text-slate-500 mt-0.5">
                                                    Opens in a new tab
                                                </p>
                                            </div>
                                            <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-xs">
                                                ↗
                                            </div>
                                        </a>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-14 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                <p className="text-sm text-slate-600 mb-1">No documents uploaded yet.</p>
                                <p className="text-xs text-slate-500">
                                    You can attach reports and scans when you update this record.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Update Section */}
                    <section className="card border-none ring-1 ring-slate-200/50 shadow-sm p-8">
                        <h3 className="text-sm font-medium text-slate-900 mb-6 flex items-center gap-2">
                            <span className="w-1 h-4 bg-pink-500 rounded-full" />
                            Update details
                        </h3>
                        <form onSubmit={handleUpdate} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-slate-700 ml-1">Contact number</label>
                                    <input
                                        name="contact"
                                        type="text"
                                        defaultValue={patient.contact}
                                        className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-3"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-slate-700 ml-1">Age</label>
                                    <input
                                        name="age"
                                        type="number"
                                        defaultValue={patient.age}
                                        className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-3"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-medium text-slate-700 ml-1">
                                    Add more documents
                                </label>
                                <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/60 hover:bg-slate-50 hover:border-indigo-300 transition-all cursor-pointer relative group">
                                    <input
                                        name="newTestResults"
                                        type="file"
                                        multiple
                                        accept=".pdf,.jpeg,.jpg"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    <div className="flex flex-col items-center text-center">
                                        <span className="text-sm font-medium text-slate-800 mb-1">
                                            Upload additional reports
                                        </span>
                                        <p className="text-xs text-slate-500">
                                            PDF or JPEG files, up to 5 documents.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-1">
                                <button
                                    type="submit"
                                    disabled={updating}
                                    className="w-full bg-indigo-600 text-white font-medium py-3.5 rounded-xl shadow-md shadow-indigo-500/20 hover:bg-indigo-700 hover:shadow-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {updating ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span className="text-sm">Saving changes…</span>
                                        </>
                                    ) : (
                                        <span className="text-sm">Save changes</span>
                                    )}
                                </button>
                            </div>

                            {message && (
                                <div
                                    className={`mt-3 p-3 rounded-xl text-xs text-center animate-slide-up ${
                                        message.includes('fail')
                                            ? 'bg-red-50 text-red-700 border border-red-100'
                                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    }`}
                                >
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
