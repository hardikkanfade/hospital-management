const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
  host: "vitalsync-db.cl0s6o66gdef.ap-south-1.rds.amazonaws.com",
  user: "dbadmin",
  password: "dbadmin1234",
  database: "hospital_db",
  port: 5432,
  ssl: { rejectUnauthorized: false }
});

async function seed() {
  const adminHash = await bcrypt.hash("Admin@1234", 10);
  const docHash   = await bcrypt.hash("Doctor@1234", 10);
  const recepHash = await bcrypt.hash("Recep@1234", 10);
  const compHash  = await bcrypt.hash("Comply@1234", 10);
  
  try {
    // 1. Get/Create Hospital
    const hospRes = await pool.query(
      "INSERT INTO hospitals (name) VALUES ('VitalSync General') ON CONFLICT DO NOTHING RETURNING id"
    );
    const hospId = hospRes.rows[0]?.id || (await pool.query("SELECT id FROM hospitals LIMIT 1")).rows[0].id;

    // 2. Clear old users (to update hashes)
    await pool.query("DELETE FROM users");

    // 3. Define the staff list
    const users = [
      ['Super Admin',        'admin@vitalsync.com',       adminHash, 'super_admin'],
      ['Sneha Patil',        'sneha.patil@vitalsync.com', adminHash, 'hospital_admin'],
      ['Dr. Rahul Mehta',    'rahul.mehta@vitalsync.com', docHash,   'doctor'],
      ['Dr. Priya Nair',     'priya.nair@vitalsync.com',  docHash,   'doctor'],
      ['Dr. Arjun Singh',    'arjun.singh@vitalsync.com', docHash,   'doctor'],
      ['Ravi Kumar',         'ravi.kumar@vitalsync.com',  recepHash, 'receptionist'],
      ['Anita Desai',        'anita.desai@vitalsync.com', compHash,  'compliance_officer']
    ];

    for (const [name, email, hash, role] of users) {
      await pool.query(
        "INSERT INTO users (hospital_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)",
        [hospId, name, email, hash, role]
      );
    }
    
    console.log("✅ ALL USERS CREATED SUCCESSFULLY!");
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    await pool.end();
  }
}

seed();
