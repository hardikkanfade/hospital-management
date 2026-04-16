'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function HospitalHero() {
    const { data: session } = useSession();

    return (
        <div className="rounded-4 overflow-hidden mb-5 position-relative shadow-lg" style={{
            height: '400px',
            background: 'linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.9)), url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            color: 'white'
        }}>
            <div className="p-5">
                <div className="row">
                    <div className="col-lg-8">
                        {/* Status Badge */}
                        <div className="d-inline-flex align-items-center mb-4 px-3 py-2 rounded-pill shadow-sm"
                            style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)' }}>
                            <span className="bg-success rounded-circle me-2" style={{ width: '8px', height: '8px', display: 'inline-block', boxShadow: '0 0 10px #10b981' }}></span>
                            <small className="text-uppercase fw-900 tracking-widest text-secondary" style={{ fontSize: '0.65rem', letterSpacing: '2px' }}>
                                Multi-Tenant Secure Node Active
                            </small>
                        </div>

                        {/* Heading */}
                        <h1 className="display-4 fw-900 mb-3 tracking-tighter" style={{ lineHeight: '1.1' }}>
                            VitalSync / <span style={{ color: '#6366f1' }}>MedDash</span> Intelligence
                        </h1>

                        {/* Description */}
                        <p className="lead mb-4 text-secondary fw-700" style={{ fontSize: '1.1rem', maxWidth: '600px' }}>
                            Modern hospital management with **AWS KMS** identity protection, **RDS** reliability, and dual-biometric emergency access governance.
                        </p>

                        {/* Action Buttons */}
                        <div className="d-flex flex-wrap gap-3">
                            {['hospital_admin', 'receptionist', 'super_admin'].includes(session?.user?.role) && (
                                <Link href="/add-patient" className="btn btn-primary rounded-4 px-4 py-3 fw-900 shadow-lg border-0" style={{ backgroundColor: '#6366f1' }}>
                                    + Register New Patient
                                </Link>
                            )}

                            <Link href="/emergency-access" className="btn btn-danger rounded-4 px-4 py-3 fw-900 shadow-lg border-0">
                                🚨 Emergency Bypass
                            </Link>

                            <Link href="/patients" className="btn btn-dark rounded-4 px-4 py-3 fw-900 border-secondary">
                                Patient Directory
                            </Link>
                        </div>

                        {/* Trust Bar */}
                        <div className="mt-4 d-flex align-items-center gap-4 opacity-50">
                            <div className="small fw-800"><span className="me-2">🛡️</span> KMS Encrypted</div>
                            <div className="small fw-800"><span className="me-2">🧬</span> Biometric Ready</div>
                            <div className="small fw-800"><span className="me-2">📊</span> RDS Real-time</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}