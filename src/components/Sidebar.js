'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {

    const pathname = usePathname();

    const menuItems = [
        { href: '/', label: 'Dashboard', icon: '📊' },
        { href: '/patients', label: 'Patients', icon: '👥' },
        { href: '/doctors', label: 'Doctors', icon: '🩺' },
        { href: '/add-patient', label: 'Add Record', icon: '➕' },
        { href: '/add-doctor', label: 'Add Doctor', icon: '👨‍⚕️' },
        { href: '/appointments', label: 'Appointments', icon: '📅' }
    ];

    const getLinkStyle = (href) => {

        const isActive = pathname === href;

        return {
            color: isActive ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive ? '#6366f1' : 'transparent',
            textDecoration: 'none',
            fontSize: '18px',
            fontWeight: '800',
            padding: '20px 25px',
            borderRadius: '18px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            marginBottom: '10px',
            boxShadow: isActive
                ? '0 10px 15px -3px rgba(99, 102, 241, 0.4)'
                : 'none'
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
            padding: '50px 30px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '10px 0px 30px rgba(0,0,0,0.2)',
            zIndex: 1000
        }}>

            {/* LOGO SECTION */}
            <div style={{ marginBottom: '60px' }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

                    <div style={{
                        width: '50px',
                        height: '50px',
                        backgroundColor: '#6366f1',
                        borderRadius: '15px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        fontWeight: '900'
                    }}>
                        H
                    </div>

                    <h2 style={{
                        margin: 0,
                        fontSize: '32px',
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

                    <Link
                        key={item.href}
                        href={item.href}
                        style={getLinkStyle(item.href)}
                    >

                        <span style={{ fontSize: '24px' }}>
                            {item.icon}
                        </span>

                        {item.label}

                    </Link>

                ))}

            </nav>


            {/* CLOUD STATUS */}
            <div style={{
                marginTop: 'auto',
                padding: '25px',
                backgroundColor: '#1e293b',
                borderRadius: '24px',
                border: '1px solid #334155'
            }}>

                <p style={{
                    margin: '0 0 10px 0',
                    fontSize: '11px',
                    color: '#64748b',
                    fontWeight: '900',
                    letterSpacing: '2px'
                }}>
                    CLOUD STATUS
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

                    <div style={{
                        width: '12px',
                        height: '12px',
                        backgroundColor: '#10b981',
                        borderRadius: '50%',
                        boxShadow: '0 0 15px #10b981'
                    }}></div>

                    <p style={{
                        margin: 0,
                        fontSize: '16px',
                        color: '#ffffff',
                        fontWeight: '800'
                    }}>
                        AWS Synchronized
                    </p>

                </div>

            </div>

        </aside>
    );
}