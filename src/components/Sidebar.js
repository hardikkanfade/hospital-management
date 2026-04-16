'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

export default function Sidebar() {
    const { data: session } = useSession();
    const pathname = usePathname();

    const userRole = session?.user?.role;

    const allMenuItems = [
        { href: '/', label: 'Overview', icon: '📊', roles: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'compliance_officer'] },
        { href: '/patients', label: 'Patient Directory', icon: '👥', roles: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'compliance_officer'] },
        { href: '/doctors', label: 'Clinical Staff', icon: '🩺', roles: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'compliance_officer'] },
        { href: '/add-patient', label: 'Intake Portal', icon: '➕', roles: ['super_admin', 'hospital_admin', 'receptionist'] },
        { href: '/add-doctor', label: 'Staff Onboarding', icon: '👨‍⚕️', roles: ['super_admin', 'hospital_admin'] },
        { href: '/appointments', label: 'Scheduling', icon: '📅', roles: ['super_admin', 'hospital_admin', 'doctor', 'receptionist'] },
        { href: '/emergency-access', label: 'Bio-Emergency', icon: '🚨', roles: ['super_admin', 'doctor'] },
        { href: '/compliance', label: 'Audit Monitor', icon: '⚖️', roles: ['super_admin', 'compliance_officer', 'hospital_admin'] },
        { href: '/wards', label: 'Ward Logistics', icon: '🏥', roles: ['super_admin', 'hospital_admin', 'doctor', 'receptionist'] },
        { href: '/billing', label: 'Financial Ledger', icon: '💰', roles: ['super_admin', 'hospital_admin', 'receptionist'] },
        { href: '/profile', label: 'Security Profile', icon: '👤', roles: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'compliance_officer'] },
        { href: '/super-admin', label: 'Network Panel', icon: '🛡️', roles: ['super_admin'] },
    ];

    const menuItems = allMenuItems.filter(item => item.roles.includes(userRole));

    const getLinkStyle = (href) => {
        const isActive = pathname === href;
        return {
            color: isActive ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive ? '#6366f1' : 'transparent',
            textDecoration: 'none',
            fontSize: '16px',
            fontWeight: '800',
            padding: '12px 20px',
            borderRadius: '14px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '8px',
            boxShadow: isActive ? '0 10px 15px -3px rgba(99, 102, 241, 0.4)' : 'none'
        };
    };

    return (
        <aside style={{
            width: '320px',
            backgroundColor: '#0f172a',
            color: 'white',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            padding: '40px 25px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '10px 0px 30px rgba(0,0,0,0.2)',
            zIndex: 1000,
            overflowY: 'auto'
        }}>
            {/* LOGO SECTION */}
            <div style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: '#6366f1',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        fontWeight: '900'
                    }}>
                        H
                    </div>
                    <h2 style={{
                        margin: 0,
                        fontSize: '24px',
                        fontWeight: '900',
                        letterSpacing: '-1px'
                    }}>
                        MedDash
                    </h2>
                </div>
            </div>

            {/* NAVIGATION */}
            <nav style={{ display: 'flex', flexDirection: 'column' }}>
                {menuItems.map((item) => (
                    <Link key={item.href} href={item.href} style={getLinkStyle(item.href)}>
                        <span style={{ fontSize: '20px' }}>{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
            </nav>

            {/* USER & HOSPITAL INFO */}
            <div style={{
                marginTop: 'auto',
                padding: '20px',
                backgroundColor: '#1e293b',
                borderRadius: '24px',
                border: '1px solid #334155'
            }}>
                <div style={{ marginBottom: '15px' }}>
                    <p style={{ margin: '0', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '900', letterSpacing: '1.5px' }}>
                        LOGGED IN AS
                    </p>
                    <p style={{ margin: '0', fontSize: '15px', color: '#ffffff', fontWeight: '800' }}>
                        {session?.user?.name || 'User'}
                    </p>
                    <p style={{ margin: '0', fontSize: '12px', color: '#6366f1', fontWeight: '700', textTransform: 'uppercase' }}>
                        {userRole?.replace('_', ' ')}
                    </p>
                </div>

                <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#0f172a', borderRadius: '12px' }}>
                    <p style={{ margin: '0', fontSize: '10px', color: '#94a3b8', fontWeight: '800' }}>HOSPITAL ID</p>
                    <p style={{ margin: '0', fontSize: '11px', color: '#ffffff', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {session?.user?.hospital_id || 'Global Admin'}
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                    <div style={{
                        width: '10px',
                        height: '10px',
                        backgroundColor: '#10b981',
                        borderRadius: '50%',
                        boxShadow: '0 0 10px #10b981'
                    }}></div>
                    <p style={{ margin: 0, fontSize: '14px', color: '#ffffff', fontWeight: '700' }}>
                        AWS Connected
                    </p>
                </div>

                <button 
                    onClick={() => signOut()}
                    style={{
                        width: '100%',
                        padding: '10px',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        color: '#f87171',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                    }}
                >
                    Logout
                </button>
            </div>
        </aside>
    );
}