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
                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-indigo-100">
                    📝
                </div>
                <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Clinical Registration</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">New Patient Entry Profile</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                        <input name="name" type="text" required className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-4" placeholder="e.g. Johnathan Miller" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Clinical Age</label>
                        <input name="age" type="number" required className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-4" placeholder="32" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Biological Gender</label>
                        <div className="relative">
                            <select name="gender" className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-4 appearance-none">
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Contact</label>
                        <input name="contact" type="text" required className="input-field bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 transition-all rounded-xl py-4" placeholder="+1 (555) 000-0000" />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Medical Artifacts (S3 Storage)</label>
                    <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 hover:bg-slate-50 hover:border-indigo-300 transition-all cursor-pointer relative group">
                        <input
                            name="testResults"
                            type="file"
                            multiple
                            accept=".pdf,.jpeg,.jpg"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center text-center">
                            <span className="text-3xl mb-3 group-hover:scale-110 transition-transform">📂</span>
                            <p className="text-xs font-black text-slate-600 uppercase tracking-tight">Drop files here or click to browse</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-2">PDF, JPEG (Max 5 files • 10MB limit)</p>
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:translate-y-0">
                        {loading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                <span className="uppercase tracking-[0.2em] text-xs">Processing Entry...</span>
                            </>
                        ) : (
                            <span className="uppercase tracking-[0.2em] text-xs">Complete Registry Entry</span>
                        )}
                    </button>
                    <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-6">
                        🔒 Encrypted & HIPAA Compliant Data Transfer
                    </p>
                </div>

                {message && (
                    <div className={`p-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center animate-slide-up shadow-sm ${message.includes('Error') ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        }`}>
                        {message}
                    </div>
                )}
            </form>
        </div>
    );
}
