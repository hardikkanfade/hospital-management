require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { KMSClient, EncryptCommand } = require("@aws-sdk/client-kms");

const kmsClient = new KMSClient({
    region: process.env.NEXT_PUBLIC_AWS_REGION,
    credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
});

const pool = new Pool({
  host: process.env.DB_HOST, port: 5432, database: process.env.DB_NAME,
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, ssl: { rejectUnauthorized: false }
});

async function encrypt(text) {
    const command = new EncryptCommand({ KeyId: process.env.AWS_KMS_KEY_ID, Plaintext: Buffer.from(text) });
    const { CiphertextBlob } = await kmsClient.send(command);
    return Buffer.from(CiphertextBlob).toString('base64');
}

const USERS = [
  { name: 'Global Admin',    email: 'admin@vitalsync.com',       password: 'Admin@1234',      role: 'super_admin' },
  { name: 'Dr. Rahul Mehta', email: 'rahul.mehta@vitalsync.com', password: 'Doctor@1234',     role: 'doctor' },
  { name: 'Dr. Priya Nair',  email: 'priya.nair@vitalsync.com',  password: 'Doctor@1234',     role: 'doctor' },
  { name: 'Dr. Arjun Singh', email: 'arjun.singh@vitalsync.com', password: 'Doctor@1234',     role: 'doctor' },
  { name: 'Sneha Patil',     email: 'sneha.patil@vitalsync.com', password: 'Admin@1234',      role: 'hospital_admin' },
  { name: 'Ravi Kumar',      email: 'ravi.kumar@vitalsync.com',  password: 'Recep@1234',      role: 'receptionist' },
  { name: 'Anita Desai',     email: 'anita.desai@vitalsync.com', password: 'Comply@1234',     role: 'compliance_officer' },
];

const DOCTOR_PROFILES = [
  { name: 'Dr. Rahul Mehta', spec: 'Cardiology',    license: 'KAR-CARD-4521', exp: 12, fee: 800,  days: 'Mon,Wed,Fri', email: 'rahul.mehta@vitalsync.com' },
  { name: 'Dr. Priya Nair',  spec: 'Neurology',     license: 'KAR-NEUR-7832', exp: 9,  fee: 900,  days: 'Tue,Thu,Sat', email: 'priya.nair@vitalsync.com' },
  { name: 'Dr. Arjun Singh', spec: 'Orthopedics',   license: 'KAR-ORTH-3341', exp: 15, fee: 700,  days: 'Mon,Tue,Wed,Thu,Fri', email: 'arjun.singh@vitalsync.com' },
];

const PATIENTS = [
  { name: 'Amit Sharma',    age: 45, gender: 'Male',   blood: 'O+', contact: '9876543210' },
  { name: 'Kavitha Reddy',  age: 33, gender: 'Female', blood: 'A+', contact: '9765432109' },
  { name: 'Sanjay Patel',   age: 58, gender: 'Male',   blood: 'B+', contact: '9654321098' },
  { name: 'Meera Joshi',    age: 27, gender: 'Female', blood: 'AB-', contact: '9543210987' },
  { name: 'Rajan Pillai',   age: 62, gender: 'Male',   blood: 'O-', contact: '9432109876' },
  { name: 'Sunita Kulkarni',age: 41, gender: 'Female', blood: 'A-', contact: '9321098765' },
  { name: 'Vikram Bose',    age: 36, gender: 'Male',   blood: 'B-', contact: '9210987654' },
  { name: 'Pooja Iyer',     age: 24, gender: 'Female', blood: 'O+', contact: '9109876543' },
  { name: 'Deepak Nair',    age: 51, gender: 'Male',   blood: 'A+', contact: '9098765432' },
  { name: 'Lalitha Menon',  age: 68, gender: 'Female', blood: 'B+', contact: '9987654321' },
  { name: 'Harish Gowda',   age: 39, gender: 'Male',   blood: 'O+', contact: '9876012345' },
  { name: 'Nandini Rao',    age: 29, gender: 'Female', blood: 'AB+', contact: '9765901234' },
];

const WARDS = [
  { name: 'General Medicine', floor: 'Ground Floor', beds: 8 },
  { name: 'ICU', floor: '1st Floor', beds: 6 },
  { name: 'Cardiology Ward', floor: '2nd Floor', beds: 6 },
  { name: 'Orthopedics Ward', floor: '3rd Floor', beds: 6 },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("TRUNCATE audit_log, emergency_access_log, invoice_items, invoices, appointments, patients, beds, wards, doctor_profiles, users, hospitals CASCADE");

    const h = await client.query("INSERT INTO hospitals (name, city, state) VALUES ('VitalSync General', 'Bengaluru', 'Karnataka') RETURNING id");
    const hospitalId = h.rows[0].id;

    const userMap = {};
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      const r = await client.query("INSERT INTO users (hospital_id,name,email,password_hash,role) VALUES ($1,$2,$3,$4,$5) RETURNING id", [hospitalId, u.name, u.email, hash, u.role]);
      userMap[u.email] = r.rows[0].id;
    }

    const doctorIds = [];
    for (const dp of DOCTOR_PROFILES) {
      const r = await client.query(`INSERT INTO doctor_profiles (hospital_id,user_id,name,specialization,license_number,experience,consultation_fee,availability_days,email) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
           [hospitalId, userMap[dp.email], dp.name, dp.spec, dp.license, dp.exp, dp.fee, dp.days, dp.email]);
      doctorIds.push(r.rows[0].id);
    }

    for (const p of PATIENTS) {
      const encryptedId = await encrypt(`AADHAAR-${Math.floor(Math.random()*9000)+1000}`);
      await client.query(`INSERT INTO patients (hospital_id,name,age,gender,blood_group,contact,national_id_encrypted) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
           [hospitalId, p.name, p.age, p.gender, p.blood, p.contact, encryptedId]);
    }

    for (const w of WARDS) {
      const r = await client.query("INSERT INTO wards (hospital_id,name,floor,total_beds) VALUES ($1,$2,$3,$4) RETURNING id", [hospitalId, w.name, w.floor, w.beds]);
      for (let i = 1; i <= w.beds; i++) {
        await client.query("INSERT INTO beds (hospital_id,ward_id,bed_number,status) VALUES ($1,$2,$3,$4)", [hospitalId, r.rows[0].id, `BED-${i}`, 'Vacant']);
      }
    }

    await client.query("COMMIT");
    console.log("✅ MASTER SEED SUCCESSFUL! All users, doctors, patients, and wards are live.");
  } catch (e) { await client.query("ROLLBACK"); console.error(e); } finally { client.release(); process.exit(); }
}

seed();
