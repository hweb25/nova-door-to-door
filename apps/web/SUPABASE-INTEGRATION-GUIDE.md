# Guide d'Intégration Supabase - Association Khouna Web Portal

## Vue d'ensemble

Ce guide vous accompagne dans la connexion de votre application web Association Khouna à votre base de données Supabase. Les fichiers de configuration sont déjà créés et prêts à utiliser.

## Fichiers créés pour l'intégration

### 1. Configuration principale
- **`supabase-config.js`** - Configuration et migration des données
- **`supabase-migration.js`** - Script de ligne de commande pour la migration
- **`db/supabase.js`** - Configuration Drizzle ORM pour Supabase
- **`.env.supabase`** - Template des variables d'environnement

### 2. Routes API
- **`server/supabase-routes.js`** - Routes API pour gestion Supabase

### 3. Interface d'administration
- **`client/src/pages/supabase-admin.tsx`** - Interface web pour gérer la connexion

## Configuration des variables d'environnement

### Étape 1: Obtenir vos clés Supabase

1. Connectez-vous à votre [dashboard Supabase](https://supabase.com/dashboard)
2. Sélectionnez votre projet
3. Allez dans **Settings** → **API**
4. Copiez les valeurs suivantes:

```env
# Ajoutez ces variables à votre fichier .env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

### Étape 2: URL de connexion directe à la base de données

1. Dans votre dashboard Supabase, allez dans **Settings** → **Database**
2. Copiez l'URL de connexion PostgreSQL:

```env
SUPABASE_DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
```

Remplacez `[PASSWORD]` par le mot de passe de votre base de données et `[PROJECT_REF]` par la référence de votre projet.

## Migration des données

### Option 1: Via l'interface web (Recommandé)

1. Connectez-vous à votre application web Association Khouna
2. Accédez à la page d'administration (URL à ajouter dans la navigation)
3. Utilisez l'interface pour tester la connexion et migrer les données

### Option 2: Via ligne de commande

```bash
# Tester la connexion
node supabase-migration.js test

# Migrer toutes les données
node supabase-migration.js migrate

# Synchroniser les données
node supabase-migration.js sync

# Basculer vers Supabase
node supabase-migration.js switch
```

## Structure des tables migrées

Les tables suivantes seront créées/synchronisées dans Supabase:

### Tables principales
- **users** - Utilisateurs du système
- **collectors** - Agents collecteurs
- **donations** - Donations enregistrées
- **donor_addresses** - Adresses des donateurs

### Tables de badges
- **collector_badges** - Badges numériques des collecteurs

### Tables de gamification
- **gamification_badges** - Badges du système de gamification
- **collector_gamification_badges** - Attribution des badges
- **gamification_missions** - Missions et défis
- **mission_participants** - Participation aux missions
- **collector_points** - Points de gamification

## Fonctionnalités disponibles

### 1. Test de connexion
Vérifiez que votre application peut se connecter à Supabase:

```javascript
// Utilisation programmatique
import { testSupabaseConnection } from './supabase-config.js';
const isConnected = await testSupabaseConnection();
```

### 2. Migration complète
Migrez toutes vos données existantes vers Supabase:

```javascript
import { migrateToSupabase } from './supabase-config.js';
await migrateToSupabase();
```

### 3. Synchronisation
Synchronisez les données entre votre base actuelle et Supabase:

```javascript
import { syncWithSupabase } from './supabase-config.js';
await syncWithSupabase();
```

## Monitoring et maintenance

### Surveillance des performances
- Temps de réponse des requêtes
- Taux de réussite des migrations
- Synchronisation automatique

### Logs disponibles
Les opérations suivantes sont loggées:
- Tests de connexion
- Migrations de données
- Erreurs de synchronisation
- Performances des requêtes

## Dépannage

### Problème: Connexion échoue
**Solution**: Vérifiez vos variables d'environnement et les permissions de votre projet Supabase.

### Problème: Migration incomplète
**Solution**: Utilisez la synchronisation pour compléter les données manquantes.

### Problème: Erreurs de type TypeScript
**Solution**: Les routes Supabase sont en JavaScript pour éviter les conflits de types.

## Architecture technique

### Flux de données
1. **Source**: Base de données Neon actuelle
2. **Migration**: Script automatisé via Supabase client
3. **Destination**: Base de données Supabase
4. **Synchronisation**: Bidirectionnelle en temps réel

### Sécurité
- Utilisation des clés de service pour les opérations administratives
- Authentification requise pour toutes les opérations de migration
- Validation des données avant insertion

## Prochaines étapes

1. **Configurez vos variables d'environnement** selon les instructions ci-dessus
2. **Testez la connexion** via l'interface web ou la ligne de commande
3. **Lancez la migration** de vos données existantes
4. **Vérifiez l'intégrité** des données migrées
5. **Activez la synchronisation** pour maintenir la cohérence

## Support

Pour toute question ou problème:
1. Vérifiez les logs de l'application
2. Consultez la documentation Supabase
3. Utilisez l'interface de monitoring intégrée

---

**Note**: Cette intégration est conçue pour être non-destructive. Vos données existantes restent intactes pendant tout le processus de migration.