-- ============================================
-- Association Khouna Nova HR System - Database Tables Setup
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Hierarchy Levels Table
CREATE TABLE IF NOT EXISTS hierarchy_levels (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  display_name_fr VARCHAR(100) NOT NULL,
  rank_order INTEGER NOT NULL DEFAULT 0,
  permissions JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Org Hierarchy Table
-- Note: no FK to users because users table lacks a PK constraint
CREATE TABLE IF NOT EXISTS org_hierarchy (
  id SERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  parent_user_id BIGINT,
  hierarchy_level_id INTEGER NOT NULL REFERENCES hierarchy_levels(id) ON DELETE RESTRICT,
  team_name VARCHAR(100),
  department VARCHAR(100),
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_org_hierarchy_user_id ON org_hierarchy(user_id);
CREATE INDEX IF NOT EXISTS idx_org_hierarchy_parent ON org_hierarchy(parent_user_id);
CREATE INDEX IF NOT EXISTS idx_org_hierarchy_active ON org_hierarchy(is_active);

-- 3. Candidates Table (Recruitment Pipeline)
CREATE TABLE IF NOT EXISTS candidates (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(30),
  resume_url TEXT,
  source VARCHAR(50) DEFAULT 'direct',
  status VARCHAR(30) NOT NULL DEFAULT 'new',
  pipeline_stage VARCHAR(50) NOT NULL DEFAULT 'applied',
  assigned_recruiter_id BIGINT,
  position_applied VARCHAR(200),
  notes TEXT,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_candidates_status ON candidates(status);
CREATE INDEX IF NOT EXISTS idx_candidates_pipeline ON candidates(pipeline_stage);
CREATE INDEX IF NOT EXISTS idx_candidates_recruiter ON candidates(assigned_recruiter_id);

-- 4. Offers Table
CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY,
  candidate_id INTEGER NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  position VARCHAR(200) NOT NULL,
  hierarchy_level_id INTEGER REFERENCES hierarchy_levels(id) ON DELETE SET NULL,
  salary_offered NUMERIC(12, 2),
  start_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  offer_letter_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offers_candidate ON offers(candidate_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status);

-- 5. Training Enrollments Table
CREATE TABLE IF NOT EXISTS training_enrollments (
  id SERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  course_name VARCHAR(200) NOT NULL,
  course_type VARCHAR(50) DEFAULT 'general',
  status VARCHAR(30) NOT NULL DEFAULT 'enrolled',
  progress_percent INTEGER DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  certification_url TEXT,
  is_onboarding BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_training_user ON training_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_training_status ON training_enrollments(status);

-- 6. Company Assignments Table
CREATE TABLE IF NOT EXISTS company_assignments (
  id SERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  company_name VARCHAR(200) NOT NULL,
  campaign_name VARCHAR(200),
  assigned_by BIGINT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_company_assignments_user ON company_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_company_assignments_status ON company_assignments(status);

-- 7. Employee Profiles Table
CREATE TABLE IF NOT EXISTS employee_profiles (
  id SERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  employee_number VARCHAR(20) UNIQUE,
  date_of_birth DATE,
  gender VARCHAR(20),
  nationality VARCHAR(100),
  emergency_contact_name VARCHAR(200),
  emergency_contact_phone VARCHAR(30),
  address_line1 VARCHAR(300),
  city VARCHAR(100),
  province VARCHAR(100),
  postal_code VARCHAR(20),
  hire_date DATE,
  termination_date DATE,
  employment_type VARCHAR(30) DEFAULT 'full-time',
  qr_code_data TEXT,
  profile_image_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_employee_profiles_user ON employee_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_employee_profiles_number ON employee_profiles(employee_number);

-- 8. Add hierarchy columns to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'hierarchy_level_id'
  ) THEN
    ALTER TABLE users ADD COLUMN hierarchy_level_id INTEGER DEFAULT 1;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'reports_to'
  ) THEN
    ALTER TABLE users ADD COLUMN reports_to BIGINT;
  END IF;
END $$;

-- Enable Row Level Security
ALTER TABLE hierarchy_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_hierarchy ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_profiles ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (needed for API)
-- Drop existing policies first to avoid conflict, then create
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN SELECT unnest(ARRAY['hierarchy_levels','org_hierarchy','candidates','offers','training_enrollments','company_assignments','employee_profiles'])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Service role full access" ON %I', tbl);
    EXECUTE format('CREATE POLICY "Service role full access" ON %I FOR ALL USING (true) WITH CHECK (true)', tbl);
  END LOOP;
END $$;
