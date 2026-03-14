'use client';

import { useState, useEffect } from 'react';
import DoctorsList from '@/components/DoctorsList';

export default function DoctorsPage() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDoctors = async () => {
        try {
            const res = await fetch('/api/doctors');
            const data = await res.json();
            setDoctors(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to fetch doctors', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    return (
        <DoctorsList
            doctors={doctors}
            loading={loading}
        />
    );
}
