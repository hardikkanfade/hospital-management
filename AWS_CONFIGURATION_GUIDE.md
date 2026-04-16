# AWS Infrastructure & Environment Configuration Guide

This document provides a step-by-step walkthrough for setting up the required AWS services and capturing the environment variables needed for the **VitalSync / MedDash** platform.

---

## 🔑 Phase 1: Identity & Access Management (IAM)
Before setting up specific services, you need a set of credentials that allow the application to communicate with AWS.

1.  **Log in** to your AWS Management Console.
2.  Search for **IAM** (Identity and Access Management).
3.  Go to **Users** -> **Create user**.
4.  **User name**: `vitalsync-app-user`.
5.  **Permissions**: Select **Attach policies directly**.
    - Search for and add: `AmazonS3FullAccess`
    - Search for and add: `AWSKeyManagementServicePowerUser` (or create a custom policy allowing `kms:Encrypt` and `kms:Decrypt`).
6.  Finish creating the user.
7.  Click on the newly created user -> **Security credentials** tab.
8.  Scroll down to **Access keys** -> **Create access key**.
    - Select **Application running outside AWS**.
9.  **Capture your keys**:
    - `AWS_ACCESS_KEY_ID`: (e.g., `AKIA...`)
    - `AWS_SECRET_ACCESS_KEY`: (e.g., `wJalr...`) **Save this immediately; it won't be shown again.**

---

## 🐘 Phase 2: Relational Database Service (RDS)
This will host your PostgreSQL database.

1.  Search for **RDS** in the AWS Console.
2.  Click **Create database**.
3.  **Engine**: `PostgreSQL`.
4.  **Templates**: `Free tier` (for testing) or `Production`.
5.  **Settings**:
    - **DB instance identifier**: `hospital-management-db`.
    - **Master username**: Choose one (e.g., `dbadmin`). This is your **`DB_USER`**.
    - **Master password**: Choose a strong one. This is your **`DB_PASSWORD`**.
6.  **Connectivity**: 
    - **Public access**: `Yes` (if you want to connect from your local machine) or `No` (if only EC2 will access it).
7.  Click **Create database**.
8.  Once status is "Available", click on the DB name.
9.  **Connectivity & security**: 
    - **Endpoint**: This is your **`DB_HOST`** (e.g., `hospital-db.xyz.us-east-1.rds.amazonaws.com`).
    - **Port**: Default is `5432`. This is your **`DB_PORT`**.

---

## 📦 Phase 3: Simple Storage Service (S3)
For storing patient photos and medical artifacts.

1.  Search for **S3** in the AWS Console.
2.  Click **Create bucket**.
3.  **Bucket name**: Choose a globally unique name (e.g., `vitalsync-vault-2026`). This is your **`NEXT_PUBLIC_AWS_BUCKET_NAME`**.
4.  **Region**: Note the region (e.g., `us-east-1`). This is your **`NEXT_PUBLIC_AWS_REGION`**.
5.  **Object Ownership**: ACLs disabled (recommended).
6.  **Block Public Access**: Keep "Block all public access" ON (the app uses signed URLs for security).
7.  Click **Create bucket**.

---

## 🔐 Phase 4: Key Management Service (KMS)
For encrypting sensitive National IDs.

1.  Search for **KMS** in the AWS Console.
2.  Go to **Customer managed keys** -> **Create key**.
3.  **Key type**: `Symmetric`.
4.  **Key usage**: `Encrypt and decrypt`.
5.  **Alias**: `vitalsync-kms-key`.
6.  **Key administrators**: Select your own user.
7.  **Key users**: Select the IAM user you created in Phase 1 (`vitalsync-app-user`).
8.  Click **Finish**.
9.  Click on the key you just created.
10. **Key ID**: Capture the UUID (e.g., `1234abcd-12ab-34cd-56ef-1234567890ab`). This is your **`AWS_KMS_KEY_ID`**.

---

## 🌐 Phase 5: NextAuth & Environment Finalization

### Generating NEXTAUTH_SECRET
Open a terminal (PowerShell or Bash) and run:
```bash
# Using openssl
openssl rand -base64 32
```
Or use a random strong string. This is your **`NEXTAUTH_SECRET`**.

### Determining NEXTAUTH_URL
- **Locally**: `http://localhost:3000`
- **On EC2**: `http://your-ec2-public-ip:3000`

---

## 📝 The Final `.env.local` Template
Copy this into your project and fill the values from the steps above:

```env
# Database Settings
DB_HOST=your-rds-endpoint.aws.com
DB_PORT=5432
DB_NAME=hospital_db
DB_USER=dbadmin
DB_PASSWORD=your-secure-password

# Authentication
NEXTAUTH_SECRET=your-randomly-generated-secret
NEXTAUTH_URL=http://localhost:3000

# AWS Service Integration
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_AWS_BUCKET_NAME=your-unique-bucket-name
AWS_ACCESS_KEY_ID=AKIA...your-iam-key
AWS_SECRET_ACCESS_KEY=your-iam-secret-key
AWS_KMS_KEY_ID=your-kms-uuid
```

---

## 🚀 Deployment Summary
1.  **VPC Config**: Ensure your RDS Security Group allows inbound traffic from your EC2 instance's IP on port 5432.
2.  **IAM Policy**: Ensure the `vitalsync-app-user` has `kms:GenerateDataKey`, `kms:Encrypt`, and `kms:Decrypt` permissions on the specific Key ID.
3.  **Docker**: Pass these environment variables to the container using a `.env` file as described in `DEPLOYMENT_EC2.md`.
