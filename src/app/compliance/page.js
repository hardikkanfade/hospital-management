'use client';

import { useState, useEffect } from 'react';

export default function ComplianceDashboard() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, pending: 0, overdue: 0 });

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/emergency-access');
            const data = await res.json();
            if (res.ok) {
                setLogs(data);
                calculateStats(data);
            }
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const now = new Date();
        const stats = data.reduce((acc, log) => {
            acc.total++;
            if (log.review_status === 'PENDING_REVIEW') {
                acc.pending++;
                const accessedAt = new Date(log.accessed_at);
                if ((now - accessedAt) > 24 * 60 * 60 * 1000) {
                    acc.overdue++;
                }
            }
            return acc;
        }, { total: 0, pending: 0, overdue: 0 });
        setStats(stats);
    };

    const handleReview = async (id, status) => {
        try {
            const res = await fetch(`/api/emergency-access/${id}/review`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                fetchLogs();
            }
        } catch (err) {
            console.error('Update error:', err);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const isOverdue = (accessedAt, status) => {
        if (status !== 'PENDING_REVIEW') return false;
        const now = new Date();
        const diff = now - new Date(accessedAt);
        return diff > 24 * 60 * 60 * 1000;
    };

    return (
        <div className="animate-slide-up">
            <div className="mb-4">
                <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>AUDIT & GOVERNANCE</span>
                <h1 className="h2 fw-900 m-0">Compliance Monitor</h1>
            </div>

            {/* STAT CARDS */}
            <div className="row g-4 mb-5">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 bg-dark border-start border-primary border-5">
                        <div className="card-body p-4">
                            <h6 className="text-secondary fw-800 small mb-2">TOTAL ACCESS EVENTS</h6>
                            <h2 className="text-white fw-900 m-0">{stats.total}</h2>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 bg-dark border-start border-warning border-5">
                        <div className="card-body p-4">
                            <h6 className="text-secondary fw-800 small mb-2">PENDING REVIEWS</h6>
                            <h2 className="text-white fw-900 m-0">{stats.pending}</h2>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 bg-dark border-start border-danger border-5">
                        <div className="card-body p-4">
                            <h6 className="text-secondary fw-800 small mb-2">OVERDUE (24H+)</h6>
                            <h2 className="text-white fw-900 m-0">{stats.overdue}</h2>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden" style={{ backgroundColor: '#1e293b' }}>
                <div className="table-responsive">
                    <table className="table table-dark table-hover m-0">
                        <thead>
                            <tr style={{ backgroundColor: '#0f172a' }}>
                                <th className="px-4 py-3 border-0 small fw-800 text-secondary">DOCTOR / PATIENT</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">EVENT TYPE</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">REASON</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">BIOMETRIC</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">TIMESTAMP</th>
                                <th className="py-3 border-0 small fw-800 text-secondary text-end px-4">ACTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(log => {
                                const overdue = isOverdue(log.accessed_at, log.review_status);
                                return (
                                    <tr key={log.id} style={{ borderBottom: '1px solid #334155' }} className={overdue ? 'bg-danger-subtle' : ''}>
                                        <td className="px-4 py-4">
                                            <div className="fw-800 text-white mb-1">{log.doctor_name}</div>
                                            <div className="small text-secondary fw-700">→ {log.patient_name}</div>
                                        </td>
                                        <td className="py-4">
                                            <span className="badge rounded-pill bg-danger border border-danger-subtle px-3">{log.emergency_type}</span>
                                        </td>
                                        <td className="py-4" style={{ maxWidth: '300px' }}>
                                            <div className="small text-secondary" style={{ display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }} title={log.clinical_reason}>
                                                {log.clinical_reason}
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <div className="d-flex gap-2">
                                                <span className={`badge ${log.doctor_verified ? 'bg-success' : 'bg-secondary'}`} title="Doctor Biometric">D</span>
                                                <span className={`badge ${log.patient_verified ? 'bg-success' : 'bg-secondary'}`} title="Patient Biometric">P</span>
                                            </div>
                                        </td>
                                        <td className="py-4 small text-secondary">
                                            {new Date(log.accessed_at).toLocaleString()}
                                        </td>
                                        <td className="py-4 text-end px-4">
                                            {log.review_status === 'PENDING_REVIEW' ? (
                                                <div className="d-flex gap-2 justify-content-end">
                                                    <button 
                                                        onClick={() => handleReview(log.id, 'JUSTIFIED')}
                                                        className="btn btn-sm btn-success rounded-3 fw-800 px-3"
                                                    >Justify</button>
                                                    <button 
                                                        onClick={() => handleReview(log.id, 'FLAGGED')}
                                                        className="btn btn-sm btn-danger rounded-3 fw-800 px-3"
                                                    >Flag</button>
                                                </div>
                                            ) : (
                                                <span className={`fw-900 small ${log.review_status === 'JUSTIFIED' ? 'text-success' : 'text-danger'}`}>
                                                    {log.review_status}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <style jsx>{`
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            `}</style>
        </div>
    );
}
