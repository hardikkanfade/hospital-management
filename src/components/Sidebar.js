'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
    const pathname = usePathname();

    const menuItems = [
        { href: '/', label: 'Overview', icon: '🏠' },
        { href: '/add-patient', label: 'Add patient', icon: '➕' },
        { href: '/patients2', label: 'Patients', icon: '👥' },
        { href: '/appointments', label: 'Appointments', icon: '📅' },
        { href: '/prescriptions', label: 'Prescriptions', icon: '🧾' },
        { href: '/lab-notes', label: 'Lab Notes', icon: '🧪' },
        { href: '/profile', label: 'Profile', icon: '👤' },
    ];

    return (
        <aside className="sidebar shadow-sm">
            <div className="flex items-center gap-3 mb-10 px-1">
                <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center text-xl shadow-md shadow-indigo-200/70">
                    <span className="text-white">🏥</span>
                </div>
                <div>
                    <h1 className="text-[18px] font-semibold text-slate-900 tracking-tight">
                        Ward console
                    </h1>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <p className="text-[11px] text-slate-400">
                            Live patient list
                        </p>
                    </div>
                </div>
            </div>

            <nav className="space-y-1 text-sm">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors group ${isActive
                                ? 'bg-slate-900 text-slate-50'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                        >
                            <span className="text-base opacity-80">{item.icon}</span>
                            <span className="font-medium">{item.label}</span>
                            {isActive && (
                                <span className="ml-auto h-5 w-1 rounded-full bg-slate-50/80" />
                            )}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
