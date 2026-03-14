'use client';

import { useState, useEffect } from 'react';

export default function DoctorsList({ doctors, loading }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredDoctors, setFilteredDoctors] = useState(doctors);

    useEffect(() => {
        if (doctors) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            const results = doctors.filter(doctor =>
                doctor.name.toLowerCase().includes(lowerCaseSearchTerm) ||
                (doctor.specialization && doctor.specialization.toLowerCase().includes(lowerCaseSearchTerm))
            );
            setFilteredDoctors(results);
        }
    }, [searchTerm, doctors]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 font-bold text-sm tracking-tight uppercase">Loading Doctor Data...</p>
        </div>
    );

    return (
        <div style={{ paddingLeft: '320px' }} className="min-h-screen bg-slate-50">
            <div className="p-12">
                <div className="card border-none ring-1 ring-slate-200/50 shadow-sm overflow-hidden animate-slide-up bg-white rounded-2xl">
                    <div className="p-8 border-b border-slate-100">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                                    Medical Staff Roster
                                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[10px] uppercase font-black">Live</span>
                                </h3>
                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Cloud Synchronized Database</p>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                    🔍
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by name or specialization..."
                                    className="bg-slate-50 border-none ring-1 ring-slate-200 rounded-2xl py-3 pl-12 pr-6 text-sm w-full md:w-[400px] focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="table-container border-none overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-slate-50/50 text-left">
                                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] w-1/4">Professional Profile</th>
                                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Qualifications & Availability</th>
                                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Contact details</th>
                                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Documents</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredDoctors.map((doctor) => (
                                    <tr key={doctor.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center text-lg shadow-sm border border-indigo-100 group-hover:scale-110 transition-transform overflow-hidden">
                                                    {doctor.signedPhotoUrl ? (
                                                        <img src={doctor.signedPhotoUrl} alt={doctor.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span>{doctor.gender === 'Female' ? '👩‍⚕️' : '👨‍⚕️'}</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900">{doctor.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{doctor.specialization || 'General'}</p>
                                                    <span className="inline-block mt-1 px-2 py-[2px] rounded-md bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase">
                                                        EXP: {doctor.experience || 0} YRS
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter w-16">Degrees:</span>
                                                    <span className="text-xs font-bold text-slate-700">{doctor.qualifications || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter w-16">License:</span>
                                                    <span className="text-xs font-bold text-slate-700">{doctor.licenseNumber || 'Pending'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter w-16">Days:</span>
                                                    <span className="text-xs font-bold text-slate-700">{doctor.availabilityDays || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter w-12">Phone:</span>
                                                    <span className="text-xs font-bold text-slate-700">{doctor.contact || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter w-12">Email:</span>
                                                    <span className="text-xs font-bold text-slate-700 truncate w-32" title={doctor.email}>{doctor.email || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter w-12">Fee:</span>
                                                    <span className="text-xs font-bold text-indigo-600">₹{doctor.consultationFee || 0}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2 flex-wrap max-w-[150px]">
                                                {doctor.signedDocuments && doctor.signedDocuments.length > 0 ? (
                                                    doctor.signedDocuments.map((doc, idx) => (
                                                        <a
                                                            key={idx}
                                                            href={doc.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="w-8 h-8 rounded-full bg-slate-50 ring-1 ring-slate-200 flex items-center justify-center text-xs shadow-sm hover:-translate-y-1 hover:ring-indigo-300 transition-all"
                                                            title="View Document"
                                                        >
                                                            📄
                                                        </a>
                                                    ))
                                                ) : (
                                                    <span className="text-[10px] font-bold text-slate-300 uppercase italic">No Files</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredDoctors.length === 0 && !loading && (
                            <div className="py-20 text-center">
                                <div className="text-4xl mb-4">🩺</div>
                                <p className="text-sm font-black text-slate-900">No Doctors Found</p>
                                <p className="text-xs font-bold text-slate-400 mt-2 uppercase">Try adjusting your search query</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
