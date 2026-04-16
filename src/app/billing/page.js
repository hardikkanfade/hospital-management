'use client';

import { useState, useEffect } from 'react';

export default function BillingPage() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchInvoices = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/invoices');
            const data = await res.json();
            if (res.ok) setInvoices(data);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            const res = await fetch('/api/invoices', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status })
            });
            if (res.ok) fetchInvoices();
        } catch (err) {
            console.error('Update error:', err);
        }
    };

    if (loading) return <div className="text-center py-10 text-secondary fw-800">Compiling financial records...</div>;

    return (
        <div className="animate-slide-up">
            <div className="mb-5">
                <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>REVENUE MANAGEMENT</span>
                <h1 className="h2 fw-900 m-0 text-white">Billing & Invoicing</h1>
            </div>

            <div className="card border-0 rounded-4 overflow-hidden shadow-lg" style={{ backgroundColor: '#1e293b' }}>
                <div className="table-responsive">
                    <table className="table table-dark table-hover m-0">
                        <thead>
                            <tr style={{ backgroundColor: '#0f172a' }}>
                                <th className="px-4 py-3 border-0 small fw-800 text-secondary">INVOICE ID</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">PATIENT</th>
                                <th className="py-3 border-0 small fw-800 text-secondary">CREATED</th>
                                <th className="py-3 border-0 small fw-800 text-secondary text-end">TOTAL</th>
                                <th className="py-3 border-0 small fw-800 text-secondary text-center">STATUS</th>
                                <th className="py-3 border-0 small fw-800 text-secondary text-end px-4">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.map(inv => (
                                <tr key={inv.id} style={{ borderBottom: '1px solid #334155' }}>
                                    <td className="px-4 py-4">
                                        <code className="text-primary fw-800">#{inv.id.slice(0, 8)}</code>
                                    </td>
                                    <td className="py-4 fw-800 text-white">{inv.patient_name}</td>
                                    <td className="py-4 small text-secondary">
                                        {new Date(inv.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="py-4 text-end fw-900 text-white">
                                        ${parseFloat(inv.total_amount).toFixed(2)}
                                    </td>
                                    <td className="py-4 text-center">
                                        <span className={`badge rounded-pill px-3 py-2 ${
                                            inv.payment_status === 'Paid' ? 'bg-success-subtle text-success border border-success' : 
                                            inv.payment_status === 'Partial' ? 'bg-warning-subtle text-warning border border-warning' : 
                                            'bg-danger-subtle text-danger border border-danger'
                                        }`}>
                                            {inv.payment_status}
                                        </span>
                                    </td>
                                    <td className="py-4 text-end px-4">
                                        <div className="d-flex gap-2 justify-content-end">
                                            <a 
                                                href={`/api/invoices/${inv.id}/pdf`} 
                                                className="btn btn-sm btn-outline-info rounded-3 fw-800 px-3"
                                                target="_blank"
                                            >
                                                PDF
                                            </a>
                                            {inv.payment_status !== 'Paid' && (
                                                <button 
                                                    onClick={() => updateStatus(inv.id, 'Paid')}
                                                    className="btn btn-sm btn-primary rounded-3 fw-800 px-3 shadow-sm"
                                                >
                                                    Mark Paid
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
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
