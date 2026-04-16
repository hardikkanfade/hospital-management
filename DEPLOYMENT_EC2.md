# Deploying VitalSync / MedDash to AWS

This guide provides comprehensive instructions for deploying the modernized, high-security hospital management application on AWS using **Next.js**, **PostgreSQL (RDS)**, and **AWS KMS**.

## Infrastructure Requirements
- **EC2 Instance**: Ubuntu 22.04 LTS (t3.medium recommended for production).
- **RDS Instance**: PostgreSQL 15+ (db.t3.micro for dev, db.t3.small for production).
- **KMS Key**: Symmetric key for National ID encryption (get the `Key ID` or `ARN`).
- **S3 Bucket**: For clinical artifacts and patient photos.
- **Security Group Config**:
  - Port 22 (SSH)
  - Port 3000 (App Traffic)
  - Port 5432 (PostgreSQL - only if RDS is in a different SG)

---

## Step 1: Database Initialization (RDS)
1. Create a PostgreSQL instance in Amazon RDS.
2. Ensure "Public Access" is off if within the same VPC as EC2.
3. Connect to the database using `psql` or PGAdmin and execute the schema initialization:
   ```bash
   psql -h your-rds-endpoint -U postgres -d vitalsync -f src/lib/schema.sql
   ```

## Step 2: Server Preparation (EC2)
Connect to your instance and install dependencies:
```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose git
sudo usermod -aG docker $USER && newgrp docker
```

## Step 3: Deployment Configuration
Clone the repository and prepare the environment:
```bash
git clone <your-repo-url>
cd hospital-app
touch .env.local
```

### Environment Template (`.env.local`)
Fill in the following values:
```env
# Database
DB_HOST=your-rds-endpoint.aws.com
DB_PORT=5432
DB_NAME=vitalsync
DB_USER=postgres
DB_PASSWORD=your-secure-password

# NextAuth
NEXTAUTH_URL=http://your-ec2-ip:3000
NEXTAUTH_SECRET=generate-a-random-32-char-string

# AWS Integration
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_AWS_BUCKET_NAME=your-hospital-vault-bucket
AWS_ACCESS_KEY_ID=your-iam-access-key
AWS_SECRET_ACCESS_KEY=your-iam-secret-key
AWS_KMS_KEY_ID=your-kms-key-uuid
```

## Step 4: Launch Application
Use Docker Compose to build and serve the application:
```bash
# Build production bundle and start containers
docker-compose up -d --build
```

## Step 5: Post-Deployment Verification
1. Access the dashboard via `http://your-ec2-ip:3000`.
2. Login with the initial Super Admin account (created during schema init).
3. Verify KMS connectivity by creating a patient and checking if the National ID is masked in the DB but viewable in the UI.

---

## Maintenance & Monitoring
- **Check Application Health**: `docker-compose ps`
- **Audit Logs**: Access the `/api/emergency-access` endpoint or check the `audit_log` table in SQL.
- **Scale Out**: Use AWS Auto Scaling if traffic exceeds the capacity of a single t3.medium.
