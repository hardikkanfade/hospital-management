'use client';

import { useState, useEffect } from 'react';
import PatientList from '@/components/PatientList';

export default function PatientsPage() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchPatients = async (query = '') => {
        setLoading(true);
        try {
            const res = await fetch(`/api/patients?search=${query}`);
            const data = await res.json();
            setPatients(data);
        } catch (err) {
            console.error('Failed to fetch patients');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchPatients(search);
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [search]);

    return (
        <main className="animate-slide-up py-4">
             <div className="mb-4">
                <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>CLINICAL REGISTRY</span>
                <h1 className="h2 fw-900 m-0 text-white">Patient Directory</h1>
            </div>

            <div className="card shadow-2xl border-0 mb-5 overflow-hidden" style={{ backgroundColor: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div className="card-body p-4">
                    <div className="position-relative d-flex align-items-center">
                        <span className="position-absolute ms-3 text-secondary" style={{ fontSize: '1.2rem' }}>🔍</span>
                        <input
                            type="text"
                            placeholder="Unlock records by Name, System ID, or National ID (Aadhaar)..."
                            className="form-control form-control-lg text-white rounded-4 ps-5 py-3 search-input"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ 
                                backgroundColor: '#0f172a', 
                                border: '1px solid #334155',
                                fontSize: '1rem',
                                fontWeight: '600'
                            }}
                        />
                    </div>
                </div>
            </div>

            <style jsx>{`
                .search-input:focus {
                    background-color: #0c121e !important;
                    border-color: #6366f1 !important;
                    box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.2) !important;
                }
                .search-input::placeholder {
                    color: #475569;
                    font-weight: 500;
                }
            `}</style>

            <PatientList
                patients={patients}
                loading={loading}
            />
        </main>
    );
}
