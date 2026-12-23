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

export const codeOf = (err) => [err?.code, err?.nativeErrorCode, err?.message].filter(Boolean).join(' · ').slice(0, 240);

// Plain-French messages for what Stripe and the card networks report.
const CODES = {
  TAP_TO_PAY_NFC_DISABLED: 'Le NFC est désactivé. Activez « Pagos NFC / NFC » dans les réglages du téléphone.',
  NFC_DISABLED: 'Le NFC est désactivé. Activez le NFC dans les réglages du téléphone.',
  LOCATION_SERVICES_DISABLED: 'Activez la localisation du téléphone : elle est obligatoire pour les paiements par carte.',
  TAP_TO_PAY_UNSUPPORTED_DEVICE: 'Ce modèle de téléphone n’est pas accepté par Stripe pour Tap to Pay.',
  TAP_TO_PAY_UNSUPPORTED_ANDROID_VERSION: 'Mettez Android à jour : Tap to Pay demande Android 13 ou plus récent.',
  ANDROID_API_LEVEL_ERROR: 'Mettez Android à jour : Tap to Pay demande Android 13 ou plus récent.',
  TAP_TO_PAY_DEVICE_TAMPERED: 'Tap to Pay est bloqué : le téléphone semble modifié (root, système non officiel).',
  TAP_TO_PAY_INSECURE_ENVIRONMENT: 'Tap to Pay est bloqué tant que les options pour développeurs ou le débogage USB/Wi-Fi sont activés. Désactivez-les dans Réglages, puis réessayez.',
  TAP_TO_PAY_DEBUG_NOT_SUPPORTED: 'Tap to Pay ne fonctionne pas dans une version de test de l’app.',
  TAP_TO_PAY_UNSUPPORTED_PROCESSOR: 'Le processeur de ce téléphone n’est pas compatible avec Tap to Pay.',
  TAP_TO_PAY_LIBRARY_NOT_INCLUDED: 'Tap to Pay n’est pas inclus dans cette version de l’app.',
  TAP_TO_PAY_READER_MERCHANT_BLOCKED: 'Stripe a bloqué Tap to Pay pour ce compte. Contactez le support Stripe.',
  UNSUPPORTED_SDK: 'Cette version de l’app est trop ancienne pour Stripe. Installez la dernière version de Nova.',
  UNSUPPORTED_OPERATION: 'Tap to Pay n’est pas disponible pour ce compte Stripe ou ce pays.',
};

export function explain(err) {
  const code = String(err?.code || '').toUpperCase();
  const msg = String(err?.message || '');
  if (/CANCELED|CANCELLED/.test(code) || /cancel/i.test(msg) && !code) return null; // the agent or customer cancelled: no alert
  if (CODES[code]) return CODES[code];
  if (/declin/i.test(code + msg)) return 'Carte refusée. Demandez une autre carte ou un autre moyen de paiement.';
  if (/insufficient/i.test(code + msg)) return 'Fonds insuffisants sur cette carte.';
  if (/expired_card/i.test(code + msg)) return 'Cette carte est expirée.';
  if (/timeout|timed out/i.test(code + msg)) return 'La carte n’a pas été détectée à temps. Réessayez en la tenant contre le dos du téléphone.';
  if (/location permission/i.test(msg)) return 'Autorisez la localisation pour Nova : elle est obligatoire pour les paiements par carte.';
  if (/location services disabled/i.test(msg)) return CODES.LOCATION_SERVICES_DISABLED;
  if (code === 'NOT_CONFIGURED') return 'Le paiement par carte n’est pas encore activé sur le serveur. Prévenez votre bureau.';
  return msg || 'Le paiement n’a pas abouti. Réessayez.';
}
