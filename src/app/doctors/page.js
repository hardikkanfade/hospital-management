'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function DoctorDirectoryPage() {
    const { data: session } = useSession();
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/doctors');
            const data = await res.json();
            if (res.ok) setDoctors(data);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const filteredDoctors = doctors.filter(d => 
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="text-center py-20 text-secondary fw-800 animate-pulse">Scanning clinical network...</div>;

    return (
        <div className="animate-slide-up">
            <div className="d-flex justify-content-between align-items-center mb-5">
                <div>
                    <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>HUMAN RESOURCES</span>
                    <h1 className="h2 fw-900 m-0 text-white">Clinical Consultant Registry</h1>
                </div>
                {['hospital_admin', 'super_admin'].includes(session?.user?.role) && (
                    <a href="/add-doctor" className="btn btn-primary rounded-4 px-4 py-2 fw-800">+ Enroll New Staff</a>
                )}
            </div>

            <div className="card shadow-lg border-0 mb-5 rounded-4 overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                <div className="card-body p-4">
                    <input 
                        type="text" 
                        placeholder="Search by consultant name or specialization..." 
                        className="form-control bg-dark border-secondary text-white rounded-3 py-3 px-4"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="row g-4">
                {filteredDoctors.map(doctor => (
                    <div key={doctor.id} className="col-md-6 col-lg-4">
                        <div className="card h-100 border-0 rounded-4 shadow-sm overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                            <div className="p-4">
                                <div className="d-flex gap-3 mb-4">
                                    <div className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center" style={{ width: '60px', height: '60px', fontSize: '24px' }}>
                                        🩺
                                    </div>
                                    <div className="flex-grow-1 overflow-hidden">
                                        <h4 className="text-white fw-900 m-0 text-truncate">{doctor.name}</h4>
                                        <div className="badge bg-primary-subtle text-primary border border-primary px-3 mt-1">{doctor.specialization}</div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="d-flex justify-content-between p-2 rounded-3 bg-dark border border-secondary">
                                        <span className="text-secondary small fw-800 uppercase" style={{ fontSize: '10px' }}>License</span>
                                        <span className="text-white fw-700 small">{doctor.license_number}</span>
                                    </div>
                                    <div className="d-flex justify-content-between p-2 rounded-3 bg-dark border border-secondary">
                                        <span className="text-secondary small fw-800 uppercase" style={{ fontSize: '10px' }}>Clinical Exp</span>
                                        <span className="text-white fw-700 small">{doctor.experience} Yrs</span>
                                    </div>
                                    <div className="d-flex justify-content-between p-2 rounded-3 bg-dark border border-secondary">
                                        <span className="text-secondary small fw-800 uppercase" style={{ fontSize: '10px' }}>Contact</span>
                                        <span className="text-white fw-700 small">{doctor.contact}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer border-0 p-3" style={{ backgroundColor: '#0f172a' }}>
                                <button className="btn btn-outline-info w-100 rounded-3 py-2 fw-800 text-uppercase tracking-widest small">
                                    View Performance Metrics
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredDoctors.length === 0 && (
                <div className="text-center py-20 text-secondary fw-800 bg-dark rounded-4 border border-dashed border-secondary">
                    <div className="display-4 mb-3">🔍</div>
                    <div>No clinical consultants match your search criteria</div>
                </div>
            )}

            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            `}</style>
        </div>
    );
}
