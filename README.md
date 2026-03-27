<p align="center">
  <img src="docs/assets/nova-logo-placeholder.png" alt="Nova Logo" width="200" />
</p>

<h1 align="center">Nova - Door to Door Solution</h1>

<p align="center">
  <strong>The all-in-one SaaS platform for door-to-door field operations</strong>
</p>

<p align="center">
  <a href="#"><img src="https://img.shields.io/badge/build-passing-10B981?style=flat-square" alt="Build Status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6366F1?style=flat-square" alt="License" /></a>
  <a href="#"><img src="https://img.shields.io/badge/version-1.0.0-10B981?style=flat-square" alt="Version" /></a>
  <a href="#"><img src="https://img.shields.io/badge/PRs-welcome-6366F1?style=flat-square" alt="PRs Welcome" /></a>
  <a href="#"><img src="https://img.shields.io/badge/platform-web%20%7C%20mobile-10B981?style=flat-square" alt="Platform" /></a>
</p>

<p align="center">
  <a href="#features">Features</a> |
  <a href="#supported-industries">Industries</a> |
  <a href="#tech-stack">Tech Stack</a> |
  <a href="#quick-start">Quick Start</a> |
  <a href="#documentation">Docs</a> |
  <a href="#contributing">Contributing</a>
</p>

---

## Overview

**Nova** is a multi-tenant SaaS platform designed for organizations that run door-to-door field operations. It provides a full-featured **Admin Portal** for managers and a **Mobile Collector App** for field agents, enabling real-time tracking, data collection, route management, and performance analytics.

Whether your team collects donations, closes sales, conducts surveys, or canvasses neighborhoods, Nova gives you the tools to manage it all from one platform.

---

## Supported Industries

| Industry | Use Case |
|---|---|
| Charitable Foundations | Donation collection, donor management, tax receipts |
| Home Improvement | Lead generation, appointment scheduling |
| Home Security | Sales tracking, territory management |
| Home Services | Service area coverage, customer acquisition |
| Telecommunications | Door-to-door sales, subscription sign-ups |
| Solar Energy | Lead qualification, site assessments |
| Real Estate | Neighborhood canvassing, listing promotion |
| Pest Control | Territory routing, service scheduling |
| Political Campaigns | Voter outreach, canvassing management |

---

## Features

### Admin Portal (Web)

- **Dashboard & Analytics** - Real-time KPIs, charts, and performance metrics
- **Collector Management** - Add, edit, assign, and monitor field agents
- **Territory & Route Management** - Define zones, assign addresses, track coverage
- **Donation / Transaction Tracking** - Full CRUD with filtering, export (CSV/PDF/Excel)
- **Interactive Map View** - Live GPS tracking of collectors with Leaflet/Google Maps
- **Bureau Management** - Multi-office support with hierarchical permissions
- **Multi-language Support** - English and French (i18next)
- **Report Generation** - PDF receipts, Excel exports, automated email reports
- **Payment Integration** - Stripe and PayPal processing
- **Role-Based Access Control** - Admin, Manager, Supervisor, Collector roles
- **Company Multi-Tenancy** - Isolated data per organization

### Mobile Collector App

- **Offline-First Architecture** - SQLite local storage with automatic sync
- **GPS Tracking** - Real-time location updates sent to admin portal
- **Address Navigation** - Turn-by-turn directions to assigned addresses
- **Digital Forms** - Capture donations/sales with signature and photo support
- **Route Optimization** - Smart ordering of assigned addresses
- **Push Notifications** - Alerts for new assignments and updates
- **Camera Integration** - Document capture and receipt photos
- **Shift Management** - Clock in/out with automatic location logging

---

## Tech Stack

### Web Portal

