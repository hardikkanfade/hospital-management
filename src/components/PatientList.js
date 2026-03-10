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

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-sm text-slate-500">
                <div className="w-9 h-9 border-4 border-indigo-500/40 border-t-indigo-600 rounded-full animate-spin" />
                <p>Loading patients…</p>
            </div>
        );
    }

    return (
        <div className="card border-none ring-1 ring-slate-200/60 shadow-sm overflow-hidden animate-slide-up">
            <div className="p-6 md:p-7 border-b border-slate-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h3 className="text-lg md:text-xl font-semibold text-slate-900 tracking-tight flex items-center gap-2">
                            Patients
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                                {filteredPatients.length} {filteredPatients.length === 1 ? 'person' : 'people'}
                            </span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Search by name or ID to find a record quickly.
                        </p>
                    </div>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors text-sm">
                            ⌕
                        </div>
                        <input
                            type="text"
                            placeholder="Search patients by name or ID"
                            className="bg-slate-50 border-none ring-1 ring-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-sm w-full md:w-[360px] focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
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
                            <th className="px-8 py-4 text-[11px] font-medium text-slate-500 text-left">Patient</th>
                            <th className="px-8 py-4 text-[11px] font-medium text-slate-500 text-left">Details</th>
                            <th className="px-8 py-4 text-[11px] font-medium text-slate-500 text-left">Documents</th>
                            <th className="px-8 py-4 text-[11px] font-medium text-slate-500 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredPatients.map((patient) => (
                            <tr key={patient.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center text-sm border border-indigo-100 text-indigo-700">
                                            {patient.name[0]}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">{patient.name}</p>
                                            <p className="text-[11px] text-slate-500">
                                                ID&nbsp;
                                                <span className="font-mono text-xs text-slate-600">
                                                    {patient.id?.split('-')[0]}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-6">
                                        <div className="flex flex-col">
                                            <span className="text-[11px] text-slate-500">Age</span>
                                            <span className="text-sm font-medium text-slate-800">{patient.age}</span>
                                        </div>
                                        <div className="w-px h-6 bg-slate-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] text-slate-500">Gender</span>
                                            <span className="text-sm font-medium text-slate-800">{patient.gender}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                        {patient.testResults?.length > 0 ? (
                                            <div className="flex -space-x-2">
                                                {patient.testResults.slice(0, 3).map((res, i) => (
                                                    <div
                                                        key={i}
                                                        className="w-8 h-8 rounded-full bg-white ring-1 ring-slate-200 flex items-center justify-center text-[11px] shadow-sm hover:-translate-y-1 transition-transform cursor-pointer"
                                                        title={res.fileName}
                                                    >
                                                        PDF
                                                    </div>
                                                ))}
                                                {patient.testResults.length > 3 && (
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                                                        +{patient.testResults.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-[11px] text-slate-400">No documents</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex justify-end gap-3">
                                        <Link
                                            href={`/patients/${patient.id}`}
                                            className="px-3.5 py-2 rounded-xl bg-white ring-1 ring-slate-200 text-slate-700 text-xs font-medium hover:ring-indigo-500 hover:text-indigo-700 transition-colors shadow-sm"
                                        >
                                            Open file
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredPatients.length === 0 && (
                    <div className="py-16 text-center text-sm text-slate-500">
                        <p>No patients match this search.</p>
                        <p className="mt-1">Try a different name or ID.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
