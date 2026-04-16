import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { decryptID } from '@/lib/kms';

export async function POST(request) {
    try {
        const session = await requireRole('doctor', 'super_admin');
        const hospitalId = session.user.hospital_id;

        const body = await request.json();
        const { 
            patientId, 
            emergencyType, 
            clinicalReason, 
            patientVerified, 
            doctorVerified,
            nationalIdUsed
        } = body;

        // Security Check: Both biometrics must be verified
        if (!patientVerified || !doctorVerified) {
            return NextResponse.json({ error: "Dual biometric verification required" }, { status: 403 });
        }

        if (!clinicalReason || clinicalReason.length < 30) {
            return NextResponse.json({ error: "Valid clinical reason required (min 30 characters)" }, { status: 400 });
        }

        // Fetch the doctor_profile id for the logged in user
        const docProfileRes = await query("SELECT id FROM doctor_profiles WHERE user_id = $1", [session.user.id]);
        const doctorProfileId = docProfileRes.rows[0]?.id;

        if (!doctorProfileId) {
            return NextResponse.json({ error: "Doctor profile not found for current user" }, { status: 404 });
        }

        // 1. Log to emergency_access_log
        await query(
            `INSERT INTO emergency_access_log (
                hospital_id, doctor_id, patient_id, national_id_used, 
                emergency_type, clinical_reason, 
                patient_biometric_verified, doctor_biometric_verified
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                hospitalId, doctorProfileId, patientId, nationalIdUsed,
                emergencyType, clinicalReason,
                patientVerified, doctorVerified
            ]
        );

        // 2. Fetch and decrypt full patient record
        const patRes = await query(
            "SELECT * FROM patients WHERE id = $1 AND hospital_id = $2",
            [patientId, hospitalId]
        );

        if (patRes.rows.length === 0) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        const patient = patRes.rows[0];

        // Decrypt National ID if needed
        if (patient.national_id_encrypted) {
            patient.national_id_plain = await decryptID(patient.national_id_encrypted);
        }

        // Log to data_access_log as well
        await query(
            "INSERT INTO data_access_log (hospital_id, accessor_id, patient_id, access_type, ip_address) VALUES ($1, $2, $3, $4, $5)",
            [hospitalId, session.user.id, patientId, 'emergency', request.headers.get('x-forwarded-for') || '127.0.0.1']
        );

        return NextResponse.json({ success: true, patient });
    } catch (error) {
        console.error('Emergency access error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await requireRole('compliance_officer', 'hospital_admin', 'super_admin');
        const hospitalId = session.user.hospital_id;

        const res = await query(
            `SELECT e.*, d.name as doctor_name, p.name as patient_name 
             FROM emergency_access_log e
             JOIN doctor_profiles d ON e.doctor_id = d.id
             JOIN patients p ON e.patient_id = p.id
             WHERE e.hospital_id = $1
             ORDER BY e.accessed_at DESC`,
            [hospitalId]
        );

        return NextResponse.json(res.rows);
    } catch (error) {
        console.error('Error fetching emergency logs:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
