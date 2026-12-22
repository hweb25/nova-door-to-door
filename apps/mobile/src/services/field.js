// Field tools: safety alert, customer receipts, route order, do-not-knock.
import { Alert, Linking, Platform } from 'react-native';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { supabase } from '../supabase';

// ---------- Safety ----------
export function raiseSafetyAlert(collectorId, me) {
  Alert.alert(
    'Alerte sécurité',
    'Votre position est envoyée tout de suite au bureau, qui vous rappelle.',
    [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Envoyer l’alerte', style: 'destructive', onPress: () => send(collectorId, me) },
    ],
  );
}

async function send(collectorId, me) {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  let pos = me ? { latitude: me.latitude, longitude: me.longitude, accuracy: null } : null;
  try {
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    pos = { latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: p.coords.accuracy };
  } catch {}
  const { error } = await supabase.from('safety_alerts').insert([{ collector_id: collectorId, ...(pos || {}) }]);
  const { data: sup } = await supabase.rpc('my_supervisor');
  const s = Array.isArray(sup) ? sup[0] : sup;
  const buttons = [];
  if (s?.phone) buttons.push({ text: `Appeler ${s.full_name?.split(' ')[0] || 'le superviseur'}`, onPress: () => Linking.openURL(`tel:${s.phone}`) });
  buttons.push({ text: 'Appeler le 911', style: 'destructive', onPress: () => Linking.openURL('tel:911') });
  buttons.push({ text: 'Fermer', style: 'cancel' });
  Alert.alert(
    error ? 'Alerte non envoyée' : 'Alerte envoyée',
    error ? 'Pas de réseau. Appelez directement :' : 'Le bureau voit votre position. Restez dans un lieu sûr.',
    buttons,
  );
}

// ---------- Receipts ----------
export function receiptText({ company, kind, amount, method, items, ref, at, agent }) {
  const date = new Date(at || Date.now()).toLocaleString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const money = `${Number(amount || 0).toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
  const what = kind === 'subscription' ? 'Inscription' : kind === 'sale' ? 'Achat' : kind === 'lead' ? 'Rendez-vous' : 'Don';
  const lines = [
    `${company || 'Nova'} : merci !`,
    `${what} du ${date}`,
  ];
  if (items?.length) lines.push(items.map((i) => `${i.qty > 1 ? `${i.qty} × ` : ''}${i.name}`).join(', '));
  if (kind !== 'lead') lines.push(`Montant : ${money}${kind === 'subscription' ? ' par mois' : ''}${method ? ` (${method})` : ''}`);
  if (agent) lines.push(`Agent : ${agent}`);
  if (ref) lines.push(`Référence : ${String(ref).slice(-8).toUpperCase()}`);
  return lines.join('\n');
}

export function sendReceiptSms(phone, text) {
  const sep = Platform.OS === 'ios' ? '&' : '?';
  Linking.openURL(`sms:${phone.replace(/[^\d+]/g, '')}${sep}body=${encodeURIComponent(text)}`).catch(() => Alert.alert('SMS indisponible', 'Aucune application de messages n’a été trouvée.'));
}

export function sendReceiptEmail(email, subject, text) {
  Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`).catch(() => Alert.alert('Email indisponible', 'Aucune application de messagerie n’a été trouvée.'));
}

// ---------- Do not knock ----------
export async function markDoNotKnock(addressId) {
  const { error } = await supabase.from('donor_addresses')
    .update({ do_not_knock: true, do_not_knock_at: new Date().toISOString() }).eq('id', addressId);
  return !error;
}

// ---------- Route ----------
const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
export function meters(a, b) {
  const dLat = rad(b.latitude - a.latitude), dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Walking order: due callbacks first, then nearest-neighbour, then a 2-opt pass to remove crossings. */
export function planRoute(start, stops) {
  if (!stops.length) return { order: [], meters: 0, minutes: 0 };
  const left = stops.slice();
  const order = [];
  let cur = start || left[0].coord;
  const due = left.filter((s) => s.due);
  const rest = left.filter((s) => !s.due);
  for (const group of [due, rest]) {
    while (group.length) {
      let bi = 0, bd = Infinity;
      group.forEach((s, i) => { const d = meters(cur, s.coord); if (d < bd) { bd = d; bi = i; } });
      const [s] = group.splice(bi, 1);
      order.push(s); cur = s.coord;
    }
  }
  // 2-opt within the non-due part (keeps callbacks first).
  const fixed = due.length ? order.filter((s) => s.due).length : 0;
  const pt = (i) => (i < 0 ? start || order[0].coord : order[i].coord);
  let improved = true, guard = 0;
  while (improved && guard++ < 40) {
    improved = false;
    for (let i = fixed; i < order.length - 1; i++) {
      for (let k = i + 1; k < order.length; k++) {
        const a = pt(i - 1), b = pt(i), c = pt(k), d = k + 1 < order.length ? pt(k + 1) : null;
        const before = meters(a, b) + (d ? meters(c, d) : 0);
        const after = meters(a, c) + (d ? meters(b, d) : 0);
        if (after + 1 < before) { order.splice(i, k - i + 1, ...order.slice(i, k + 1).reverse()); improved = true; }
      }
    }
  }
  let total = 0, prev = start || order[0].coord;
  order.forEach((s) => { total += meters(prev, s.coord); prev = s.coord; });
  // Walking at about 4.5 km/h, plus about 3 minutes per door.
  return { order, meters: total, minutes: Math.round(total / 75 + order.length * 3) };
}
