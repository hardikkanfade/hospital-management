'use client';

import Link from 'next/link';

export default function PatientList({ patients, loading }) {
    if (loading) return (
        <div className="text-center py-20 text-secondary fw-800">
            <div className="spinner-border text-primary border-5 mb-3" role="status"></div>
            <div>Accessing clinical encrypted vault...</div>
        </div>
    );

    return (
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
            <div className="table-responsive">
                <table className="table table-dark table-hover m-0 align-middle">
                    <thead>
                        <tr style={{ backgroundColor: '#0f172a' }}>
                            <th className="px-4 py-3 border-0 small fw-800 text-secondary uppercase tracking-wider">PATIENT PROFILE</th>
                            <th className="py-3 border-0 small fw-800 text-secondary uppercase tracking-wider">CLINICAL INDEX</th>
                            <th className="py-3 border-0 small fw-800 text-secondary uppercase tracking-wider">IDENTITY TAGS</th>
                            <th className="py-3 border-0 small fw-800 text-secondary uppercase tracking-wider text-end px-4">ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {patients.map((patient) => (
                            <tr key={patient.id} style={{ borderBottom: '1px solid #334155' }}>
                                <td className="px-4 py-4">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="rounded-4 d-flex align-items-center justify-content-center bg-dark border border-secondary" style={{ width: '48px', height: '48px', fontSize: '20px' }}>
                                            {patient.gender === 'Male' ? '👨' : '👩'}
                                        </div>
                                        <div>
                                            <div className="fw-900 text-white">{patient.name}</div>
                                            <div className="small text-secondary fw-700">ID: {patient.id.slice(0, 8)}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <div className="d-flex gap-4">
                                        <div>
                                            <div className="small text-secondary fw-800 uppercase" style={{ fontSize: '10px' }}>Age</div>
                                            <div className="text-white fw-700">{patient.age || '--'}</div>
                                        </div>
                                        <div>
                                            <div className="small text-secondary fw-800 uppercase" style={{ fontSize: '10px' }}>Blood</div>
                                            <div className="text-white fw-700">{patient.blood_group || '--'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <div className="d-flex gap-2">
                                        <span className={`badge rounded-pill ${patient.national_id ? 'bg-primary-subtle text-primary border border-primary' : 'bg-dark text-secondary border border-secondary'} px-3 py-1 fw-800`}>
                                            {patient.national_id_type || 'No ID'}
                                        </span>
                                        {patient.is_biometric_registered && (
                                            <span className="badge rounded-pill bg-success-subtle text-success border border-success px-3 py-1 fw-800">
                                                BIOMETRIC ENABLED
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="py-4 text-end px-4">
                                    <Link
                                        href={`/patients/${patient.id}`}
                                        className="btn btn-sm btn-outline-primary border-2 rounded-3 fw-900 px-3 py-2"
                                    >
                                        Update Intelligence
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {patients.length === 0 && (
                    <div className="py-20 text-center">
                        <div className="text-4xl mb-3">📡</div>
                        <p className="fw-900 text-white m-0">No Network Results</p>
                        <p className="text-secondary small fw-700">The registry returned null for this index</p>
                    </div>
                )}
            </div>
            <style jsx>{`
                .table-hover tbody tr:hover { background-color: rgba(255,255,255,0.02) !important; }
            `}</style>
        </div>
    );
}
