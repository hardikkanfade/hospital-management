'use client';

import Link from 'next/link';

export default function HospitalHero() {
    return (
        <div style={{
            minHeight: '100vh',
            width: '100%',
            background: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            color: 'white'
        }}>
            <div className="container px-4">
                <div className="row">
                    <div className="col-lg-7">
                        {/* Status Badge */}
                        <div className="d-inline-flex align-items-center mb-4 px-3 py-2 rounded-pill shadow-sm"
                            style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(10px)' }}>
                            <span className="bg-success rounded-circle me-2" style={{ width: '8px', height: '8px', display: 'inline-block', boxShadow: '0 0 10px #198754' }}></span>
                            <small className="text-uppercase fw-bold tracking-widest" style={{ fontSize: '0.7rem', letterSpacing: '2px' }}>
                                System Online: Command Center Active
                            </small>
                        </div>

                        {/* Heading */}
                        <h1 className="display-2 fw-bold mb-4" style={{ letterSpacing: '-2px', lineHeight: '1.1' }}>
                            VitalSync <span style={{ color: '#818cf8' }}>Operational</span> Overview
                        </h1>

                        {/* Description */}
                        <p className="lead mb-5 opacity-75 fw-light" style={{ fontSize: '1.25rem', maxWidth: '600px' }}>
                            Precision care coordination powered by real-time patient analytics and HIPAA-compliant cloud synchronization.
                        </p>

                        {/* Action Buttons */}
                        <div className="d-flex flex-wrap gap-3">
                            <Link href="/add-patient" className="btn btn-primary btn-lg px-4 py-3 fw-bold shadow" style={{ backgroundColor: '#4f46e5', border: 'none' }}>
                                + Register New Patient
                            </Link>

                            <Link href="/patients" className="btn btn-outline-light btn-lg px-4 py-3 fw-bold" style={{ backdropFilter: 'blur(5px)' }}>
                                View Patient Directory
                            </Link>
                        </div>

                        {/* Trust Bar */}
                        <div className="mt-5 d-flex align-items-center gap-4 opacity-50">
                            <div className="small"><span className="me-2">🛡️</span> HIPAA Secure</div>
                            <div className="small"><span className="me-2">☁️</span> AWS S3 Encrypted</div>
                            <div className="small"><span className="me-2">⚡</span> Real-time Sync</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}