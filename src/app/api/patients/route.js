import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { encryptID } from '@/lib/kms';
import crypto from 'crypto';

// Helper to create a consistent hash for searching/duplicate checks
const getIDHash = (id) => crypto.createHash('sha256').update(id).digest('hex');

export async function POST(request) {
    try {
        const session = await requireRole('hospital_admin', 'receptionist', 'super_admin');
        const hospitalId = session.user.hospital_id;

        const formData = await request.formData();
        const nationalId = formData.get('nationalId');
        const nationalIdType = formData.get('nationalIdType');

        // CHANGE 3: Duplicate Check
        if (nationalId) {
            const nationalIdHash = getIDHash(nationalId);
            const existing = await query(
                "SELECT id, name FROM patients WHERE hospital_id = $1 AND national_id = $2",
                [hospitalId, nationalIdHash]
            );

            if (existing.rows.length > 0) {
                return NextResponse.json({ 
                    success: false, 
                    warning: true,
                    message: `A patient with this ID already exists: ${existing.rows[0].name} (ID: ${existing.rows[0].id})`,
                    patient: existing.rows[0]
                }, { status: 409 });
            }
        }

        // Encrypt National ID for storage
        const nationalIdEncrypted = await encryptID(nationalId);
        const nationalIdHash = nationalId ? getIDHash(nationalId) : null;

        // Extract other fields
        const name = formData.get('name');
        const dob = formData.get('dob');
        const age = formData.get('age');
        const gender = formData.get('gender');
        const bloodGroup = formData.get('bloodGroup');
        const email = formData.get('email');
        const contact = formData.get('contact');
        const street = formData.get('street');
        const city = formData.get('city');
        const state = formData.get('state');
        const zip = formData.get('zip');
        const emergencyName = formData.get('emergencyName');
        const emergencyRelation = formData.get('emergencyRelation');
        const emergencyPhone = formData.get('emergencyPhone');
        const pastDiseases = formData.get('pastDiseases');
        const allergies = formData.get('allergies');
        const medications = formData.get('medications');
        const diabetes = formData.get('diabetes') === 'true';
        const hypertension = formData.get('hypertension') === 'true';
        const asthma = formData.get('asthma') === 'true';

        // Insert into DB first to get UUID
        const res = await query(
            `INSERT INTO patients (
                hospital_id, name, national_id, national_id_type, national_id_encrypted, 
                dob, age, gender, blood_group, contact, email, street, city, state, zip, 
                emergency_name, emergency_relation, emergency_phone, past_diseases, 
                allergies, medications, diabetes, hypertension, asthma
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24) RETURNING id`,
            [
                hospitalId, name, nationalIdHash, nationalIdType, nationalIdEncrypted,
                dob, age, gender, bloodGroup, contact, email, street, city, state, zip,
                emergencyName, emergencyRelation, emergencyPhone, pastDiseases,
                allergies, medications, diabetes, hypertension, asthma
            ]
        );

        const patientId = res.rows[0].id;

        // Handle Photograph if present
        const photo = formData.get('photo');
        if (photo && photo.size > 0) {
            const photoBuffer = Buffer.from(await photo.arrayBuffer());
            const photoFileName = `patients/${patientId}/photo-${photo.name}`;
            await s3Client.send(new PutObjectCommand({
                Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                Key: photoFileName,
                Body: photoBuffer,
                ContentType: photo.type
            }));
            await query("UPDATE patients SET photo_url = $1 WHERE id = $2", [photoFileName, patientId]);
        }

        // Upload Test Results to S3 and save to test_results table
        const files = formData.getAll('testResults');
        for (const file of files) {
            if (file instanceof File && file.size > 0) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const fileKey = `patients/${patientId}/${Date.now()}-${file.name}`;

                await s3Client.send(new PutObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: fileKey,
                    Body: buffer,
                    ContentType: file.type
                }));

                await query(
                    "INSERT INTO test_results (hospital_id, patient_id, test_name, file_key) VALUES ($1, $2, $3, $4)",
                    [hospitalId, patientId, file.name, fileKey]
                );
            }
        }

        // CHANGE 1: Audit Log
        await query(
            "INSERT INTO audit_log (hospital_id, actor_id, action, table_name, record_id, new_value) VALUES ($1, $2, $3, $4, $5, $6)",
            [hospitalId, session.user.id, 'CREATE_PATIENT', 'patients', patientId, JSON.stringify({ name })]
        );

        return NextResponse.json({ success: true, patientId });
    } catch (error) {
        console.error('Error registering patient:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 500 });
    }
}

export async function GET(request) {
    try {
        const session = await requireRole('hospital_admin', 'receptionist', 'super_admin', 'doctor', 'compliance_officer');
        const hospitalId = session.user.hospital_id;

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');
        
        let sql = "SELECT * FROM patients WHERE hospital_id = $1";
        const params = [hospitalId];

        if (search) {
            const searchHash = getIDHash(search);
            sql += " AND (name ILIKE $2 OR national_id = $3)";
            params.push(`%${search}%`, searchHash);
        }

        sql += " ORDER BY registered_at DESC";

        const res = await query(sql, params);
        return NextResponse.json(res.rows);
    } catch (error) {
        console.error('Error fetching patients:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
