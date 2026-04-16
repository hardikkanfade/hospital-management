require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
  ssl: { rejectUnauthorized: false }
});

async function seedLogistics() {
  const client = await pool.connect();
  try {
    console.log("🏥 Initializing Ward Logistics (Admitting Patients)...");

    // 1. Get Hospital, Patients, and Beds
    const hospId = (await client.query("SELECT id FROM hospitals LIMIT 1")).rows[0].id;
    const patients = (await client.query("SELECT id FROM patients LIMIT 5")).rows;
    const beds = (await client.query("SELECT id FROM beds WHERE status = 'Vacant' LIMIT 5")).rows;
    const doctors = (await client.query("SELECT id FROM doctor_profiles LIMIT 3")).rows;

    if (patients.length === 0 || beds.length === 0) {
        console.log("❌ No patients or vacant beds found. Run master_seed.js first!");
        return;
    }

    // 2. Admit 5 Patients into 5 Beds
    for (let i = 0; i < patients.length; i++) {
        const patientId = patients[i].id;
        const bedId = beds[i].id;
        const doctorId = doctors[i % doctors.length].id;

        // Create Admission
        await client.query(
            "INSERT INTO admissions (hospital_id, patient_id, bed_id, doctor_id, admission_type) VALUES ($1, $2, $3, $4, 'IPD')",
            [hospId, patientId, bedId, doctorId]
        );

        // Update Bed Status to Occupied
        await client.query(
            "UPDATE beds SET status = 'Occupied' WHERE id = $1",
            [bedId]
        );
        
        console.log(`✅ Admitted Patient to Bed: ${bedId}`);
    }

    console.log("🎉 LOGISTICS UPDATED! Check your Ward Logistics tab now.");
  } catch (err) {
    console.error(err);
  } finally {
    client.release();
    process.exit();
  }
}

seedLogistics();