| Layer | Technology |
|---|---|
| Frontend | ![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript) ![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite) |
| UI | ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss) ![shadcn/ui](https://img.shields.io/badge/shadcn/ui-latest-000000?style=flat-square) ![Radix](https://img.shields.io/badge/Radix_UI-latest-6366F1?style=flat-square) |
| Backend | ![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express) ![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs) |
| Database | ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=flat-square&logo=supabase) |
| Maps | ![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=flat-square&logo=leaflet) ![Google Maps](https://img.shields.io/badge/Google_Maps-API-4285F4?style=flat-square&logo=googlemaps) |
| Payments | ![Stripe](https://img.shields.io/badge/Stripe-latest-008CDD?style=flat-square&logo=stripe) ![PayPal](https://img.shields.io/badge/PayPal-SDK-00457C?style=flat-square&logo=paypal) |
| Charts | ![Recharts](https://img.shields.io/badge/Recharts-2-FF6384?style=flat-square) |

### Mobile App

| Layer | Technology |
|---|---|
| Framework | ![React Native](https://img.shields.io/badge/React_Native-0.79-61DAFB?style=flat-square&logo=react) ![Expo](https://img.shields.io/badge/Expo_SDK-53-000020?style=flat-square&logo=expo) |
| Navigation | ![React Navigation](https://img.shields.io/badge/React_Navigation-7-6B52AE?style=flat-square) |
| Database | ![Supabase](https://img.shields.io/badge/Supabase-2-3FCF8E?style=flat-square&logo=supabase) ![SQLite](https://img.shields.io/badge/SQLite-Offline-003B57?style=flat-square&logo=sqlite) |
| Location | ![Expo Location](https://img.shields.io/badge/Expo_Location-18-000020?style=flat-square) ![Maps](https://img.shields.io/badge/React_Native_Maps-1.24-61DAFB?style=flat-square) |
| Build | ![EAS](https://img.shields.io/badge/EAS_Build-latest-000020?style=flat-square&logo=expo) |

---

## Project Structure

```
Nova/
├── apps/
│   ├── web/                  # Admin Portal (React + Express)
│   │   ├── client/           # Frontend (React + Vite + TypeScript)
│   │   ├── server/           # Backend API (Express + TypeScript)
│   │   ├── shared/           # Shared types and utilities
│   │   └── public/           # Static assets
│   └── mobile/               # Collector App (React Native + Expo)
│       ├── src/
│       │   ├── components/   # Reusable UI components
│       │   ├── screens/      # App screens
│       │   ├── navigation/   # Navigation configuration
│       │   ├── services/     # API and data services
│       │   ├── context/      # React context providers
│       │   └── utils/        # Helper functions
│       └── assets/           # Images, fonts, icons
├── docs/                     # Documentation
│   ├── ARCHITECTURE.md       # System architecture & database schema
│   ├── DEPLOYMENT.md         # Deployment guide (Hostinger)
│   ├── API.md                # API reference
│   └── MOBILE-BUILD.md       # EAS build instructions
├── .github/workflows/        # CI/CD pipelines
├── docker-compose.yml        # Local development (optional)
├── CONTRIBUTING.md           # Contribution guidelines
└── LICENSE                   # MIT License
```

---

## Quick Start

### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- **Expo CLI** (`npm install -g expo-cli`)
- **EAS CLI** (`npm install -g eas-cli`) - for mobile builds
- A **Supabase** project (free tier works for development)

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/nova.git
cd nova
```

### 2. Set Up the Web Portal

```bash
cd apps/web
cp .env.example .env
# Edit .env with your Supabase credentials and API keys
npm install
npm run dev
```

The web portal will start at `http://localhost:5000`.

### 3. Set Up the Mobile App

```bash
cd apps/mobile
cp .env.example .env
# Edit .env with your Supabase credentials
npm install
npx expo start
```

Scan the QR code with Expo Go or press `a` to open in an Android emulator.

---

## Environment Variables

Create `.env` files in each app directory. **Never commit `.env` files to version control.**

### Web Portal (`apps/web/.env`)

```env
# Supabase (Required)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Application
PORT=5000
NODE_ENV=development
SESSION_SECRET=your_random_session_secret

# API Keys (Optional - features disabled without them)
GOOGLE_MAPS_API_KEY=your_google_maps_key
OPENAI_API_KEY=your_openai_key
SENDGRID_API_KEY=your_sendgrid_key
STRIPE_SECRET_KEY=your_stripe_secret_key
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_secret
```

### Mobile App (`apps/mobile/.env`)

```env
# Supabase (Required)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_key
```

---

## Screenshots

<p align="center">
  <em>Screenshots coming soon</em>
</p>

| Admin Dashboard | Collector Management | Map View |
|---|---|---|
| ![Dashboard](docs/assets/screenshot-dashboard.png) | ![Collectors](docs/assets/screenshot-collectors.png) | ![Map](docs/assets/screenshot-map.png) |

| Mobile - Home | Mobile - Collection | Mobile - Navigation |
|---|---|---|
| ![Mobile Home](docs/assets/screenshot-mobile-home.png) | ![Mobile Form](docs/assets/screenshot-mobile-form.png) | ![Mobile Map](docs/assets/screenshot-mobile-map.png) |

---

## Documentation

| Document | Description |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | System design, database schema, data flow |
| [API Reference](docs/API.md) | REST API endpoints and payloads |
| [Deployment](docs/DEPLOYMENT.md) | Hostinger deployment guide |
| [Mobile Build](docs/MOBILE-BUILD.md) | EAS build and release process |
| [Contributing](CONTRIBUTING.md) | How to contribute to Nova |

---

## Design System

| Token | Value | Usage |
|---|---|---|
| Primary | `#10B981` (Emerald) | Buttons, links, success states |
| Secondary | `#6366F1` (Indigo) | Accents, badges, highlights |
| Background | `#F9FAFB` | Page backgrounds |
| Surface | `#FFFFFF` | Cards, panels |
| Text | `#111827` | Primary text |
| Text Muted | `#6B7280` | Secondary text |

---

## Contributing

We welcome contributions. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with purpose by the <strong>Nova</strong> team
</p>
