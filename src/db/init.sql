-- ============================================
-- IDaaS Indonesia - Database Schema Migration
-- ============================================
-- Jalankan setelah membuat database idaas_db
-- psql -U postgres -d idaas_db -f init.sql
-- ============================================

-- Aktifkan ekstensi untuk generate UUID otomatis
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Tabel Admins (Super Admin)
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Tabel Users (data identitas warga)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fullname VARCHAR(255) NOT NULL,
  nik VARCHAR(16) UNIQUE NOT NULL,
  uid_ktp VARCHAR(255) UNIQUE,
  birth_date DATE,
  address TEXT,
  face_embedding TEXT,
  qr_token VARCHAR(255),
  qr_token_expires_at TIMESTAMPTZ,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Tabel Institutions (instansi yang menggunakan IDaaS)
-- ============================================
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_name VARCHAR(255) NOT NULL,
  category VARCHAR(100), -- bank, kampus, puskesmas, hotel, dll
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  api_key VARCHAR(255) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending/approved/rejected
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Tabel Projects (proyek/layanan dari instansi)
-- ============================================
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id UUID REFERENCES institutions(id),
  project_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Tabel Permissions (field apa saja yang boleh diakses)
-- ============================================
CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id),
  allowed_fields TEXT[] NOT NULL
  -- Contoh: ARRAY['fullname','nik','address']
);

-- ============================================
-- Tabel Verification Logs (catatan setiap verifikasi)
-- ============================================
CREATE TABLE IF NOT EXISTS verification_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  institution_id UUID REFERENCES institutions(id),
  project_id UUID REFERENCES projects(id),
  verification_method VARCHAR(20) NOT NULL, -- nfc atau qr
  requested_fields TEXT[],
  status VARCHAR(20) NOT NULL, -- success atau failed
  face_match BOOLEAN,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Tabel Blockchain Logs (catatan hash blockchain)
-- ============================================
CREATE TABLE IF NOT EXISTS blockchain_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  verification_log_id UUID REFERENCES verification_logs(id),
  blockchain_tx_hash VARCHAR(255) NOT NULL,
  block_number BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Index untuk mempercepat pencarian
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_uid_ktp ON users(uid_ktp);
CREATE INDEX IF NOT EXISTS idx_users_qr_token ON users(qr_token);
CREATE INDEX IF NOT EXISTS idx_logs_user_id ON verification_logs(user_id);
