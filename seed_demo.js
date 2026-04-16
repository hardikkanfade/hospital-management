require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { KMSClient, EncryptCommand } = require("@aws-sdk/client-kms");

// AWS Client Setup
const kmsClient = new KMSClient({
    region: process.env.NEXT_PUBLIC_AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false }
});

// Helper for Encryption
async function encrypt(text) {
    const command = new EncryptCommand({
        KeyId: process.env.AWS_KMS_KEY_ID,
        Plaintext: Buffer.from(text),
    });
    const { CiphertextBlob } = await kmsClient.send(command);
    return Buffer.from(CiphertextBlob).toString('base64');
}

// Demo Data from your script
const USERS = [
  { name: 'Global Admin',    email: 'admin@vitalsync.com',       password: 'Admin@1234',      role: 'super_admin' },
  { name: 'Dr. Rahul Mehta', email: 'rahul.mehta@vitalsync.com', password: 'Doctor@1234',     role: 'doctor' },
  { name: 'Sneha Patil',     email: 'sneha.patil@vitalsync.com', password: 'Admin@1234',      role: 'hospital_admin' },
  { name: 'Ravi Kumar',      email: 'ravi.kumar@vitalsync.com',  password: 'Recep@1234',      role: 'receptionist' }
];

const PATIENTS = [
  { name: 'Amit Sharma',    age: 45, gender: 'Male',   blood: 'O+', contact: '9876543210' },
  { name: 'Kavitha Reddy',  age: 33, gender: 'Female', blood: 'A+', contact: '9765432109' }
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('🚀 Starting Comprehensive AWS Seed...');

    // 1. Clear Old Data
    await client.query("TRUNCATE patients, wards, appointments, users, hospitals CASCADE");

    // 2. Insert Hospital
    const h = await client.query("INSERT INTO hospitals (name, city, state) VALUES ($1,$2,$3) RETURNING id", 
               ['VitalSync General', 'Bengaluru', 'Karnataka']);
    const hospitalId = h.rows[0].id;

    // 3. Insert Users
    const userMap = {};
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      const r = await client.query(
        "INSERT INTO users (hospital_id,name,email,password_hash,role) VALUES ($1,$2,$3,$4,$5) RETURNING id",
        [hospitalId, u.name, u.email, hash, u.role]
      );
      userMap[u.email] = r.rows[0].id;
      console.log(`✅ User Created: ${u.email}`);
    }
    
    // 4. Insert Wards
    await client.query("INSERT INTO wards (hospital_id, name, floor, total_beds) VALUES ($1, 'ICU', '1st', 5), ($1, 'General', '2nd', 10)", [hospitalId]);

    // 5. Insert Patients (with KMS Encryption)
    for (const p of PATIENTS) {
      const encryptedId = await encrypt(`DEMO-${Math.floor(Math.random()*9000)+1000}`);
      await client.query(
          `INSERT INTO patients (hospital_id,name,age,gender,blood_group,contact,national_id_encrypted)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [hospitalId, p.name, p.age, p.gender, p.blood, p.contact, encryptedId]
      );
      console.log(`✅ Patient Created (Encrypted): ${p.name}`);
    }

    console.log('🎉 SEEDING COMPLETE!');
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    client.release();
    process.exit();
  }
}

seed();
