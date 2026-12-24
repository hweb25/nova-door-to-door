# Software Design Document (SDD)
## Association Khouna Web Portal

**Document Version:** 1.0  
**Date:** January 29, 2025  
**Prepared by:** Association Khouna Development Team  

---

## System Overview

The Association Khouna Web Portal is a comprehensive nonprofit management platform built as a modern single-page application (SPA) using React frontend with a Node.js backend. The system follows a microservices-oriented architecture with Supabase providing backend-as-a-service capabilities including database, authentication, real-time subscriptions, and file storage.

The platform serves as the central command center for Association Khouna's operations, enabling real-time management of field collectors, donation tracking, donor management, and comprehensive analytics. The architecture supports horizontal scaling and provides real-time updates across all connected clients.

### Architecture Philosophy
- **API-First Design:** All functionality exposed through RESTful APIs
- **Real-time Capabilities:** WebSocket connections for live updates
- **Modular Components:** Reusable React components with clear separation of concerns
- **Database-Centric:** Supabase PostgreSQL as single source of truth
- **Security by Design:** Role-based access control throughout all layers

---

## Technologies Used

### Frontend Stack
- **React 18.x:** Modern functional components with hooks
- **TypeScript:** Type-safe development with compile-time error checking
- **Tailwind CSS:** Utility-first CSS framework for responsive design
- **Shadcn/ui:** High-quality component library built on Radix UI
- **TanStack Query:** Data fetching and caching with real-time synchronization
- **React Hook Form:** Form management with validation
- **Wouter:** Lightweight routing solution
- **Recharts:** Data visualization and charting
- **Lucide React:** Icon library for consistent visual elements

### Backend Stack
- **Node.js:** JavaScript runtime environment
- **Express.js:** Web application framework
- **TypeScript:** Server-side type safety
- **Drizzle ORM:** Type-safe database operations
- **Passport.js:** Authentication middleware
- **Express Session:** Session management
- **Zod:** Runtime type validation and schema validation

### Database & Backend Services
- **Supabase:** Backend-as-a-service platform
- **PostgreSQL:** Primary database via Supabase
- **Supabase Auth:** User authentication and authorization
- **Supabase Realtime:** WebSocket connections for live updates
- **Supabase Storage:** File and image storage

### Development & Deployment
- **Vite:** Build tool and development server
- **ESLint:** Code linting and style enforcement
- **Prettier:** Code formatting
- **Replit:** Cloud development and hosting platform

