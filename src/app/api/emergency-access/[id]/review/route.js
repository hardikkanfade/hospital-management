import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;
        const session = await requireRole('compliance_officer', 'hospital_admin', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const { status } = await request.json();

        if (!['JUSTIFIED', 'FLAGGED'].includes(status)) {
            return NextResponse.json({ error: "Invalid status" }, { status: 400 });
        }

        // We can update review_status and reviewed_by because the trigger allows it
        const res = await query(
            `UPDATE emergency_access_log 
             SET review_status = $1, reviewed_by = $2, reviewed_at = CURRENT_TIMESTAMP 
             WHERE id = $3 AND hospital_id = $4
             RETURNING id`,
            [status, session.user.id, id, hospitalId]
        );

        if (res.rows.length === 0) {
            return NextResponse.json({ error: "Log entry not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Review update error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
