#!/bin/bash

# Load Environment Variables
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "🚀 Starting Database Seeding on $DB_HOST..."

# 1. Create a temporary hashing script using Node.js
cat << 'EOF' > hash_helper.js
const bcrypt = require('bcryptjs');
const password = process.argv[2];
console.log(bcrypt.hashSync(password, 10));
EOF

# 2. Function to generate SQL
generate_sql() {
  local role=$1
  local name=$2
  local email=$3
  local password=$4
  local db_role=$5
  
  local hash=$(node hash_helper.js "$password")
  
  echo "INSERT INTO users (hospital_id, name, email, password_hash, role) 
        VALUES (v_hospital_id, '$name', '$email', '$hash', '$db_role') 
        ON CONFLICT (email) DO NOTHING;"
}

# 3. Construct the Full SQL Script
SEED_SQL=$(cat << EOF
DO \$\$
DECLARE
    v_hospital_id UUID;
BEGIN
    -- Create Default Hospital if not exists
    INSERT INTO hospitals (name, address, city, state)
    VALUES ('VitalSync General - AWS HQ', '123 Cloud St', 'Mumbai', 'MH')
    ON CONFLICT DO NOTHING;

    SELECT id INTO v_hospital_id FROM hospitals WHERE name = 'VitalSync General - AWS HQ' LIMIT 1;

    -- Insert Users
    $(generate_sql "Super Admin" "Super Admin" "admin@vitalsync.com" "Admin@1234" "super_admin")
    $(generate_sql "Hospital Admin" "Sneha Patil" "sneha.patil@vitalsync.com" "Admin@1234" "hospital_admin")
    $(generate_sql "Doctor" "Dr. Rahul Mehta" "rahul.mehta@vitalsync.com" "Doctor@1234" "doctor")
    $(generate_sql "Doctor" "Dr. Priya Nair" "priya.nair@vitalsync.com" "Doctor@1234" "doctor")
    $(generate_sql "Doctor" "Dr. Arjun Singh" "arjun.singh@vitalsync.com" "Doctor@1234" "doctor")
    $(generate_sql "Receptionist" "Ravi Kumar" "ravi.kumar@vitalsync.com" "Recep@1234" "receptionist")
    $(generate_sql "Compliance" "Anita Desai" "anita.desai@vitalsync.com" "Comply@1234" "compliance_officer")

END \$\$;
EOF
)

# 4. Execute on RDS
echo "$SEED_SQL" | psql -h $DB_HOST -U $DB_USER -d $DB_NAME

# Cleanup
rm hash_helper.js
echo "✅ Database seeded with production credentials!"
