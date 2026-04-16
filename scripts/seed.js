require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_HOST !== 'localhost' ? { rejectUnauthorized: false } : false,
});

async function seed() {
  const client = await pool.connect();
  try {
    console.log('--- Initializing VitalSync Seed ---');

    // 1. Create Default Hospital
    const hospRes = await client.query(
      "INSERT INTO hospitals (name, city, state) VALUES ($1, $2, $3) RETURNING id",
      ['VitalSync Global Hub', 'Bangalore', 'Karnataka']
    );
    const hospitalId = hospRes.rows[0].id;
    console.log(`✅ Hospital Created: ${hospitalId}`);

    // 2. Create Super Admin User
    const passwordHash = await bcrypt.hash('admin123', 10);
    await client.query(
      "INSERT INTO users (hospital_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)",
      [hospitalId, 'Global Admin', 'admin@vitalsync.com', passwordHash, 'super_admin']
    );
    console.log('✅ Super Admin Created: admin@vitalsync.com / admin123');

    console.log('--- Seed Complete ---');
  } catch (err) {
    console.error('❌ Seeding Failed:', err);
  } finally {
    client.release();
    process.exit();
  }
}

seed();
