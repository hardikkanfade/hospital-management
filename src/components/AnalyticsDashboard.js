'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from 'recharts';

export default function AnalyticsDashboard() {
    const { data: session } = useSession();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const PIE_COLORS = ['#6366f1', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b'];

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await fetch('/api/analytics');
                const json = await res.json();
                if (res.ok) setData(json);
            } catch (err) {
                console.error('Analytics error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    if (loading) return <div className="text-center py-10 text-secondary fw-800">Analyzing clinical data...</div>;
    if (!data) return <div className="text-center py-10 text-danger fw-800">Failed to load analytics</div>;

    // Calculate bed occupancy percentage
    const totalBeds = data.bedStats.reduce((sum, s) => sum + parseInt(s.count), 0);
    const occupiedBeds = data.bedStats.find(s => s.status === 'Occupied')?.count || 0;
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    return (
        <div className="mb-5 animate-slide-up">
            
            {/* TOP STAT CARDS */}
            <div className="row g-4 mb-5">
                <div className="col-md-4">
                    <div className="card shadow-lg border-0 rounded-4 p-4 h-100" style={{ backgroundColor: '#1e293b' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="text-secondary fw-900 small uppercase tracking-widest">Digital Infrastructure</span>
                            <div className="p-2 bg-primary-subtle rounded-3 text-primary">🏥</div>
                        </div>
                        <h2 className="text-white fw-900 m-0">{occupancyRate}%</h2>
                        <p className="text-info small fw-900 m-0 uppercase tracking-widest" style={{ fontSize: '10px' }}>Bed Occupancy Rate</p>
                        <div className="progress mt-3" style={{ height: '8px', backgroundColor: '#0f172a' }}>
                            <div className="progress-bar bg-primary" style={{ width: `${occupancyRate}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card shadow-lg border-0 rounded-4 p-4 h-100" style={{ backgroundColor: '#1e293b' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="text-secondary fw-900 small uppercase tracking-widest">Patient Throughput</span>
                            <div className="p-2 bg-info-subtle rounded-3 text-info">📅</div>
                        </div>
                        <h2 className="text-white fw-900 m-0">{data.appointmentsPerDay.reduce((sum, a) => sum + parseInt(a.count), 0)}</h2>
                        <p className="text-info small fw-900 m-0 uppercase tracking-widest" style={{ fontSize: '10px' }}>Appointments (30 Days)</p>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card shadow-lg border-0 rounded-4 p-4 h-100" style={{ backgroundColor: '#1e293b' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="text-secondary fw-900 small uppercase tracking-widest">Supervision</span>
                            <div className="p-2 bg-success-subtle rounded-3 text-success">🛡️</div>
                        </div>
                        <h2 className="text-white fw-900 m-0">{session?.user?.hospital_id ? 'Hospital Level' : 'Global' }</h2>
                        <p className="text-info small fw-900 m-0 uppercase tracking-widest" style={{ fontSize: '10px' }}>Active View Context</p>
                    </div>
                </div>
            </div>

            {/* CHART ROW 1: Demographic Distribution */}
            <div className="row g-4 mb-5">
                <div className="col-lg-7">
                    <div className="card border-0 rounded-4 p-4 shadow-lg h-100" style={{ backgroundColor: '#1e293b' }}>
                        <h3 className="text-secondary fw-900 small uppercase mb-4 d-flex align-items-center gap-2">
                            <span className="w-1 h-3 bg-primary rounded-pill"></span> Age Distribution
                        </h3>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.ageDistribution}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                                    <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: 'white' }} />
                                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="col-lg-5">
                    <div className="card border-0 rounded-4 p-4 shadow-lg h-100" style={{ backgroundColor: '#1e293b' }}>
                        <h3 className="text-secondary fw-900 small uppercase mb-4 d-flex align-items-center gap-2">
                            <span className="w-1 h-3 bg-pink-500 rounded-pill"></span> Gender Split
                        </h3>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.genderDistribution.map(g => ({ name: g.gender, value: parseInt(g.count) }))}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {data.genderDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* CHART ROW 2: Activity & Specialization */}
            <div className="row g-4 mb-5">
                <div className="col-lg-6">
                    <div className="card border-0 rounded-4 p-4 shadow-lg h-100" style={{ backgroundColor: '#1e293b' }}>
                        <h3 className="text-secondary fw-900 small uppercase mb-4 d-flex align-items-center gap-2">
                            <span className="w-1 h-3 bg-info rounded-pill"></span> Appointments Per Day
                        </h3>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.appointmentsPerDay}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                    <Area type="monotone" dataKey="count" stroke="#6366f1" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="card border-0 rounded-4 p-4 shadow-lg h-100" style={{ backgroundColor: '#1e293b' }}>
                        <h3 className="text-secondary fw-900 small uppercase mb-4 d-flex align-items-center gap-2">
                            <span className="w-1 h-3 bg-warning rounded-pill"></span> Top 3 Specializations
                        </h3>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart layout="vertical" data={data.topSpecializations}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="specialization" type="category" tick={{ fill: '#ffffff', fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} width={150} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                    <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={30} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* SUPER ADMIN: CROSS-HOSPITAL COMPARISON */}
            {session?.user?.role === 'super_admin' && data.hospitalComparison?.length > 0 && (
                <div className="card border-0 rounded-4 p-4 shadow-lg mb-5" style={{ backgroundColor: '#1e293b' }}>
                    <h3 className="text-secondary fw-900 small uppercase mb-4 d-flex align-items-center gap-2">
                        <span className="w-1 h-3 bg-success rounded-pill"></span> Cross-Hospital Performance Index
                    </h3>
                    <div className="table-responsive">
                        <table className="table table-dark table-hover m-0">
                            <thead>
                                <tr style={{ backgroundColor: '#0f172a' }}>
                                    <th className="border-0 small fw-800 text-secondary">HOSPITAL NAME</th>
                                    <th className="border-0 small fw-800 text-secondary">PATIENTS</th>
                                    <th className="border-0 small fw-800 text-secondary">APPOINTMENTS (MTD)</th>
                                    <th className="border-0 small fw-800 text-secondary">BED OCCUPANCY</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.hospitalComparison.map((h, idx) => {
                                    const occ = h.total_beds > 0 ? Math.round((h.occupied_beds / h.total_beds) * 100) : 0;
                                    return (
                                        <tr key={idx} style={{ borderBottom: '1px solid #334155' }}>
                                            <td className="py-3 fw-800 text-white">{h.name}</td>
                                            <td className="py-3">{h.patient_count}</td>
                                            <td className="py-3">{h.monthly_appointments}</td>
                                            <td className="py-3">
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="progress flex-grow-1" style={{ height: '4px', backgroundColor: '#334155', minWidth: '100px' }}>
                                                        <div className="progress-bar bg-success" style={{ width: `${occ}%` }}></div>
                                                    </div>
                                                    <span className="small fw-900">{occ}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .animate-slide-up { animation: slideUp 0.5s ease-out; }
            `}</style>
        </div>
    );
}
