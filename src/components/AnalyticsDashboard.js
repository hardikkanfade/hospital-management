'use client';

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

export default function AnalyticsDashboard({ patients }) {
    // 1. Age Distribution Data
    const ageGroups = {
        '0-18': 0,
        '19-35': 0,
        '36-50': 0,
        '51-70': 0,
        '70+': 0
    };

    patients.forEach(p => {
        const age = parseInt(p.age);
        if (age <= 18) ageGroups['0-18']++;
        else if (age <= 35) ageGroups['19-35']++;
        else if (age <= 50) ageGroups['36-50']++;
        else if (age <= 70) ageGroups['51-70']++;
        else ageGroups['70+']++;
    });

    const ageData = Object.keys(ageGroups).map(group => ({ name: group, count: ageGroups[group] }));

    // 2. Gender split
    const genderCounts = patients.reduce((acc, p) => {
        acc[p.gender] = (acc[p.gender] || 0) + 1;
        return acc;
    }, {});

    const genderData = Object.keys(genderCounts).map(g => ({ name: g, value: genderCounts[g] }));
    const COLORS = ['#4f46e5', '#ec4899', '#8b5cf6'];

    // 3. Stats calculation
    const totalPatients = patients.length;
    const avgAge = totalPatients > 0
        ? Math.round(patients.reduce((sum, p) => sum + parseInt(p.age), 0) / totalPatients)
        : 0;
    const totalReports = patients.reduce((sum, p) => sum + (p.testResults?.length || 0), 0);

    return (
        <div className="space-y-10 mb-12 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="card stat-card border-none ring-1 ring-slate-200/50 shadow-sm hover:shadow-md">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Patients</span>
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 text-sm">👥</div>
                    </div>
                    <p className="stat-value text-4xl">{totalPatients}</p>
                    <div className="flex items-center gap-2 mt-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Synchronized with S3</span>
                    </div>
                </div>

                <div className="card stat-card border-none ring-1 ring-slate-200/50 shadow-sm hover:shadow-md">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinical Mean Age</span>
                        <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600 text-sm">📊</div>
                    </div>
                    <p className="stat-value text-4xl">{avgAge} <span className="text-sm font-medium text-slate-400">Yrs</span></p>
                    <div className="flex items-center gap-2 mt-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400"></span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Demographic Average</span>
                    </div>
                </div>

                <div className="card stat-card border-none ring-1 ring-slate-200/50 shadow-sm hover:shadow-md">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Digitized Reports</span>
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 text-sm">🧪</div>
                    </div>
                    <p className="stat-value text-4xl">{totalReports}</p>
                    <div className="flex items-center gap-2 mt-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Artifact Extraction</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="card lg:col-span-3 border-none ring-1 ring-slate-200/50">
                    <h3 className="text-sm font-black mb-8 text-gray-900 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-indigo-600 rounded-full"></span>
                        Patient Age Distribution
                    </h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ageData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{
                                        borderRadius: '16px',
                                        border: 'none',
                                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                                        padding: '12px'
                                    }}
                                />
                                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={45} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card lg:col-span-2 border-none ring-1 ring-slate-200/50 flex flex-col">
                    <h3 className="text-sm font-black mb-8 text-gray-900 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-pink-500 rounded-full"></span>
                        Gender Split
                    </h3>
                    <div className="h-[300px] w-full flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={genderData}
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {genderData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '16px',
                                        border: 'none',
                                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
                                    }}
                                />
                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                    iconType="circle"
                                    formatter={(value) => <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider ml-2">{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
