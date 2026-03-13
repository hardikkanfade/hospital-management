'use client';

import { useState } from 'react';

export default function PatientForm({ onPatientAdded }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const formData = new FormData(e.target);

        try {
            const res = await fetch('/api/patients', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (data.success) {
                setMessage('Patient record has been successfully created.');
                e.target.reset();
                if (onPatientAdded) onPatientAdded();
            } else {
                setMessage('Error: ' + data.error);
            }
        } catch (err) {
            setMessage('An unexpected error occurred during registration.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="card shadow-sm border-0 mx-auto" style={{ maxWidth: '900px' }}>
                {/* Header */}
                <div className="card-header bg-dark text-white p-4">
                    <h2 className="h4 mb-1">Patient Intake Portal</h2>
                    <p className="small mb-0 opacity-75">Clinical Registration System | Ref: REG-2026-V1</p>
                </div>

                <div className="card-body p-4 p-md-5">
                    <form onSubmit={handleSubmit}>

                        {/* I. Primary Identification */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                I. Primary Identification
                            </h5>
                            <div className="row g-3">
                                <div className="col-md-8">
                                    <label className="form-label small fw-bold text-muted">Full Legal Name *</label>
                                    <input name="name" type="text" required className="form-control form-control-lg" placeholder="e.g. Johnathan Doe" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">National ID / Aadhaar</label>
                                    <input name="nationalId" type="text" className="form-control form-control-lg" placeholder="0000 0000 0000" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">Date of Birth</label>
                                    <input name="dob" type="date" className="form-control" />
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label small fw-bold text-muted">Age</label>
                                    <input name="age" type="number" className="form-control" placeholder="Yrs" />
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label small fw-bold text-muted">Gender</label>
                                    <select name="gender" className="form-select">
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label small fw-bold text-muted">Blood Group</label>
                                    <select name="bloodGroup" className="form-select">
                                        <option value="">Select</option>
                                        <option value="A+">A+</option><option value="A-">A-</option>
                                        <option value="B+">B+</option><option value="B-">B-</option>
                                        <option value="O+">O+</option><option value="O-">O-</option>
                                        <option value="AB+">AB+</option><option value="AB-">AB-</option>
                                    </select>
                                </div>
                                <div className="col-12 mt-3">
                                    <label className="form-label small fw-bold text-muted">Identification Photograph</label>
                                    <input name="photo" type="file" accept="image/*" className="form-control" />
                                </div>
                            </div>
                        </section>

                        {/* II. Communication */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                II. Communication & Residency
                            </h5>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Primary Contact Number *</label>
                                    <input name="contact" type="tel" required className="form-control" placeholder="+91" />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Email Address</label>
                                    <input name="email" type="email" className="form-control" placeholder="patient@healthcare.com" />
                                </div>
                                <div className="col-12">
                                    <label className="form-label small fw-bold text-muted">Residential Street Address</label>
                                    <input name="street" type="text" className="form-control" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">City</label>
                                    <input name="city" type="text" className="form-control" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">State</label>
                                    <input name="state" type="text" className="form-control" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">ZIP / PIN</label>
                                    <input name="zip" type="text" className="form-control" />
                                </div>
                            </div>
                        </section>

                        {/* III. Emergency Correspondence */}
                        <div className="bg-light p-4 rounded mb-5 border">
                            <h6 className="fw-bold mb-3">III. Emergency Correspondence</h6>
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label className="form-label small text-muted">Legal Name</label>
                                    <input name="emergencyName" type="text" className="form-control bg-white" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small text-muted">Relationship</label>
                                    <input name="emergencyRelation" type="text" className="form-control bg-white" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small text-muted">Contact Number</label>
                                    <input name="emergencyPhone" type="tel" className="form-control bg-white" />
                                </div>
                            </div>
                        </div>

                        {/* IV. Medical History */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                IV. Clinical History & Assessment
                            </h5>
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Prior Medical Conditions</label>
                                        <textarea name="pastDiseases" className="form-control" rows="3"></textarea>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Chronic Conditions</label>
                                        <div className="p-3 border rounded bg-white">
                                            {['Diabetes', 'Hypertension', 'Asthma'].map((cond) => (
                                                <div key={cond} className="form-check">
                                                    <input className="form-check-input" type="checkbox" name={cond.toLowerCase()} id={cond} />
                                                    <label className="form-check-label small" htmlFor={cond}>{cond}</label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Allergies</label>
                                        <textarea name="allergies" className="form-control" rows="3" placeholder="Specify 'None' if applicable"></textarea>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Current Medications</label>
                                        <textarea name="medications" className="form-control" rows="3"></textarea>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* V. Artifacts */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                V. Document Annex
                            </h5>
                            <div className="border border-2 border-dashed rounded p-5 text-center bg-light">
                                <input name="testResults" type="file" multiple accept=".pdf,.jpeg,.jpg" className="form-control d-none" id="fileUpload" />
                                <label htmlFor="fileUpload" className="cursor-pointer">
                                    <p className="mb-1 fw-bold">Click to upload clinical reports</p>
                                    <p className="small text-muted mb-0">PDF, JPEG (Max 10MB per file)</p>
                                </label>
                            </div>
                        </section>

                        {/* Actions */}
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-4 border-top">
                            <p className="small text-muted mb-3 mb-md-0">
                                🛡️ Data handled per HIPAA protection standards.
                            </p>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-dark btn-lg px-5 py-2 fw-bold"
                            >
                                {loading ? (
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                ) : 'Finalize Registration'}
                            </button>
                        </div>

                        {message && (
                            <div className={`alert mt-4 text-center ${message.includes('Error') ? 'alert-danger' : 'alert-success'}`}>
                                {message}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}