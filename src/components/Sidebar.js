'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
    const pathname = usePathname();

    const menuItems = [
        { href: '/', label: 'Command Center', icon: '⚡' },
        { href: '/add-patient', label: 'Patient Registry', icon: '📝' },
    ];

    return (
        <aside className="sidebar shadow-lg">
            <div className="flex items-center gap-3 mb-12 px-2">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-indigo-200">
                    🏥
                </div>
                <div>
                    <h1 className="text-xl font-black text-gray-900 tracking-tighter uppercase">VitalSync</h1>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Enterprise v2.0</p>
                    </div>
                </div>
            </div>

            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-sm group ${isActive
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                                : 'text-gray-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm'
                                }`}
                        >
                            <span className={`text-lg transition-transform duration-300 group-hover:scale-110`}>{item.icon}</span>
                            <span>{item.label}</span>
                            {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-200"></div>}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
