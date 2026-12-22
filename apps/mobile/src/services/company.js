// What changes in the app depending on what the agent's company sells.
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';

export const KINDS = {
  donation: {
    yes: 'Don', yesHint: 'Don reçu', verb: 'Confirmer', noun: 'dons', title: 'Don hors adresse',
    money: true, payments: true, needsCustomer: false, goalUnit: '$',
  },
  sale: {
    yes: 'Vente', yesHint: 'Commande passée', verb: 'Valider la vente', noun: 'ventes', title: 'Vente hors adresse',
    money: true, payments: true, needsCustomer: false, products: true, goalUnit: '$',
  },
  subscription: {
    yes: 'Inscription', yesHint: 'Contrat signé', verb: 'Valider l’inscription', noun: 'inscriptions', title: 'Inscription hors adresse',
    money: false, payments: false, needsCustomer: true, plans: true, goalUnit: 'inscriptions',
  },
  lead: {
    yes: 'Intéressé', yesHint: 'Rendez-vous pris', verb: 'Confirmer le rendez-vous', noun: 'rendez-vous', title: 'Prospect hors adresse',
    money: false, payments: false, needsCustomer: true, appointment: true, goalUnit: 'rendez-vous',
  },
};

export const kindOf = (company) => KINDS[company?.kind] || KINDS.donation;

export async function loadCompany(companyId) {
  if (!companyId) return null;
  const [{ data: company }, { data: products }] = await Promise.all([
    supabase.from('companies').select('id, name, kind, color, currency, commission_rate, daily_goal, settings').eq('id', companyId).maybeSingle(),
    supabase.from('company_products').select('id, name, description, price, unit').eq('company_id', companyId).order('sort'),
  ]);
  return company ? { ...company, products: products || [] } : null;
}

export const appointmentPresets = () => {
  const at = (days, hour) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d; };
  return [
    { key: 't1', label: 'Demain 10 h', date: at(1, 10) },
    { key: 't2', label: 'Demain 18 h', date: at(1, 18) },
    { key: 't3', label: 'Samedi 11 h', date: at((6 - new Date().getDay() + 7) % 7 || 7, 11) },
    { key: 't4', label: 'Dans 3 jours 18 h', date: at(3, 18) },
  ];
};

// The agent's company, loaded once per collector and refreshed when the app asks again.
const cache = new Map();
export function useCompany(collectorId) {
  const [company, setCompany] = useState(cache.get(collectorId) || null);
  useEffect(() => {
    if (!collectorId) return;
    let alive = true;
    (async () => {
      const { data } = await supabase.from('collectors').select('company_id').eq('id', collectorId).maybeSingle();
      const c = await loadCompany(data?.company_id);
      if (!alive) return;
      cache.set(collectorId, c);
      setCompany(c);
    })().catch(() => {});
    return () => { alive = false; };
  }, [collectorId]);
  return company;
}
