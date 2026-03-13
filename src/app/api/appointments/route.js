import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { PutObjectCommand, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';

export async function POST(request) {
    try {
        const body = await request.json();
        const appointmentId = `APT-${Date.now()}`;

        const appointmentData = {
            id: appointmentId,
            ...body,
            status: 'Scheduled',
            createdAt: new Date().toISOString()
        };

        await s3Client.send(new PutObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Key: `appointments/${appointmentId}/data.json`,
            Body: JSON.stringify(appointmentData),
            ContentType: 'application/json'
        }));

        return NextResponse.json({ success: true, appointmentId });
    } catch (error) {
        console.error('Error creating appointment:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        const command = new ListObjectsV2Command({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Prefix: 'appointments/',
        });

        const { Contents } = await s3Client.send(command);
        if (!Contents) return NextResponse.json([]);

        const dataKeys = Contents.filter(c => c.Key.endsWith('/data.json')).map(c => c.Key);
        const appointments = [];

        for (const key of dataKeys) {
            try {
                const getObjCommand = new GetObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: key
                });
                const response = await s3Client.send(getObjCommand);
                const bodyContents = await response.Body.transformToString();
                appointments.push(JSON.parse(bodyContents));
            } catch (err) {
                console.error(`Error fetching appointment for ${key}:`, err);
            }
        }

        appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return NextResponse.json(appointments);
    } catch (error) {
        console.error('Error fetching appointments:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
