'use client';

import { useState } from 'react';

export default function PatientForm({ onPatientAdded }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const formData = new FormData(e.target);

        try {
            const res = await fetch('/api/patients', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (data.success) {
                setMessage('Patient registered successfully!');
                e.target.reset();
                if (onPatientAdded) onPatientAdded();
            } else {
                setMessage('Error: ' + data.error);
            }
        } catch (err) {
            setMessage('Failed to register patient');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card border-none ring-1 ring-slate-200/50 shadow-lg max-w-2xl mx-auto animate-slide-up">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-100">
                <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center text-sm font-medium text-white shadow-md shadow-indigo-200">
                    NEW
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Add patient</h2>
                    <p className="text-[13px] text-slate-500 mt-1">
                        Basic details and contact information. Documents can be attached below.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700 ml-1">Full name</label>
                        <input
                            name="name"
                            type="text"
                            required
                            className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-3"
                            placeholder="e.g. Priya Sharma"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700 ml-1">Age</label>
                        <input
                            name="age"
                            type="number"
                            required
                            className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-3"
                            placeholder="32"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700 ml-1">Gender</label>
                        <div className="relative">
                            <select
                                name="gender"
                                className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-3 appearance-none"
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700 ml-1">Contact number</label>
                        <input
                            name="contact"
                            type="text"
                            required
                            className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-3"
                            placeholder="+91 98XX-XXXXXX"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-medium text-slate-700 ml-1">Documents (optional)</label>
                    <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/60 hover:bg-slate-50 hover:border-indigo-300 transition-all cursor-pointer relative group">
                        <input
                            name="testResults"
                            type="file"
                            multiple
                            accept=".pdf,.jpeg,.jpg"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center text-center">
                            <span className="text-sm font-medium text-slate-800 mb-1">
                                Upload lab reports or scans
                            </span>
                            <p className="text-xs text-slate-500">
                                PDF or JPEG files, up to 5 documents.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white font-medium py-3.5 rounded-xl shadow-md shadow-indigo-500/20 hover:bg-indigo-700 hover:shadow-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span className="text-sm">Saving…</span>
                            </>
                        ) : (
                            <span className="text-sm">Save patient</span>
                        )}
                    </button>
                </div>

                {message && (
                    <div
                        className={`mt-2 p-3 rounded-xl text-xs text-center animate-slide-up ${
                            message.includes('Error')
                                ? 'bg-red-50 text-red-700 border border-red-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}
                    >
                        {message}
                    </div>
                )}
            </form>
        </div>
    );
}
