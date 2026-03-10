# Deploying Hospital VitalSync to Amazon EC2

This guide providing step-by-step instructions for hosting your Next.js application on an EC2 instance using Docker.

## Prerequisites
- An AWS Account.
- An EC2 Instance (t2.micro or larger) running Ubuntu.
- Security Group allowing ports **22 (SSH)** and **3000 (HTTP)**.

## Step 1: Connect to your EC2 Instance
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

## Step 2: Install Docker & Docker Compose
Run the following commands on your EC2 instance:
```bash
# Update and install Docker
sudo apt-get update
sudo apt-get install -y docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

## Step 3: Transfer your Code
You can use Git to clone your repository or `scp` to transfer files:
```bash
git clone <your-repo-url>
cd hospital-app
```

## Step 4: Configure Environment Variables
Create a `.env` file on the EC2 instance in the root directory:
```env
NEXT_PUBLIC_AWS_REGION=your-region
NEXT_PUBLIC_AWS_BUCKET_NAME=your-bucket
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
NEXT_PUBLIC_S3_BASE_URL=https://your-bucket.s3.your-region.amazonaws.com
```

## Step 5: Launch with Docker Compose
```bash
# Build and start the container
docker-compose up -d --build
```

## Step 6: Verify Deployment
Navigate to `http://your-ec2-ip:3000` in your browser. 

---
### Maintenance Commands
- **View Logs**: `docker-compose logs -f`
- **Stop App**: `docker-compose down`
- **Update App**: (After pulling new code) `docker-compose up -d --build`
