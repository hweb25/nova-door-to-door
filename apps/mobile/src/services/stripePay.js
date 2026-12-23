// Talks to the Nova server for card payments. The Stripe secret key never reaches the phone:
// the server creates payments and the connection tokens Tap to Pay needs.
import { supabase } from '../supabase';

const BASE = (process.env.EXPO_PUBLIC_API_URL || 'https://dtd.youssefelkarmi.tech').replace(/\/$/, '');

async function call(path, { method = 'GET', body } = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(`${BASE}${path}`, {
      method,
      signal: ctrl.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(json.message || `Erreur ${r.status}`);
      err.code = json.code;
      err.status = r.status;
      throw err;
    }
    return json;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Le serveur ne répond pas. Vérifiez votre connexion.');
    if (/network request failed/i.test(String(e.message))) throw new Error('Pas de connexion internet. Le paiement par carte a besoin du réseau.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

let configCache = null;
export async function payConfig(force = false) {
  if (configCache && !force) return configCache;
  try {
    configCache = await call('/api/pay/config');
  } catch {
    configCache = { enabled: false, configured: false };
  }
  return configCache;
}

export async function connectionToken() {
  const { secret } = await call('/api/pay/connection-token', { method: 'POST' });
  return secret;
}

export const createTapIntent = (p) => call('/api/pay/intent', { method: 'POST', body: p });
export const createCheckout = (p) => call('/api/pay/checkout', { method: 'POST', body: p });
export const paymentStatus = (id) => call(`/api/pay/status/${encodeURIComponent(id)}`);
export const cancelPayment = (id) => call(`/api/pay/cancel/${encodeURIComponent(id)}`, { method: 'POST' }).catch(() => {});

// Plain-French messages for what Stripe and the card networks report.
export function explain(err) {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '');
  if (/canceled|cancelled|USER_ERROR\.CANCELED/i.test(code + msg)) return null; // the agent or customer cancelled: no alert
  if (/nfc/i.test(code + msg)) return 'Le NFC est désactivé ou absent. Activez le NFC dans les réglages du téléphone.';
  if (/location/i.test(code + msg) && /permission|service/i.test(code + msg)) return 'Activez la localisation : elle est obligatoire pour les paiements par carte.';
  if (/unsupported|not_supported|TAP_TO_PAY_UNSUPPORTED|android_version/i.test(code + msg)) return 'Ce téléphone ne prend pas en charge Tap to Pay (Android 11 ou plus récent avec NFC requis). Utilisez « Saisir la carte » ou le QR code.';
  if (/insecure|developer|debug|root|attestation/i.test(code + msg)) return 'Tap to Pay est bloqué sur ce téléphone pour raison de sécurité (options développeur, appareil modifié ou version non à jour).';
  if (/declin/i.test(code + msg)) return 'Carte refusée. Demandez une autre carte ou un autre moyen de paiement.';
  if (/insufficient/i.test(code + msg)) return 'Fonds insuffisants sur cette carte.';
  if (/expired_card/i.test(code + msg)) return 'Cette carte est expirée.';
  if (/timeout|timed out/i.test(code + msg)) return 'La carte n’a pas été détectée à temps. Réessayez en la tenant contre le dos du téléphone.';
  if (code === 'not_configured') return 'Le paiement par carte n’est pas encore activé sur le serveur. Prévenez votre bureau.';
  return msg || 'Le paiement n’a pas abouti. Réessayez.';
}
