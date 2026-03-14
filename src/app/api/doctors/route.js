import { NextResponse } from 'next/server';
import { s3Client } from '@/lib/s3';
import { PutObjectCommand, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function POST(request) {
    try {
        const formData = await request.formData();
        const doctorId = Date.now().toString();

        const doctorData = {
            id: doctorId,
            registeredAt: new Date().toISOString(),
            documents: []
        };

        for (const [key, value] of formData.entries()) {
            if (key === 'documents' || key === 'photo') continue;
            doctorData[key] = value;
        }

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
            doctorData.photoUrl = photoFileName;
        }

        const files = formData.getAll('documents');
        for (const file of files) {
            if (file.size > 0) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const fileName = `doctors/${doctorId}/${Date.now()}-${file.name}`;

                await s3Client.send(new PutObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: fileName,
                    Body: buffer,
                    ContentType: file.type
                }));

                doctorData.documents.push(fileName);
            }
        }

        await s3Client.send(new PutObjectCommand({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Key: `doctors/${doctorId}/data.json`,
            Body: JSON.stringify(doctorData),
            ContentType: 'application/json'
        }));

        return NextResponse.json({ success: true, doctorId });
    } catch (error) {
        console.error('Error registering doctor:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        const command = new ListObjectsV2Command({
            Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
            Prefix: 'doctors/',
        });

        const { Contents } = await s3Client.send(command);

        if (!Contents) return NextResponse.json([]);

        const doctorDataKeys = Contents.filter(c => c.Key.endsWith('/data.json')).map(c => c.Key);
        const doctors = [];

        for (const key of doctorDataKeys) {
            try {
                const getObjCommand = new GetObjectCommand({
                    Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                    Key: key
                });

                const response = await s3Client.send(getObjCommand);
                const bodyContents = await response.Body.transformToString();
                const data = JSON.parse(bodyContents);

                if (data.documents && data.documents.length > 0) {
                    const signedResults = await Promise.all(
                        data.documents.map(async (fileKey) => {
                            const signCommand = new GetObjectCommand({
                                Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                                Key: fileKey
                            });
                            // URL expires in 1 hour
                            const url = await getSignedUrl(s3Client, signCommand, { expiresIn: 3600 });
                            return { key: fileKey, url };
                        })
                    );
                    data.signedDocuments = signedResults;
                }

                if (data.photoUrl) {
                    const signCommand = new GetObjectCommand({
                        Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
                        Key: data.photoUrl
                    });
                    data.signedPhotoUrl = await getSignedUrl(s3Client, signCommand, { expiresIn: 3600 });
                }

                doctors.push(data);
            } catch (err) {
                console.error(`Error fetching data for ${key}:`, err);
            }
        }

        // Sort by registeredAt desc
        doctors.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));

        return NextResponse.json(doctors);
    } catch (error) {
        console.error('Error fetching doctors:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
