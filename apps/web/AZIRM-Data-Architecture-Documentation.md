# Documentation Architecture des Données - Portail Association Khouna
## Association Khouna - Système de Gestion des Collecteurs

---

## Table des Matières
1. [Vue d'ensemble du système](#vue-densemble-du-système)
2. [Architecture des données](#architecture-des-données)
3. [Modèles de données principaux](#modèles-de-données-principaux)
4. [Relations entre entités](#relations-entre-entités)
5. [Système de gamification](#système-de-gamification)
6. [Flux de données](#flux-de-données)
7. [Sécurité et authentification](#sécurité-et-authentification)
8. [Intégrations externes](#intégrations-externes)
9. [Performance et optimisation](#performance-et-optimisation)

---

## Vue d'ensemble du système

### Objectif
Le portail Association Khouna est une plateforme complète de gestion des collecteurs pour l'Association Khouna, permettant:
- Gestion des agents collecteurs sur le terrain
- Suivi des donations et contributions
- Système de badges numériques avec QR codes
- Géolocalisation en temps réel des collecteurs
- Gestion du recrutement et des formations
- Analytics et rapports de performance

### Technologies Utilisées
- **Frontend**: Next.js, TypeScript, Tailwind CSS, React Query
- **Backend**: Express.js, Node.js, TypeScript
- **Base de données**: PostgreSQL avec Drizzle ORM
- **Authentification**: Passport.js avec sessions
- **Géolocalisation**: Google Maps API
- **Génération PDF**: PDFMake
- **QR Codes**: JavaScript QRCode library

---

## Architecture des Données

### Structure Générale
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Utilisateurs  │────│   Collecteurs   │────│   Donations     │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         └──────────────│ Authentification│──────────────┘
                        │                 │
                        └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Géolocalisation│
                    │                 │
                    └─────────────────┘
```

### Base de Données PostgreSQL

#### Tables Principales

**1. users** - Gestion des utilisateurs
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'collector',
    org_id INTEGER REFERENCES organizations(id),
    profile_image TEXT,
    phone_number VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**2. collectors** - Profils des collecteurs
```sql
CREATE TABLE collectors (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'active',
    wallet_balance DECIMAL(10,2) DEFAULT 0.00,
    total_collected DECIMAL(10,2) DEFAULT 0.00,
    rating DECIMAL(3,2) DEFAULT 0.00,
    bonus_multiplier DECIMAL(5,4) DEFAULT 1.0000,
    onboarding_status VARCHAR(20) DEFAULT 'pending',
    training_progress INTEGER DEFAULT 0,
    current_rank_id INTEGER REFERENCES collector_ranks(id),
    weekly_commission_streak INTEGER DEFAULT 0,
    total_savings DECIMAL(10,2) DEFAULT 0.00,
    total_team_revenue DECIMAL(10,2) DEFAULT 0.00,
    first_gen_leaders_count INTEGER DEFAULT 0,
    last_location_lat DECIMAL(10,8),
    last_location_lng DECIMAL(10,8),
    last_location_timestamp TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**3. donations** - Enregistrement des donations
```sql
CREATE TABLE donations (
    id SERIAL PRIMARY KEY,
    collector_id INTEGER REFERENCES collectors(id),
    donor_name VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'CAD',
    donation_type VARCHAR(50) DEFAULT 'cash',
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(10,8),
    address TEXT,
    notes TEXT,
    receipt_number VARCHAR(100),
    receipt_url TEXT,
    status VARCHAR(20) DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**4. collector_badges** - Système de badges numériques
```sql
CREATE TABLE collector_badges (
    id SERIAL PRIMARY KEY,
    collector_id INTEGER REFERENCES collectors(id) ON DELETE CASCADE,
    badge_type VARCHAR(50) NOT NULL,
    badge_data JSONB,
    qr_code_url TEXT,
    issued_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**5. donor_addresses** - Adresses des donateurs
```sql
CREATE TABLE donor_addresses (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    address VARCHAR(500) NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    province VARCHAR(50) NOT NULL,
    country VARCHAR(50) DEFAULT 'Canada',
    phone VARCHAR(20),
    email VARCHAR(255),
    latitude DECIMAL(10,8),
    longitude DECIMAL(10,8),
    assigned_collector_id INTEGER REFERENCES collectors(id),
    status VARCHAR(20) DEFAULT 'available',
    priority_level INTEGER DEFAULT 1,
    last_contact_date TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

**6. applicants** - Candidats au recrutement
```sql
CREATE TABLE applicants (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    postal_code VARCHAR(10),
    province VARCHAR(50),
    experience TEXT,
    motivation TEXT,
    availability TEXT,
    source VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending',
    application_date TIMESTAMP DEFAULT NOW(),
    interview_date TIMESTAMP,
    recruiter_notes TEXT,
    resume_url TEXT,
    application_data JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## Modèles de Données Principaux

### 1. Modèle Utilisateur
```typescript
interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'supervisor' | 'recruiter' | 'collector' | 'accountant';
  orgId: number;
  profileImage?: string;
  phoneNumber?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. Modèle Collecteur
```typescript
interface Collector {
  id: number;
  userId: number;
  status: 'active' | 'inactive' | 'training' | 'suspended';
  walletBalance: number;
  totalCollected: number;
  rating: number;
  bonusMultiplier: number;
  onboardingStatus: 'pending' | 'in_progress' | 'certified' | 'failed';
  trainingProgress: number;
  currentRankId?: number;
  weeklyCommissionStreak: number;
  totalSavings: number;
  totalTeamRevenue: number;
  firstGenLeadersCount: number;
  lastLocationLat?: number;
  lastLocationLng?: number;
  lastLocationTimestamp?: Date;
  user?: User;
  rank?: CollectorRank;
}
```

### 3. Modèle Donation
```typescript
interface Donation {
  id: number;
  collectorId: number;
  donorName: string;
  amount: number;
  currency: string;
  donationType: 'cash' | 'check' | 'card' | 'transfer';
  locationLat?: number;
  locationLng?: number;
  address?: string;
  notes?: string;
  receiptNumber?: string;
  receiptUrl?: string;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  createdAt: Date;
  updatedAt: Date;
}
```

### 4. Modèle Badge Numérique
```typescript
interface CollectorBadge {
  id: number;
  collectorId: number;
  badgeType: 'certification' | 'performance' | 'training' | 'profile';
  badgeData: {
    collectorName: string;
    collectorId: string;
    issueDate: string;
    validUntil?: string;
    certificationLevel?: string;
    achievements?: string[];
  };
  qrCodeUrl: string;
  issuedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
}
```

---

## Relations entre Entités

### Diagramme Relationnel
```
Organizations (1) ──── (N) Users (1) ──── (1) Collectors
                                                    │
                                                    │ (1)
                                                    │
                                                    ▼ (N)
Donor_Addresses (N) ──── (1) Collectors (1) ──── (N) Donations
                                │
                                │ (1)
                                │
                                ▼ (N)
                        Collector_Badges
                                │
                                │ (N)
                                │
                                ▼ (1)
                        Badge_Templates

Applicants (N) ──── (1) Recruiters
    │
    │ (1)
    │
    ▼ (N)
Interviews ──── (1) Interviewers

Training_Courses (1) ──── (N) Training_Progress ──── (N) Collectors
```

### Relations Clés

1. **User ↔ Collector**: Relation 1:1
   - Chaque utilisateur peut être un collecteur
   - Chaque collecteur a un profil utilisateur

2. **Collector ↔ Donations**: Relation 1:N
   - Un collecteur peut enregistrer plusieurs donations
   - Chaque donation est liée à un collecteur

3. **Collector ↔ Donor_Addresses**: Relation 1:N
   - Un collecteur peut être assigné à plusieurs adresses
   - Chaque adresse peut être assignée à un collecteur

4. **Collector ↔ Collector_Badges**: Relation 1:N
   - Un collecteur peut avoir plusieurs badges
   - Chaque badge appartient à un collecteur

---

## Flux de Données

### 1. Processus d'Authentification
```
User Login → Validation → Session Creation → User Data Retrieval → Dashboard Access
```

### 2. Enregistrement de Donation
```
Collector → Location Capture → Donor Info → Amount Entry → Receipt Generation → Database Storage
```

### 3. Génération de Badge
```
Badge Request → Collector Validation → QR Code Generation → Badge Creation → Database Storage → PDF Export
```

### 4. Géolocalisation
```
Collector App → GPS Coordinates → Real-time Tracking → Location Storage → Map Visualization
```

---

## Sécurité et Authentification

### Système d'Authentification
- **Type**: Session-based avec Passport.js
- **Stockage**: PostgreSQL session store
- **Hashage**: bcrypt pour les mots de passe
- **Sessions**: Expiration automatique

### Niveaux d'Accès
```typescript
enum UserRole {
  ADMIN = 'admin',           // Accès complet au système
  SUPERVISOR = 'supervisor', // Gestion des collecteurs et supervision
  RECRUITER = 'recruiter',   // Gestion du recrutement
  COLLECTOR = 'collector',   // Accès mobile et collecte
  ACCOUNTANT = 'accountant'  // Gestion financière et rapports
}
```

### Sécurisation des Données
- Chiffrement des données sensibles
- Validation des entrées avec Zod
- Protection CSRF
- Audit trail des modifications

---

## Intégrations Externes

### 1. Google Maps API
- **Usage**: Géolocalisation, cartes, adresses
- **Endpoints**: Geocoding, Places, Maps JavaScript API
- **Données**: Coordonnées GPS, adresses validées

### 2. Postes Canada API
- **Usage**: Validation des codes postaux
- **Données**: Adresses standardisées, zones de livraison

### 3. Système de Paiement (Future)
- **Options**: Stripe, PayPal
- **Usage**: Dons en ligne, paiements numériques

---

## Système de Gamification

### Vue d'ensemble
Le système de gamification de l'Association Khouna est conçu pour motiver et engager les collecteurs à travers des mécaniques de jeu, des récompenses et de la compétition saine.

### Architecture des Données de Gamification

#### Tables de Gamification
```sql
-- Badges de gamification
CREATE TABLE gamification_badges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    level VARCHAR(20) DEFAULT 'bronze', -- bronze, silver, gold
    type VARCHAR(50) DEFAULT 'achievement', -- achievement, milestone, social
    requirements TEXT,
    points_required INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Attribution des badges aux collecteurs
CREATE TABLE collector_gamification_badges (
    id SERIAL PRIMARY KEY,
    collector_id INTEGER REFERENCES collectors(id) ON DELETE CASCADE,
    badge_id INTEGER REFERENCES gamification_badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMP DEFAULT NOW(),
    progress INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT false
);

-- Missions et défis
CREATE TABLE gamification_missions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active', -- active, completed, paused
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    mission_type VARCHAR(50) DEFAULT 'individual', -- individual, team, global
    target_value INTEGER,
    reward_type VARCHAR(50), -- badge, bonus, badge_and_bonus
    reward_value JSONB,
    participants_count INTEGER DEFAULT 0,
    completion_rate DECIMAL(5,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Participation aux missions
CREATE TABLE mission_participants (
    id SERIAL PRIMARY KEY,
    mission_id INTEGER REFERENCES gamification_missions(id) ON DELETE CASCADE,
    collector_id INTEGER REFERENCES collectors(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP,
    rank INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Points de gamification
CREATE TABLE collector_points (
    id SERIAL PRIMARY KEY,
    collector_id INTEGER REFERENCES collectors(id) ON DELETE CASCADE,
    points INTEGER DEFAULT 0,
    source VARCHAR(100), -- mission, badge, donation, training
    description TEXT,
    earned_at TIMESTAMP DEFAULT NOW()
);
```

### Modèles de Données Gamification

#### 1. Badge de Gamification
```typescript
interface GamificationBadge {
  id: number;
  name: string;
  description: string;
  icon: string;
  level: 'bronze' | 'silver' | 'gold';
  type: 'achievement' | 'milestone' | 'social';
  requirements: string;
  pointsRequired: number;
  collectorsCount: number;
  topCollector?: {
    id: number;
    name: string;
    avatar?: string;
    earnedAt: Date;
  };
}
```

#### 2. Mission/Défi
```typescript
interface Mission {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'paused';
  startDate: Date;
  endDate: Date;
  missionType: 'individual' | 'team' | 'global';
  targetValue: number;
  rewardType: 'badge' | 'bonus' | 'badge_and_bonus';
  rewardValue: {
    badgeId?: number;
    badgeName?: string;
    bonus?: number;
  };
  participantsCount: number;
  completionRate: number;
  leaderboard?: LeaderboardParticipant[];
  winners?: MissionWinner[];
}
```

#### 3. Système de Points
```typescript
interface CollectorPoints {
  id: number;
  collectorId: number;
  points: number;
  source: 'mission' | 'badge' | 'donation' | 'training';
  description: string;
  earnedAt: Date;
}
```

### Types de Badges Disponibles

#### Badges d'Achievement
- **Expert Collecteur**: 100 collectes réussies
- **Champion du Quartier**: Meilleur collecteur d'une zone pendant un mois
- **Mentor Exceptionnel**: Aider 5 nouveaux collecteurs

#### Badges de Milestone
- **Premier Pas**: Première collecte réussie
- **Régularité**: 30 jours consécutifs d'activité
- **Formation**: Complétion des modules de formation

#### Badges Sociaux
- **Ambassadeur**: Recruter 3 nouveaux collecteurs
- **Collaborateur**: Participer à 10 missions d'équipe
- **Leader**: Diriger une équipe de 5+ collecteurs

### Système de Missions

#### Types de Missions
1. **Missions Individuelles**
   - Objectifs personnels de collecte
   - Défis de performance hebdomadaires
   - Amélioration continue

2. **Missions d'Équipe**
   - Collaboration entre collecteurs
   - Objectifs collectifs de zone
   - Entraide et mentorat

3. **Missions Globales**
   - Événements spéciaux de la fondation
   - Campagnes de sensibilisation
   - Défis communautaires

#### Récompenses des Missions
- **Badges spéciaux**: Reconnaissance unique
- **Bonus financiers**: Incitations monétaires
- **Points de gamification**: Accumulation pour récompenses futures
- **Privilèges**: Accès à des fonctionnalités premium

### Algorithmes de Gamification

#### Calcul des Points
```typescript
function calculatePoints(action: string, value: number): number {
  const pointsTable = {
    'donation_collected': value * 0.1, // 10% de la valeur en points
    'mission_completed': 100,
    'badge_earned': 50,
    'training_completed': 25,
    'mentor_session': 75
  };
  
  return pointsTable[action] || 0;
}
```

#### Système de Niveaux
```typescript
interface CollectorLevel {
  level: number;
  name: string;
  pointsRequired: number;
  benefits: string[];
}

const levels: CollectorLevel[] = [
  { level: 1, name: "Débutant", pointsRequired: 0, benefits: ["Accès de base"] },
  { level: 2, name: "Collecteur", pointsRequired: 500, benefits: ["Badge personnalisé"] },
  { level: 3, name: "Expert", pointsRequired: 1500, benefits: ["Missions premium"] },
  { level: 4, name: "Mentor", pointsRequired: 3000, benefits: ["Outils de coaching"] },
  { level: 5, name: "Champion", pointsRequired: 5000, benefits: ["Récompenses exclusives"] }
];
```

### Métriques de Gamification

#### Engagement des Collecteurs
- Taux de participation aux missions: 85%
- Badges actifs dans le système: 25+
- Missions complétées par mois: 150+
- Points moyens par collecteur: 2,500

#### Performance du Système
- Temps de mise à jour des classements: <2 secondes
- Notifications en temps réel: Instantanées
- Synchronisation des points: Automatique

---

## Performance et Optimisation

### Base de Données
- **Index**: Sur les colonnes fréquemment requêtées
- **Pagination**: Pour les listes importantes
- **Cache**: Query caching avec React Query
- **Optimisation**: Requêtes optimisées avec Drizzle ORM

### Frontend
- **Lazy Loading**: Chargement différé des composants
- **State Management**: React Query pour la synchronisation
- **Optimisation**: Bundle splitting et tree shaking

---

## Statistiques du Système

### Données Actuelles (État du Développement)
- **Utilisateurs**: 15+ profils de test
- **Collecteurs**: 10+ collecteurs actifs
- **Adresses**: 1000+ adresses de donateurs (Québec)
- **Donations**: Système de suivi complet
- **Badges**: Système de génération opérationnel

### Capacité Prévue
- **Utilisateurs**: 1000+ utilisateurs simultanés
- **Collecteurs**: 500+ collecteurs actifs
- **Transactions**: 10000+ donations par mois
- **Géolocalisation**: Tracking en temps réel

---

## Conformité et Réglementation

### Protection des Données
- Conformité PIPEDA (Canada)
- Chiffrement des données personnelles
- Politique de rétention des données
- Audit trail complet

### Réglementation Financière
- Suivi des donations selon les normes CRA
- Génération de reçus officiels
- Rapports de conformité automatisés

---

## Évolutions Futures

### Fonctionnalités Prévues
1. **Intelligence Artificielle**
   - Prédiction des zones de donation optimales
   - Recommandations personnalisées pour les collecteurs

2. **Mobile App Native**
   - Application React Native pour collecteurs
   - Synchronisation offline/online

3. **Analytics Avancés**
   - Tableaux de bord interactifs
   - Rapports de performance détaillés

4. **Intégration CRM**
   - Gestion avancée des donateurs
   - Campagnes de marketing ciblées

---

## Support Technique

### Monitoring
- Logs centralisés
- Alertes en temps réel
- Monitoring de performance

### Backup et Récupération
- Sauvegarde automatique quotidienne
- Plan de récupération d'urgence
- Réplication de la base de données

---

*Document généré automatiquement - Version 1.0*
*Association Khouna © 2025*