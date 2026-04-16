'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function EmergencyAccessPage() {
    const { data: session } = useSession();
    const [step, setStep] = useState(1);
    const [nationalId, setNationalId] = useState('');
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [emergencyType, setEmergencyType] = useState('');
    const [clinicalReason, setClinicalReason] = useState('');
    const [patientVerified, setPatientVerified] = useState(false);
    const [doctorVerified, setDoctorVerified] = useState(false);
    const [fullRecord, setFullRecord] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/patients/lookup?national_id=${nationalId}`);
            const data = await res.json();
            if (res.ok) {
                setPatient(data);
                setStep(2);
            } else {
                setError(data.error || 'Patient not found');
            }
        } catch (err) {
            setError('Connection error');
        } finally {
            setLoading(false);
        }
    };

    const handlePatientBiometric = async () => {
        // MOCK BIOMETRIC FOR DEMO
        setLoading(true);
        setTimeout(() => {
            setPatientVerified(true);
            setLoading(false);
        }, 1500);
    };

    const handleDoctorBiometric = async () => {
        // MOCK BIOMETRIC FOR DEMO
        setLoading(true);
        setTimeout(() => {
            setDoctorVerified(true);
            setLoading(false);
        }, 1500);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/emergency-access', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patientId: patient.id,
                    emergencyType,
                    clinicalReason,
                    patientVerified,
                    doctorVerified,
                    nationalIdUsed: nationalId
                })
            });
            const data = await res.json();
            if (res.ok) {
                setFullRecord(data.patient);
                setStep(3);
            } else {
                setError(data.error || 'Access denied');
            }
        } catch (err) {
            setError('Submission failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-slide-up">
            <div className="d-flex align-items-center gap-3 mb-4">
                <span className="badge bg-danger rounded-pill px-3 py-2" style={{ letterSpacing: '2px', fontWeight: '900' }}>
                    EMERGENCY
                </span>
                <h1 className="h2 fw-900 m-0">Critical Access Bypass</h1>
            </div>

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden" style={{ backgroundColor: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="card-body p-5">
                    
                    {step === 1 && (
                        <div className="text-center">
                            <h3 className="fw-800 text-white mb-4">Step 1: Patient Identification</h3>
                            <p className="text-secondary mb-4">Scan or enter the patient's National ID (Aadhaar) to initialize emergency data unlock.</p>
                            <form onSubmit={handleSearch} className="mx-auto" style={{ maxWidth: '500px' }}>
                                <div className="input-group input-group-lg mb-3">
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark border-secondary text-white rounded-start-4" 
                                        placeholder="Enter Aadhaar Number" 
                                        value={nationalId}
                                        onChange={(e) => setNationalId(e.target.value)}
                                        required
                                    />
                                    <button className="btn btn-primary px-4 rounded-end-4 fw-800" type="submit" disabled={loading}>
                                        {loading ? 'Searching...' : 'Find Patient'}
                                    </button>
                                </div>
                                {error && <p className="text-danger small fw-700">{error}</p>}
                            </form>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="row g-5">
                            <div className="col-md-5">
                                <div className="p-4 rounded-4" style={{ backgroundColor: '#0f172a' }}>
                                    <h5 className="text-secondary fw-800 mb-4" style={{ letterSpacing: '1px' }}>PATIENT FOUND</h5>
                                    <h2 className="text-white fw-900 mb-2">{patient.name}</h2>
                                    <div className="d-flex gap-4 mt-4 text-secondary">
                                        <div>
                                            <p className="small mb-0">AGE</p>
                                            <p className="fw-800 text-white">{patient.age} Yrs</p>
                                        </div>
                                        <div>
                                            <p className="small mb-0">BLOOD</p>
                                            <p className="fw-800 text-danger">{patient.blood_group}</p>
                                        </div>
                                    </div>
                                    <hr className="my-4 border-secondary opacity-25" />
                                    <div className="alert alert-warning border-0 rounded-3 small">
                                        <strong>Privacy Notice:</strong> Sensitive history and contact details remain locked until dual biometric verification is complete.
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-7">
                                <h3 className="fw-800 text-white mb-4">Step 2: Dual Verification</h3>
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="form-label text-secondary fw-800 small">EMERGENCY TYPE</label>
                                        <select 
                                            className="form-select bg-dark border-secondary text-white rounded-3" 
                                            required
                                            value={emergencyType}
                                            onChange={(e) => setEmergencyType(e.target.value)}
                                        >
                                            <option value="">Select Event Type...</option>
                                            <option value="Trauma">Trauma / Accident</option>
                                            <option value="Cardiac Event">Cardiac Event</option>
                                            <option value="Overdose">Overdose</option>
                                            <option value="Seizure">Seizure</option>
                                            <option value="Unknown/Other">Unknown / Other</option>
                                        </select>
                                    </div>
                                    
                                    <div className="mb-4">
                                        <label className="form-label text-secondary fw-800 small">CLINICAL REASON (Min 30 chars)</label>
                                        <textarea 
                                            className="form-control bg-dark border-secondary text-white rounded-3" 
                                            rows="3" 
                                            placeholder="Explain the clinical urgency for this bypass..."
                                            required
                                            minLength={30}
                                            value={clinicalReason}
                                            onChange={(e) => setClinicalReason(e.target.value)}
                                        ></textarea>
                                    </div>

                                    <div className="row g-3 mb-5">
                                        <div className="col-6">
                                            <button 
                                                type="button" 
                                                onClick={handlePatientBiometric}
                                                className={`btn w-100 py-3 rounded-3 fw-800 transition-all ${patientVerified ? 'btn-success' : 'btn-outline-primary border-2'}`}
                                            >
                                                {patientVerified ? '✅ Patient Verified' : 'Scan Patient Fingerprint'}
                                            </button>
                                        </div>
                                        <div className="col-6">
                                            <button 
                                                type="button" 
                                                onClick={handleDoctorBiometric}
                                                className={`btn w-100 py-3 rounded-3 fw-800 transition-all ${doctorVerified ? 'btn-success' : 'btn-outline-primary border-2'}`}
                                            >
                                                {doctorVerified ? '✅ Doctor Verified' : 'Scan Your Fingerprint'}
                                            </button>
                                        </div>
                                    </div>

                                    <button 
                                        type="submit" 
                                        className="btn btn-primary w-100 py-3 rounded-4 fw-900 shadow-lg"
                                        disabled={loading || !patientVerified || !doctorVerified || clinicalReason.length < 30}
                                    >
                                        {loading ? 'Decrypting Security Layers...' : 'SUBMIT & UNLOCK RECORDS'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {step === 3 && fullRecord && (
                        <div>
                            <div className="alert alert-success border-0 rounded-4 p-4 mb-5 d-flex align-items-center gap-3">
                                <span style={{ fontSize: '30px' }}>🔐</span>
                                <div>
                                    <h4 className="fw-800 mb-1">Emergency Decryption Successful</h4>
                                    <p className="mb-0 opacity-75">All medical records have been unlocked. This session is being logged and reviewed by the compliance office.</p>
                                </div>
                            </div>

                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div className="p-4 rounded-4 h-100" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                                        <h6 className="text-secondary fw-800 mb-3">CLINICAL HISTORY</h6>
                                        <p className="text-white mb-1"><strong className="text-secondary mr-2">Past Diseases:</strong> {fullRecord.past_diseases || 'None reported'}</p>
                                        <p className="text-white mb-1"><strong className="text-secondary mr-2">Allergies:</strong> <span className="text-danger fw-700">{fullRecord.allergies || 'None'}</span></p>
                                        <p className="text-white mb-1"><strong className="text-secondary mr-2">Medications:</strong> {fullRecord.medications || 'None'}</p>
                                        <div className="mt-3 d-flex gap-2">
                                            {fullRecord.diabetes && <span className="badge bg-danger-subtle text-danger border border-danger">Diabetes</span>}
                                            {fullRecord.hypertension && <span className="badge bg-danger-subtle text-danger border border-danger">Hypertension</span>}
                                            {fullRecord.asthma && <span className="badge bg-danger-subtle text-danger border border-danger">Asthma</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="p-4 rounded-4 h-100" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                                        <h6 className="text-secondary fw-800 mb-3">EMERGENCY CONTACTS</h6>
                                        <div className="mb-3">
                                            <p className="text-white fw-800 mb-0">{fullRecord.emergency_name}</p>
                                            <p className="text-secondary small mb-1">{fullRecord.emergency_relation}</p>
                                            <p className="text-primary fw-900" style={{ fontSize: '18px' }}>{fullRecord.emergency_phone}</p>
                                        </div>
                                        <div>
                                            <p className="text-secondary small mb-0">Patient's Primary Contact</p>
                                            <p className="text-white fw-700">{fullRecord.contact}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-5 text-center">
                                <button className="btn btn-outline-secondary rounded-4 px-5 py-2 fw-800" onClick={() => window.location.reload()}>
                                    End Session
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .transition-all { transition: all 0.3s ease; }
            `}</style>
        </div>
    );
}
