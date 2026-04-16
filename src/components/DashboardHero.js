'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function HospitalHero() {
    const { data: session } = useSession();

    return (
        <div className="rounded-5 overflow-hidden mb-5 position-relative shadow-2xl" style={{
            height: '600px',
            background: 'linear-gradient(rgba(15, 23, 42, 0.7), rgba(15, 23, 42, 0.85)), url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
            <div className="px-5 py-5 w-100">
                <div className="row align-items-center">
                    <div className="col-lg-10 col-xl-8">
                        {/* Status Badge */}
                        <div className="d-inline-flex align-items-center mb-5 px-4 py-2 rounded-pill shadow-sm"
                            style={{ background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', backdropFilter: 'blur(12px)' }}>
                            <span className="bg-success rounded-circle me-2 animate-pulse" style={{ width: '10px', height: '10px', display: 'inline-block', boxShadow: '0 0 15px #10b981' }}></span>
                            <small className="text-uppercase fw-900 tracking-widest text-white" style={{ fontSize: '0.75rem', letterSpacing: '3px' }}>
                                Multi-Tenant Secure Node Active
                            </small>
                        </div>

                        {/* Heading */}
                        <h1 className="display-2 fw-900 mb-4 tracking-tighter" style={{ lineHeight: '1', letterSpacing: '-2px' }}>
                            VitalSync / <span className="text-primary-gradient" style={{ color: '#818cf8' }}>MedDash</span> <br />
                            <span className="opacity-90">Intelligence Platform</span>
                        </h1>

                        {/* Description */}
                        <p className="lead mb-5 text-secondary fw-600 opacity-80" style={{ fontSize: '1.4rem', maxWidth: '750px', lineHeight: '1.6' }}>
                            Next-generation clinical governance with AWS KMS-hardened identity protection, real-time RDS synchronization, and biometric emergency protocols.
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