import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { decryptID } from '@/lib/kms';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const session = await requireRole('hospital_admin', 'receptionist', 'super_admin', 'doctor', 'compliance_officer');
        const hospitalId = session.user.hospital_id;

        const res = await query(
            "SELECT * FROM patients WHERE id = $1 AND hospital_id = $2",
            [id, hospitalId]
        );

        if (res.rows.length === 0) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        const patient = res.rows[0];

        // Decrypt National ID if user has permission
        if (patient.national_id_encrypted && ['hospital_admin', 'doctor', 'super_admin'].includes(session.user.role)) {
            patient.national_id_plain = await decryptID(patient.national_id_encrypted);
        }

        // Fetch test results
        const testsRes = await query(
            "SELECT * FROM test_results WHERE patient_id = $1 AND hospital_id = $2 ORDER BY uploaded_at DESC",
            [id, hospitalId]
        );

        const testResults = testsRes.rows;

        // Generate presigned URLs for test results
        const signedTestResults = await Promise.all(
            testResults.map(async (test) => {
                const signCommand = new GetObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: test.file_key
                });
                const url = await getSignedUrl(s3Client, signCommand, { expiresIn: 3600 });
                return { ...test, url };
            })
        );

        patient.signedTestResults = signedTestResults;

        // Log Data Access
        await query(
            "INSERT INTO data_access_log (hospital_id, accessor_id, patient_id, access_type, ip_address) VALUES ($1, $2, $3, $4, $5)",
            [hospitalId, session.user.id, id, 'normal', request.headers.get('x-forwarded-for') || '127.0.0.1']
        );

        return NextResponse.json(patient);
    } catch (error) {
        console.error('Error fetching patient details:', error);
        return NextResponse.json({ error: error.message }, { status: 404 });
    }
}

export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        const session = await requireRole('hospital_admin', 'doctor', 'super_admin');
        const hospitalId = session.user.hospital_id;

        const formData = await request.formData();
        const age = formData.get('age');
        const contact = formData.get('contact');
        const address = formData.get('address');
        const newFiles = formData.getAll('newTestResults');

        // Fetch old values for audit
        const oldRes = await query("SELECT * FROM patients WHERE id = $1 AND hospital_id = $2", [id, hospitalId]);
        const oldVal = oldRes.rows[0];

        if (!oldVal) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

        // Update basic info
        await query(
            "UPDATE patients SET age = COALESCE($1, age), contact = COALESCE($2, contact), street = COALESCE($3, street) WHERE id = $4 AND hospital_id = $5",
            [age, contact, address, id, hospitalId]
        );

        // Upload new files if any
        for (const file of newFiles) {
            if (file instanceof File && file.size > 0) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const fileKey = `patients/${id}/${Date.now()}-${file.name}`;

                await s3Client.send(new PutObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: fileKey,
                    Body: buffer,
                    ContentType: file.type
                }));

                await query(
                    "INSERT INTO test_results (hospital_id, patient_id, test_name, file_key) VALUES ($1, $2, $3, $4)",
                    [hospitalId, id, file.name, fileKey]
                );
            }
        }

        // Audit Log
        await query(
            "INSERT INTO audit_log (hospital_id, actor_id, action, table_name, record_id, old_value, new_value) VALUES ($1, $2, $3, $4, $5, $6, $7)",
            [hospitalId, session.user.id, 'UPDATE_PATIENT', 'patients', id, JSON.stringify(oldVal), JSON.stringify({ age, contact, address })]
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating patient:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
