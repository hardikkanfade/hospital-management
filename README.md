# VitalSync / MedDash 🏥

**VitalSync** is a high-fidelity, multi-tenant Hospital Management System built with **Next.js**, **PostgreSQL**, and **AWS Cloud Services**. It modernizes clinical workflows with a focus on data security, real-time analytics, and role-based access control.

![Vibrant Dashboard Demo](https://images.unsplash.com/photo-1504868584819-f8e90526ef79?q=80&w=2070&auto=format&fit=crop)

## ✨ Core Features

- **🔐 Enterprise Security**: Integrated with **AWS KMS** for patient identity encryption and **Dual Biometric** emergency access protocols.
- **📊 Real-time Intelligence**: Interactive clinical dashboards providing insights into demographics, ward occupancy, and financial throughput.
- **🏥 Visual Logistics**: Grid-based **Ward & Bed Management** for real-time tracking of inpatient capacity.
- **💰 Automated Revenue Cycle**: Built-in billing system with automated **PDF Invoice Generation** upon encounter completion.
- **👥 Advanced RBAC**: Permission-driven interfaces for Super Admins, Doctors, Compliance Officers, and more.
- **🏛️ Audit Fidelity**: Every sensitive record interaction is cryptographically logged for compliance reviews.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router), React 19
- **Database**: PostgreSQL (AWS RDS)
- **Styling**: Tailwind CSS v4, Bootstrap 5, Glassmorphism Aesthetics
- **Cloud**: AWS S3 (Artifacts), AWS KMS (Encryption), AWS EC2 (Hosting)
- **Auth**: NextAuth.js v5 (JWT Strategy)
- **DevOps**: Docker, Docker Compose

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- AWS Account (S3, KMS, RDS)

### Step 1: Clone the Repository
```bash
git clone https://github.com/hardikkanfade/hospital-management.git
cd hospital-management
```

### Step 2: Configure Environment
Copy `.env.example` to `.env` and fill in your AWS and Database credentials. Refer to `AWS_CONFIGURATION_GUIDE.md` for detailed instructions.
```bash
cp .env.example .env
```

### Step 3: Launch with Docker
```bash
docker-compose up -d --build
```
Access the dashboard at `http://localhost:3000`.

## 📜 Documentation
- [AWS Configuration Guide](./AWS_CONFIGURATION_GUIDE.md) - How to setup RDS, S3, and KMS.
- [Deployment Guide](./DEPLOYMENT_EC2.md) - Instructions for hosting on AWS EC2.

---

## 🛡️ Security First
This application implements a "Break-Glass" emergency workflow. In critical scenarios, records can be decrypted only through dual biometric verification, with all events monitored by a specialized **Compliance Dashboard**.

## 🤝 Contributing
Contributions are welcome! Please follow the repository guidelines for pull requests.

## 📄 License
This project is for academic/demonstration purposes. Refer to LICENSE for full terms.
