import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET() {
    try {
        const session = await requireRole('hospital_admin', 'doctor', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;

        // Fetch wards with their beds
        const wardsRes = await query(
            "SELECT * FROM wards WHERE hospital_id = $1 ORDER BY floor, name",
            [hospitalId]
        );

        const wards = await Promise.all(wardsRes.rows.map(async (ward) => {
            const bedsRes = await query(
                `SELECT b.*, p.name as patient_name, a.admitted_at 
                 FROM beds b 
                 LEFT JOIN admissions a ON b.id = a.bed_id AND a.discharged_at IS NULL
                 LEFT JOIN patients p ON a.patient_id = p.id
                 WHERE b.ward_id = $1 AND b.hospital_id = $2
                 ORDER BY b.bed_number`,
                [ward.id, hospitalId]
            );
            return { ...ward, beds: bedsRes.rows };
        }));

        return NextResponse.json(wards);
    } catch (error) {
        console.error('Wards fetch error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await requireRole('hospital_admin', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const { name, floor, totalBeds } = await request.json();

        const wardRes = await query(
            "INSERT INTO wards (hospital_id, name, floor, total_beds) VALUES ($1, $2, $3, $4) RETURNING id",
            [hospitalId, name, floor, totalBeds]
        );
        const wardId = wardRes.rows[0].id;

        // Auto-create beds
        for (let i = 1; i <= totalBeds; i++) {
            await query(
                "INSERT INTO beds (hospital_id, ward_id, bed_number, status) VALUES ($1, $2, $3, $4)",
                [hospitalId, wardId, `${name}-${i}`, 'Vacant']
            );
        }

        return NextResponse.json({ success: true, wardId });
    } catch (error) {
        console.error('Ward creation error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
