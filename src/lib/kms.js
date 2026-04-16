import { KMSClient, EncryptCommand, DecryptCommand } from "@aws-sdk/client-kms";

const kmsClient = new KMSClient({
    region: process.env.NEXT_PUBLIC_AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

export async function encryptID(text) {
    if (!text) return null;
    const command = new EncryptCommand({
        KeyId: process.env.AWS_KMS_KEY_ID,
        Plaintext: Buffer.from(text),
    });
    const { CiphertextBlob } = await kmsClient.send(command);
    return Buffer.from(CiphertextBlob).toString('base64');
}

export async function decryptID(encryptedBase64) {
    if (!encryptedBase64) return null;
    const command = new DecryptCommand({
        CiphertextBlob: Buffer.from(encryptedBase64, 'base64'),
    });
    const { Plaintext } = await kmsClient.send(command);
    return Buffer.from(Plaintext).toString();
}
