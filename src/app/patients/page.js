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

            <div className="card shadow-lg border-0 mb-4 overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                <div className="card-body p-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Unlock records by Name, System ID, or National ID (Aadhaar)..."
                            className="form-control form-control-lg bg-dark border-secondary text-white rounded-4 px-4 py-3"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <PatientList
                patients={patients}
                loading={loading}
            />
        </main>
    );
}
