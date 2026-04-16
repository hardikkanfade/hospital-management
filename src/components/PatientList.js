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
        <div className="card border-0 shadow-2xl rounded-4 overflow-hidden" style={{ backgroundColor: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div className="table-responsive">
                <table className="table table-dark table-hover m-0 align-middle">
                    <thead>
                        <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #334155' }}>
                            <th className="px-4 py-4 border-0 small fw-900 text-info uppercase tracking-widest" style={{ letterSpacing: '1.5px' }}>Patient Profile</th>
                            <th className="py-4 border-0 small fw-900 text-info uppercase tracking-widest" style={{ letterSpacing: '1.5px' }}>Clinical Index</th>
                            <th className="py-4 border-0 small fw-900 text-info uppercase tracking-widest" style={{ letterSpacing: '1.5px' }}>Identity Tags</th>
                            <th className="py-4 border-0 small fw-900 text-info uppercase tracking-widest text-end px-4" style={{ letterSpacing: '1.5px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody style={{ borderTop: 'none' }}>
                        {patients.map((patient) => (
                            <tr key={patient.id} style={{ borderBottom: '1px solid #334155', transition: 'all 0.2s ease' }}>
                                <td className="px-4 py-4">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="rounded-4 d-flex align-items-center justify-content-center shadow-inner" 
                                            style={{ 
                                                width: '52px', 
                                                height: '52px', 
                                                fontSize: '24px',
                                                backgroundColor: '#0f172a',
                                                border: '1px solid #334155'
                                            }}>
                                            {patient.gender === 'Male' ? '👨' : '👩'}
                                        </div>
                                        <div>
                                            <div className="fw-900 text-white" style={{ fontSize: '1.1rem' }}>{patient.name}</div>
                                            <div className="small fw-700 text-primary-light" style={{ opacity: 0.6 }}>ID: #<span className="text-secondary">{patient.id.slice(0, 8)}</span></div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <div className="d-flex gap-4">
                                        <div className="px-3 py-2 rounded-3" style={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}>
                                            <div className="small text-secondary fw-900 uppercase" style={{ fontSize: '9px', letterSpacing: '1px' }}>Age</div>
                                            <div className="text-white fw-900">{patient.age || '--'}</div>
                                        </div>
                                        <div className="px-3 py-2 rounded-3" style={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}>
                                            <div className="small text-secondary fw-900 uppercase" style={{ fontSize: '9px', letterSpacing: '1px' }}>Blood</div>
                                            <div className="text-danger-emphasis fw-900">{patient.blood_group || '--'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <div className="d-flex gap-2">
                                        {patient.national_id ? (
                                            <span className="badge rounded-pill bg-info bg-opacity-10 text-info border border-info border-opacity-25 px-3 py-2 fw-900">
                                                ✅ {patient.national_id_type}
                                            </span>
                                        ) : (
                                            <span className="badge rounded-pill bg-secondary bg-opacity-10 text-secondary border border-secondary border-opacity-25 px-3 py-2 fw-900">
                                                ⚠️ NO ID REGISTERED
                                            </span>
                                        )}
                                        {patient.is_biometric_registered && (
                                            <span className="badge rounded-pill bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 fw-900">
                                                🧬 BIO-LOCKED
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="py-4 text-end px-4">
                                    <Link
                                        href={`/patients/${patient.id}`}
                                        className="btn btn-primary rounded-3 fw-900 px-4 py-2 action-btn shadow-lg"
                                        style={{ 
                                            backgroundColor: '#6366f1',
                                            border: 'none',
                                            fontSize: '0.85rem'
                                        }}
                                    >
                                        Update Intelligence
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {patients.length === 0 && (
                    <div className="py-20 text-center bg-dark bg-opacity-25">
                        <div className="display-4 mb-3 opacity-50">📡</div>
                        <p className="fw-900 text-white h4 m-0">No Network Results</p>
                        <p className="text-secondary fw-700 mt-2">The clinical registry returned null for this index</p>
                    </div>
                )}
            </div>
            <style jsx>{`
                .table-hover tbody tr:hover { 
                    background-color: #242f44 !important;
                    transform: scale(1.002);
                }
                .action-btn:hover {
                    background-color: #4f46e5 !important;
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(99, 102, 241, 0.4) !important;
                }
            `}</style>
        </div>
    );
}
