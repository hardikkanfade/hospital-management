'use client';

import { useState, useEffect } from 'react';

export default function AppointmentList({ refreshTrigger }) {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/appointments');
            const data = await res.json();
            setAppointments(data);
        } catch (err) {
            console.error('Failed to fetch appointments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, [refreshTrigger]);

    if (loading) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="mt-5">
            <h5 className="text-uppercase fw-bold text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>
                III. Scheduled Appointments
            </h5>

            <div className="table-responsive">
                <table className="table table-hover align-middle border rounded overflow-hidden">
                    <thead className="table-light">
                        <tr className="small text-uppercase fw-black text-muted">
                            <th className="px-4 py-3">Patient</th>
                            <th className="px-4 py-3">Schedule</th>
                            <th className="px-4 py-3">Consultant</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {appointments.map((apt) => (
                            <tr key={apt.id}>
                                <td className="px-4 py-3">
                                    <div className="fw-bold text-dark">{apt.patientName}</div>
                                    <div className="small text-muted">ID: {apt.patientId.split('-')[0]}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="text-dark fw-semibold">{new Date(apt.date).toLocaleDateString()}</div>
                                    <div className="small text-muted">{apt.time}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="text-dark fw-semibold">{apt.doctor}</div>
                                    <div className="small text-muted">{apt.purpose?.slice(0, 30)}...</div>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`badge rounded-pill ${apt.status === 'Scheduled' ? 'bg-success' : 'bg-secondary'}`}>
                                        {apt.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {appointments.length === 0 && (
                            <tr>
                                <td colSpan="4" className="text-center py-5 text-muted italic small">
                                    No scheduled visits found in the registry.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
