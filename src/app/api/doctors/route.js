import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        const session = await requireRole('hospital_admin', 'super_admin');
        const hospitalId = session.user.hospital_id;

        const formData = await request.formData();
        
        const name = formData.get('name');
        const email = formData.get('email');
        const specialization = formData.get('specialization');
        const licenseNumber = formData.get('licenseNumber');
        const experience = formData.get('experience');
        const qualifications = formData.get('qualifications');
        const gender = formData.get('gender');
        const contact = formData.get('contact');
        const consultationFee = formData.get('consultationFee');
        const availabilityDays = formData.get('availabilityDays');
        
        // Auto-generate a password for the doctor (they should change it on first login)
        const tempPassword = Math.random().toString(36).slice(-8);
        const passwordHash = bcrypt.hashSync(tempPassword, 10);

        // 1. Create User
        const userRes = await query(
            "INSERT INTO users (hospital_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id",
            [hospitalId, name, email, passwordHash, 'doctor']
        );
        const userId = userRes.rows[0].id;

        // 2. Create Doctor Profile
        const docRes = await query(
            `INSERT INTO doctor_profiles (
                hospital_id, user_id, name, specialization, license_number, 
                experience, qualifications, gender, contact, email, 
                consultation_fee, availability_days
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
            [
                hospitalId, userId, name, specialization, licenseNumber,
                experience, qualifications, gender, contact, email,
                consultationFee, availabilityDays
            ]
        );
        const doctorId = docRes.rows[0].id;

        // Handle Photograph
        const photo = formData.get('photo');
        if (photo && photo.size > 0) {
            const photoBuffer = Buffer.from(await photo.arrayBuffer());
            const photoFileName = `doctors/${doctorId}/photo-${photo.name}`;
            await s3Client.send(new PutObjectCommand({
                Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                Key: photoFileName,
                Body: photoBuffer,
                ContentType: photo.type
            }));
            await query("UPDATE doctor_profiles SET photo_url = $1 WHERE id = $2", [photoFileName, doctorId]);
        }

        // Handle Documents (License etc)
        const files = formData.getAll('documents');
        for (const file of files) {
            if (file instanceof File && file.size > 0) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const fileKey = `doctors/${doctorId}/doc-${Date.now()}-${file.name}`;

                await s3Client.send(new PutObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: fileKey,
                    Body: buffer,
                    ContentType: file.type
                }));
                // We could store these in a separate doctor_documents table if needed, 
                // but for now we'll just log it in audit.
            }
        }

        // Audit Log
        await query(
            "INSERT INTO audit_log (hospital_id, actor_id, action, table_name, record_id, new_value) VALUES ($1, $2, $3, $4, $5, $6)",
            [hospitalId, session.user.id, 'CREATE_DOCTOR', 'doctor_profiles', doctorId, JSON.stringify({ name, email, tempPassword })]
        );

        return NextResponse.json({ success: true, doctorId, tempPassword });
    } catch (error) {
        console.error('Error registering doctor:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await requireRole('hospital_admin', 'super_admin', 'receptionist', 'doctor', 'compliance_officer');
        const hospitalId = session.user.hospital_id;

        const res = await query(
            "SELECT * FROM doctor_profiles WHERE hospital_id = $1 ORDER BY registered_at DESC",
            [hospitalId]
        );

        const doctors = await Promise.all(res.rows.map(async (doc) => {
            if (doc.photo_url) {
                const signCommand = new GetObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: doc.photo_url
                });
                doc.signedPhotoUrl = await getSignedUrl(s3Client, signCommand, { expiresIn: 3600 });
            }
            return doc;
        }));

        return NextResponse.json(doctors);
    } catch (error) {
        console.error('Error fetching doctors:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
