'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
    const pathname = usePathname();

    const links = [
        { href: '/', label: 'Dashboard', icon: '📊' },
        { href: '/add-patient', label: 'Add Patient', icon: '➕' },
    ];

    return (
        <nav className="glass-card mb-8 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-indigo-500/30">
                    🏥
                </div>
                <span className="text-xl font-black gradient-text tracking-tight">VitalSync</span>
            </div>

            <div className="flex gap-6">
                {links.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isActive
                                    ? 'bg-indigo-600/20 text-indigo-300 ring-1 ring-indigo-500/50'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <span>{link.icon}</span>
                            <span className="font-semibold">{link.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
