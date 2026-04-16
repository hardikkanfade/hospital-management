'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function WardsPage() {
    const { data: session } = useSession();
    const [wards, setWards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    
    // New Ward Form State
    const [newName, setNewName] = useState('');
    const [newFloor, setNewFloor] = useState('');
    const [newTotalBeds, setNewTotalBeds] = useState(5);
    const [submitting, setSubmitting] = useState(false);

    const fetchWards = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/wards');
            const data = await res.json();
            if (res.ok) setWards(data);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateWard = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/wards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName, floor: newFloor, totalBeds: newTotalBeds })
            });
            if (res.ok) {
                setNewName('');
                setNewFloor('');
                setShowAddForm(false);
                fetchWards();
            }
        } catch (err) {
            console.error('Creation error');
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        fetchWards();
    }, []);

    const getBedColor = (status) => {
        switch (status) {
            case 'Vacant': return '#10b981';
            case 'Occupied': return '#ef4444';
            case 'Maintenance': return '#64748b';
            default: return '#1e293b';
        }
    };

    if (loading) return <div className="text-center py-20 text-secondary fw-800 animate-pulse">Initializing ward schematics...</div>;

    const isAdmin = ['hospital_admin', 'super_admin'].includes(session?.user?.role);

    return (
        <div className="animate-slide-up">
            <div className="d-flex justify-content-between align-items-center mb-5">
                <div>
                    <span className="text-secondary fw-900 small" style={{ letterSpacing: '2px' }}>LOGISTICS & INFRASTRUCTURE</span>
                    <h1 className="h2 fw-900 m-0 text-white">Clinical Capacity Monitor</h1>
                </div>
                <div className="d-flex gap-4 align-items-center">
                    <div className="d-flex gap-3">
                        <div className="d-flex align-items-center gap-2">
                            <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: '#10b981' }}></div>
                            <span className="small fw-800 text-secondary">Vacant</span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: '#ef4444' }}></div>
                            <span className="small fw-800 text-secondary">Occupied</span>
                        </div>
                    </div>
                    {isAdmin && (
                        <button className="btn btn-primary rounded-4 px-4 fw-800" onClick={() => setShowAddForm(!showAddForm)}>
                            {showAddForm ? 'Cancel' : '+ Deploy New Ward'}
                        </button>
                    )}
                </div>
            </div>

            {showAddForm && (
                <div className="card border-0 rounded-4 mb-5 shadow-lg overflow-hidden animate-slide-up" style={{ backgroundColor: '#1e293b' }}>
                    <div className="card-header border-0 p-4" style={{ backgroundColor: '#0f172a' }}>
                        <h5 className="text-white fw-900 m-0">Ward Deployment Parameters</h5>
                    </div>
                    <form onSubmit={handleCreateWard} className="card-body p-4">
                        <div className="row g-4">
                            <div className="col-md-5">
                                <label className="form-label text-secondary fw-800 small">WARD DESIGNATION</label>
                                <input type="text" className="form-control bg-dark border-secondary text-white rounded-3 py-2" placeholder="e.g. ICU, General Male" value={newName} onChange={e => setNewName(e.target.value)} required />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label text-secondary fw-800 small">FLOOR LEVEL</label>
                                <input type="text" className="form-control bg-dark border-secondary text-white rounded-3 py-2" placeholder="e.g. 4th" value={newFloor} onChange={e => setNewFloor(e.target.value)} required />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label text-secondary fw-800 small">TOTAL BED CAPACITY</label>
                                <input type="number" className="form-control bg-dark border-secondary text-white rounded-3 py-2" value={newTotalBeds} onChange={e => setNewTotalBeds(e.target.value)} required />
                            </div>
                        </div>
                        <div className="mt-4 text-end">
                            <button type="submit" disabled={submitting} className="btn btn-primary rounded-3 px-5 fw-900 border-0 shadow-lg">
                                {submitting ? 'Allocating Resources...' : 'Initialize Ward Node'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {wards.map(ward => (
                <div key={ward.id} className="card border-0 rounded-4 mb-5 overflow-hidden shadow-lg" style={{ backgroundColor: '#1e293b' }}>
                    <div className="card-header border-0 shadow-sm p-4 d-flex justify-content-between align-items-center" style={{ backgroundColor: '#0f172a' }}>
                        <div>
                            <h4 className="text-white fw-900 m-0 d-flex align-items-center gap-3">
                                {ward.name}
                                <span className="badge bg-primary-subtle text-primary border border-primary px-3 fw-800" style={{ fontSize: '10px' }}>FLOOR {ward.floor}</span>
                            </h4>
                        </div>
                        <div className="text-end">
                            <div className="h4 fw-900 text-white m-0">{ward.beds.filter(b => b.status === 'Vacant').length} / {ward.total_beds}</div>
                            <div className="small text-secondary fw-800 uppercase tracking-widest" style={{ fontSize: '9px' }}>Available Slots</div>
                        </div>
                    </div>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            {ward.beds.map(bed => (
                                <div key={bed.id} className="col-auto">
                                    <div 
                                        className="rounded-3 d-flex align-items-center justify-content-center fw-900 text-white shadow-sm position-relative bed-box"
                                        style={{ 
                                            width: '70px', 
                                            height: '70px', 
                                            backgroundColor: getBedColor(bed.status),
                                            transition: 'all 0.2s',
                                            border: '2px solid rgba(255,255,255,0.05)'
                                        }}
                                    >
                                        <div style={{ fontSize: '14px' }}>{bed.bed_number.split('-').pop()}</div>
                                        
                                        {bed.status === 'Occupied' && (
                                            <div className="bed-tooltip">
                                                <div className="fw-900 mb-1 text-primary">{bed.patient_name}</div>
                                                <div className="small opacity-75 fw-800" style={{ fontSize: '9px' }}>ADMITTED: {new Date(bed.admitted_at).toLocaleDateString()}</div>
                                                <div className="mt-2 border-top border-secondary pt-1">
                                                     <button className="btn btn-link p-0 text-danger text-decoration-none small fw-900" style={{ fontSize: '10px' }}>Initiate Discharge</button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ))}

            <style jsx>{`
                .bed-box:hover { transform: scale(1.05); filter: brightness(1.1); z-index: 5; }
                .bed-tooltip {
                    position: absolute;
                    bottom: 100%;
                    left: 50%;
                    transform: translateX(-50%);
                    background-color: #0f172a;
                    padding: 12px;
                    border-radius: 14px;
                    font-size: 11px;
                    white-space: nowrap;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.2s;
                    margin-bottom: 12px;
                    z-index: 100;
                    border: 1px solid #334155;
                }
                .bed-box:hover .bed-tooltip { opacity: 1; visibility: visible; }
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            `}</style>
        </div>
    );
}
