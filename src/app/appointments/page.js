'use client';

import { useState, useEffect } from 'react';
import AppointmentList from '@/components/AppointmentList';

export default function AppointmentPage() {
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState('');
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const res = await fetch('/api/patients');
            const data = await res.json();
            setPatients(data);
        } catch (err) {
            console.error('Failed to fetch patients');
        } finally {
            setFetching(false);
        }
    };

    const filteredPatients = patients.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        setSearchTerm('');
    };

    const handleAppointmentSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return;

        setLoading(true);
        setMessage('');

        const formData = new FormData(e.target);
        const appointmentData = {
            patientId: selectedPatient.id,
            patientName: selectedPatient.name,
            date: formData.get('date'),
            time: formData.get('time'),
            doctor: formData.get('doctor'),
            purpose: formData.get('purpose'),
        };

        try {
            const res = await fetch('/api/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appointmentData),
            });
            const data = await res.json();
            if (data.success) {
                setMessage('Appointment scheduled successfully!');
                e.target.reset();
                setSelectedPatient(null);
                setRefreshTrigger(prev => prev + 1);
            } else {
                setMessage('Error: ' + data.error);
            }
        } catch (err) {
            setMessage('Failed to schedule appointment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="card shadow-sm border-0 mb-5">
                        <div className="card-header bg-indigo-600 text-white p-4" style={{ backgroundColor: '#6366f1' }}>
                            <h2 className="h4 mb-1">Appointment Management</h2>
                            <p className="small mb-0 opacity-75">Schedule and manage patient visits</p>
                        </div>

                        <div className="card-body p-4 p-md-5">
                            {/* Step 1: Patient Selection */}
                            <section className="mb-5">
                                <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                    I. Select Patient
                                </h5>

                                {!selectedPatient ? (
                                    <div className="position-relative">
                                        <input
                                            type="text"
                                            className="form-control form-control-lg mb-2"
                                            placeholder="Search by name or ID..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                        {searchTerm && (
                                            <div className="list-group position-absolute w-100 shadow-sm z-3">
                                                {filteredPatients.slice(0, 5).map(p => (
                                                    <button
                                                        key={p.id}
                                                        className="list-group-item list-group-item-action text-start"
                                                        onClick={() => handlePatientSelect(p)}
                                                    >
                                                        <div className="fw-bold">{p.name}</div>
                                                        <div className="small text-muted">ID: {p.id.split('-')[0]} | Contact: {p.contact}</div>
                                                    </button>
                                                ))}
                                                {filteredPatients.length === 0 && (
                                                    <div className="list-group-item text-muted">No patients found</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="alert alert-light border d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="fw-bold text-indigo-600">{selectedPatient.name}</div>
                                            <div className="small text-muted">
                                                ID: {selectedPatient.id} | Age: {selectedPatient.age || 'N/A'} | Contact: {selectedPatient.contact}
                                            </div>
                                        </div>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => setSelectedPatient(null)}>Change Patient</button>
                                    </div>
                                )}
                            </section>

                            {/* Step 2: Appointment Details */}
                            {selectedPatient && (
                                <form onSubmit={handleAppointmentSubmit} className="animate-fade-in">
                                    <section className="mb-5">
                                        <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                            II. Appointment Details
                                        </h5>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-muted">Date *</label>
                                                <input name="date" type="date" required className="form-control" />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-muted">Time *</label>
                                                <input name="time" type="time" required className="form-control" />
                                            </div>
                                            <div className="col-md-12">
                                                <label className="form-label small fw-bold text-muted">Consulting Doctor *</label>
                                                <input name="doctor" type="text" required className="form-control" placeholder="Dr. Name" />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label small fw-bold text-muted">Purpose of Visit / Notes</label>
                                                <textarea name="purpose" className="form-control" rows="3" placeholder="e.g. Regular checkup, follow-up on test results..."></textarea>
                                            </div>
                                        </div>
                                    </section>

                                    <div className="d-flex justify-content-end pt-4 border-top">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="btn btn-dark btn-lg px-5 py-2 fw-bold"
                                            style={{ backgroundColor: '#0f172a' }}
                                        >
                                            {loading ? (
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                            ) : 'Schedule Appointment'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {message && (
                                <div className={`alert mt-4 text-center ${message.includes('Error') ? 'alert-danger' : 'alert-success'}`}>
                                    {message}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4 p-md-5">
                            <AppointmentList refreshTrigger={refreshTrigger} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
