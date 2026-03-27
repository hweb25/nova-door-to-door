# Nova - System Architecture

## Overview

Nova follows a client-server architecture with two frontend applications (Web Portal and Mobile App) sharing a common Supabase PostgreSQL backend.

```
                    +------------------+
                    |    Supabase      |
                    |   PostgreSQL     |
                    |   + Auth + RLS   |
                    +--------+---------+
                             |
              +--------------+--------------+
              |                             |
    +---------+----------+      +-----------+---------+
    |   Web Portal       |      |   Mobile App        |
    |   (Express API)    |      |   (Expo/RN)         |
    |                    |      |                     |
    |  React + Vite      |      |  React Native       |
    |  TypeScript        |      |  JavaScript         |
    |  Tailwind + shadcn |      |  Expo SDK 53        |
    +--------------------+      +---------------------+
```

## Supabase Configuration

- **Project URL**: Defined in `SUPABASE_URL` environment variable
- **Authentication**: Service Role Key for server-side, Anon Key for mobile
- **Row Level Security (RLS)**: Enabled on all tables with company-scoped policies

---

## Database Schema

All tables reside in the Supabase PostgreSQL database.

### Core Tables

#### `companies`

Multi-tenant root table. Each company operates independently.

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Company ID |
| name | VARCHAR(255) | Company name |
| industry | VARCHAR(100) | Industry type |
| logo_url | TEXT | Company logo |
| settings | JSONB | Company-specific settings |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last update |

#### `users`

All platform users (admins, managers, collectors).

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | User ID |
| username | VARCHAR(100) UNIQUE | Login username |
| email | VARCHAR(255) UNIQUE | Email address |
| password_hash | TEXT | Bcrypt hashed password |
| full_name | VARCHAR(255) | Display name |
| role | VARCHAR(50) | `admin`, `manager`, `supervisor`, `collector` |
| profile_image | TEXT | Avatar URL |
| phone | VARCHAR(50) | Phone number |
| company_id | INTEGER FK | Associated company |
| is_active | BOOLEAN | Account status |
| created_at | TIMESTAMPTZ | Creation timestamp |

#### `collectors`

Extended profile for field agents.

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Collector ID |
| collector_id | VARCHAR(50) UNIQUE | Human-readable collector code |
| user_id | INTEGER FK -> users | Linked user account |
| bureau_id | INTEGER FK -> bureau | Assigned bureau/office |
| status | VARCHAR(20) | `active`, `inactive`, `suspended` |
| zone | VARCHAR(100) | Assigned territory |
| total_collected | DECIMAL(12,2) | Lifetime collection amount |
| wallet_balance | DECIMAL(10,2) | Current wallet balance |
| hire_date | DATE | Employment start date |
| company_id | INTEGER FK | Associated company |
| created_at | TIMESTAMPTZ | Creation timestamp |

#### `donations`

Transaction records for all collections.

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Donation ID |
| collector_id | INTEGER FK -> collectors | Collecting agent |
| donor_name | VARCHAR(255) | Donor full name |
| donor_email | VARCHAR(255) | Donor email |
| donor_phone | VARCHAR(50) | Donor phone |
| amount | DECIMAL(10,2) | Donation amount |
| payment_method | VARCHAR(50) | `cash`, `card`, `cheque`, `online` |
| frequency | VARCHAR(20) | `one-time`, `monthly`, `annual` |
| status | VARCHAR(20) | `completed`, `pending`, `cancelled` |
| receipt_number | VARCHAR(100) | Tax receipt reference |
| notes | TEXT | Additional notes |
| address | TEXT | Donor address |
| latitude | DECIMAL(10,7) | Collection location lat |
| longitude | DECIMAL(10,7) | Collection location lng |
| company_id | INTEGER FK | Associated company |
| created_at | TIMESTAMPTZ | Collection timestamp |

#### `donor_addresses`

Address database for route planning and assignment.

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Address ID |
| street_address | TEXT | Full street address |
| city | VARCHAR(100) | City |
| province | VARCHAR(100) | Province/State |
| postal_code | VARCHAR(20) | Postal/ZIP code |
| country | VARCHAR(50) | Country |
| latitude | DECIMAL(10,7) | Geocoded latitude |
| longitude | DECIMAL(10,7) | Geocoded longitude |
| assigned_to | INTEGER FK -> collectors | Assigned collector |
| status | VARCHAR(20) | `unassigned`, `assigned`, `visited`, `completed` |
| visit_result | VARCHAR(50) | Outcome of visit |
| notes | TEXT | Notes from visit |
| company_id | INTEGER FK | Associated company |
| created_at | TIMESTAMPTZ | Creation timestamp |

