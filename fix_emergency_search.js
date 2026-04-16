require('dotenv').config();
const { Pool } = require('pg');
const crypto = require('crypto');
const { KMSClient, EncryptCommand } = require("@aws-sdk/client-kms");

const kmsClient = new KMSClient({
    region: process.env.NEXT_PUBLIC_AWS_REGION,
    credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
});

const pool = new Pool({
  host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: 5432, ssl: { rejectUnauthorized: false }
});

async function fix() {
    const plaintext = "AADHAAR-1234-5678";
    
    // 1. Generate the SHA-256 Hash (for searching)
    const hash = crypto.createHash('sha256').update(plaintext).digest('hex');
    
    // 2. Generate the KMS Encryption (for security)
    const command = new EncryptCommand({ KeyId: process.env.AWS_KMS_KEY_ID, Plaintext: Buffer.from(plaintext) });
    const { CiphertextBlob } = await kmsClient.send(command);
    const encrypted = Buffer.from(CiphertextBlob).toString('base64');
    
    // 3. Update both columns
    await pool.query(
        "UPDATE patients SET national_id = $1, national_id_encrypted = $2 WHERE name = 'Sanjay Patel'", 
        [hash, encrypted]
    );
    
    console.log("✅ SEARCH SYNC COMPLETE!");
    console.log("Patient: Sanjay Patel");
    console.log("Search ID: AADHAAR-1234-5678");
    process.exit();
}
fix();
