// Recording door-to-door visits, with a local queue for when there is no signal.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';

const QUEUE_KEY = '@nova_pending_visits';

// The database stores French labels; the app works with these keys.
export const OUTCOMES = {
  accepted: { label: 'Accepté', db: 'visité et accepté', icon: 'heart', hint: 'Don reçu' },
  refused: { label: 'Refusé', db: 'visité et refusé', icon: 'close', hint: 'Pas intéressé' },
  absent: { label: 'Absent', db: 'absent', icon: 'home-outline', hint: 'Personne à la porte' },
  later: { label: 'À rappeler', db: 'reporté', icon: 'time-outline', hint: 'Revenir plus tard' },
};

export function outcomeOf(status) {
  const v = String(status || '').toLowerCase();
  if (v.includes('accept')) return 'accepted';
  if (v.includes('refus')) return 'refused';
  if (v.includes('absent')) return 'absent';
  if (v.includes('report') || v.includes('rappel')) return 'later';
  return 'todo';
}

// stripe: true – taken in the app through Stripe (CardPayment); the others are only recorded.
export const PAYMENTS = [
  { key: 'tap', label: 'Carte (Tap to Pay)', short: 'Tap to Pay', icon: 'phone-portrait-outline', status: 'completed', stripe: true },
  { key: 'cash', label: 'Espèces', icon: 'cash-outline', status: 'completed' },
  { key: 'cardEntry', label: 'Carte (saisie)', short: 'Saisir la carte', icon: 'keypad-outline', status: 'completed', stripe: true },
  { key: 'link', label: 'Carte (lien de paiement)', short: 'QR code / lien', icon: 'qr-code-outline', status: 'completed', stripe: true },
  { key: 'cheque', label: 'Chèque', icon: 'document-text-outline', status: 'completed' },
  { key: 'transfer', label: 'Virement', icon: 'swap-horizontal-outline', status: 'pending' },
  { key: 'card', label: 'Carte (terminal)', short: 'Autre terminal', icon: 'card-outline', status: 'completed' },
];
export const STRIPE_CHANNEL = { tap: 'tap', cardEntry: 'card', link: 'link' };

export const newRef = () => `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

const isNetworkError = (e) => /network|fetch|timeout|failed to fetch/i.test(String(e?.message || e));
const isDuplicate = (e) => e?.code === '23505';

async function send(v) {
  if (v.donation) {
    const d = v.donation;
    const kind = d.kind || 'donation';
    const method = d.method ? (PAYMENTS.find((p) => p.key === d.method) || PAYMENTS[0]) : null;
    // Leads are prospects, not money; subscriptions are signed contracts.
    const status = kind === 'lead' ? 'pending' : method ? method.status : 'completed';
    const { error } = await supabase.from('donations').insert([{
      client_ref: v.ref,
      address_id: v.addressId || null,
      collector_id: v.collectorId,
      company_id: d.companyId ?? null,
      kind,
      items: d.items?.length ? d.items : null,
      appointment_at: d.appointmentAt || null,
      amount: d.amount || 0,
      payment_method: method ? method.label : null,
      status,
      donor_name: d.donorName || null,
      donor_email: d.donorEmail || null,
      donor_phone: d.donorPhone || null,
      stripe_payment_id: d.stripe?.paymentIntentId || null,
      card_brand: d.stripe?.brand || null,
      card_last4: d.stripe?.last4 || null,
      receipt_url: d.stripe?.receiptUrl || null,
      notes: v.notes || null,
      location_lat: v.lat ?? null,
      location_lng: v.lng ?? null,
      created_at: v.at,
    }]);
    if (error && isDuplicate(error) && d.stripe?.paymentIntentId) {
      // The server's Stripe sync got there first: add what only the app knows.
      await supabase.from('donations').update({
        client_ref: v.ref, address_id: v.addressId || null, items: d.items?.length ? d.items : null,
        notes: v.notes || null, location_lat: v.lat ?? null, location_lng: v.lng ?? null,
      }).eq('stripe_payment_id', d.stripe.paymentIntentId);
    } else if (error && !isDuplicate(error)) throw error;
  }

  if (v.addressId) {
    const { error: visitError } = await supabase.from('address_visits').insert([{
      client_ref: v.ref,
      address_id: v.addressId,
      collector_id: v.collectorId,
      outcome: v.outcome,
      notes: v.notes || null,
      callback_at: v.callbackAt || null,
      latitude: v.lat ?? null,
      longitude: v.lng ?? null,
      amount: v.donation?.amount ?? null,
    }]);
    if (visitError && !isDuplicate(visitError)) throw visitError;

    const { error: addrError } = await supabase.from('donor_addresses').update({
      status: OUTCOMES[v.outcome].db,
      count: (v.visitCount || 0) + 1,
      callback_at: v.callbackAt || null,
      last_visit_at: v.at,
      updated_at: v.at,
    }).eq('id', v.addressId);
    if (addrError) throw addrError;
  }
}

async function readQueue() {
  try { return JSON.parse((await AsyncStorage.getItem(QUEUE_KEY)) || '[]'); } catch { return []; }
}
const writeQueue = (q) => AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(q));

/**
 * Save a visit. Returns { queued: true } when there is no network: the visit is kept on the
 * phone and sent by flushQueue() later. Any other failure is thrown so the agent sees it.
 */
export async function saveVisit(visit) {
  const v = { ref: newRef(), at: new Date().toISOString(), ...visit };
  try {
    await send(v);
    return { queued: false, ref: v.ref, at: v.at };
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    const q = await readQueue();
    q.push(v);
    await writeQueue(q);
    return { queued: true, ref: v.ref, at: v.at };
  }
}

/** Send queued visits. Returns how many are still waiting. */
export async function flushQueue() {
  const q = await readQueue();
  if (!q.length) return 0;
  const sent = new Set();
  for (const v of q) {
    try { await send(v); sent.add(v.ref); } catch (e) { if (isNetworkError(e)) break; }
  }
  // Re-read in case a visit was queued while we were sending.
  const remaining = (await readQueue()).filter((v) => !sent.has(v.ref));
  await writeQueue(remaining);
  return remaining.length;
}

export async function pendingCount() {
  return (await readQueue()).length;
}

export async function loadHistory(addressId) {
  const { data, error } = await supabase
    .from('address_visits')
    .select('id, outcome, notes, callback_at, amount, created_at')
    .eq('address_id', addressId)
    .order('created_at', { ascending: false })
    .limit(5);
  if (error) return [];
  return data || [];
}

export const callbackPresets = () => {
  const at = (days, hour) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d; };
  const tonight = at(0, 18);
  const list = [];
  if (tonight > new Date()) list.push({ key: 'tonight', label: 'Ce soir 18 h', date: tonight });
  list.push(
    { key: 'tomorrow', label: 'Demain 17 h', date: at(1, 17) },
    { key: 'saturday', label: 'Samedi 11 h', date: at((6 - new Date().getDay() + 7) % 7 || 7, 11) },
    { key: 'week', label: 'Dans 1 semaine', date: at(7, 17) },
  );
  return list;
};

export const formatWhen = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('fr-CA', { weekday: 'short', day: 'numeric', month: 'short' }) +
    ' · ' + d.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
};
