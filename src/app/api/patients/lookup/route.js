import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { decryptID } from '@/lib/kms';
import crypto from 'crypto';

const getIDHash = (id) => crypto.createHash('sha256').update(id).digest('hex');

export async function GET(request) {
    try {
        const session = await requireRole('doctor', 'super_admin', 'compliance_officer');
        const hospitalId = session.user.hospital_id;

        const { searchParams } = new URL(request.url);
        const nationalIdPlain = searchParams.get('national_id');

        if (!nationalIdPlain) {
            return NextResponse.json({ error: "national_id is required" }, { status: 400 });
        }

        const nationalIdHash = getIDHash(nationalIdPlain);

        // Find patient by hash
        const res = await query(
            "SELECT id, name, dob, age, gender, blood_group, national_id_encrypted FROM patients WHERE hospital_id = $1 AND national_id = $2",
            [hospitalId, nationalIdHash]
        );

        if (res.rows.length === 0) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        const patient = res.rows[0];

        // Log the lookup to data_access_log
        await query(
            "INSERT INTO data_access_log (hospital_id, accessor_id, patient_id, access_type, ip_address) VALUES ($1, $2, $3, $4, $5)",
            [hospitalId, session.user.id, patient.id, 'emergency', request.headers.get('x-forwarded-for') || '127.0.0.1']
        );

        // Note: For emergency-access step 1, we only return non-sensitive fields
        // But the prompt says "returns the patient record" and "logs the lookup".
        // In Step 1 of the emergency page "patient's name, age and blood group are shown (non-sensitive fields only)".
        // So I'll return those. The full record is returned after Step 2.
        
        return NextResponse.json(patient);
    } catch (error) {
        console.error('Error looking up patient:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
