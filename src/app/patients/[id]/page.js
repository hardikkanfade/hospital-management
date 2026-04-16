'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function PatientDetailPage({ params }) {
    const { data: session } = useSession();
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
                setMessage('Patient record missing in Decentralized Node');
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
            setMessage('Database Synchronization error');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return (
        <div className="text-center py-40 text-secondary fw-800 animate-pulse">
            <div className="spinner-border text-primary border-4 mb-4" role="status"></div>
            <div className="uppercase tracking-[0.2em] small">Syncing Clinical Node...</div>
        </div>
    );

    if (!patient && !loading) return (
        <div className="text-center py-20 bg-danger-subtle border border-danger rounded-4 p-5 animate-slide-up">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-danger fw-900 mb-2 uppercase">Record Access Revoked</h2>
            <p className="text-secondary fw-700 mb-5">The requested clinical node could not be retrieved from the encrypted storage.</p>
            <Link href="/patients" className="btn btn-primary rounded-4 px-4 py-2 fw-800">Return to Directory</Link>
        </div>
    );

    const hasPermission = ['hospital_admin', 'doctor', 'super_admin'].includes(session?.user?.role);

    return (
        <main className="animate-slide-up">
            <header className="mb-5 d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-4">
                <div>
                    <nav className="mb-3">
                        <ol className="breadcrumb small fw-800 uppercase tracking-wider mb-0">
                            <li className="breadcrumb-item"><Link href="/patients" className="text-primary text-decoration-none">Clinical Registry</Link></li>
                            <li className="breadcrumb-item active text-secondary">Patient Ledger</li>
                        </ol>
                    </nav>
                    <div className="d-flex align-items-center gap-4">
                        <div className="rounded-5 d-flex align-items-center justify-content-center bg-primary shadow-lg" style={{ width: '70px', height: '70px', fontSize: '30px' }}>
                            {patient.gender === 'Male' ? '👨' : '👩'}
                        </div>
                        <div>
                            <h1 className="h1 fw-900 m-0 text-white tracking-tighter">{patient.name}</h1>
                            <div className="d-flex gap-2 align-items-center mt-1">
                                <span className="badge bg-success-subtle text-success border border-success rounded-pill px-3">ACTIVE NODE</span>
                                <span className="small text-secondary fw-700">ID: {patient.id.slice(0, 8)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary rounded-4 px-4 py-2 fw-800" onClick={() => window.print()}>Export Ledger</button>
                    <Link href="/patients" className="btn btn-dark rounded-4 px-4 py-2 fw-800 border-secondary">Close File</Link>
                </div>
            </header>

            <div className="row g-4">
                {/* Profile Stats */}
                <div className="col-lg-4">
                    <div className="card border-0 rounded-4 shadow-lg p-4 mb-4" style={{ backgroundColor: '#1e293b' }}>
                        <h6 className="text-secondary fw-900 small uppercase tracking-widest mb-4 d-flex align-items-center gap-2">
                            <span className="w-1 h-3 bg-primary rounded-pill"></span> Core Demographics
                        </h6>
                        <div className="space-y-4">
                            {[
                                { label: 'Clinical Age', value: `${patient.age} Yrs`, icon: '🎂' },
                                { label: 'Reported Gender', value: patient.gender, icon: '🧬' },
                                { label: 'Blood Group', value: patient.blood_group || '--', icon: '🩸' },
                                { label: 'Contact Bridge', value: patient.contact, icon: '📱' },
                                { label: 'Verification', value: patient.national_id_type || 'None', icon: '🛡️' },
                            ].map((stat, i) => (
                                <div key={i} className="d-flex justify-content-between p-3 rounded-3 bg-dark border border-secondary shadow-sm">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="small">{stat.icon}</span>
                                        <span className="text-secondary fw-800 uppercase tracking-tighter" style={{ fontSize: '10px' }}>{stat.label}</span>
                                    </div>
                                    <span className="text-white fw-900 small">{stat.value}</span>
                                </div>
                            ))}
                        </div>

                        {patient.national_id_plain && (
                            <div className="mt-4 p-3 rounded-3 bg-primary-subtle border border-primary text-primary">
                                <div className="text-uppercase fw-900 small tracking-widest mb-1" style={{ fontSize: '10px' }}>Encrypted National ID</div>
                                <div className="h5 fw-900 m-0">XXXX XXXX {patient.national_id_plain.slice(-4)}</div>
                                <div className="small fw-800 opacity-75 mt-1">KMS-Decrypted for authorized view</div>
                            </div>
                        )}
                    </div>

                    <div className="card border-0 rounded-4 shadow-lg p-4 mb-4" style={{ backgroundColor: '#1e293b' }}>
                        <h6 className="text-secondary fw-900 small uppercase tracking-widest mb-4 d-flex align-items-center gap-2">
                            <span className="w-1 h-3 bg-warning rounded-pill"></span> Medical History
                        </h6>
                        <div className="d-flex flex-wrap gap-2 mb-3">
                            <span className={`badge border ${patient.diabetes ? 'bg-danger text-white border-danger' : 'bg-dark text-secondary border-secondary'} px-3 py-2 rounded-pill fw-800`}>Diabetes</span>
                            <span className={`badge border ${patient.hypertension ? 'bg-danger text-white border-danger' : 'bg-dark text-secondary border-secondary'} px-3 py-2 rounded-pill fw-800`}>Hypertension</span>
                            <span className={`badge border ${patient.asthma ? 'bg-danger text-white border-danger' : 'bg-dark text-secondary border-secondary'} px-3 py-2 rounded-pill fw-800`}>Asthma</span>
                        </div>
                        <div className="mb-3">
                            <div className="small text-secondary fw-800 uppercase mb-1" style={{ fontSize: '10px' }}>Known Allergies</div>
                            <div className="p-3 bg-dark rounded-3 text-white small fw-700 min-h-[50px]">
                                {patient.allergies || 'No allergies recorded'}
                            </div>
                        </div>
                        <div>
                            <div className="small text-secondary fw-800 uppercase mb-1" style={{ fontSize: '10px' }}>Current Medications</div>
                            <div className="p-3 bg-dark rounded-3 text-white small fw-700 min-h-[50px]">
                                {patient.medications || 'No medications recorded'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Artifacts & Update */}
                <div className="col-lg-8">
                    <div className="card border-0 rounded-4 shadow-lg p-4 mb-4" style={{ backgroundColor: '#1e293b' }}>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h6 className="text-secondary fw-900 small uppercase tracking-widest m-0 d-flex align-items-center gap-2">
                                <span className="w-1 h-3 bg-info rounded-pill"></span> Clinical Artifacts
                            </h6>
                            <span className="badge bg-info-subtle text-info border border-info rounded-pill px-3">
                                {patient.signedTestResults?.length || 0} SECURE OBJECTS
                            </span>
                        </div>
                        
                        {patient.signedTestResults?.length > 0 ? (
                            <div className="row g-3">
                                {patient.signedTestResults.map((result, idx) => (
                                    <div key={idx} className="col-md-6">
                                        <a
                                            href={result.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="d-flex align-items-center gap-3 p-3 rounded-4 bg-dark border border-secondary text-decoration-none group hover:border-primary transition-all shadow-sm"
                                        >
                                            <div className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px', fontSize: '20px' }}>
                                                {result.file_key.toLowerCase().endsWith('.pdf') ? '📄' : '🖼️'}
                                            </div>
                                            <div className="flex-grow-1 overflow-hidden">
                                                <div className="text-white fw-800 text-truncate">{result.test_name}</div>
                                                <div className="small text-secondary uppercase fw-900" style={{ fontSize: '9px' }}>Vault Resource • Access Valid 1H</div>
                                            </div>
                                            <div className="text-secondary">↓</div>
                                        </a>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-5 bg-dark rounded-4 border border-dashed border-secondary">
                                <div className="display-6 mb-2 opacity-25">📂</div>
                                <div className="text-secondary fw-800 uppercase tracking-widest small">Zero Cryptographic Artifacts Found</div>
                            </div>
                        )}
                    </div>

                    {hasPermission && (
                        <div className="card border-0 rounded-4 shadow-lg p-4" style={{ backgroundColor: '#1e293b' }}>
                            <h6 className="text-secondary fw-900 small uppercase tracking-widest mb-4 d-flex align-items-center gap-2">
                                <span className="w-1 h-3 bg-pink-500 rounded-pill"></span> Modify Clinical Record
                            </h6>
                            <form onSubmit={handleUpdate}>
                                <div className="row g-4 mb-4">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">CONTACT REFERENCE</label>
                                        <input name="contact" type="text" defaultValue={patient.contact} className="form-control bg-dark border-secondary text-white rounded-3 py-3" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">VERIFIED AGE</label>
                                        <input name="age" type="number" defaultValue={patient.age} className="form-control bg-dark border-secondary text-white rounded-3 py-3" />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label small fw-800 text-secondary">PRIMARY ADDRESS</label>
                                        <input name="address" type="text" defaultValue={patient.street} className="form-control bg-dark border-secondary text-white rounded-3 py-3" />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small fw-800 text-secondary">APPEND NEW ARTIFACTS</label>
                                        <div className="p-4 border border-2 border-dashed border-secondary rounded-4 bg-dark hover:bg-black transition-all cursor-pointer text-center relative">
                                            <input name="newTestResults" type="file" multiple accept=".pdf,.jpeg,.jpg" className="position-absolute top-0 start-0 w-100 h-100 opacity-0 cursor-pointer" />
                                            <div className="display-6 mb-2">📤</div>
                                            <div className="text-white fw-900 uppercase small">Push Objects to S3</div>
                                            <div className="text-secondary small fw-700">Clinical verification required after upload</div>
                                        </div>
                                    </div>
                                </div>
                                
                                <button type="submit" disabled={updating} className="btn btn-primary w-100 py-3 rounded-4 fw-900 shadow-lg text-uppercase tracking-widest">
                                    {updating ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span> Commit to Network...</>
                                    ) : 'Synchronize updates to node'}
                                </button>

                                {message && (
                                    <div className={`mt-3 p-3 rounded-3 text-center fw-800 small uppercase tracking-tighter ${message.includes('success') ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                                        {message}
                                    </div>
                                )}
                            </form>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .min-h-[50px] { min-height: 50px; }
            `}</style>
        </main>
    );
}
