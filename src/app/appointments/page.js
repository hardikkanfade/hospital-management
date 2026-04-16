'use client';

import { useState, useEffect } from 'react';
import AppointmentList from '@/components/AppointmentList';

export default function AppointmentPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [patientResults, setPatientResults] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);
    const [message, setMessage] = useState('');
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Fetch doctors once
    useEffect(() => {
        fetch('/api/doctors').then(res => res.json()).then(setDoctors);
    }, []);

    // Debounced patient search
    useEffect(() => {
        if (searchTerm.length < 2) {
            setPatientResults([]);
            return;
        }
        setSearching(true);
        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(`/api/patients?search=${searchTerm}`);
                const data = await res.json();
                setPatientResults(data);
            } catch (err) {
                console.error('Search failed');
            } finally {
                setSearching(false);
            }
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    const handleAppointmentSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient) return;

        setLoading(true);
        setMessage('');

        const formData = new FormData(e.target);
        const appointmentData = {
            patientId: selectedPatient.id,
            date: formData.get('date'),
            time: formData.get('time'),
            doctorId: formData.get('doctorId'),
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
        <div className="container-fluid animate-slide-up">
            <div className="mb-4">
                <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>CLINICAL SCHEDULING</span>
                <h1 className="h2 fw-900 m-0 text-white">Resource Allocation</h1>
            </div>

            <div className="row g-4 justify-content-center">
                <div className="col-lg-12">
                    <div className="card shadow-lg border-0 mb-5" style={{ backgroundColor: '#1e293b' }}>
                        <div className="card-header border-0 p-4" style={{ backgroundColor: '#0f172a' }}>
                            <h2 className="h4 mb-1 text-white fw-900">Encounter Registration</h2>
                            <p className="small mb-0 text-secondary fw-700">Link verified patient nodes with clinical consultants</p>
                        </div>

                        <div className="card-body p-4 p-md-5">
                            <section className="mb-5">
                                <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                    I. Identify Target Node
                                </h5>

                                {!selectedPatient ? (
                                    <div className="position-relative">
                                        <div className="d-flex gap-3">
                                            <input
                                                type="text"
                                                className="form-control form-control-lg bg-dark border-secondary text-white rounded-4 flex-grow-1"
                                                placeholder="Search by Name, System ID, or National ID..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                            {searching && (
                                                <div className="spinner-border text-primary align-self-center"></div>
                                            )}
                                        </div>
                                        {searchTerm.length >= 2 && patientResults.length > 0 && (
                                            <div className="list-group position-absolute w-100 shadow-lg z-3 mt-2 rounded-4 overflow-hidden border border-secondary" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                                {patientResults.map(p => (
                                                    <button
                                                        key={p.id}
                                                        className="list-group-item list-group-item-action bg-dark border-secondary text-white p-3 hover:bg-slate-800"
                                                        onClick={() => setSelectedPatient(p)}
                                                    >
                                                        <div className="fw-800">{p.name}</div>
                                                        <div className="small text-secondary">
                                                            ID: {p.id.slice(0, 8)} | Contact: {p.contact}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                        {searchTerm.length >= 2 && patientResults.length === 0 && !searching && (
                                            <div className="list-group mt-2">
                                                <div className="list-group-item bg-dark border-secondary text-secondary p-3 text-center">No verified nodes found</div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="p-4 rounded-4 d-flex justify-content-between align-items-center border border-primary border-2" style={{ backgroundColor: '#1e1b4b' }}>
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>👤</div>
                                            <div>
                                                <div className="fw-900 text-primary h5 mb-0">{selectedPatient.name}</div>
                                                <div className="small text-secondary fw-700">Verified System ID: #{selectedPatient.id.slice(0, 8)}</div>
                                            </div>
                                        </div>
                                        <button className="btn btn-sm btn-outline-danger rounded-3 fw-800" onClick={() => setSelectedPatient(null)}>Release Node</button>
                                    </div>
                                )}
                            </section>

                            {selectedPatient && (
                                <form onSubmit={handleAppointmentSubmit} className="animate-slide-up">
                                    <section className="mb-5">
                                        <h5 className="text-uppercase fw-black text-secondary border-bottom border-secondary pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                                            II. Allocation Details
                                        </h5>
                                        <div className="row g-4">
                                            <div className="col-md-6">
                                                <label className="form-label small fw-800 text-secondary">CONSULTATION DATE</label>
                                                <input name="date" type="date" required className="form-control bg-dark border-secondary text-white rounded-3 shadow-sm" />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label small fw-800 text-secondary">TIME SLOT (24H)</label>
                                                <input name="time" type="time" required className="form-control bg-dark border-secondary text-white rounded-3 shadow-sm" />
                                            </div>
                                            <div className="col-md-12">
                                                <label className="form-label small fw-800 text-secondary">CLINICAL CONSULTANT</label>
                                                <select name="doctorId" required className="form-select bg-dark border-secondary text-white rounded-3">
                                                    <option value="">Select an available professional...</option>
                                                    {doctors.map(d => (
                                                        <option key={d.id} value={d.id}>
                                                            {d.name} — {d.specialization}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label small fw-800 text-secondary">CLINICAL PURPOSE / NOTES</label>
                                                <textarea name="purpose" className="form-control bg-dark border-secondary text-white rounded-3" rows="3" placeholder="Symptoms or referral reason..."></textarea>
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
                                            ) : 'Initialize Encounter'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {message && (
                                <div className={`alert mt-4 text-center rounded-4 fw-800 border-0 ${message.includes('Error') ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'}`}>
                                    {message}
                                </div>
                            )}
                        </div>
                    </div>

                    <AppointmentList refreshTrigger={refreshTrigger} />
                </div>
            </div>

            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .hover-bg-slate-800:hover { background-color: #1e293b !important; }
            `}</style>
        </div>
    );
}
