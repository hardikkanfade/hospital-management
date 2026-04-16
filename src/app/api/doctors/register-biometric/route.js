import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function POST(request) {
    try {
        const session = await requireRole('doctor', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const { credentialId, publicKey, deviceType, doctorId } = await request.json();

        // Verify that the doctor exists and belongs to the hospital
        const docRes = await query("SELECT id FROM doctor_profiles WHERE id = $1 AND hospital_id = $2", [doctorId, hospitalId]);
        if (docRes.rows.length === 0) {
            return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
        }

        await query(
            `INSERT INTO doctor_credentials (doctor_id, credential_id, public_key, device_type) 
             VALUES ($1, $2, $3, $4) 
             ON CONFLICT (credential_id) DO UPDATE SET last_used_at = CURRENT_TIMESTAMP`,
            [doctorId, credentialId, publicKey, deviceType]
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error registering doctor biometric:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
