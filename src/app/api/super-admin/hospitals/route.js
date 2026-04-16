import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        await requireRole('super_admin');
        const { hospital, admin } = await request.json();

        // 1. Create Hospital
        const hRes = await query(
            "INSERT INTO hospitals (name, address, city, state, phone, email) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
            [hospital.name, hospital.address, hospital.city, hospital.state, hospital.phone, hospital.email]
        );
        const hospitalId = hRes.rows[0].id;

        // 2. Create Hospital Admin
        const passwordHash = bcrypt.hashSync(admin.password, 10);
        await query(
            "INSERT INTO users (hospital_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)",
            [hospitalId, admin.name, admin.email, passwordHash, 'hospital_admin']
        );

        return NextResponse.json({ success: true, hospitalId });
    } catch (error) {
        console.error('Super admin error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        await requireRole('super_admin');

        const hospitals = await query(`
            SELECT h.*, 
                (SELECT COUNT(*) FROM patients p WHERE p.hospital_id = h.id) as patient_count,
                (SELECT COUNT(*) FROM doctor_profiles d WHERE d.hospital_id = h.id) as doctor_count,
                (SELECT COUNT(*) FROM beds b WHERE b.hospital_id = h.id) as total_beds,
                (SELECT COUNT(*) FROM beds b WHERE b.hospital_id = h.id AND b.status = 'Occupied') as occupied_beds,
                (SELECT COUNT(*) FROM appointments a WHERE a.hospital_id = h.id AND a.date > CURRENT_DATE - INTERVAL '30 days') as recent_appointments
            FROM hospitals h
        `);

        return NextResponse.json(hospitals.rows);
    } catch (error) {
        console.error('Super admin fetch error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
