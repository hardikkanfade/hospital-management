'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function AppointmentList({ refreshTrigger }) {
    const { data: session } = useSession();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/appointments');
            const data = await res.json();
            if (res.ok) setAppointments(data);
        } catch (err) {
            console.error('Failed to fetch appointments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, [refreshTrigger]);

    const updateStatus = async (id, status, cancelReason = '') => {
        try {
            const res = await fetch('/api/appointments', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status, cancelReason })
            });
            if (res.ok) fetchAppointments();
        } catch (err) {
            console.error('Update failed');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Scheduled': return 'bg-info-subtle text-info border-info';
            case 'Confirmed': return 'bg-primary-subtle text-primary border-primary';
            case 'In Progress': return 'bg-warning-subtle text-warning border-warning';
            case 'Completed': return 'bg-success-subtle text-success border-success';
            case 'Cancelled': return 'bg-danger-subtle text-danger border-danger';
            default: return 'bg-secondary-subtle text-secondary border-secondary';
        }
    };

    if (loading) return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    const canUpdate = ['doctor', 'hospital_admin', 'super_admin'].includes(session?.user?.role);

    return (
        <div className="mt-5 animate-slide-up">
            <h5 className="text-uppercase fw-black text-secondary border-bottom pb-2 mb-4" style={{ fontSize: '0.85rem', letterSpacing: '2px' }}>
                SCHEDULED APPOINTMENTS
            </h5>

            <div className="card border-0 rounded-4 overflow-hidden shadow-sm" style={{ backgroundColor: '#1e293b' }}>
                <div className="table-responsive">
                    <table className="table table-dark table-hover m-0 align-middle">
                        <thead>
                            <tr style={{ backgroundColor: '#0f172a' }}>
                                <th className="px-4 py-3 border-0 small fw-800 text-secondary">PATIENT / ID</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">DATE & TIME</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">CONSULTANT / PURPOSE</th>
                                <th className="py-3 border-0 small fw-800 text-secondary text-center">STATUS</th>
                                {canUpdate && <th className="py-3 border-0 small fw-800 text-secondary text-end px-4">ACTIONS</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map((apt) => (
                                <tr key={apt.id} style={{ borderBottom: '1px solid #334155' }}>
                                    <td className="px-4 py-3">
                                        <div className="fw-800 text-white">{apt.patient_name}</div>
                                        <div className="small text-secondary fw-700">#{apt.patient_id.slice(0, 8)}</div>
                                    </td>
                                    <td className="py-3">
                                        <div className="text-white fw-700">{new Date(apt.date).toLocaleDateString()}</div>
                                        <div className="small text-secondary">{apt.time}</div>
                                    </td>
                                    <td className="py-3">
                                        <div className="text-white fw-700">{apt.doctor_name}</div>
                                        <div className="small text-secondary overflow-hidden text-truncate" style={{ maxWidth: '200px' }}>
                                            {apt.purpose || 'General Consultation'}
                                        </div>
                                    </td>
                                    <td className="py-3 text-center">
                                        <span className={`badge rounded-pill border px-3 py-2 ${getStatusStyle(apt.status)}`}>
                                            {apt.status}
                                        </span>
                                    </td>
                                    {canUpdate && (
                                        <td className="py-3 text-end px-4">
                                            <select 
                                                className="form-select form-select-sm bg-dark border-secondary text-white rounded-3 fw-800"
                                                style={{ width: '130px', display: 'inline-block' }}
                                                value={apt.status}
                                                onChange={(e) => {
                                                    const newStatus = e.target.value;
                                                    if (newStatus === 'Cancelled') {
                                                        const reason = prompt("Enter cancellation reason:");
                                                        if (reason) updateStatus(apt.id, newStatus, reason);
                                                    } else {
                                                        updateStatus(apt.id, newStatus);
                                                    }
                                                }}
                                            >
                                                <option value="Scheduled">Scheduled</option>
                                                <option value="Confirmed">Confirmed</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
