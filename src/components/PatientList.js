'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function PatientList({ patients, loading }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredPatients, setFilteredPatients] = useState(patients);

    useEffect(() => {
        if (patients) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            const results = patients.filter(patient =>
                patient.name.toLowerCase().includes(lowerCaseSearchTerm) ||
                patient.id.toLowerCase().includes(lowerCaseSearchTerm)
            );
            setFilteredPatients(results);
        }
    }, [searchTerm, patients]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 font-bold text-sm tracking-tight uppercase">Loading Clinical Data...</p>
        </div>
    );

    return (
        <div className="card border-none ring-1 ring-slate-200/50 shadow-sm overflow-hidden animate-slide-up">
            <div className="p-8 border-bottom border-slate-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                            Patient Registry
                            <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[10px] uppercase font-black">Live</span>
                        </h3>
                        <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Clinical Database Activity</p>
                    </div>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                            🔍
                        </div>
                        <input
                            type="text"
                            placeholder="Search clinical records by name or ID..."
                            className="bg-slate-50 border-none ring-1 ring-slate-200 rounded-2xl py-3 pl-12 pr-6 text-sm w-full md:w-[400px] focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="table-container border-none">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-50/50">
                            <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Patient Profile</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Clinical Stats</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">S3 Artifacts</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] text-right">Registry Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredPatients.map((patient) => (
                            <tr key={patient.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center text-lg shadow-sm border border-indigo-100 group-hover:scale-110 transition-transform">
                                            {patient.gender === 'Male' ? '👨‍⚕️' : '👩‍⚕️'}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{patient.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">ID: {patient.id?.split('-')[0]}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-6">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Age</span>
                                            <span className="text-xs font-black text-slate-700">{patient.age || 'N/A'} {patient.age ? 'Yrs' : ''}</span>
                                        </div>
                                        <div className="w-px h-6 bg-slate-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Gender</span>
                                            <span className="text-xs font-black text-slate-700">{patient.gender || 'N/A'}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                        {patient.testResults?.length > 0 ? (
                                            <div className="flex -space-x-2">
                                                {patient.testResults.slice(0, 3).map((res, i) => (
                                                    <div key={i} className="w-8 h-8 rounded-full bg-white ring-2 ring-indigo-50 flex items-center justify-center text-xs shadow-sm hover:-translate-y-1 transition-transform cursor-pointer" title={res.fileName}>
                                                        📄
                                                    </div>
                                                ))}
                                                {patient.testResults.length > 3 && (
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500 ring-2 ring-white">
                                                        +{patient.testResults.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-[10px] font-bold text-slate-300 uppercase italic">No Artifacts</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex justify-end gap-3">
                                        <Link
                                            href={`/patients/${patient.id}`}
                                            className="px-4 py-2 rounded-xl bg-white ring-1 ring-slate-200 text-slate-600 text-[10px] font-black uppercase hover:ring-indigo-600 hover:text-indigo-600 transition-all shadow-sm"
                                        >
                                            Update Records
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredPatients.length === 0 && (
                    <div className="py-20 text-center">
                        <div className="text-4xl mb-4">🔍</div>
                        <p className="text-sm font-black text-slate-900">No Patient Records Found</p>
                        <p className="text-xs font-bold text-slate-400 mt-2 uppercase">Try adjusting your search query</p>
                    </div>
                )}
            </div>
        </div>
    );
}
