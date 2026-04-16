import { NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const session = await requireRole('hospital_admin', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;

        // Fetch invoice, hospital, patient, and doctor info
        const invRes = await query(
            `SELECT i.*, p.name as patient_name, h.name as hospital_name, h.address as hospital_address,
                    d.name as doctor_name
             FROM invoices i
             JOIN patients p ON i.patient_id = p.id
             JOIN hospitals h ON i.hospital_id = h.id
             LEFT JOIN appointments a ON i.appointment_id = a.id
             LEFT JOIN doctor_profiles d ON a.doctor_id = d.id
             WHERE i.id = $1 AND i.hospital_id = $2`,
            [id, hospitalId]
        );

        if (invRes.rows.length === 0) return new Response("Invoice not found", { status: 404 });
        const invoice = invRes.rows[0];

        const itemsRes = await query("SELECT * FROM invoice_items WHERE invoice_id = $1", [id]);
        const items = itemsRes.rows;

        // Create PDF
        const doc = new PDFDocument({ margin: 50 });
        const chunks = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        
        return new Promise((resolve) => {
            doc.on('end', () => {
                const pdfBuffer = Buffer.concat(chunks);
                resolve(new NextResponse(pdfBuffer, {
                    headers: {
                        'Content-Type': 'application/pdf',
                        'Content-Disposition': `attachment; filename=invoice-${id}.pdf`,
                    },
                }));
            });

            // HEADER
            doc.fillColor('#6366f1').fontSize(25).text(invoice.hospital_name, 50, 50);
            doc.fillColor('#64748b').fontSize(10).text(invoice.hospital_address, 50, 80);
            
            doc.fillColor('#000000').fontSize(20).text('INVOICE', 400, 50, { align: 'right' });
            doc.fontSize(10).text(`Number: ${invoice.id.slice(0, 8)}`, 400, 75, { align: 'right' });
            doc.text(`Date: ${new Date(invoice.created_at).toLocaleDateString()}`, 400, 90, { align: 'right' });

            // DETAILS
            doc.moveDown(4);
            doc.fontSize(12).fillColor('#64748b').text('BILL TO:', 50, 150);
            doc.fillColor('#000000').fontSize(14).text(invoice.patient_name, 50, 165);
            
            if (invoice.doctor_name) {
                doc.fontSize(12).fillColor('#64748b').text('ATTENDING DOCTOR:', 300, 150);
                doc.fillColor('#000000').fontSize(14).text(invoice.doctor_name, 300, 165);
            }

            // TABLE HEADER
            doc.moveDown(4);
            const tableTop = 230;
            doc.rect(50, tableTop, 500, 25).fill('#f1f5f9');
            doc.fillColor('#475569').fontSize(10).text('DESCRIPTION', 60, tableTop + 8);
            doc.text('AMOUNT', 450, tableTop + 8, { align: 'right', width: 90 });

            // TABLE ITEMS
            let currentY = tableTop + 35;
            items.forEach((item, i) => {
                doc.fillColor('#000000').text(item.description, 60, currentY);
                doc.text(`$${parseFloat(item.amount).toFixed(2)}`, 450, currentY, { align: 'right', width: 90 });
                currentY += 25;
                
                doc.moveTo(50, currentY - 5).lineTo(550, currentY - 5).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
            });

            // TOTAL
            doc.moveDown(2);
            doc.fillColor('#6366f1').fontSize(18).text(`TOTAL AMOUNT: $${parseFloat(invoice.total_amount).toFixed(2)}`, 50, currentY + 20, { align: 'right', width: 500 });
            
            doc.fontSize(12).fillColor(invoice.payment_status === 'Paid' ? '#10b981' : '#f59e0b')
                .text(`Status: ${invoice.payment_status}`, 50, currentY + 50, { align: 'right', width: 500 });

            // FOOTER
            doc.fontSize(10).fillColor('#94a3b8').text('Thank you for choosing MedDash Security Platform.', 50, 700, { align: 'center', width: 500 });

            doc.end();
        });
    } catch (error) {
        console.error('PDF generation error:', error);
        return new Response(error.message, { status: 500 });
    }
}
