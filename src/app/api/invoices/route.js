import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET() {
    try {
        const session = await requireRole('hospital_admin', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;

        const res = await query(
            `SELECT i.*, p.name as patient_name 
             FROM invoices i
             JOIN patients p ON i.patient_id = p.id
             WHERE i.hospital_id = $1
             ORDER BY i.created_at DESC`,
            [hospitalId]
        );

        const invoices = await Promise.all(res.rows.map(async (inv) => {
            const itemsRes = await query("SELECT * FROM invoice_items WHERE invoice_id = $1", [inv.id]);
            return { ...inv, items: itemsRes.rows };
        }));

        return NextResponse.json(invoices);
    } catch (error) {
        console.error('Invoice fetch error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(request) {
    try {
        const session = await requireRole('hospital_admin', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;
        const { id, items, status } = await request.json();

        if (status) {
            await query("UPDATE invoices SET payment_status = $1 WHERE id = $2 AND hospital_id = $3", [status, id, hospitalId]);
        }

        if (items && items.length > 0) {
            let totalDelta = 0;
            for (const item of items) {
                await query(
                    "INSERT INTO invoice_items (invoice_id, description, amount) VALUES ($1, $2, $3)",
                    [id, item.description, item.amount]
                );
                totalDelta += parseFloat(item.amount);
            }
            await query("UPDATE invoices SET total_amount = total_amount + $1 WHERE id = $2", [totalDelta, id]);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Invoice update error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
