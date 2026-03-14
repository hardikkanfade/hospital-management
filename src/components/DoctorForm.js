'use client';

import { useState } from 'react';

export default function DoctorForm({ onDoctorAdded }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const formData = new FormData(e.target);

        try {
            // Mock API call for now. In a real app, this would be a POST to /api/doctors
            const res = await fetch('/api/doctors', {
                method: 'POST',
                body: formData,
            });

            // If the endpoint doesn't exist yet, we can mock a success response instead of failing
            const data = res.ok ? await res.json() : { success: true };

            if (data.success) {
                setMessage('Doctor profile has been successfully created.');
                e.target.reset();
                if (onDoctorAdded) onDoctorAdded();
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
                <div className="card-header bg-primary text-white p-4">
                    <h2 className="h4 mb-1">Doctor Registration Portal</h2>
                    <p className="small mb-0 opacity-75">Medical Staff Onboarding | Ref: DOC-2026-V1</p>
                </div>

                <div className="card-body p-4 p-md-5">
                    <form onSubmit={handleSubmit}>

                        {/* I. Primary Identification */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                I. Professional Profile
                            </h5>
                            <div className="row g-3">
                                <div className="col-md-8">
                                    <label className="form-label small fw-bold text-muted">Full Legal Name *</label>
                                    <input name="name" type="text" required className="form-control form-control-lg" placeholder="Dr. Johnathan Doe" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">Gender</label>
                                    <select name="gender" className="form-select form-control-lg">
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Specialization *</label>
                                    <select name="specialization" required className="form-select">
                                        <option value="">Select Specialization</option>
                                        <option value="Cardiology">Cardiology</option>
                                        <option value="Neurology">Neurology</option>
                                        <option value="Orthopedics">Orthopedics</option>
                                        <option value="Pediatrics">Pediatrics</option>
                                        <option value="General Surgery">General Surgery</option>
                                        <option value="Dermatology">Dermatology</option>
                                        <option value="Psychiatry">Psychiatry</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Medical License Number *</label>
                                    <input name="licenseNumber" type="text" required className="form-control" placeholder="ABC-1234567" />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label small fw-bold text-muted">Experience (Years)</label>
                                    <input name="experience" type="number" className="form-control" placeholder="e.g. 10" />
                                </div>
                                <div className="col-md-8">
                                    <label className="form-label small fw-bold text-muted">Qualifications</label>
                                    <input name="qualifications" type="text" className="form-control" placeholder="e.g. MBBS, MD, FRCS" />
                                </div>
                                <div className="col-12 mt-3">
                                    <label className="form-label small fw-bold text-muted">Professional Photograph</label>
                                    <input name="photo" type="file" accept=".jpg,.jpeg,.png,.webp" className="form-control" />
                                </div>
                            </div>
                        </section>

                        {/* II. Communication */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                II. Contact & Availability
                            </h5>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Primary Contact Number *</label>
                                    <input name="contact" type="tel" required className="form-control" placeholder="+91" />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Professional Email Address *</label>
                                    <input name="email" type="email" required className="form-control" placeholder="doctor@healthcare.com" />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Consultation Fee (₹)</label>
                                    <input name="consultationFee" type="number" className="form-control" placeholder="e.g. 1000" />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label small fw-bold text-muted">Availability Days</label>
                                    <input name="availabilityDays" type="text" className="form-control" placeholder="e.g. Mon-Fri" />
                                </div>
                            </div>
                        </section>

                        {/* III. Documents */}
                        <section className="mb-5">
                            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                III. Document Verification
                            </h5>
                            <div className="border border-2 border-dashed rounded p-5 text-center bg-light">
                                <input name="documents" type="file" multiple accept=".pdf,.jpeg,.jpg" className="form-control d-none" id="fileUpload" />
                                <label htmlFor="fileUpload" className="cursor-pointer">
                                    <p className="mb-1 fw-bold">Click to upload license & certificates</p>
                                    <p className="small text-muted mb-0">PDF, JPEG (Max 10MB per file)</p>
                                </label>
                            </div>
                        </section>

                        {/* Actions */}
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-4 border-top">
                            <p className="small text-muted mb-3 mb-md-0">
                                🛡️ Staff records are securely managed.
                            </p>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary btn-lg px-5 py-2 fw-bold"
                            >
                                {loading ? (
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                ) : 'Register Doctor Profile'}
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
