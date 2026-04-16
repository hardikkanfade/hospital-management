'use client';

import { useState } from 'react';

export default function PatientForm({ onPatientAdded }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [duplicateFound, setDuplicateFound] = useState(null);
    const [patientId, setPatientId] = useState(null);
    const [biometricStep, setBiometricStep] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setDuplicateFound(null);

        const formData = new FormData(e.target);

        try {
            const res = await fetch('/api/patients', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (data.success) {
                setMessage('Patient record has been successfully created.');
                setPatientId(data.patientId);
                setBiometricStep(true);
                if (onPatientAdded) onPatientAdded();
            } else if (data.warning) {
                setDuplicateFound(data);
            } else {
                setMessage('Error: ' + data.error);
            }
        } catch (err) {
            setMessage('An unexpected error occurred during registration.');
        } finally {
            setLoading(false);
        }
    };

    const handleBiometricRegister = async () => {
        setLoading(true);
        try {
            // MOCK biometric registration
            const res = await fetch('/api/patients/register-biometric', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patientId,
                    credentialId: `cred-${Date.now()}`,
                    publicKey: 'mock-public-key',
                    deviceType: 'Fingerprint Scanner'
                })
            });
            if (res.ok) {
                setMessage('Biometric identification registered successfully!');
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
                {/* Header */}
                <div className="card-header border-0 p-4" style={{ backgroundColor: '#0f172a' }}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="h4 mb-1 text-white fw-900">Patient Intake Portal</h2>
                            <p className="small mb-0 text-secondary fw-700">Clinical Registration System | Ref: REG-2026-V1</p>
                        </div>
                        <span className="badge bg-primary px-3 py-2 rounded-3 fw-800">SECURE LINK</span>
                    </div>
                </div>

                <div className="card-body p-4 p-md-5">
                    {biometricStep ? (
                        <div className="text-center py-5">
                            <div className="mb-4" style={{ fontSize: '60px' }}>🧬</div>
                            <h3 className="text-white fw-900 mb-3">Register Biometric Identity?</h3>
                            <p className="text-secondary mx-auto mb-5" style={{ maxWidth: '500px' }}>
                                To enable <strong>Emergency Access Bypass</strong>, we recommend registering a biometric credential for this patient now. This allows doctors to unlock records during critical events.
                            </p>
                            <div className="d-flex gap-3 justify-content-center">
                                <button className="btn btn-outline-secondary rounded-4 px-4 py-2 fw-800" onClick={() => setBiometricStep(false)}>Skip for now</button>
                                <button className="btn btn-primary rounded-4 px-5 py-2 fw-800 shadow-lg" onClick={handleBiometricRegister} disabled={loading}>
                                    {loading ? 'Initializing Scanner...' : 'Initialize Biometric Scan'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            {duplicateFound && (
                                <div className="alert bg-warning-subtle text-warning border border-warning rounded-4 p-4 mb-5">
                                    <h5 className="fw-900 mb-2">Potential Duplicate Detected</h5>
                                    <p className="mb-3">{duplicateFound.message}</p>
                                    <div className="d-flex gap-2">
                                        <button type="button" className="btn btn-warning btn-sm rounded-3 fw-800" onClick={() => window.location.href=`/patients/${duplicateFound.patient.id}`}>View Existing Record</button>
                                        <button type="button" className="btn btn-outline-warning btn-sm rounded-3 fw-800" onClick={() => setDuplicateFound(null)}>Ignore & Create New</button>
                                    </div>
                                </div>
                            )}

                            {/* I. Primary Identification */}
                            <section className="mb-5">
                                <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                                    I. Primary Identification
                                </h5>
                                <div className="row g-4">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Full Legal Name *</label>
                                        <input name="name" type="text" required className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" placeholder="e.g. Johnathan Doe" />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>ID Type</label>
                                        <select name="nationalIdType" className="form-select bg-dark text-white rounded-3 border-slate-700 py-2">
                                            <option value="Aadhaar">Aadhaar</option>
                                            <option value="Voter ID">Voter ID</option>
                                            <option value="Passport">Passport</option>
                                            <option value="DL">Driving License</option>
                                        </select>
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>National ID No.</label>
                                        <input name="nationalId" type="text" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" placeholder="0000 0000 0000" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Date of Birth</label>
                                        <input name="dob" type="date" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" />
                                    </div>
                                    <div className="col-md-2">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Age</label>
                                        <input name="age" type="number" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Gender</label>
                                        <select name="gender" className="form-select bg-dark text-white rounded-3 border-slate-700 py-2">
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Blood Group</label>
                                        <select name="bloodGroup" className="form-select bg-dark text-white rounded-3 border-slate-700 py-2">
                                            <option value="A+">A+</option><option value="B+">B+</option>
                                            <option value="O+">O+</option><option value="AB+">AB+</option>
                                        </select>
                                    </div>
                                </div>
                            </section>

                            {/* II. Communication */}
                            <section className="mb-5">
                                <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                                    II. Residency & Communication
                                </h5>
                                <div className="row g-4">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Contact Number *</label>
                                        <input name="contact" type="tel" required className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" placeholder="+91" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Email Address</label>
                                        <input name="email" type="email" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" placeholder="patient@cloud.com" />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Street Address</label>
                                        <input name="street" type="text" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>City</label>
                                        <input name="city" type="text" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>State</label>
                                        <input name="state" type="text" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Zip Code</label>
                                        <input name="zip" type="text" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" />
                                    </div>
                                </div>
                            </section>

                            <div className="row g-5">
                                <div className="col-md-6">
                                    <section className="mb-5">
                                        <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                                            III. Clinical Assessment
                                        </h5>
                                        <div className="mb-4">
                                            <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Past Medical Diseases</label>
                                            <textarea name="pastDiseases" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" rows="3"></textarea>
                                        </div>
                                        <div className="mb-4">
                                            <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Chronic Conditions</label>
                                            <div className="p-3 bg-dark border border-slate-700 rounded-3">
                                                {['Diabetes', 'Hypertension', 'Asthma'].map((cond) => (
                                                    <div key={cond} className="form-check">
                                                        <input className="form-check-input" type="checkbox" name={cond.toLowerCase()} id={cond} />
                                                        <label className="form-check-label text-white small" htmlFor={cond}>{cond}</label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </section>
                                </div>
                                <div className="col-md-6">
                                    <section className="mb-5">
                                        <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                                            IV. Medications & Allergies
                                        </h5>
                                        <div className="mb-4">
                                            <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Known Allergies</label>
                                            <textarea name="allergies" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" rows="3" placeholder="List all drug/food allergies..."></textarea>
                                        </div>
                                        <div className="mb-4">
                                            <label className="form-label small fw-900 text-info uppercase" style={{ letterSpacing: '1px' }}>Current Medications</label>
                                            <textarea name="medications" className="form-control bg-dark text-white rounded-3 border-slate-700 py-2" rows="3"></textarea>
                                        </div>
                                    </section>
                                </div>
                            </div>

                            <div className="d-flex justify-content-end pt-4 border-top border-secondary">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn btn-primary btn-lg px-5 py-3 rounded-4 fw-900 shadow-lg"
                                >
                                    {loading ? (
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                    ) : 'Register Patient Node'}
                                </button>
                            </div>

                            {message && (
                                <div className={`alert mt-4 text-center rounded-4 fw-800 border-0 bg-success-subtle text-success`}>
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