### External Services
- **Google Maps API:** Geolocation and mapping services
- **Email Service:** SMTP integration for notifications

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                             │
├─────────────────────────────────────────────────────────────────┤
│  React Frontend (SPA)                                          │
│  ├── Components (Shadcn/ui)                                    │
│  ├── Pages (Wouter Routing)                                    │
│  ├── Hooks (TanStack Query)                                    │
│  ├── State Management (React Context)                          │
│  └── Styling (Tailwind CSS)                                    │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ HTTPS/WebSocket
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Application Layer                          │
├─────────────────────────────────────────────────────────────────┤
│  Express.js Server                                             │
│  ├── API Routes (/api/*)                                       │
│  ├── Authentication Middleware (Passport.js)                   │
│  ├── Session Management                                         │
│  ├── Request Validation (Zod)                                  │
│  └── Error Handling                                            │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ REST API/SQL
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Data Layer                                 │
├─────────────────────────────────────────────────────────────────┤
│  Supabase Platform                                             │
│  ├── PostgreSQL Database                                       │
│  ├── Real-time Engine                                          │
│  ├── Authentication Service                                    │
│  ├── Row Level Security (RLS)                                  │
│  └── File Storage                                              │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ External APIs
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    External Services                           │
├─────────────────────────────────────────────────────────────────┤
│  ├── Google Maps API (Geolocation)                             │
│  ├── Email Service (SMTP)                                      │
│  └── Payment Processing (Future)                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Breakdown

### Core Application Components

#### Navigation & Layout
- **AppShell:** Main application container with responsive sidebar
- **Navbar:** Top navigation with user profile and notifications
- **Sidebar:** Left navigation menu with role-based visibility
- **BreadcrumbNavigation:** Dynamic breadcrumb trail for deep navigation

#### Dashboard Components
- **DashboardOverview:** Main dashboard with summary statistics
- **SummaryCards:** Key performance indicators display
- **RecentActivity:** Latest system activities and updates
- **QuickActions:** Frequently used action buttons

#### Data Visualization
- **InteractiveMap:** Google Maps integration with collector locations
- **PerformanceCharts:** Recharts-based analytics visualization
- **LeaderboardTable:** Sortable performance rankings
- **TrendAnalysis:** Time-series data visualization

### Domain-Specific Modules

#### Donor Management
- **DonorList:** Paginated donor table with search and filters
- **DonorForm:** Create/edit donor information form
- **DonorDetails:** Comprehensive donor profile view
- **AddressManager:** Donor address management with geocoding
- **DonorHistory:** Complete interaction timeline

#### Collector Management
- **CollectorGrid:** Card-based collector overview
- **CollectorProfile:** Detailed collector information and metrics
- **LocationTracker:** Real-time location display and history
- **PerformanceMetrics:** Individual collector analytics
- **WalletManager:** Commission and payout management

#### Agent Classification (Agent Classement)
- **CollectorRanksList:** Complete ranking system display with progression levels
- **CollectorRankBadge:** Visual rank indicators with color coding
- **RankProgressTracker:** Progress monitoring toward next rank
- **RankRequirements:** Detailed criteria display for each rank level
- **PerformanceAnalytics:** Rank-specific performance metrics and trends
- **CommissionCalculator:** Rank-based commission rate calculations
- **TeamHierarchy:** Multi-level marketing structure visualization
- **RankAchievements:** Historical rank progression and milestones

#### Mission & Assignment
- **MissionBoard:** Kanban-style mission management
- **AssignmentForm:** Mission creation and collector assignment
- **RouteOptimizer:** Territory planning and route optimization
- **StatusTracker:** Real-time mission progress monitoring

#### Recruitment Module
- **ApplicantList:** Candidate management table
- **ApplicationForm:** New applicant registration
- **InterviewScheduler:** Interview management system
- **StatusPipeline:** Application status workflow

#### Training & Development
- **TrainingCatalog:** Available training programs
- **ProgressTracker:** Individual and group progress monitoring
- **CertificationManager:** Certification tracking and renewal
- **ResourceLibrary:** Training materials and documents

#### Financial Management
- **DonationRecorder:** Donation entry and validation
- **TransactionHistory:** Complete financial audit trail
- **CommissionCalculator:** Automated commission processing
- **PayoutManager:** Payout request and approval workflow

### Shared Components

#### UI Components
- **DataTable:** Reusable table with sorting, filtering, pagination
- **SearchableSelect:** Dropdown with search functionality
- **DateRangePicker:** Date selection with predefined ranges
- **FileUploader:** Drag-and-drop file upload with validation
- **StatusBadge:** Color-coded status indicators

#### Form Components
- **FormBuilder:** Dynamic form generation from schema
- **ValidationWrapper:** Centralized form validation
- **AutoSave:** Automatic form saving functionality
- **ConditionalFields:** Form fields with conditional visibility

#### Modal & Dialog Components
- **ConfirmationDialog:** User action confirmation
- **DetailModal:** Entity detail view in modal
- **BulkActionDialog:** Batch operation confirmation
- **SettingsPanel:** Configuration management interface

---

## API Endpoints

### Authentication & User Management
```typescript
POST   /api/login              // User authentication
POST   /api/logout             // User session termination
GET    /api/user               // Current user information
PUT    /api/user/profile       // Update user profile
POST   /api/users              // Create new user (admin only)
GET    /api/users              // List all users (admin only)
PUT    /api/users/:id          // Update user (admin only)
DELETE /api/users/:id          // Delete user (admin only)
```

### Donor Management
```typescript
GET    /api/donors             // List donors with pagination
POST   /api/donors             // Create new donor
GET    /api/donors/:id         // Get donor details
PUT    /api/donors/:id         // Update donor information
DELETE /api/donors/:id         // Delete donor (admin only)
GET    /api/donors/:id/history // Donor interaction history
POST   /api/donors/import      // Bulk import donors
GET    /api/donors/export      // Export donor data
```

### Collector Management
```typescript
GET    /api/collectors         // List all collectors
POST   /api/collectors         // Create new collector
GET    /api/collectors/:id     // Get collector details
PUT    /api/collectors/:id     // Update collector information
GET    /api/collectors/active  // Get active collectors
GET    /api/collectors/:id/performance // Collector metrics
PUT    /api/collectors/:id/status      // Update collector status
```

### Agent Classification & Rankings
```typescript
GET    /api/agent-ranks               // List all ranking levels and requirements
POST   /api/agent-ranks               // Create new rank level (admin only)
PUT    /api/agent-ranks/:id           // Update rank requirements (admin only)
DELETE /api/agent-ranks/:id           // Delete rank level (admin only)
GET    /api/collectors/:id/rank       // Get collector's current rank
PUT    /api/collectors/:id/rank       // Update collector rank
GET    /api/rankings/leaderboard      // Rank-based leaderboard
POST   /api/rankings/calculate        // Recalculate all collector ranks
GET    /api/rankings/progression/:id  // Rank progression history
```

### Location & Mapping
```typescript
GET    /api/collector-locations        // Real-time collector locations
POST   /api/collector-locations        // Record location update
GET    /api/collector-locations/:id    // Collector location history
PUT    /api/collector-locations/:id    // Update location data
GET    /api/donor-addresses            // Donor addresses for mapping
POST   /api/geocode                    // Address geocoding service
```

### Mission & Assignment
```typescript
GET    /api/missions           // List missions
POST   /api/missions           // Create new mission
GET    /api/missions/:id       // Mission details
PUT    /api/missions/:id       // Update mission
DELETE /api/missions/:id       // Delete mission
POST   /api/missions/:id/assign // Assign collector to mission
GET    /api/assignments        // Collector assignments
PUT    /api/assignments/:id    // Update assignment status
```

### Recruitment
```typescript
GET    /api/applicants         // List job applicants
POST   /api/applicants         // Submit new application
GET    /api/applicants/:id     // Applicant details
PUT    /api/applicants/:id     // Update applicant status
DELETE /api/applicants/:id     // Delete application
POST   /api/applicants/:id/interview // Schedule interview
```

### Training & Development
```typescript
GET    /api/trainings          // Training programs
POST   /api/trainings          // Create training program
GET    /api/trainings/:id      // Training details
GET    /api/training-progress  // Collector training progress
PUT    /api/training-progress/:id // Update progress
POST   /api/certifications     // Issue certification
GET    /api/certifications/:collectorId // Collector certifications
```

### Financial Management
```typescript
GET    /api/donations          // Donation records
POST   /api/donations          // Record new donation
GET    /api/donations/:id      // Donation details
PUT    /api/donations/:id      // Update donation (restricted)
GET    /api/transactions       // Transaction history
GET    /api/commissions        // Commission calculations
POST   /api/payouts           // Request payout
GET    /api/payouts           // Payout history
PUT    /api/payouts/:id       // Approve/reject payout
```

### Analytics & Reporting
```typescript
GET    /api/dashboard/summary  // Dashboard summary statistics
GET    /api/reports/donations  // Donation analytics
GET    /api/reports/collectors // Collector performance reports
GET    /api/reports/missions   // Mission completion reports
GET    /api/leaderboard       // Performance leaderboard
GET    /api/analytics/trends  // Trend analysis data
POST   /api/reports/generate  // Generate custom report
```

---

## Data Models (Supabase Schema)

### Core User Management

#### users
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  org_id INTEGER REFERENCES organizations(id),
  profile_image VARCHAR(500),
  phone_number VARCHAR(20),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### organizations
```sql
CREATE TABLE organizations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  logo_url VARCHAR(500),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Donor Management

#### donors
```sql
CREATE TABLE donors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  province VARCHAR(50),
  postal_code VARCHAR(10),
  country VARCHAR(50) DEFAULT 'Canada',
  preferred_language VARCHAR(10) DEFAULT 'en',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  total_donated DECIMAL(12, 2) DEFAULT 0,
  last_donation_date DATE,
  donation_frequency VARCHAR(20),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### donor_addresses
```sql
CREATE TABLE donor_addresses (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  street_address VARCHAR(500) NOT NULL,
  city VARCHAR(100) NOT NULL,
  province VARCHAR(50) NOT NULL,
  postal_code VARCHAR(10) NOT NULL,
  country VARCHAR(50) DEFAULT 'Canada',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  assigned_collector_id INTEGER REFERENCES collectors(id),
  territory_zone VARCHAR(50),
  visit_priority INTEGER DEFAULT 1,
  last_visit_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Collector Management

#### collectors
```sql
CREATE TABLE collectors (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active',
  wallet_balance DECIMAL(12, 2) DEFAULT 0,
  total_collected DECIMAL(12, 2) DEFAULT 0,
  rating DECIMAL(3, 2) DEFAULT 0,
  bonus_multiplier DECIMAL(4, 4) DEFAULT 1.0000,
  onboarding_status VARCHAR(50) DEFAULT 'pending',
  training_progress INTEGER DEFAULT 0,
  current_rank_id INTEGER REFERENCES agent_ranks(id),
  weekly_commission_streak INTEGER DEFAULT 0,
  total_savings DECIMAL(12, 2) DEFAULT 0,
  total_team_revenue DECIMAL(12, 2) DEFAULT 0,
  first_gen_leaders_count INTEGER DEFAULT 0,
  last_location_lat DECIMAL(10, 8),
  last_location_lng DECIMAL(11, 8),
  last_location_timestamp TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Agent Classification Schema

#### agent_ranks (collector_ranks)
```sql
CREATE TABLE agent_ranks (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(20) DEFAULT '#6B7280',
  badge_url VARCHAR(500),
  required_commission DECIMAL(12, 2) DEFAULT 0,
  required_savings DECIMAL(12, 2) DEFAULT 0,
  required_weeks INTEGER DEFAULT 0,
  required_team_size INTEGER DEFAULT 0,
  commission_rate DECIMAL(4, 4) DEFAULT 0.0500,
  bonus_multiplier DECIMAL(4, 4) DEFAULT 1.0000,
  min_weekly_sales DECIMAL(10, 2) DEFAULT 0,
  leadership_bonus DECIMAL(4, 4) DEFAULT 0,
  order_sequence INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### rank_progressions
```sql
CREATE TABLE rank_progressions (
  id SERIAL PRIMARY KEY,
  collector_id INTEGER REFERENCES collectors(id),
  from_rank_id INTEGER REFERENCES agent_ranks(id),
  to_rank_id INTEGER REFERENCES agent_ranks(id),
  achieved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  commission_at_time DECIMAL(12, 2),
  savings_at_time DECIMAL(12, 2),
  team_size_at_time INTEGER,
  weeks_active INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### rank_requirements_tracking
```sql
CREATE TABLE rank_requirements_tracking (
  id SERIAL PRIMARY KEY,
  collector_id INTEGER REFERENCES collectors(id),
  target_rank_id INTEGER REFERENCES agent_ranks(id),
  current_commission DECIMAL(12, 2) DEFAULT 0,
  required_commission DECIMAL(12, 2) DEFAULT 0,
  current_savings DECIMAL(12, 2) DEFAULT 0,
  required_savings DECIMAL(12, 2) DEFAULT 0,
  current_team_size INTEGER DEFAULT 0,
  required_team_size INTEGER DEFAULT 0,
  weeks_active INTEGER DEFAULT 0,
  required_weeks INTEGER DEFAULT 0,
  progress_percentage DECIMAL(5, 2) DEFAULT 0,
  estimated_completion_date DATE,
  last_calculated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(collector_id, target_rank_id)
);
```

#### collector_locations
```sql
CREATE TABLE collector_locations (
  id SERIAL PRIMARY KEY,
  collector_id INTEGER REFERENCES collectors(id),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  accuracy DECIMAL(8, 2),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  activity_type VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Financial Management

#### donations
```sql
CREATE TABLE donations (
  id SERIAL PRIMARY KEY,
  donor_name VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'CAD',
  payment_method VARCHAR(50),
  collector_id INTEGER REFERENCES collectors(id),
  campaign_id INTEGER REFERENCES campaigns(id),
  transaction_id VARCHAR(255),
  receipt_number VARCHAR(100),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'completed',
  donation_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### transactions
```sql
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  wallet_id INTEGER REFERENCES wallets(id),
  amount DECIMAL(12, 2) NOT NULL,
  transaction_type VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  description TEXT,
  related_user_id INTEGER REFERENCES users(id),
  donation_id INTEGER REFERENCES donations(id),
  commission_id INTEGER REFERENCES mlm_commissions(id),
  campaign_id INTEGER REFERENCES campaigns(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Recruitment & Training

#### applicants
```sql
CREATE TABLE applicants (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  org_id INTEGER REFERENCES organizations(id),
  status VARCHAR(50) DEFAULT 'new',
  resume_url VARCHAR(500),
  source VARCHAR(100),
  notes TEXT,
  interview_date TIMESTAMP WITH TIME ZONE,
  interviewer_id INTEGER REFERENCES users(id),
  position_applied VARCHAR(100),
  experience_years INTEGER,
  education_level VARCHAR(100),
  languages_spoken VARCHAR(200),
  availability VARCHAR(200),
  salary_expectation DECIMAL(10, 2),
  application_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### trainings
```sql
CREATE TABLE trainings (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) DEFAULT 'module',
  duration_hours INTEGER,
  required BOOLEAN DEFAULT false,
  order_sequence INTEGER,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### training_progress
```sql
CREATE TABLE training_progress (
  id SERIAL PRIMARY KEY,
  collector_id INTEGER REFERENCES collectors(id),
  training_id INTEGER REFERENCES trainings(id),
  status VARCHAR(50) DEFAULT 'not_started',
  progress_percentage INTEGER DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  score INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(collector_id, training_id)
);
```

---

## Authentication & Security

### Supabase Authentication
The system uses Supabase Auth for comprehensive user management:

```typescript
// Authentication configuration
const supabaseAuthConfig = {
  providers: ['email'],
  redirectTo: `${window.location.origin}/auth/callback`,
  appearence: {
    theme: 'light',
    variables: {
      default: {
        colors: {
          brand: '#7B1B51',
          brandAccent: '#6A1546'
        }
      }
    }
  }
};
```

### Role-Based Access Control (RBAC)
```typescript
enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager', 
  COORDINATOR = 'coordinator',
  COLLECTOR = 'collector',
  VIEWER = 'viewer'
}

interface PermissionMatrix {
  [UserRole.ADMIN]: string[]; // Full access
  [UserRole.MANAGER]: string[]; // Operations management
  [UserRole.COORDINATOR]: string[]; // Field coordination
  [UserRole.COLLECTOR]: string[]; // Limited field access
  [UserRole.VIEWER]: string[]; // Read-only access
}
```

### Row Level Security (RLS)
Supabase RLS policies ensure data security at the database level:

```sql
-- Example RLS policy for donors table
CREATE POLICY "Users can view donors based on organization" 
ON donors FOR SELECT 
USING (
  org_id IN (
    SELECT org_id FROM users 
    WHERE auth.uid() = id::text
  )
);

-- Collectors can only update their own records
CREATE POLICY "Collectors can update own records" 
ON collectors FOR UPDATE 
USING (
  user_id IN (
    SELECT id FROM users 
    WHERE auth.uid() = id::text
  )
);
```

### Session Management
```typescript
// Express session configuration
const sessionConfig = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1800000 // 30 minutes
  },
  store: new ConnectPgSimple(session)({
    pool: db.pool,
    createTableIfMissing: true
  })
};
```

---

## Error Handling Strategy

### Client-Side Error Handling
```typescript
// Global error boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application error:', error, errorInfo);
    // Send to monitoring service
  }
}

// API error handling with TanStack Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error.status === 401) return false;
        return failureCount < 3;
      },
      onError: (error) => {
        if (error.status === 401) {
          // Redirect to login
          window.location.href = '/auth';
        }
      }
    }
  }
});
```

### Server-Side Error Handling
```typescript
// Global error middleware
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error);
  
  // Database connection errors
  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({ 
      error: 'Service temporarily unavailable' 
    });
  }
  
  // Validation errors
  if (error instanceof z.ZodError) {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: error.errors 
    });
  }
  
  // Default error response
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});
```

### Database Error Handling
```typescript
// Drizzle error handling wrapper
async function safeDbOperation<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error.code === '23505') { // Unique constraint violation
      throw new Error('Record already exists');
    }
    if (error.code === '23503') { // Foreign key violation
      throw new Error('Referenced record not found');
    }
    throw error;
  }
}
```

---

## Logging and Monitoring

### Application Logging
```typescript
// Structured logging with different levels
const logger = {
  info: (message: string, meta?: object) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  },
  error: (message: string, error?: Error, meta?: object) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      error: error?.stack,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  }
};
```

### Performance Monitoring
```typescript
// API endpoint performance tracking
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('API Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent')
    });
  });
  
  next();
});
```

### User Activity Tracking
```typescript
// Audit trail for important actions
interface AuditLog {
  userId: number;
  action: string;
  resource: string;
  resourceId?: number;
  changes?: object;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
}

async function logUserAction(auditData: AuditLog) {
  await db.insert(auditLogs).values(auditData);
}
```

---

## Deployment Process

### Development Environment
```bash
# Environment setup
npm install
cp .env.example .env
# Configure environment variables

# Database setup
npm run db:push
npm run db:seed

# Development server
npm run dev
```

### Production Deployment
```bash
# Build process
npm run build
npm run type-check
npm run lint

# Database migration
npm run db:push --environment=production

# Production server start
npm run start
```

### Environment Variables
```env
# Database
DATABASE_URL=your_supabase_connection_string
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_key

# Authentication
SESSION_SECRET=your_session_secret

# External Services
GOOGLE_MAPS_API_KEY=your_google_maps_key

# Email Configuration
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password

# Application
NODE_ENV=production
PORT=3000
```

---

## Localization Strategy

### Implementation Approach
```typescript
// i18n configuration
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      fr: { translation: frTranslations }
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });
```

### Translation Files Structure
```
locales/
├── en/
│   ├── common.json        // Shared translations
│   ├── dashboard.json     // Dashboard specific
│   ├── donors.json        // Donor management
│   ├── collectors.json    // Collector management
│   └── forms.json         // Form labels and validation
└── fr/
    ├── common.json
    ├── dashboard.json
    ├── donors.json
    ├── collectors.json
    └── forms.json
```

### Component Usage
```typescript
// Using translations in components
import { useTranslation } from 'react-i18next';

function DonorForm() {
  const { t } = useTranslation('donors');
  
  return (
    <form>
      <label>{t('name.label')}</label>
      <input placeholder={t('name.placeholder')} />
    </form>
  );
}
```

---

## Email Notification Flow

### Architecture
```typescript
// Email service configuration
interface EmailConfig {
  provider: 'supabase' | 'smtp';
  templates: {
    donationReceipt: string;
    welcomeCollector: string;
    missionAssignment: string;
  };
}

// Email template structure
interface EmailTemplate {
  subject: string;
  htmlBody: string;
  textBody: string;
  variables: string[];
}
```

### Donation Receipt Flow
```typescript
// Triggered after successful donation
async function sendDonationReceipt(donation: Donation) {
  const templateData = {
    donorName: donation.donorName,
    amount: donation.amount,
    currency: donation.currency,
    date: donation.donationDate,
    receiptNumber: donation.receiptNumber,
    organizationLogo: 'https://azirm.org/logo.png',
    taxReceiptEligible: donation.amount >= 20
  };
  
  await emailService.send({
    to: donation.donorEmail,
    template: 'donationReceipt',
    data: templateData
  });
}
```

### Notification Triggers
1. **Donation Completed:** Receipt sent to donor
2. **Mission Assigned:** Notification sent to collector
3. **Training Completed:** Certificate sent to collector
4. **Payout Approved:** Confirmation sent to collector
5. **Application Received:** Acknowledgment sent to applicant

---

## Performance Optimization

### Frontend Optimization
```typescript
// Code splitting by routes
const DonorManagement = lazy(() => import('./pages/DonorManagement'));
const CollectorDashboard = lazy(() => import('./pages/CollectorDashboard'));

// Memoized components for expensive operations
const ExpensiveChart = memo(({ data }: { data: ChartData[] }) => {
  const processedData = useMemo(() => 
    data.map(item => ({
      ...item,
      calculated: item.value * 1.15
    })), [data]
  );
  
  return <Chart data={processedData} />;
});
```

### Database Optimization
```sql
-- Strategic indexes for common queries
CREATE INDEX idx_donations_collector_date ON donations(collector_id, donation_date);
CREATE INDEX idx_collector_locations_timestamp ON collector_locations(timestamp DESC);
CREATE INDEX idx_donors_location ON donors USING GIST(geography(ST_Point(longitude, latitude)));

-- Partial indexes for active records
CREATE INDEX idx_collectors_active ON collectors(id) WHERE status = 'active';
```

### Caching Strategy
```typescript
// TanStack Query caching configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  }
});

// Specific cache configurations
const donorsQuery = useQuery({
  queryKey: ['donors', filters],
  queryFn: () => fetchDonors(filters),
  staleTime: 10 * 60 * 1000, // Donors change less frequently
});
```

---

## Security Considerations

### Data Protection
- All sensitive data encrypted in transit and at rest
- Personal information (PII) stored with appropriate access controls
- Payment information handled according to PCI DSS guidelines
- Regular security audits and vulnerability assessments

### Access Control
- Multi-factor authentication for administrative accounts
- Regular password rotation requirements
- Session management with automatic timeouts
- IP address restrictions for sensitive operations

### Audit & Compliance
- Complete audit trail for all user actions
- Regular backup procedures with tested recovery
- Compliance with Canadian privacy legislation (PIPEDA)
- Documentation of data retention policies

---

*This Software Design Document provides comprehensive technical specifications for the Association Khouna Web Portal implementation and will be updated as the system evolves and new features are added.*