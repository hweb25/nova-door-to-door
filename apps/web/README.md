# Association Khouna Web Portal

Un portail web moderne et complet pour la gestion des collecteurs de l'Association Khouna, développé avec React, TypeScript, et Tailwind CSS.

## Fonctionnalités

- **Authentification Admin** - Accès restreint aux administrateurs uniquement
- **Gestion des Collecteurs** - Interface complète pour gérer les agents de terrain
- **Tableau de Bord** - Vue d'ensemble des activités et statistiques
- **Géolocalisation** - Suivi en temps réel des collecteurs sur la carte
- **Système de Rangs** - Gestion hiérarchique des niveaux de collecteurs
- **Notifications** - Système de communication en temps réel
- **Rapports & Exports** - Génération de rapports et export de données

## Technologies

- **Frontend**: React 18, TypeScript, Tailwind CSS, Shadcn/UI
- **Backend**: Express.js, Node.js
- **Base de données**: PostgreSQL avec Drizzle ORM
- **Authentification**: Session-based avec middleware personnalisé
- **Cartes**: Google Maps API
- **Temps réel**: WebSocket pour collaboration

## Installation

1. **Cloner le projet**
```bash
git clone [repository-url]
cd azirm-portal
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration de l'environnement**
Créer un fichier `.env` avec les variables suivantes:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/azirm
GOOGLE_MAPS_API_KEY=your_google_maps_key
```

4. **Initialiser la base de données**
```bash
npm run db:push
npm run db:seed
```

5. **Démarrer l'application**
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5000`

## Authentification

- **Compte administrateur par défaut**:
  - Email: `admin@azirm.ca`
  - Mot de passe: `password123`

Seuls les utilisateurs avec le rôle "admin" peuvent accéder au portail.

## Structure du Projet

```
├── client/                 # Application React frontend
│   ├── src/
│   │   ├── components/     # Composants réutilisables
│   │   ├── pages/          # Pages de l'application
│   │   ├── hooks/          # Hooks React personnalisés
│   │   └── lib/            # Utilitaires et configuration
├── server/                 # API Express backend
│   ├── routes.ts           # Routes API
│   ├── storage.ts          # Couche d'accès aux données
│   └── services/           # Services métier
├── shared/                 # Code partagé frontend/backend
│   └── schema.ts           # Schémas de base de données
└── db/                     # Configuration base de données
```

## Scripts Disponibles

- `npm run dev` - Démarre l'application en mode développement
- `npm run build` - Construit l'application pour la production
- `npm run db:push` - Met à jour le schéma de base de données
- `npm run db:seed` - Peuple la base de données avec des données initiales

## Déploiement

Le projet est configuré pour un déploiement sur Replit avec la base de données PostgreSQL intégrée.

Pour déployer ailleurs:
1. Configurer les variables d'environnement
2. Exécuter `npm run build`
3. Déployer les fichiers de build

## Support

Pour toute question technique ou demande de fonctionnalité, consulter la documentation détaillée dans les fichiers BRD et SDD inclus.

## Licence

© 2025 Association Khouna. Tous droits réservés.