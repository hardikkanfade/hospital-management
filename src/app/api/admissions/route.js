import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function POST(request) {
    try {
        const session = await requireRole('hospital_admin', 'doctor', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const { patientId, bedId, doctorId, admissionType } = await request.json();

        // 1. Check if bed is vacant
        const bedRes = await query("SELECT status FROM beds WHERE id = $1 AND hospital_id = $2", [bedId, hospitalId]);
        if (bedRes.rows[0]?.status !== 'Vacant') {
            return NextResponse.json({ error: "Bed is not vacant" }, { status: 400 });
        }

        // 2. Create Admission record
        const admRes = await query(
            `INSERT INTO admissions (hospital_id, patient_id, bed_id, doctor_id, admission_type) 
             VALUES ($1, $2, $3, $4, $5) RETURNING id`,
            [hospitalId, patientId, bedId, doctorId, admissionType]
        );

        // 3. Update Bed status
        await query("UPDATE beds SET status = 'Occupied' WHERE id = $1", [bedId]);

        return NextResponse.json({ success: true, admissionId: admRes.rows[0].id });
    } catch (error) {
        console.error('Admission error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
