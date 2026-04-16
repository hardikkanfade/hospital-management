'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';

export default function ProfilePage() {
    const { data: session } = useSession();
    const [auditCount, setAuditCount] = useState(0);

    return (
        <div className="animate-slide-up">
            <div className="mb-5">
                <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>AUTHORITY PROFILE</span>
                <h1 className="h2 fw-900 m-0 text-white">Security Credentialing</h1>
            </div>

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card border-0 rounded-4 shadow-lg overflow-hidden text-center p-5" style={{ backgroundColor: '#1e293b' }}>
                        <div className="mx-auto rounded-circle bg-primary d-flex align-items-center justify-content-center shadow-lg mb-4" style={{ width: '120px', height: '120px', fontSize: '60px' }}>
                            {session?.user?.name?.charAt(0) || 'U'}
                        </div>
                        <h3 className="text-white fw-900 m-0">{session?.user?.name}</h3>
                        <p className="text-secondary fw-700 uppercase tracking-widest small mt-1">{session?.user?.role?.replace('_', ' ')}</p>
                        
                        <div className="mt-5 space-y-3">
                            <div className="p-3 bg-dark border border-secondary rounded-4">
                                <div className="text-secondary fw-900 small uppercase tracking-tighter" style={{ fontSize: '10px' }}>NETWORK ADDRESS</div>
                                <div className="text-white fw-700 small break-all">{session?.user?.email}</div>
                            </div>
                            <div className="p-3 bg-dark border border-secondary rounded-4">
                                <div className="text-secondary fw-900 small uppercase tracking-tighter" style={{ fontSize: '10px' }}>CLEARANCE LEVEL</div>
                                <div className="text-primary fw-900 h5 m-0 uppercase">{session?.user?.role}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="card border-0 rounded-4 shadow-lg p-5 mb-4" style={{ backgroundColor: '#1e293b' }}>
                        <h5 className="text-white fw-900 mb-4 d-flex align-items-center gap-2">
                             System Environment
                        </h5>
                        <div className="row g-4">
                            <div className="col-md-6 text-secondary fw-700">
                                <div className="mb-4">
                                    <div className="small opacity-50 fw-800 text-uppercase mb-1" style={{ fontSize: '10px' }}>HOSPITAL CONTEXT</div>
                                    <div className="text-white font-monospace">{session?.user?.hospital_id}</div>
                                </div>
                                <div className="mb-4">
                                    <div className="small opacity-50 fw-800 text-uppercase mb-1" style={{ fontSize: '10px' }}>ENCRYPTION PROTOCOL</div>
                                    <div className="text-info fw-900">AWS KMS / AES-256-GCM</div>
                                </div>
                            </div>
                            <div className="col-md-6 text-secondary fw-700">
                                <div className="mb-4">
                                    <div className="small opacity-50 fw-800 text-uppercase mb-1" style={{ fontSize: '10px' }}>STORAGE GATEWAY</div>
                                    <div className="text-success fw-900">Digital Ocean / AWS S3</div>
                                </div>
                                <div className="mb-4">
                                    <div className="small opacity-50 fw-800 text-uppercase mb-1" style={{ fontSize: '10px' }}>AUTHENTICATION</div>
                                    <div className="text-warning fw-900">NextAuth v5 (JWT Strategy)</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card border-0 rounded-4 shadow-lg p-5" style={{ backgroundColor: '#1e293b', backgroundImage: 'linear-gradient(45deg, transparent, rgba(99, 102, 241, 0.05))' }}>
                        <h5 className="text-white fw-900 mb-4">Security Advisories</h5>
                        <div className="alert bg-dark border border-secondary rounded-4 p-4 text-secondary small fw-700">
                            <h6 className="text-white fw-900 mb-2">Notice: Multi-Factor Authentication</h6>
                            Biometric keys are currently active for emergency record decryption. Ensure your professional hardware key is synchronized before attempting a break-glass protocol.
                        </div>
                        <div className="alert bg-dark border border-secondary rounded-4 p-4 text-secondary small fw-700 m-0">
                            <h6 className="text-white fw-900 mb-2">Audit Policy</h6>
                            All patient node interactions are cryptographically logged. Unauthorized access attempts will be automatically flagged for the compliance officer.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
