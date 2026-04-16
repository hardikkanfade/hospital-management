import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function POST(request) {
    try {
        const session = await requireRole('hospital_admin', 'receptionist', 'doctor', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const body = await request.json();

        const { patientId, doctorId, date, time, purpose } = body;

        const res = await query(
            `INSERT INTO appointments (
                hospital_id, patient_id, doctor_id, date, time, purpose, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [hospitalId, patientId, doctorId, date, time, purpose, 'Scheduled']
        );

        const appointmentId = res.rows[0].id;

        // Audit Log
        await query(
            "INSERT INTO audit_log (hospital_id, actor_id, action, table_name, record_id) VALUES ($1, $2, $3, $4, $5)",
            [hospitalId, session.user.id, 'CREATE_APPOINTMENT', 'appointments', appointmentId]
        );

        return NextResponse.json({ success: true, appointmentId });
    } catch (error) {
        console.error('Error creating appointment:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await requireRole('hospital_admin', 'super_admin', 'receptionist', 'doctor', 'compliance_officer');
        const hospitalId = session.user.hospital_id;

        const res = await query(
            `SELECT a.*, p.name as patient_name, d.name as doctor_name 
             FROM appointments a
             JOIN patients p ON a.patient_id = p.id
             JOIN doctor_profiles d ON a.doctor_id = d.id
             WHERE a.hospital_id = $1
             ORDER BY a.date DESC, a.time DESC`,
            [hospitalId]
        );

        return NextResponse.json(res.rows);
    } catch (error) {
        console.error('Error fetching appointments:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(request) {
    try {
        const session = await requireRole('hospital_admin', 'doctor', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const body = await request.json();
        const { id, status, cancelReason } = body;

        // Fetch old values for audit and checking for completion
        const oldRes = await query("SELECT * FROM appointments WHERE id = $1 AND hospital_id = $2", [id, hospitalId]);
        const oldVal = oldRes.rows[0];

        if (!oldVal) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });

        await query(
            "UPDATE appointments SET status = $1, cancel_reason = $2 WHERE id = $3 AND hospital_id = $4",
            [status, cancelReason || null, id, hospitalId]
        );

        // CHANGE 8: Auto-billing if Completed
        if (status === 'Completed' && oldVal.status !== 'Completed') {
            // Get doctor's consultation fee
            const docRes = await query("SELECT consultation_fee FROM doctor_profiles WHERE id = $1", [oldVal.doctor_id]);
            const fee = docRes.rows[0]?.consultation_fee || 500.00; // Default if not found

            // Create invoice
            const invRes = await query(
                "INSERT INTO invoices (hospital_id, patient_id, appointment_id, total_amount, payment_status) VALUES ($1, $2, $3, $4, $5) RETURNING id",
                [hospitalId, oldVal.patient_id, id, fee, 'Pending']
            );
            const invoiceId = invRes.rows[0].id;

            // Add line item
            await query(
                "INSERT INTO invoice_items (invoice_id, description, amount) VALUES ($1, $2, $3)",
                [invoiceId, 'Consultation Fee', fee]
            );
        }

        // Audit Log
        await query(
            "INSERT INTO audit_log (hospital_id, actor_id, action, table_name, record_id, new_value) VALUES ($1, $2, $3, $4, $5, $6)",
            [hospitalId, session.user.id, 'UPDATE_APPOINTMENT_STATUS', 'appointments', id, JSON.stringify({ status, cancelReason })]
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating appointment:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
