import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const key = `patients/${id}/data.json`;

        const getObjCommand = new GetObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Key: key
        });

        const response = await s3Client.send(getObjCommand);
        const bodyContents = await response.Body.transformToString();
        const data = JSON.parse(bodyContents);

        // Generate presigned URLs for all test results
        if (data.testResults && data.testResults.length > 0) {
            const signedResults = await Promise.all(
                data.testResults.map(async (fileKey) => {
                    const signCommand = new GetObjectCommand({
                        Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                        Key: fileKey
                    });
                    const url = await getSignedUrl(s3Client, signCommand, { expiresIn: 3600 });
                    return { key: fileKey, url };
                })
            );
            data.signedTestResults = signedResults;
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching patient details:', error);
        return NextResponse.json({ error: error.message }, { status: 404 });
    }
}

export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        const formData = await request.formData();
        const age = formData.get('age');
        const contact = formData.get('contact');
        const newFiles = formData.getAll('newTestResults');

        // 1. Fetch existing data
        const getCommand = new GetObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Key: `patients/${id}/data.json`
        });
        const currentRes = await s3Client.send(getCommand);
        const currentData = JSON.parse(await currentRes.Body.transformToString());

        // 2. Update metadata
        if (age) currentData.age = age;
        if (contact) currentData.contact = contact;
        currentData.updatedAt = new Date().toISOString();

        // 3. Upload new files if any
        for (const file of newFiles) {
            if (file.size > 0) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const fileName = `patients/${id}/${Date.now()}-${file.name}`;

                await s3Client.send(new PutObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: fileName,
                    Body: buffer,
                    ContentType: file.type
                }));

                currentData.testResults.push(fileName);
            }
        }

        // 4. Save updated data back to S3
        await s3Client.send(new PutObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Key: `patients/${id}/data.json`,
            Body: JSON.stringify(currentData),
            ContentType: 'application/json'
        }));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating patient:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
