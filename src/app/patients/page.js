'use client';

import { useState, useEffect } from 'react';
import PatientList from '@/components/PatientList';

export default function PatientsPage() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPatients = async () => {
        try {
            const res = await fetch('/api/patients');
            const data = await res.json();
            setPatients(data);
        } catch (err) {
            console.error('Failed to fetch patients');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    return (
        <main className="animate-slide-up py-12">
            <div className="space-y-12">
                <PatientList
                    patients={patients}
                    loading={loading}
                />
            </div>
        </main>
    );
}
