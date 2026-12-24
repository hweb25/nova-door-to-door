# Document des Exigences d'Affaires (BRD)
# Application Mobile Association Khouna Collector

**Version:** 1.0  
**Date:** 21 mai 2025  
**Préparé par:** Équipe Association Khouna  

## Table des matières
1. [Introduction](#1-introduction)
2. [Objectifs du projet](#2-objectifs-du-projet)
3. [Parties prenantes](#3-parties-prenantes)
4. [Analyse du marché](#4-analyse-du-marché)
5. [Exigences fonctionnelles](#5-exigences-fonctionnelles)
6. [Exigences non fonctionnelles](#6-exigences-non-fonctionnelles)
7. [Contraintes](#7-contraintes)
8. [Hypothèses et dépendances](#8-hypothèses-et-dépendances)
9. [Analyse des risques](#9-analyse-des-risques)
10. [Stratégie de mise en œuvre](#10-stratégie-de-mise-en-œuvre)
11. [Calendrier et jalons](#11-calendrier-et-jalons)
12. [Budget et ressources](#12-budget-et-ressources)
13. [Évaluation et critères de succès](#13-évaluation-et-critères-de-succès)
14. [Approbation](#14-approbation)

---

## 1. Introduction

### 1.1 Contexte
Association Khouna est une organisation à but non lucratif qui gère des collecteurs de dons sur le terrain à travers la province de Québec. Actuellement, les collecteurs utilisent des méthodes manuelles (formulaires papier) pour enregistrer les dons et suivre les donateurs, ce qui engendre des inefficacités, des erreurs de saisie et des difficultés de reporting.

### 1.2 Portée du projet
Le projet vise à développer une application mobile nommée "Association Khouna Collector" spécifiquement conçue pour les collecteurs de dons sur le terrain. L'application sera optimisée pour les tablettes Android et permettra une gestion complète des activités de collecte, avec ou sans connexion Internet.

### 1.3 Définitions, acronymes et abréviations
- **Association Khouna** : Association des Zones d'Intervention et de Réhabilitation de Montréal
- **Collecteur** : Agent de terrain responsable de la collecte des dons
- **Bureau** : Organisation régionale supervisant les collecteurs
- **Donateur** : Personne physique ou morale effectuant un don
- **Don** : Contribution financière effectuée par un donateur
- **API** : Interface de programmation d'application
- **GPS** : Global Positioning System
- **OTA** : Over-the-Air (mise à jour à distance)

---

## 2. Objectifs du projet

### 2.1 Objectifs principaux
- Éliminer l'utilisation des formulaires papier dans le processus de collecte
- Réduire les erreurs de saisie et améliorer la qualité des données
- Faciliter le suivi en temps réel des collectes et des performances des collecteurs
- Permettre la collecte de données même en l'absence de connexion Internet
- Optimiser les itinéraires des collecteurs pour maximiser l'efficacité
- Améliorer l'expérience des donateurs et l'image professionnelle de l'Association Khouna

### 2.2 Métriques de réussite
- Réduction du temps de traitement administratif de 80%
- Augmentation de 30% du nombre de dons collectés par jour et par collecteur
- Réduction de 95% des erreurs de saisie des données
- Diminution de 40% des coûts opérationnels liés à la gestion des dons
- Adoption de l'application par 100% des collecteurs dans les 3 mois suivant le déploiement

---

## 3. Parties prenantes

### 3.1 Parties prenantes internes
- **Direction de l'Association Khouna** : Responsable de l'approbation finale et du financement du projet
- **Superviseurs régionaux** : Responsables de la formation et de la supervision des collecteurs
- **Collecteurs de dons** : Utilisateurs principaux de l'application
- **Service informatique** : Responsable de l'intégration avec les systèmes existants
- **Service financier** : Responsable du traitement des dons et de la conformité financière

### 3.2 Parties prenantes externes
- **Donateurs** : Bénéficiaires indirects de l'amélioration du processus de collecte
- **Autorités réglementaires** : Imposent des exigences en matière de gestion des dons
- **Fournisseurs de services de paiement** : Intégration avec les systèmes de paiement

---

## 4. Analyse du marché

### 4.1 Situation actuelle
- Les collecteurs utilisent des formulaires papier pour enregistrer les dons
- Les données sont saisies manuellement dans le système central, causant des retards de 2-3 jours
- L'optimisation des itinéraires est faite manuellement et de façon inefficace
- Aucun suivi en temps réel des activités des collecteurs n'est possible
- Les collecteurs ont des difficultés à accéder aux informations des donateurs sur le terrain

### 4.2 Solutions existantes
- Plusieurs solutions génériques de CRM existent mais ne répondent pas aux besoins spécifiques des collecteurs de dons
- Des applications de suivi GPS sont utilisées séparément, mais ne sont pas intégrées au processus de collecte
- Des solutions de paiement mobile existent mais ne sont pas adaptées aux besoins de reporting et de suivi spécifiques aux organismes à but non lucratif

### 4.3 Avantages concurrentiels
- Application sur mesure répondant spécifiquement aux besoins des collecteurs de l'Association Khouna
- Fonctionnalité hors ligne complète, adaptée aux zones rurales du Québec
- Interface bilingue (français et anglais)
- Optimisation spécifique pour les tablettes Android utilisées par les collecteurs
- Intégration avec les systèmes existants de l'Association Khouna

---

## 5. Exigences fonctionnelles

### 5.1 Authentification et sécurité
- **F1.1** : Les utilisateurs doivent pouvoir se connecter avec un nom d'utilisateur et un mot de passe
- **F1.2** : L'application doit permettre une authentification hors ligne après la première connexion
- **F1.3** : Les données sensibles doivent être cryptées sur l'appareil
- **F1.4** : L'application doit se verrouiller automatiquement après 10 minutes d'inactivité
- **F1.5** : L'application doit permettre la déconnexion manuelle

### 5.2 Gestion des donateurs
- **F2.1** : Les collecteurs doivent pouvoir consulter la liste des donateurs existants
- **F2.2** : Les collecteurs doivent pouvoir ajouter de nouveaux donateurs
- **F2.3** : Les collecteurs doivent pouvoir mettre à jour les informations des donateurs
- **F2.4** : L'application doit permettre la recherche de donateurs par nom, adresse, ou code postal
- **F2.5** : L'application doit afficher l'historique des dons pour chaque donateur
- **F2.6** : Les collecteurs doivent pouvoir ajouter des notes aux profils des donateurs

### 5.3 Gestion des dons
- **F3.1** : Les collecteurs doivent pouvoir enregistrer de nouveaux dons
- **F3.2** : L'application doit supporter différentes méthodes de paiement (espèces, carte, chèque, virement)
- **F3.3** : Les collecteurs doivent pouvoir générer des reçus pour les dons
- **F3.4** : L'application doit permettre l'envoi de reçus par email
- **F3.5** : Les collecteurs doivent pouvoir consulter l'historique des dons collectés
- **F3.6** : L'application doit permettre de filtrer les dons par date, montant et méthode de paiement

### 5.4 Géolocalisation et cartographie
- **F4.1** : L'application doit afficher la position actuelle du collecteur sur une carte
- **F4.2** : L'application doit afficher les donateurs à proximité sur la carte
- **F4.3** : L'application doit permettre de calculer des itinéraires optimisés vers les donateurs
- **F4.4** : L'application doit enregistrer l'historique des déplacements du collecteur
- **F4.5** : L'application doit permettre la navigation GPS vers un donateur sélectionné
- **F4.6** : L'application doit permettre de visualiser et suivre des itinéraires prédéfinis

### 5.5 Synchronisation et mode hors ligne
- **F5.1** : L'application doit fonctionner entièrement hors ligne
- **F5.2** : L'application doit synchroniser automatiquement les données lorsqu'une connexion Internet est disponible
- **F5.3** : L'application doit permettre la synchronisation manuelle des données
- **F5.4** : L'application doit gérer les conflits de synchronisation (notamment pour les modifications simultanées)
- **F5.5** : L'application doit indiquer clairement l'état de synchronisation des données

### 5.6 Rapports et statistiques
- **F6.1** : L'application doit afficher un tableau de bord avec les statistiques quotidiennes des collectes
- **F6.2** : Les collecteurs doivent pouvoir visualiser leurs performances (dons collectés, nouveaux donateurs, etc.)
- **F6.3** : L'application doit permettre de visualiser les tendances sur différentes périodes (jour, semaine, mois)
- **F6.4** : L'application doit permettre l'export des données de collecte

### 5.7 Formation et support
- **F7.1** : L'application doit inclure des modules de formation intégrés
- **F7.2** : L'application doit fournir des guides contextuels pour les différentes fonctionnalités
- **F7.3** : Les collecteurs doivent pouvoir signaler des problèmes directement depuis l'application
- **F7.4** : L'application doit permettre l'accès à une base de connaissances hors ligne

---

## 6. Exigences non fonctionnelles

### 6.1 Performance
- **NF1.1** : L'application doit démarrer en moins de 3 secondes
- **NF1.2** : Les opérations courantes (recherche, enregistrement de don) doivent s'exécuter en moins de 1 seconde
- **NF1.3** : L'application doit être capable de gérer une base de données locale d'au moins 10 000 donateurs
- **NF1.4** : L'application doit maintenir une empreinte mémoire inférieure à 200 MB

### 6.2 Fiabilité
- **NF2.1** : L'application ne doit pas perdre de données en cas de panne de batterie ou de fermeture inattendue
- **NF2.2** : Le taux de disponibilité de l'application doit être de 99,9% (hors problèmes matériels)
- **NF2.3** : L'application doit sauvegarder les données localement avant chaque synchronisation
- **NF2.4** : L'application doit pouvoir récupérer automatiquement après un crash

### 6.3 Ergonomie et expérience utilisateur
- **NF3.1** : L'interface doit être optimisée pour les tablettes Android en orientations portrait et paysage
- **NF3.2** : L'application doit respecter les directives de conception Material Design
- **NF3.3** : Les éléments d'interface doivent avoir une taille minimale de 48dp pour faciliter l'utilisation tactile
- **NF3.4** : L'application doit supporter les thèmes clair et sombre
- **NF3.5** : L'application doit être entièrement utilisable en français et en anglais

### 6.4 Compatibilité
- **NF4.1** : L'application doit fonctionner sur Android 9.0 (API 28) et versions ultérieures
- **NF4.2** : L'application doit être optimisée pour les tablettes de 8 à 10 pouces
- **NF4.3** : L'application doit s'adapter à différentes résolutions d'écran
- **NF4.4** : L'application doit être compatible avec les services Google Play

### 6.5 Sécurité
- **NF5.1** : Toutes les communications réseau doivent être chiffrées avec TLS 1.2 ou supérieur
- **NF5.2** : Les données sensibles doivent être stockées de manière chiffrée sur l'appareil
- **NF5.3** : L'application doit implémenter une politique de mot de passe forte
- **NF5.4** : L'application doit pouvoir être effacée à distance en cas de perte ou de vol de l'appareil

### 6.6 Maintenance et évolutivité
- **NF6.1** : L'application doit permettre les mises à jour OTA sans perte de données
- **NF6.2** : L'architecture doit être modulaire pour faciliter l'ajout de nouvelles fonctionnalités
- **NF6.3** : L'application doit implémenter un système de télémétrie pour identifier les problèmes
- **NF6.4** : Le code source doit être bien documenté et suivre les bonnes pratiques de développement

---

## 7. Contraintes

### 7.1 Contraintes techniques
- L'application doit fonctionner sur les tablettes Android existantes (Samsung Galaxy Tab A7)
- L'application doit fonctionner avec une connectivité Internet limitée (réseau 3G/4G dans les zones rurales)
- L'application doit minimiser l'utilisation de la batterie pour une journée complète de travail (8-10 heures)

### 7.2 Contraintes organisationnelles
- Les collecteurs ont des compétences techniques variées, ce qui nécessite une interface intuitive
- La formation aux collecteurs doit être limitée à 2 heures maximum
- Le déploiement doit être progressif pour minimiser les perturbations opérationnelles

### 7.3 Contraintes réglementaires
- L'application doit être conforme à la Loi sur la protection des renseignements personnels du Québec
- L'application doit respecter les exigences de l'Agence du revenu du Canada concernant les reçus de dons
- L'application doit être conforme aux réglementations concernant les organismes de bienfaisance

---

## 8. Hypothèses et dépendances

### 8.1 Hypothèses
- Les collecteurs disposent de tablettes Android fonctionnelles
- Une connexion Internet est disponible au moins une fois par jour pour la synchronisation
- Les collecteurs sont disposés à adopter une nouvelle solution technologique
- Le système central de l'Association Khouna peut être intégré via des API

### 8.2 Dépendances
- Disponibilité de l'API Google Maps pour les fonctionnalités de cartographie
- Accès au système central de l'Association Khouna pour la synchronisation des données
- Mise à disposition des appareils Android pour les tests et le déploiement
- Formation adéquate des collecteurs avant le déploiement

---

## 9. Analyse des risques

### 9.1 Risques techniques
| ID | Risque | Probabilité | Impact | Stratégie d'atténuation |
|----|--------|------------|--------|-------------------------|
| R1 | Problèmes de synchronisation des données | Moyen | Élevé | Mettre en place un système robuste de gestion des conflits et de journalisation |
| R2 | Performance insuffisante sur les appareils plus anciens | Moyen | Moyen | Optimiser l'application et définir des exigences minimales claires |
| R3 | Problèmes de géolocalisation dans certaines zones | Élevé | Moyen | Implémenter des mécanismes de localisation alternatifs et permettre la saisie manuelle |
| R4 | Échec de l'intégration avec le système central | Faible | Élevé | Définir des API claires et développer des adaptateurs d'intégration |

### 9.2 Risques organisationnels
| ID | Risque | Probabilité | Impact | Stratégie d'atténuation |
|----|--------|------------|--------|-------------------------|
| R5 | Résistance au changement de la part des collecteurs | Élevé | Élevé | Impliquer les collecteurs dans le processus de conception, formation adéquate |
| R6 | Délais dans le développement | Moyen | Moyen | Planification agile avec des livrables progressifs, communication régulière |
| R7 | Dépassement budgétaire | Moyen | Moyen | Suivre le budget de près, définir des priorités claires |
| R8 | Retard dans la formation des utilisateurs | Moyen | Élevé | Planifier la formation en parallèle du développement, préparer des tutoriels en ligne |

---

## 10. Stratégie de mise en œuvre

### 10.1 Approche de développement
- Utilisation d'une méthodologie Agile (Scrum) avec des sprints de 2 semaines
- Développement itératif avec des versions incrémentales
- Implication continue des représentants des collecteurs (Product Owners)
- Revues et rétroactions régulières

### 10.2 Phases de développement
1. **Phase 1 (MVP)** : Fonctionnalités de base (authentification, gestion des donateurs, gestion des dons, synchronisation)
2. **Phase 2** : Fonctionnalités de cartographie et de géolocalisation
3. **Phase 3** : Rapports et statistiques avancés
4. **Phase 4** : Modules de formation et fonctionnalités avancées

### 10.3 Stratégie de déploiement
- Déploiement pilote avec un groupe restreint de collecteurs (5-10)
- Collecte de commentaires et ajustements
- Déploiement progressif par région
- Formation continue et support pendant la transition

---

## 11. Calendrier et jalons

### 11.1 Calendrier prévisionnel
- **Phase de conception** : 4 semaines (1er juin - 30 juin 2025)
- **Développement Phase 1** : 8 semaines (1er juillet - 31 août 2025)
- **Pilote Phase 1** : 4 semaines (1er septembre - 30 septembre 2025)
- **Développement Phase 2** : 6 semaines (1er octobre - 15 novembre 2025)
- **Pilote Phase 2** : 3 semaines (16 novembre - 7 décembre 2025)
- **Développement Phase 3 & 4** : 8 semaines (8 décembre 2025 - 31 janvier 2026)
- **Déploiement complet** : 4 semaines (1er février - 28 février 2026)

### 11.2 Jalons clés
- **J1** : Finalisation des spécifications (30 juin 2025)
- **J2** : Livraison de la Phase 1 (MVP) (31 août 2025)
- **J3** : Validation du pilote Phase 1 (30 septembre 2025)
- **J4** : Livraison de la Phase 2 (15 novembre 2025)
- **J5** : Validation du pilote Phase 2 (7 décembre 2025)
- **J6** : Livraison complète de l'application (31 janvier 2026)
- **J7** : Déploiement à tous les collecteurs (28 février 2026)

---

## 12. Budget et ressources

### 12.1 Budget estimatif
- **Développement logiciel** : 175 000 $
- **Matériel et infrastructure** : 25 000 $
- **Formation et déploiement** : 30 000 $
- **Licences et services tiers** : 20 000 $
- **Maintenance première année** : 50 000 $
- **Total** : 300 000 $

### 12.2 Ressources humaines
- **Équipe de développement** : 4 développeurs (2 frontend, 2 backend), 1 designer UX/UI
- **Gestion de projet** : 1 chef de projet, 1 Product Owner
- **Assurance qualité** : 2 testeurs
- **Support** : 2 formateurs/agents de support
- **Ressources client** : 1 coordinateur Association Khouna, 3 représentants des collecteurs

---

## 13. Évaluation et critères de succès

### 13.1 Métriques de performance
- Temps moyen pour enregistrer un don (cible : < 1 minute)
- Taux d'erreurs de saisie (cible : < 1%)
- Temps de synchronisation (cible : < 2 minutes pour une journée de données)
- Taux d'adoption par les collecteurs (cible : 100% après 3 mois)

### 13.2 Critères de satisfaction des utilisateurs
- Score NPS (Net Promoter Score) des collecteurs (cible : > 8/10)
- Taux de satisfaction concernant l'ergonomie (cible : > 85%)
- Taux de satisfaction concernant les fonctionnalités (cible : > 90%)
- Réduction du temps administratif (cible : > 80%)

### 13.3 Critères d'impact sur les opérations
- Augmentation du nombre de dons collectés par jour (cible : +30%)
- Réduction des coûts administratifs (cible : -40%)
- Amélioration de la précision des données (cible : 99,9%)
- Réduction du temps de reporting (cible : -75%)

---

## 14. Approbation

Ce document des exigences d'affaires a été préparé pour définir les besoins et les attentes concernant l'application mobile Association Khouna Collector. Il constitue la base pour le développement du système et sera utilisé comme référence tout au long du projet.

| Nom | Fonction | Signature | Date |
|-----|----------|-----------|------|
| Mohammed Sadiki | Directeur Général Association Khouna | _______________ | __________ |
| Sarah Tremblay | Directrice des Opérations | _______________ | __________ |
| Karim Benali | Responsable Informatique | _______________ | __________ |
| Jean-Philippe Fortin | Représentant des Collecteurs | _______________ | __________ |