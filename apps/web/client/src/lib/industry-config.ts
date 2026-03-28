// Industry-specific configuration for Nova platform
// Each industry has different terminology, KPIs, services, and data models

export interface IndustryConfig {
  key: string;
  label: string;
  // Terminology
  mainAction: string; // "Donation", "Contrat", "Vente", etc.
  mainActionPlural: string;
  mainActionVerb: string; // "Collecter", "Signer", "Vendre"
  targetPerson: string; // "Donateur", "Client", "Prospect"
  targetPersonPlural: string;
  visitLabel: string; // What a door visit is called
  amountLabel: string; // "Montant du don", "Valeur du contrat"
  currency: string;
  // KPI labels
  kpi1Label: string;
  kpi2Label: string;
  kpi3Label: string;
  kpi4Label: string;
  // Services offered
  services: { id: string; name: string; price?: number; description: string }[];
  // Visit outcomes
  outcomes: { key: string; label: string; color: string; icon: string }[];
  // Dashboard stats
  statsLabels: {
    totalRevenue: string;
    conversionRate: string;
    avgPerVisit: string;
    todayCount: string;
  };
  // Demo data
  demoTransactions: {
    person: string;
    amount: number;
    service: string;
    status: string;
    date: string;
  }[];
}

export const INDUSTRY_CONFIGS: Record<string, IndustryConfig> = {
  charity: {
    key: 'charity',
    label: 'Charité & Dons',
    mainAction: 'Don',
    mainActionPlural: 'Dons',
    mainActionVerb: 'Collecter',
    targetPerson: 'Donateur',
    targetPersonPlural: 'Donateurs',
    visitLabel: 'Visite de collecte',
    amountLabel: 'Montant du don',
    currency: 'CAD',
    kpi1Label: 'Total collecté',
    kpi2Label: 'Taux de conversion',
    kpi3Label: 'Don moyen',
    kpi4Label: 'Dons aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Total collecté',
      conversionRate: 'Taux de conversion',
      avgPerVisit: 'Don moyen',
      todayCount: 'Dons aujourd\'hui',
    },
    services: [
      { id: 'monthly', name: 'Don mensuel', price: 25, description: 'Don récurrent mensuel' },
      { id: 'onetime', name: 'Don unique', price: 50, description: 'Don ponctuel' },
      { id: 'annual', name: 'Don annuel', price: 200, description: 'Don annuel avec reçu fiscal' },
      { id: 'sponsorship', name: 'Parrainage', price: 40, description: 'Parrainage d\'un enfant' },
    ],
    outcomes: [
      { key: 'donated', label: 'Don effectué', color: '#10B981', icon: '💚' },
      { key: 'refused', label: 'Refusé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
      { key: 'callback', label: 'Rappel demandé', color: '#3B82F6', icon: '📞' },
    ],
    demoTransactions: [
      { person: 'Marie-Claire Tremblay', amount: 50, service: 'Don unique', status: 'completed', date: '2026-03-27' },
      { person: 'Jean-François Bouchard', amount: 25, service: 'Don mensuel', status: 'completed', date: '2026-03-27' },
      { person: 'Sophie Lavoie', amount: 200, service: 'Don annuel', status: 'completed', date: '2026-03-26' },
      { person: 'Pierre Gagnon', amount: 40, service: 'Parrainage', status: 'pending', date: '2026-03-26' },
      { person: 'Isabelle Roy', amount: 25, service: 'Don mensuel', status: 'completed', date: '2026-03-25' },
    ],
  },

  home_improvement: {
    key: 'home_improvement',
    label: 'Rénovation domiciliaire',
    mainAction: 'Contrat',
    mainActionPlural: 'Contrats',
    mainActionVerb: 'Signer',
    targetPerson: 'Propriétaire',
    targetPersonPlural: 'Propriétaires',
    visitLabel: 'Visite d\'estimation',
    amountLabel: 'Valeur du contrat',
    currency: 'CAD',
    kpi1Label: 'Revenus totaux',
    kpi2Label: 'Taux de signature',
    kpi3Label: 'Contrat moyen',
    kpi4Label: 'Estimations aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Revenus totaux',
      conversionRate: 'Taux de signature',
      avgPerVisit: 'Contrat moyen',
      todayCount: 'Estimations aujourd\'hui',
    },
    services: [
      { id: 'kitchen', name: 'Cuisine', price: 15000, description: 'Rénovation complète de cuisine' },
      { id: 'bathroom', name: 'Salle de bain', price: 8000, description: 'Rénovation salle de bain' },
      { id: 'roof', name: 'Toiture', price: 12000, description: 'Remplacement de toiture' },
      { id: 'windows', name: 'Fenêtres', price: 6000, description: 'Remplacement de fenêtres' },
      { id: 'siding', name: 'Revêtement', price: 9000, description: 'Revêtement extérieur' },
      { id: 'basement', name: 'Sous-sol', price: 20000, description: 'Finition de sous-sol' },
    ],
    outcomes: [
      { key: 'signed', label: 'Contrat signé', color: '#10B981', icon: '✅' },
      { key: 'estimate', label: 'Estimation planifiée', color: '#3B82F6', icon: '📋' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
      { key: 'callback', label: 'Rappeler plus tard', color: '#8B5CF6', icon: '📞' },
    ],
    demoTransactions: [
      { person: 'Robert Leblanc', amount: 15000, service: 'Cuisine', status: 'signed', date: '2026-03-27' },
      { person: 'Nathalie Côté', amount: 8000, service: 'Salle de bain', status: 'estimate', date: '2026-03-27' },
      { person: 'André Pelletier', amount: 12000, service: 'Toiture', status: 'signed', date: '2026-03-26' },
      { person: 'Lucie Fortin', amount: 6000, service: 'Fenêtres', status: 'callback', date: '2026-03-26' },
      { person: 'Michel Bergeron', amount: 20000, service: 'Sous-sol', status: 'signed', date: '2026-03-25' },
    ],
  },

  telecom: {
    key: 'telecom',
    label: 'Télécommunications',
    mainAction: 'Vente',
    mainActionPlural: 'Ventes',
    mainActionVerb: 'Vendre',
    targetPerson: 'Abonné',
    targetPersonPlural: 'Abonnés',
    visitLabel: 'Visite commerciale',
    amountLabel: 'Valeur mensuelle',
    currency: 'CAD',
    kpi1Label: 'Revenus mensuels',
    kpi2Label: 'Taux de vente',
    kpi3Label: 'Forfait moyen',
    kpi4Label: 'Ventes aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Revenus mensuels',
      conversionRate: 'Taux de vente',
      avgPerVisit: 'Forfait moyen',
      todayCount: 'Ventes aujourd\'hui',
    },
    services: [
      { id: 'internet', name: 'Internet Fibre', price: 89, description: 'Internet fibre 1 Gbps' },
      { id: 'tv', name: 'Télévision', price: 45, description: 'Forfait TV 200+ chaînes' },
      { id: 'mobile', name: 'Forfait mobile', price: 65, description: 'Forfait mobile illimité' },
      { id: 'bundle', name: 'Forfait trio', price: 149, description: 'Internet + TV + Mobile' },
      { id: 'business', name: 'Entreprise', price: 199, description: 'Solution affaires complète' },
    ],
    outcomes: [
      { key: 'sold', label: 'Forfait vendu', color: '#10B981', icon: '✅' },
      { key: 'interested', label: 'Intéressé', color: '#3B82F6', icon: '👍' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
      { key: 'existing', label: 'Déjà client', color: '#8B5CF6', icon: '🔄' },
    ],
    demoTransactions: [
      { person: 'Catherine Morin', amount: 149, service: 'Forfait trio', status: 'sold', date: '2026-03-27' },
      { person: 'Stéphane Girard', amount: 89, service: 'Internet Fibre', status: 'sold', date: '2026-03-27' },
      { person: 'Julie Gauthier', amount: 65, service: 'Forfait mobile', status: 'interested', date: '2026-03-27' },
      { person: 'François Ouellet', amount: 199, service: 'Entreprise', status: 'sold', date: '2026-03-26' },
      { person: 'Diane Poulin', amount: 45, service: 'Télévision', status: 'sold', date: '2026-03-26' },
    ],
  },

  solar: {
    key: 'solar',
    label: 'Énergie solaire',
    mainAction: 'Installation',
    mainActionPlural: 'Installations',
    mainActionVerb: 'Planifier',
    targetPerson: 'Prospect',
    targetPersonPlural: 'Prospects',
    visitLabel: 'Consultation énergie',
    amountLabel: 'Valeur du projet',
    currency: 'CAD',
    kpi1Label: 'Revenus projets',
    kpi2Label: 'Taux de conversion',
    kpi3Label: 'Projet moyen',
    kpi4Label: 'Consultations aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Revenus projets',
      conversionRate: 'Taux de conversion',
      avgPerVisit: 'Projet moyen',
      todayCount: 'Consultations aujourd\'hui',
    },
    services: [
      { id: 'residential', name: 'Résidentiel standard', price: 18000, description: '10 panneaux, 4kW' },
      { id: 'premium', name: 'Résidentiel premium', price: 28000, description: '20 panneaux, 8kW + batterie' },
      { id: 'commercial', name: 'Commercial', price: 55000, description: 'Installation commerciale' },
      { id: 'battery', name: 'Batterie de stockage', price: 8000, description: 'Batterie Tesla Powerwall' },
    ],
    outcomes: [
      { key: 'booked', label: 'Consultation planifiée', color: '#10B981', icon: '📅' },
      { key: 'interested', label: 'Intéressé', color: '#3B82F6', icon: '☀️' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
      { key: 'tenant', label: 'Locataire', color: '#6B7280', icon: '🔑' },
    ],
    demoTransactions: [
      { person: 'Martin Dubois', amount: 28000, service: 'Résidentiel premium', status: 'booked', date: '2026-03-27' },
      { person: 'Anne-Marie Lepage', amount: 18000, service: 'Résidentiel standard', status: 'interested', date: '2026-03-27' },
      { person: 'Paul Simard', amount: 8000, service: 'Batterie de stockage', status: 'booked', date: '2026-03-26' },
      { person: 'Sylvie Beaulieu', amount: 55000, service: 'Commercial', status: 'booked', date: '2026-03-25' },
    ],
  },

  home_security: {
    key: 'home_security',
    label: 'Sécurité résidentielle',
    mainAction: 'Abonnement',
    mainActionPlural: 'Abonnements',
    mainActionVerb: 'Installer',
    targetPerson: 'Client',
    targetPersonPlural: 'Clients',
    visitLabel: 'Démonstration',
    amountLabel: 'Valeur mensuelle',
    currency: 'CAD',
    kpi1Label: 'Revenus mensuels',
    kpi2Label: 'Taux d\'installation',
    kpi3Label: 'Abonnement moyen',
    kpi4Label: 'Démos aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Revenus mensuels',
      conversionRate: 'Taux d\'installation',
      avgPerVisit: 'Abonnement moyen',
      todayCount: 'Démos aujourd\'hui',
    },
    services: [
      { id: 'basic', name: 'Alarme de base', price: 29, description: 'Capteurs portes + sirène' },
      { id: 'standard', name: 'Sécurité standard', price: 49, description: 'Alarme + caméras intérieures' },
      { id: 'premium', name: 'Sécurité premium', price: 79, description: 'Full system + monitoring 24/7' },
      { id: 'smart', name: 'Maison intelligente', price: 99, description: 'Sécurité + domotique complète' },
    ],
    outcomes: [
      { key: 'installed', label: 'Installation planifiée', color: '#10B981', icon: '🛡️' },
      { key: 'demo', label: 'Démo effectuée', color: '#3B82F6', icon: '📱' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
      { key: 'existing', label: 'Système existant', color: '#8B5CF6', icon: '🔒' },
    ],
    demoTransactions: [
      { person: 'Marc-Antoine Larose', amount: 79, service: 'Sécurité premium', status: 'installed', date: '2026-03-27' },
      { person: 'Véronique Savard', amount: 49, service: 'Sécurité standard', status: 'demo', date: '2026-03-27' },
      { person: 'Yves Desjardins', amount: 99, service: 'Maison intelligente', status: 'installed', date: '2026-03-26' },
    ],
  },

  real_estate: {
    key: 'real_estate',
    label: 'Immobilier',
    mainAction: 'Mandat',
    mainActionPlural: 'Mandats',
    mainActionVerb: 'Obtenir',
    targetPerson: 'Propriétaire',
    targetPersonPlural: 'Propriétaires',
    visitLabel: 'Visite de prospection',
    amountLabel: 'Valeur estimée',
    currency: 'CAD',
    kpi1Label: 'Volume mandats',
    kpi2Label: 'Taux de mandat',
    kpi3Label: 'Commission moyenne',
    kpi4Label: 'Visites aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Volume mandats',
      conversionRate: 'Taux de mandat',
      avgPerVisit: 'Commission moyenne',
      todayCount: 'Visites aujourd\'hui',
    },
    services: [
      { id: 'listing', name: 'Mandat de vente', price: 15000, description: 'Commission sur vente' },
      { id: 'evaluation', name: 'Évaluation gratuite', price: 0, description: 'Estimation de la valeur' },
      { id: 'buyer', name: 'Recherche acheteur', price: 10000, description: 'Trouver un acheteur qualifié' },
    ],
    outcomes: [
      { key: 'listing', label: 'Mandat obtenu', color: '#10B981', icon: '🏠' },
      { key: 'evaluation', label: 'Évaluation planifiée', color: '#3B82F6', icon: '📋' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
      { key: 'not_selling', label: 'Ne vend pas', color: '#6B7280', icon: '🚫' },
    ],
    demoTransactions: [
      { person: 'Richard Blais', amount: 450000, service: 'Mandat de vente', status: 'listing', date: '2026-03-27' },
      { person: 'Chantal Mercier', amount: 320000, service: 'Évaluation gratuite', status: 'evaluation', date: '2026-03-27' },
    ],
  },

  pest_control: {
    key: 'pest_control',
    label: 'Antiparasitaire',
    mainAction: 'Service',
    mainActionPlural: 'Services',
    mainActionVerb: 'Réserver',
    targetPerson: 'Client',
    targetPersonPlural: 'Clients',
    visitLabel: 'Inspection',
    amountLabel: 'Valeur du service',
    currency: 'CAD',
    kpi1Label: 'Revenus services',
    kpi2Label: 'Taux de réservation',
    kpi3Label: 'Service moyen',
    kpi4Label: 'Inspections aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Revenus services',
      conversionRate: 'Taux de réservation',
      avgPerVisit: 'Service moyen',
      todayCount: 'Inspections aujourd\'hui',
    },
    services: [
      { id: 'inspection', name: 'Inspection gratuite', price: 0, description: 'Diagnostic complet' },
      { id: 'treatment', name: 'Traitement standard', price: 250, description: 'Traitement unique' },
      { id: 'annual', name: 'Plan annuel', price: 600, description: '4 traitements/an' },
      { id: 'termite', name: 'Anti-termites', price: 1200, description: 'Traitement termites complet' },
    ],
    outcomes: [
      { key: 'booked', label: 'Service réservé', color: '#10B981', icon: '✅' },
      { key: 'inspection', label: 'Inspection planifiée', color: '#3B82F6', icon: '🔍' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
    ],
    demoTransactions: [
      { person: 'Denis Champagne', amount: 600, service: 'Plan annuel', status: 'booked', date: '2026-03-27' },
      { person: 'Linda Bérubé', amount: 250, service: 'Traitement standard', status: 'booked', date: '2026-03-27' },
    ],
  },

  home_services: {
    key: 'home_services',
    label: 'Services à domicile',
    mainAction: 'Réservation',
    mainActionPlural: 'Réservations',
    mainActionVerb: 'Réserver',
    targetPerson: 'Client',
    targetPersonPlural: 'Clients',
    visitLabel: 'Visite commerciale',
    amountLabel: 'Valeur du service',
    currency: 'CAD',
    kpi1Label: 'Revenus services',
    kpi2Label: 'Taux de réservation',
    kpi3Label: 'Service moyen',
    kpi4Label: 'Réservations aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Revenus services',
      conversionRate: 'Taux de réservation',
      avgPerVisit: 'Service moyen',
      todayCount: 'Réservations aujourd\'hui',
    },
    services: [
      { id: 'cleaning', name: 'Ménage résidentiel', price: 120, description: 'Nettoyage complet' },
      { id: 'plumbing', name: 'Plomberie', price: 180, description: 'Réparation et installation' },
      { id: 'electrical', name: 'Électricité', price: 200, description: 'Services électriques' },
      { id: 'landscaping', name: 'Aménagement paysager', price: 350, description: 'Entretien extérieur' },
    ],
    outcomes: [
      { key: 'booked', label: 'Service réservé', color: '#10B981', icon: '✅' },
      { key: 'quote', label: 'Devis demandé', color: '#3B82F6', icon: '📋' },
      { key: 'refused', label: 'Pas intéressé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#F59E0B', icon: '🏠' },
    ],
    demoTransactions: [
      { person: 'Geneviève Martin', amount: 120, service: 'Ménage résidentiel', status: 'booked', date: '2026-03-27' },
      { person: 'Alain Tanguay', amount: 350, service: 'Aménagement paysager', status: 'quote', date: '2026-03-27' },
    ],
  },

  political: {
    key: 'political',
    label: 'Campagnes politiques',
    mainAction: 'Contact',
    mainActionPlural: 'Contacts',
    mainActionVerb: 'Contacter',
    targetPerson: 'Électeur',
    targetPersonPlural: 'Électeurs',
    visitLabel: 'Porte-à-porte',
    amountLabel: 'Don politique',
    currency: 'CAD',
    kpi1Label: 'Électeurs contactés',
    kpi2Label: 'Taux de support',
    kpi3Label: 'Portes frappées',
    kpi4Label: 'Contacts aujourd\'hui',
    statsLabels: {
      totalRevenue: 'Électeurs contactés',
      conversionRate: 'Taux de support',
      avgPerVisit: 'Portes frappées/h',
      todayCount: 'Contacts aujourd\'hui',
    },
    services: [
      { id: 'survey', name: 'Sondage', price: 0, description: 'Sondage d\'opinion' },
      { id: 'sign', name: 'Pancarte', price: 0, description: 'Installation de pancarte' },
      { id: 'volunteer', name: 'Bénévolat', price: 0, description: 'Recrutement bénévole' },
      { id: 'donation', name: 'Don politique', price: 100, description: 'Contribution financière' },
    ],
    outcomes: [
      { key: 'supporter', label: 'Supporteur confirmé', color: '#10B981', icon: '✅' },
      { key: 'undecided', label: 'Indécis', color: '#F59E0B', icon: '🤔' },
      { key: 'opposed', label: 'Opposé', color: '#EF4444', icon: '❌' },
      { key: 'absent', label: 'Absent', color: '#6B7280', icon: '🏠' },
      { key: 'sign', label: 'Pancarte acceptée', color: '#3B82F6', icon: '🪧' },
    ],
    demoTransactions: [
      { person: 'Bernard Plante', amount: 0, service: 'Sondage', status: 'supporter', date: '2026-03-27' },
      { person: 'Monique Racine', amount: 100, service: 'Don politique', status: 'supporter', date: '2026-03-27' },
      { person: 'Claude Tessier', amount: 0, service: 'Pancarte', status: 'sign', date: '2026-03-27' },
    ],
  },
};

export function getIndustryConfig(industryKey: string): IndustryConfig {
  return INDUSTRY_CONFIGS[industryKey] || INDUSTRY_CONFIGS.charity;
}

export function formatIndustryAmount(amount: number, industryKey: string): string {
  const config = getIndustryConfig(industryKey);
  if (config.key === 'political' && amount === 0) return '-';
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: config.currency,
    minimumFractionDigits: 0,
  }).format(amount);
}
