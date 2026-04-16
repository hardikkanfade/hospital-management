import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;
        const session = await requireRole('hospital_admin', 'doctor', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;

        // 1. Get admission details to find the bed
        const admRes = await query("SELECT bed_id FROM admissions WHERE id = $1 AND hospital_id = $2", [id, hospitalId]);
        const bedId = admRes.rows[0]?.bed_id;

        if (!bedId) return NextResponse.json({ error: "Admission record not found" }, { status: 404 });

        // 2. Update Admission (set discharged_at)
        await query("UPDATE admissions SET discharged_at = CURRENT_TIMESTAMP WHERE id = $1", [id]);

        // 3. Update Bed status to Vacant
        await query("UPDATE beds SET status = 'Vacant' WHERE id = $1", [bedId]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Discharge error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
