require('dotenv').config();
const { Pool } = require('pg');
const { KMSClient, EncryptCommand } = require("@aws-sdk/client-kms");

const kmsClient = new KMSClient({
    region: process.env.NEXT_PUBLIC_AWS_REGION,
    credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
});

const pool = new Pool({
  host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: 5432, ssl: { rejectUnauthorized: false }
});

async function update() {
    const plaintext = "AADHAAR-1234-5678";
    const command = new EncryptCommand({ KeyId: process.env.AWS_KMS_KEY_ID, Plaintext: Buffer.from(plaintext) });
    const { CiphertextBlob } = await kmsClient.send(command);
    const encrypted = Buffer.from(CiphertextBlob).toString('base64');
    
    await pool.query("UPDATE patients SET national_id_encrypted = $1 WHERE name = 'Sanjay Patel'", [encrypted]);
    console.log("✅ FIXED ID SET FOR SANJAY PATEL!");
    console.log("Use this ID in the Emergency Portal: AADHAAR-1234-5678");
    process.exit();
}
update();
