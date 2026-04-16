'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function SuperAdminPage() {
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    // New Hospital State
    const [hName, setHName] = useState('');
    const [hCity, setHCity] = useState('');
    const [aName, setAName] = useState('');
    const [aEmail, setAEmail] = useState('');
    const [aPass, setAPass] = useState('');

    const fetchHospitals = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/super-admin/hospitals');
            const data = await res.json();
            if (res.ok) setHospitals(data);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHospitals();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/super-admin/hospitals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hospital: { name: hName, city: hCity },
                    admin: { name: aName, email: aEmail, password: aPass }
                })
            });
            if (res.ok) {
                setShowForm(false);
                fetchHospitals();
            }
        } catch (err) {
            console.error('Create error:', err);
        }
    };

    if (loading) return <div className="text-center py-10 text-secondary fw-800">Bootstrapping global metrics...</div>;

    return (
        <div className="animate-slide-up">
            <div className="d-flex justify-content-between align-items-center mb-5">
                <div>
                    <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>GLOBAL ADMINISTRATION</span>
                    <h1 className="h2 fw-900 m-0 text-white">Network Sovereignty</h1>
                </div>
                <button 
                    className="btn btn-primary rounded-4 px-4 py-2 fw-800"
                    onClick={() => setShowForm(true)}
                >
                    + Register New Hospital
                </button>
            </div>

            {showForm && (
                <div className="card border-0 rounded-4 mb-5 shadow-lg overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                    <div className="card-header border-0 p-4" style={{ backgroundColor: '#0f172a' }}>
                        <h5 className="text-white fw-900 m-0">Onboard New Node</h5>
                    </div>
                    <form onSubmit={handleCreate} className="card-body p-4">
                        <div className="row g-4">
                            <div className="col-md-6">
                                <label className="form-label text-secondary fw-800 small">HOSPITAL NAME</label>
                                <input type="text" className="form-control bg-dark border-secondary text-white rounded-3" value={hName} onChange={e => setHName(e.target.value)} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label text-secondary fw-800 small">CITY</label>
                                <input type="text" className="form-control bg-dark border-secondary text-white rounded-3" value={hCity} onChange={e => setHCity(e.target.value)} required />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label text-secondary fw-800 small">ADMIN NAME</label>
                                <input type="text" className="form-control bg-dark border-secondary text-white rounded-3" value={aName} onChange={e => setAName(e.target.value)} required />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label text-secondary fw-800 small">ADMIN EMAIL</label>
                                <input type="email" className="form-control bg-dark border-secondary text-white rounded-3" value={aEmail} onChange={e => setAEmail(e.target.value)} required />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label text-secondary fw-800 small">ADMIN PASSWORD</label>
                                <input type="password" placeholder="••••••••" className="form-control bg-dark border-secondary text-white rounded-3" value={aPass} onChange={e => setAPass(e.target.value)} required />
                            </div>
                        </div>
                        <div className="mt-4 d-flex gap-3 justify-content-end">
                            <button type="button" className="btn btn-outline-secondary rounded-3 px-4 fw-800" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary rounded-3 px-4 fw-800">initialize Hospital Node</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="row g-4">
                {hospitals.map(h => {
                    const occ = h.total_beds > 0 ? Math.round((h.occupied_beds / h.total_beds) * 100) : 0;
                    return (
                        <div key={h.id} className="col-md-6 col-lg-4">
                            <div className="card h-100 border-0 rounded-4 shadow-sm overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                                <div className="p-4" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <h4 className="text-white fw-900 m-0">{h.name}</h4>
                                        <span className="badge bg-primary-subtle text-primary border border-primary px-3">{h.city}</span>
                                    </div>
                                    <div className="row g-3">
                                        <div className="col-5">
                                            <p className="small text-secondary fw-800 mb-0">PATIENTS</p>
                                            <p className="text-white fw-900 h5">{h.patient_count}</p>
                                        </div>
                                        <div className="col-7">
                                            <p className="small text-secondary fw-800 mb-0">APPOINTMENTS (MTD)</p>
                                            <p className="text-white fw-900 h5">{h.recent_appointments}</p>
                                        </div>
                                        <div className="col-12">
                                            <p className="small text-secondary fw-800 mb-2">BED OCCUPANCY</p>
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="progress flex-grow-1" style={{ height: '6px', backgroundColor: '#334155' }}>
                                                    <div className="progress-bar bg-info" style={{ width: `${occ}%` }}></div>
                                                </div>
                                                <span className="small text-white fw-900">{occ}%</span>
                                            </div>
                                            <p className="small text-secondary mt-1 m-0">{h.occupied_beds} / {h.total_beds} beds in use</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-footer border-0 p-3" style={{ backgroundColor: '#0f172a' }}>
                                    <button className="btn btn-dark w-100 rounded-3 py-2 fw-800 border-secondary hover-primary">
                                        View Hospital Intelligence
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .hover-primary:hover { border-color: #6366f1 !important; color: #6366f1 !important; }
            `}</style>
        </div>
    );
}
