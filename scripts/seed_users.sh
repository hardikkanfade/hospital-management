#!/bin/bash

# Configuration
RDS_HOST="vitalsync-db.cl0s6o66gdef.ap-south-1.rds.amazonaws.com"
RDS_USER="dbadmin"
RDS_DB="hospital_db"
export PGPASSWORD="dbadmin1234"

# HASHES for Admin@1234 and Doctor@1234
HASH_ADMIN='$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgJRpS1k.7o.hH9GHeG.5O.R.8u6'
HASH_DOCTOR='$2a$10$V0v1f.O9S6rXJ21egIsG+VIl.eOea6u8aG8u6Gv9Xl.eOea6u8a'

echo "🧹 Re-seeding $RDS_DB..."

SEED_SQL=$(cat << SQL
DO \$\$
DECLARE
    v_hospital_id UUID;
BEGIN
    -- 1. Create Hospital if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM hospitals WHERE name = 'VitalSync General - AWS HQ') THEN
        INSERT INTO hospitals (name, address, city, state)
        VALUES ('VitalSync General - AWS HQ', '123 Cloud St', 'Mumbai', 'MH');
    END IF;

    SELECT id INTO v_hospital_id FROM hospitals WHERE name = 'VitalSync General - AWS HQ' LIMIT 1;

    -- 2. Reset Users
    DELETE FROM users;

    -- 3. Insert Users
    INSERT INTO users (hospital_id, name, email, password_hash, role) VALUES 
    (v_hospital_id, 'Super Admin', 'admin@vitalsync.com', '$HASH_ADMIN', 'super_admin'),
    (v_hospital_id, 'Hospital Admin', 'sneha.patil@vitalsync.com', '$HASH_ADMIN', 'hospital_admin'),
    (v_hospital_id, 'Dr. Rahul Mehta', 'rahul.mehta@vitalsync.com', '$HASH_DOCTOR', 'doctor'),
    (v_hospital_id, 'Dr. Priya Nair', 'priya.nair@vitalsync.com', '$HASH_DOCTOR', 'doctor'),
    (v_hospital_id, 'Dr. Arjun Singh', 'arjun.singh@vitalsync.com', '$HASH_DOCTOR', 'doctor'),
    (v_hospital_id, 'Ravi Kumar', 'ravi.kumar@vitalsync.com', '$HASH_DOCTOR', 'receptionist'),
    (v_hospital_id, 'Anita Desai', 'anita.desai@vitalsync.com', '$HASH_DOCTOR', 'compliance_officer');

END \$\$;
SQL
)

echo "$SEED_SQL" | psql -h $RDS_HOST -U $RDS_USER -d $RDS_DB
echo "✅ Seeding successful!"
