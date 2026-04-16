-- VitalSync / MedDash PostgreSQL Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Hospitals (Multi-tenant)
CREATE TABLE hospitals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users & Auth
CREATE TYPE user_role AS ENUM ('super_admin', 'hospital_admin', 'compliance_officer', 'doctor', 'receptionist');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Patients
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    national_id VARCHAR(50), -- Plain for search (only if duplicate check requires it, but prompt says store encrypted)
    national_id_type VARCHAR(50), -- Aadhaar, Voter ID, Passport, DL
    national_id_encrypted TEXT, -- Encrypted with KMS
    dob DATE,
    age INTEGER,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    contact VARCHAR(20),
    email VARCHAR(255),
    street TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip VARCHAR(20),
    emergency_name VARCHAR(255),
    emergency_relation VARCHAR(100),
    emergency_phone VARCHAR(20),
    past_diseases TEXT,
    allergies TEXT,
    medications TEXT,
    diabetes BOOLEAN DEFAULT FALSE,
    hypertension BOOLEAN DEFAULT FALSE,
    asthma BOOLEAN DEFAULT FALSE,
    photo_url TEXT,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Doctors
CREATE TABLE doctor_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    specialization VARCHAR(100),
    license_number VARCHAR(100),
    experience INTEGER,
    qualifications TEXT,
    gender VARCHAR(20),
    contact VARCHAR(20),
    email VARCHAR(255),
    consultation_fee DECIMAL(10, 2),
    availability_days TEXT, -- e.g., "Mon,Tue,Wed"
    photo_url TEXT,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- WebAuthn Credentials
CREATE TABLE doctor_credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID REFERENCES doctor_profiles(id) ON DELETE CASCADE,
    credential_id TEXT UNIQUE NOT NULL,
    public_key TEXT NOT NULL,
    device_type VARCHAR(100),
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE patient_credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    credential_id TEXT UNIQUE NOT NULL,
    public_key TEXT NOT NULL,
    device_type VARCHAR(100),
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE
);

-- Appointments
CREATE TYPE appointment_status AS ENUM ('Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled');

CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    patient_id UUID REFERENCES patients(id) NOT NULL,
    doctor_id UUID REFERENCES doctor_profiles(id) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    purpose TEXT,
    status appointment_status DEFAULT 'Scheduled',
    cancel_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Clinical Data
CREATE TABLE test_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    patient_id UUID REFERENCES patients(id) NOT NULL,
    doctor_id UUID REFERENCES doctor_profiles(id),
    test_name VARCHAR(255) NOT NULL,
    result_value VARCHAR(100),
    result_unit VARCHAR(50),
    normal_range VARCHAR(100),
    is_abnormal BOOLEAN DEFAULT FALSE,
    file_key TEXT, -- S3 Key
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Wards & Beds
CREATE TABLE wards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    name VARCHAR(100) NOT NULL,
    floor VARCHAR(50),
    total_beds INTEGER NOT NULL
);

CREATE TYPE bed_status AS ENUM ('Vacant', 'Occupied', 'Maintenance');

CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    ward_id UUID REFERENCES wards(id) ON DELETE CASCADE,
    bed_number VARCHAR(20) NOT NULL,
    status bed_status DEFAULT 'Vacant'
);

-- Admissions
CREATE TYPE admission_type AS ENUM ('OPD', 'IPD');

CREATE TABLE admissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    patient_id UUID REFERENCES patients(id) NOT NULL,
    bed_id UUID REFERENCES beds(id),
    doctor_id UUID REFERENCES doctor_profiles(id),
    admission_type admission_type NOT NULL,
    admitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    discharged_at TIMESTAMP WITH TIME ZONE
);

-- Pharmacy & Inventory
CREATE TABLE medicines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    stock_quantity INTEGER DEFAULT 0,
    reorder_threshold INTEGER DEFAULT 10,
    expiry_date DATE,
    unit_price DECIMAL(10, 2)
);

CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    patient_id UUID REFERENCES patients(id) NOT NULL,
    doctor_id UUID REFERENCES doctor_profiles(id) NOT NULL,
    appointment_id UUID REFERENCES appointments(id),
    medicine_id UUID REFERENCES medicines(id),
    dosage VARCHAR(100),
    duration VARCHAR(100),
    prescribed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Billing
CREATE TYPE payment_status AS ENUM ('Pending', 'Partial', 'Paid');

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    patient_id UUID REFERENCES patients(id) NOT NULL,
    appointment_id UUID REFERENCES appointments(id),
    total_amount DECIMAL(12, 2) DEFAULT 0.00,
    payment_status payment_status DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL
);

-- Logging & Audit
CREATE TYPE review_status AS ENUM ('PENDING_REVIEW', 'JUSTIFIED', 'FLAGGED');

CREATE TABLE emergency_access_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    doctor_id UUID REFERENCES doctor_profiles(id) NOT NULL,
    patient_id UUID REFERENCES patients(id) NOT NULL,
    national_id_used VARCHAR(50),
    emergency_type VARCHAR(100),
    clinical_reason TEXT NOT NULL,
    patient_biometric_verified BOOLEAN DEFAULT FALSE,
    doctor_biometric_verified BOOLEAN DEFAULT FALSE,
    accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    review_status review_status DEFAULT 'PENDING_REVIEW',
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Trigger to prevent UPDATE or DELETE on emergency_access_log
CREATE OR REPLACE FUNCTION prevent_mod_emergency_log()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        RAISE EXCEPTION 'Deleting from emergency_access_log is strictly prohibited.';
    ELSIF (TG_OP = 'UPDATE') THEN
        -- Allow updating review_status and reviewed_by, but nothing else
        IF (OLD.review_status != NEW.review_status OR OLD.reviewed_by != NEW.reviewed_by OR OLD.reviewed_at != NEW.reviewed_at) THEN
            -- Check if other columns were changed
            IF (OLD.id != NEW.id OR OLD.hospital_id != NEW.hospital_id OR OLD.doctor_id != NEW.doctor_id OR OLD.patient_id != NEW.patient_id OR OLD.national_id_used != NEW.national_id_used OR OLD.emergency_type != NEW.emergency_type OR OLD.clinical_reason != NEW.clinical_reason OR OLD.patient_biometric_verified != NEW.patient_biometric_verified OR OLD.doctor_biometric_verified != NEW.doctor_biometric_verified OR OLD.accessed_at != NEW.accessed_at) THEN
                 RAISE EXCEPTION 'Only review fields can be updated in emergency_access_log.';
            END IF;
            RETURN NEW;
        ELSE
            RAISE EXCEPTION 'Updating core data in emergency_access_log is strictly prohibited.';
        END IF;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_protect_emergency_log
BEFORE UPDATE OR DELETE ON emergency_access_log
FOR EACH ROW EXECUTE FUNCTION prevent_mod_emergency_log();

CREATE TYPE access_type AS ENUM ('normal', 'emergency');

CREATE TABLE data_access_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    accessor_id UUID REFERENCES users(id),
    patient_id UUID REFERENCES patients(id),
    access_type access_type NOT NULL,
    accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45)
);

CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID REFERENCES hospitals(id) NOT NULL,
    actor_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    old_value JSONB,
    new_value JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Multi-tenant Indices
CREATE INDEX idx_patients_hospital ON patients(hospital_id);
CREATE INDEX idx_appointments_hospital ON appointments(hospital_id);
CREATE INDEX idx_users_hospital ON users(hospital_id);
CREATE INDEX idx_doctor_profiles_hospital ON doctor_profiles(hospital_id);
CREATE INDEX idx_emergency_access_hospital ON emergency_access_log(hospital_id);
