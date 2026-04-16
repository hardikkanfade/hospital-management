import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function POST(request) {
    try {
        const session = await requireRole('receptionist', 'hospital_admin', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const { credentialId, publicKey, deviceType, patientId } = await request.json();

        // Verify that the patient exists and belongs to the hospital
        const patRes = await query("SELECT id FROM patients WHERE id = $1 AND hospital_id = $2", [patientId, hospitalId]);
        if (patRes.rows.length === 0) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        await query(
            `INSERT INTO patient_credentials (patient_id, credential_id, public_key, device_type) 
             VALUES ($1, $2, $3, $4) 
             ON CONFLICT (credential_id) DO UPDATE SET last_used_at = CURRENT_TIMESTAMP`,
            [patientId, credentialId, publicKey, deviceType]
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error registering patient biometric:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
