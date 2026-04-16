'use client';

import { useState } from 'react';

export default function DoctorForm({ onDoctorAdded }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [doctorId, setDoctorId] = useState(null);
    const [biometricStep, setBiometricStep] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const formData = new FormData(e.target);

        try {
            const res = await fetch('/api/doctors', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (data.success) {
                setMessage(`Doctor profile created. Temporary password: ${data.tempPassword}`);
                setDoctorId(data.doctorId);
                setBiometricStep(true);
                if (onDoctorAdded) onDoctorAdded();
            } else {
                setMessage('Error: ' + data.error);
            }
        } catch (err) {
            setMessage('An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const handleBiometricRegister = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/doctors/register-biometric', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctorId,
                    credentialId: `doc-cred-${Date.now()}`,
                    publicKey: 'mock-doc-public-key',
                    deviceType: 'System Authenticatior'
                })
            });
            if (res.ok) {
                setMessage('Doctor biometric profile registered!');
                setBiometricStep(false);
            }
        } catch (err) {
            console.error('Biometric error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid py-5 animate-slide-up">
            <div className="card shadow-lg border-0 mx-auto" style={{ maxWidth: '1000px', backgroundColor: '#1e293b' }}>
                <div className="card-header border-0 p-4" style={{ backgroundColor: '#0f172a' }}>
                    <h2 className="h4 mb-1 text-white fw-900">Resource Onboarding</h2>
                    <p className="small mb-0 text-secondary fw-700">Medical Staff Credentialing | Ref: DOC-2026-V1</p>
                </div>

                <div className="card-body p-4 p-md-5">
                    {biometricStep ? (
                        <div className="text-center py-5">
                            <div className="mb-4" style={{ fontSize: '60px' }}>🔐</div>
                            <h3 className="text-white fw-900 mb-3">Initialize Secure Access?</h3>
                            <p className="text-secondary mx-auto mb-5" style={{ maxWidth: '500px' }}>
                                To authorize <strong>Emergency Bypass Operations</strong>, doctors must register a biometric key. This key will be required to unlock critical patient records during dual-biometric verification.
                            </p>
                            <div className="d-flex gap-3 justify-content-center">
                                <button className="btn btn-outline-secondary rounded-4 px-4 py-2 fw-800" onClick={() => setBiometricStep(false)}>Register Later</button>
                                <button className="btn btn-primary rounded-4 px-5 py-2 fw-800 shadow-lg" onClick={handleBiometricRegister} disabled={loading}>
                                    {loading ? 'Accessing Hardware...' : 'Register Secure Biometric'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <section className="mb-5">
                                <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                                    I. Professional Identity
                                </h5>
                                <div className="row g-4">
                                    <div className="col-md-8">
                                        <label className="form-label small fw-800 text-secondary">FULL LEGAL NAME *</label>
                                        <input name="name" type="text" required className="form-control bg-dark border-secondary text-white rounded-3" placeholder="Dr. Johnathan Doe" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-800 text-secondary">GENDER</label>
                                        <select name="gender" className="form-select bg-dark border-secondary text-white rounded-3">
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">SPECIALIZATION *</label>
                                        <select name="specialization" required className="form-select bg-dark border-secondary text-white rounded-3">
                                            <option value="Cardiology">Cardiology</option>
                                            <option value="Neurology">Neurology</option>
                                            <option value="Orthopedics">Orthopedics</option>
                                            <option value="Pediatrics">Pediatrics</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">LICENSE NUMBER *</label>
                                        <input name="licenseNumber" type="text" required className="form-control bg-dark border-secondary text-white rounded-3" placeholder="ABC-1234567" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-800 text-secondary">EXPERIENCE (YRS)</label>
                                        <input name="experience" type="number" className="form-control bg-dark border-secondary text-white rounded-3" />
                                    </div>
                                    <div className="col-md-8">
                                        <label className="form-label small fw-800 text-secondary">QUALIFICATIONS</label>
                                        <input name="qualifications" type="text" className="form-control bg-dark border-secondary text-white rounded-3" placeholder="e.g. MBBS, MD" />
                                    </div>
                                </div>
                            </section>

                            <section className="mb-5">
                                <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                                    II. Clinical Presence
                                </h5>
                                <div className="row g-4">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">CONTACT NUMBER *</label>
                                        <input name="contact" type="tel" required className="form-control bg-dark border-secondary text-white rounded-3" placeholder="+91" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">PROFESSIONAL EMAIL *</label>
                                        <input name="email" type="email" required className="form-control bg-dark border-secondary text-white rounded-3" placeholder="doctor@hospital.com" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">CONSULTATION FEE (₹)</label>
                                        <input name="consultationFee" type="number" className="form-control bg-dark border-secondary text-white rounded-3" placeholder="500" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-800 text-secondary">AVAILABILITY DAYS</label>
                                        <input name="availabilityDays" type="text" className="form-control bg-dark border-secondary text-white rounded-3" placeholder="Mon-Fri" />
                                    </div>
                                </div>
                            </section>

                            <div className="d-flex justify-content-end pt-4 border-top border-secondary">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn btn-primary btn-lg px-5 py-3 rounded-4 fw-900 shadow-lg"
                                >
                                    {loading ? (
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                    ) : 'Enroll Medical Staff'}
                                </button>
                            </div>

                            {message && (
                                <div className={`alert mt-4 text-center rounded-4 fw-800 border-0 ${message.includes('Error') ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'}`}>
                                    {message}
                                </div>
                            )}
                        </form>
                    )}
                </div>
            </div>
            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            `}</style>
        </div>
    );
}