#### `collector_locations`

GPS tracking breadcrumbs from the mobile app.

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Location ID |
| collector_id | INTEGER FK -> collectors | Tracked collector |
| latitude | DECIMAL(10,7) | GPS latitude |
| longitude | DECIMAL(10,7) | GPS longitude |
| accuracy | DECIMAL(8,2) | GPS accuracy in meters |
| speed | DECIMAL(8,2) | Movement speed |
| heading | DECIMAL(6,2) | Direction of travel |
| battery_level | INTEGER | Device battery percent |
| is_moving | BOOLEAN | Movement status |
| timestamp | TIMESTAMPTZ | Location capture time |

#### `bureau`

Office/branch locations for multi-office organizations.

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Bureau ID |
| name | VARCHAR(255) | Office name |
| address | TEXT | Office address |
| city | VARCHAR(100) | City |
| region | VARCHAR(100) | Region/Province |
| manager_id | INTEGER FK -> users | Office manager |
| phone | VARCHAR(50) | Office phone |
| is_active | BOOLEAN | Active status |
| company_id | INTEGER FK | Associated company |
| created_at | TIMESTAMPTZ | Creation timestamp |

### Supporting Tables

#### `charges` (Expenses)

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Charge ID |
| description | TEXT | Expense description |
| amount | DECIMAL(10,2) | Amount |
| type | VARCHAR(50) | Expense category |
| collector_id | INTEGER FK | Related collector |
| company_id | INTEGER FK | Associated company |
| created_at | TIMESTAMPTZ | Timestamp |

#### `interviews` (Recruitment)

| Column | Type | Description |
|---|---|---|
| id | SERIAL PRIMARY KEY | Interview ID |
| applicant_name | VARCHAR(255) | Candidate name |
| position | VARCHAR(100) | Position applied for |
| status | VARCHAR(50) | `scheduled`, `completed`, `hired`, `rejected` |
| interviewer_id | INTEGER FK -> users | Interviewer |
| scheduled_at | TIMESTAMPTZ | Interview time |
| notes | TEXT | Interview notes |
| company_id | INTEGER FK | Associated company |

---

## Data Flow

### Collection Flow (Mobile to Server)

```
Collector App               Supabase                 Admin Portal
     |                         |                         |
     |-- GPS location -------->|                         |
     |                         |---- Real-time update -->|
     |-- Submit donation ----->|                         |
     |                         |---- Notify dashboard -->|
     |<- Receipt confirmation -|                         |
     |                         |                         |
```

### Offline Sync Flow

```
Mobile App (Offline)          SQLite Local DB          Supabase
     |                             |                      |
     |-- Save donation locally --->|                      |
     |-- Save GPS locally -------->|                      |
     |                             |                      |
     [Network restored]            |                      |
     |                             |-- Sync donations --->|
     |                             |-- Sync locations --->|
     |<--- Confirm sync ----------|<--- Acknowledge -----|
     |                             |-- Clear synced ----->|
```

### Authentication Flow

```
User                    Express Server              Supabase
  |                          |                         |
  |-- POST /api/login ------>|                         |
  |                          |-- Query users table --->|
  |                          |<-- User data -----------|
  |                          |-- Verify bcrypt ------->|
  |<-- Session cookie -------|                         |
  |                          |                         |
```

---

## WebSocket Integration

The web portal uses WebSocket connections for real-time features:

- **Live GPS Tracking**: Collector locations update on the admin map in real-time
- **Dashboard Metrics**: KPIs refresh automatically when new donations are submitted
- **Online User Presence**: Shows which admins/managers are currently online

Connection endpoint: `ws://[host]/ws`

---

## Third-Party Integrations

| Service | Purpose | Config Variable |
|---|---|---|
| Supabase | Database, Auth | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| Google Maps | Geocoding, Maps | `GOOGLE_MAPS_API_KEY` |
| Stripe | Payment processing | `STRIPE_SECRET_KEY` |
| PayPal | Payment processing | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` |
| SendGrid | Transactional email | `SENDGRID_API_KEY` |
| OpenAI | AI-powered features | `OPENAI_API_KEY` |
