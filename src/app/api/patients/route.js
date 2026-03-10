import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { PutObjectCommand, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function POST(request) {
    try {
        const formData = await request.formData();
        const patientName = formData.get('name');
        const patientAge = formData.get('age');
        const patientGender = formData.get('gender');
        const contact = formData.get('contact');
        const files = formData.getAll('testResults');

        const patientId = Date.now().toString();
        const patientData = {
            id: patientId,
            name: patientName,
            age: patientAge,
            gender: patientGender,
            contact: contact,
            registeredAt: new Date().toISOString(),
            testResults: []
        };

        // Upload files to S3
        for (const file of files) {
            if (file.size > 0) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const fileName = `patients/${patientId}/${Date.now()}-${file.name}`;

                await s3Client.send(new PutObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: fileName,
                    Body: buffer,
                    ContentType: file.type
                }));

                patientData.testResults.push(fileName);
            }
        }

        // Upload patient metadata JSON to S3
        await s3Client.send(new PutObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Key: `patients/${patientId}/data.json`,
            Body: JSON.stringify(patientData),
            ContentType: 'application/json'
        }));

        return NextResponse.json({ success: true, patientId });
    } catch (error) {
        console.error('Error registering patient:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        const command = new ListObjectsV2Command({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Prefix: 'patients/',
        });

        const { Contents } = await s3Client.send(command);

        if (!Contents) return NextResponse.json([]);

        // Get all patient data.json files
        const patientDataKeys = Contents.filter(c => c.Key.endsWith('/data.json')).map(c => c.Key);
        const patients = [];

        for (const key of patientDataKeys) {
            try {
                // Get the JSON content directly from S3
                const getObjCommand = new GetObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: key
                });

                const response = await s3Client.send(getObjCommand);
                const bodyContents = await response.Body.transformToString();
                const data = JSON.parse(bodyContents);

                // For each test result, generate a presigned URL
                if (data.testResults && data.testResults.length > 0) {
                    const signedResults = await Promise.all(
                        data.testResults.map(async (fileKey) => {
                            const signCommand = new GetObjectCommand({
                                Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                                Key: fileKey
                            });
                            // URL expires in 1 hour
                            const url = await getSignedUrl(s3Client, signCommand, { expiresIn: 3600 });
                            return { key: fileKey, url };
                        })
                    );
                    data.signedTestResults = signedResults;
                }

                patients.push(data);
            } catch (err) {
                console.error(`Error fetching data for ${key}:`, err);
            }
        }

        // Sort by registeredAt desc
        patients.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));

        return NextResponse.json(patients);
    } catch (error) {
        console.error('Error fetching patients:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
