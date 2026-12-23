// Card payments with Stripe: Tap to Pay on the agent's phone (Terminal), card number entry
// and payment links / QR codes (Checkout). The secret key stays on the server.
import type { Express, Request, Response } from "express";
import { supabase } from "./supabase";
import { requireManager } from "./companies";

// Newer API versions drop payment_method_types, which Terminal (card_present) still needs.
const STRIPE_VERSION = "2025-08-27.basil";
// In-person payments must use the Stripe account's own country and currency.
let CURRENCY = (process.env.STRIPE_CURRENCY || "mxn").toLowerCase();
let COUNTRY = "MX";
let accountChecked: string | null = null;
let CHARGES_ENABLED: boolean | null = null;
const MIN_BY_CURRENCY: Record<string, number> = { mxn: 10, cad: 1, usd: 1, eur: 1, gbp: 1, mad: 5 };
let MIN_AMOUNT = 10;

const key = () => process.env.STRIPE_SECRET_KEY || "";

function form(obj: Record<string, any>, prefix = "", out: string[] = []): string[] {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    const name = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((item, i) => (typeof item === "object" ? form(item, `${name}[${i}]`, out) : out.push(`${encodeURIComponent(`${name}[]`)}=${encodeURIComponent(String(item))}`)));
    else if (typeof v === "object") form(v, name, out);
    else out.push(`${encodeURIComponent(name)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

export class StripeError extends Error {
  constructor(message: string, public status = 502, public code?: string) { super(message); }
}

export async function stripe(method: "GET" | "POST" | "DELETE", path: string, body?: Record<string, any>) {
  if (!key()) throw new StripeError("Stripe n'est pas configuré sur le serveur (STRIPE_SECRET_KEY).", 503, "not_configured");
  const qs = body ? form(body).join("&") : "";
  const url = `https://api.stripe.com/v1${path}${method === "GET" && qs ? `?${qs}` : ""}`;
  const r = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${key()}`,
      "Stripe-Version": STRIPE_VERSION,
      ...(method !== "GET" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: method !== "GET" && qs ? qs : undefined,
  });
  const json: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new StripeError(json?.error?.message || `Stripe ${r.status}`, r.status >= 500 ? 502 : 400, json?.error?.code);
  return json;
}

async function checkAccount() {
  if (accountChecked === key()) return;
  const acct = await stripe("GET", "/account");
  COUNTRY = String(acct.country || COUNTRY).toUpperCase();
  if (!process.env.STRIPE_CURRENCY && acct.default_currency) CURRENCY = String(acct.default_currency).toLowerCase();
  MIN_AMOUNT = MIN_BY_CURRENCY[CURRENCY] ?? 1;
  CHARGES_ENABLED = !!acct.charges_enabled;
  accountChecked = key();
  console.log(`Stripe: account ${acct.id} in ${COUNTRY}, charging in ${CURRENCY.toUpperCase()}, payments ${acct.charges_enabled ? "enabled" : "NOT enabled"}`);
}

let locationCache: string | null = process.env.STRIPE_TERMINAL_LOCATION || null;
async function terminalLocation() {
  await checkAccount();
  if (locationCache) return locationCache;
  const list = await stripe("GET", "/terminal/locations", { limit: 100 });
  const same = (list.data || []).find((l: any) => String(l.address?.country || "").toUpperCase() === COUNTRY);
  if (same) return (locationCache = same.id);
  if (COUNTRY !== "MX") {
    throw new StripeError(`Créez un emplacement Terminal (adresse en ${COUNTRY}) dans Stripe : Terminal → Emplacements.`, 503, "no_location");
  }
  const created = await stripe("POST", "/terminal/locations", {
    display_name: "Nova – Terrain",
    address: { line1: "Av. Paseo de la Reforma 222", city: "Ciudad de México", state: "CDMX", postal_code: "06600", country: "MX" },
  });
  return (locationCache = created.id);
}

type Agent = { id: number; name: string; companyId: number | null; companyName: string | null };

async function agentOf(req: Request): Promise<Agent | null> {
  const authId = (req as any).user?.id;
  if (!authId) return null;
  const { data: u } = await supabase.from("users").select("id").eq("auth_id", authId).maybeSingle();
  if (!u) return null;
  const { data: c } = await supabase
    .from("collectors")
    .select("id, full_name, name, status, company_id")
    .eq("user_id", u.id)
    .maybeSingle();
  if (!c || String(c.status || "active").toLowerCase() === "inactive") return null;
  let companyName: string | null = null;
  if (c.company_id) {
    const { data: co } = await supabase.from("companies").select("name").eq("id", c.company_id).maybeSingle();
    companyName = co?.name || null;
  }
  return { id: c.id, name: c.full_name || c.name || "Agent", companyId: c.company_id ?? null, companyName };
}

function fail(res: Response, e: any) {
  const status = e instanceof StripeError ? e.status : 500;
  if (!(e instanceof StripeError)) console.error("payments:", e);
  res.status(status).json({ message: e?.message || "Erreur de paiement", code: e?.code });
}

function cents(amount: any) {
  const n = Math.round(Number(amount) * 100);
  if (!Number.isFinite(n) || n < MIN_AMOUNT * 100) throw new StripeError(`Montant minimum : ${MIN_AMOUNT} $`, 400, "amount_too_small");
  if (n > 5_000_000) throw new StripeError("Montant trop élevé", 400, "amount_too_large");
  return n;
}

function metadataFor(agent: Agent, b: any) {
  return {
    app: "nova",
    collector_id: agent.id,
    company_id: agent.companyId ?? "",
    client_ref: String(b.ref || "").slice(0, 100),
    address_id: b.addressId ?? "",
    kind: b.kind || "donation",
    donor_name: String(b.donorName || "").slice(0, 200),
    donor_email: String(b.donorEmail || "").slice(0, 200),
    donor_phone: String(b.donorPhone || "").slice(0, 50),
  };
}

const baseUrl = (req: Request) => process.env.PUBLIC_URL || `${req.protocol === "http" && req.get("x-forwarded-proto") !== "https" ? "http" : "https"}://${req.get("host")}`;

// Everything the app shows about a payment, from a PaymentIntent with its latest charge expanded.
function summarize(pi: any) {
  const ch = pi?.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
  const card = ch?.payment_method_details?.card_present || ch?.payment_method_details?.card || ch?.payment_method_details?.interac_present;
  return {
    paymentIntentId: pi?.id || null,
    paid: pi?.status === "succeeded",
    status: pi?.status || "unknown",
    amount: pi ? (pi.amount_received || pi.amount) / 100 : null,
    currency: pi?.currency || CURRENCY,
    brand: card?.brand || card?.wallet?.type || null,
    last4: card?.last4 || null,
    wallet: card?.wallet?.type || null,
    receiptUrl: ch?.receipt_url || null,
    declineMessage: pi?.last_payment_error?.message || null,
  };
}

async function recordFromIntent(pi: any) {
  const m = pi.metadata || {};
  if (m.app !== "nova" || pi.status !== "succeeded" || !m.collector_id) return false;
  const { data: existing } = await supabase.from("donations").select("id").or(`stripe_payment_id.eq.${pi.id}${m.client_ref ? `,client_ref.eq.${m.client_ref}` : ""}`).limit(1);
  if (existing?.length) {
    // The app recorded it first: make sure the Stripe link and card details are on the row.
    await supabase.from("donations").update({ stripe_payment_id: pi.id }).eq("id", existing[0].id).is("stripe_payment_id", null);
    return false;
  }
  const s = summarize(pi);
  const { error } = await supabase.from("donations").insert([{
    client_ref: m.client_ref || `stripe_${pi.id}`,
    stripe_payment_id: pi.id,
    collector_id: Number(m.collector_id),
    company_id: m.company_id ? Number(m.company_id) : null,
    address_id: m.address_id ? Number(m.address_id) : null,
    kind: m.kind || "donation",
    amount: s.amount,
    payment_method: m.channel === "tap" ? "Carte (Tap to Pay)" : m.channel === "link" ? "Carte (lien de paiement)" : "Carte (saisie)",
    status: "completed",
    donor_name: m.donor_name || null,
    donor_email: m.donor_email || null,
    donor_phone: m.donor_phone || null,
    card_brand: s.brand,
    card_last4: s.last4,
    receipt_url: s.receiptUrl,
    notes: "Enregistré automatiquement depuis Stripe",
    created_at: new Date(pi.created * 1000).toISOString(),
  }]);
  if (error && error.code !== "23505") throw error;
  return !error;
}

// Safety net: a payment that went through while the app was closed or offline still lands in Finance.
async function syncRecent() {
  if (!key()) return;
  try {
    const since = Math.floor(Date.now() / 1000) - 3 * 86400;
    const settleBefore = Math.floor(Date.now() / 1000) - 180; // give the app 3 minutes to record it with all details
    let starting_after: string | undefined;
    for (let page = 0; page < 5; page++) {
      const list = await stripe("GET", "/payment_intents", { limit: 100, created: { gte: since }, starting_after, expand: ["data.latest_charge"] });
      for (const pi of list.data || []) if (pi.created < settleBefore) await recordFromIntent(pi);
      if (!list.has_more) break;
      starting_after = list.data[list.data.length - 1]?.id;
    }
  } catch (e: any) {
    console.warn("Stripe sync:", e?.message);
  }
}

export function registerPaymentRoutes(app: Express) {
  setTimeout(syncRecent, 20_000);
  setInterval(syncRecent, 120_000);

  app.get("/api/pay/config", async (req, res) => {
    const agent = await agentOf(req);
    const configured = !!key();
    let accountError: string | null = null;
    if (configured) await checkAccount().catch((e) => { accountError = e.message; });
    res.json({
      enabled: configured && !!agent,
      configured,
      testMode: key().startsWith("sk_test") || key().startsWith("rk_test"),
      currency: CURRENCY,
      minAmount: MIN_AMOUNT,
      merchantName: agent?.companyName || "Nova",
      country: COUNTRY,
      chargesEnabled: CHARGES_ENABLED,
      locationId: configured ? await terminalLocation().catch((e) => { accountError = accountError || e.message; return null; }) : null,
      accountError,
    });
  });

  app.post("/api/pay/connection-token", async (req, res) => {
    try {
      const agent = await agentOf(req);
      if (!agent) return res.status(403).json({ message: "Réservé aux agents actifs" });
      const location = await terminalLocation();
      const t = await stripe("POST", "/terminal/connection_tokens", { location });
      res.json({ secret: t.secret });
    } catch (e) { fail(res, e); }
  });

  // Tap to Pay: a card_present PaymentIntent the phone collects and confirms.
  app.post("/api/pay/intent", async (req, res) => {
    try {
      await checkAccount();
      const agent = await agentOf(req);
      if (!agent) return res.status(403).json({ message: "Réservé aux agents actifs" });
      const b = req.body || {};
      const pi = await stripe("POST", "/payment_intents", {
        amount: cents(b.amount),
        currency: CURRENCY,
        payment_method_types: ["card_present"],
        capture_method: "automatic",
        description: `${agent.companyName || "Nova"} – ${b.kind === "sale" ? "vente" : "don"} au porte-à-porte`,
        receipt_email: b.donorEmail || undefined,
        statement_descriptor_suffix: (agent.companyName || "NOVA").replace(/[^A-Za-z0-9 ]/g, "").slice(0, 22) || undefined,
        metadata: { ...metadataFor(agent, b), channel: "tap" },
      }, ).catch(async (e) => {
        // statement_descriptor_suffix is refused on some accounts; retry without it
        if (/statement_descriptor/i.test(e.message)) {
          return stripe("POST", "/payment_intents", {
            amount: cents(b.amount), currency: CURRENCY, payment_method_types: ["card_present"], capture_method: "automatic",
            receipt_email: b.donorEmail || undefined, metadata: { ...metadataFor(agent, b), channel: "tap" },
          });
        }
        throw e;
      });
      res.json({ id: pi.id, clientSecret: pi.client_secret });
    } catch (e) { fail(res, e); }
  });

  // Card number entry (in the app) or a link / QR code the customer opens on their own phone.
  app.post("/api/pay/checkout", async (req, res) => {
    try {
      await checkAccount();
      const agent = await agentOf(req);
      if (!agent) return res.status(403).json({ message: "Réservé aux agents actifs" });
      const b = req.body || {};
      const channel = b.channel === "link" ? "link" : "card";
      const meta = { ...metadataFor(agent, b), channel };
      const base = baseUrl(req);
      const session = await stripe("POST", "/checkout/sessions", {
        mode: "payment",
        locale: "fr",
        submit_type: b.kind === "sale" ? "pay" : "donate",
        customer_email: b.donorEmail || undefined,
        line_items: [{
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: cents(b.amount),
            product_data: { name: b.description || (b.kind === "sale" ? `Achat – ${agent.companyName || "Nova"}` : `Don – ${agent.companyName || "Nova"}`) },
          },
        }],
        payment_intent_data: { metadata: meta, description: `${agent.companyName || "Nova"} – porte-à-porte (${agent.name})` },
        metadata: meta,
        expires_at: Math.floor(Date.now() / 1000) + (channel === "link" ? 24 * 3600 : 3600),
        success_url: `${base}/pay/done?s={CHECKOUT_SESSION_ID}${channel === "card" ? "&app=1" : ""}`,
        cancel_url: `${base}/pay/done?cancel=1${channel === "card" ? "&app=1" : ""}`,
      });
      res.json({ id: session.id, url: session.url, expiresAt: session.expires_at });
    } catch (e) { fail(res, e); }
  });

  app.get("/api/pay/status/:id", async (req, res) => {
    try {
      const agent = await agentOf(req);
      if (!agent) return res.status(403).json({ message: "Réservé aux agents actifs" });
      const id = String(req.params.id);
      let pi: any = null;
      let sessionStatus: string | null = null;
      if (id.startsWith("cs_")) {
        const s = await stripe("GET", `/checkout/sessions/${id}`, { expand: ["payment_intent.latest_charge"] });
        if (String(s.metadata?.collector_id) !== String(agent.id)) return res.status(404).json({ message: "Paiement introuvable" });
        sessionStatus = s.status; // open | complete | expired
        pi = typeof s.payment_intent === "object" ? s.payment_intent : null;
        if (!pi) return res.json({ ...summarize(null), status: s.status === "expired" ? "expired" : "waiting", amount: s.amount_total / 100, sessionStatus });
      } else if (id.startsWith("pi_")) {
        pi = await stripe("GET", `/payment_intents/${id}`, { expand: ["latest_charge"] });
        if (String(pi.metadata?.collector_id) !== String(agent.id)) return res.status(404).json({ message: "Paiement introuvable" });
      } else return res.status(400).json({ message: "Référence invalide" });
      res.json({ ...summarize(pi), sessionStatus });
    } catch (e) { fail(res, e); }
  });

  app.post("/api/pay/cancel/:id", async (req, res) => {
    try {
      const agent = await agentOf(req);
      if (!agent) return res.status(403).json({ message: "Réservé aux agents actifs" });
      const id = String(req.params.id);
      if (id.startsWith("cs_")) {
        const s = await stripe("GET", `/checkout/sessions/${id}`);
        if (String(s.metadata?.collector_id) !== String(agent.id)) return res.status(404).json({ message: "Paiement introuvable" });
        if (s.status === "open") await stripe("POST", `/checkout/sessions/${id}/expire`);
      } else if (id.startsWith("pi_")) {
        const pi = await stripe("GET", `/payment_intents/${id}`);
        if (String(pi.metadata?.collector_id) !== String(agent.id)) return res.status(404).json({ message: "Paiement introuvable" });
        if (!["succeeded", "canceled", "processing"].includes(pi.status)) await stripe("POST", `/payment_intents/${id}/cancel`);
      }
      res.json({ ok: true });
    } catch (e) { fail(res, e); }
  });

  // Office: refund a card payment (whole amount, or part of it).
  app.post("/api/pay/refund/:donationId", requireManager, async (req, res) => {
    try {
      const { data: d } = await supabase.from("donations").select("id, amount, stripe_payment_id, status").eq("id", req.params.donationId).maybeSingle();
      if (!d?.stripe_payment_id) return res.status(400).json({ message: "Ce paiement n'a pas été fait par carte avec Stripe" });
      const amount = req.body?.amount ? cents(req.body.amount) : undefined;
      const r = await stripe("POST", "/refunds", { payment_intent: d.stripe_payment_id, amount, reason: "requested_by_customer" });
      const full = !amount || amount >= Math.round(Number(d.amount) * 100);
      await supabase.from("donations").update({ status: full ? "refunded" : d.status, notes: `Remboursé ${(r.amount / 100).toFixed(2)} $ le ${new Date().toLocaleDateString("fr-CA")}` }).eq("id", d.id);
      res.json({ ok: true, refunded: r.amount / 100, status: r.status });
    } catch (e) { fail(res, e); }
  });

  // Diagnostics: the agent's last card attempts with Stripe's own reason for each failure.
  app.get("/api/pay/recent", async (req, res) => {
    try {
      const agent = await agentOf(req);
      if (!agent) return res.status(403).json({ message: "Réservé aux agents actifs" });
      const since = Math.floor(Date.now() / 1000) - 2 * 86400;
      const list = await stripe("GET", "/payment_intents", { limit: 50, created: { gte: since }, expand: ["data.latest_charge"] });
      const mine = (list.data || []).filter((pi: any) => pi.metadata?.app === "nova" && String(pi.metadata?.collector_id) === String(agent.id));
      res.json(mine.slice(0, 15).map((pi: any) => {
        const ch = typeof pi.latest_charge === "object" ? pi.latest_charge : null;
        const pm = ch?.payment_method_details?.card_present || pi.last_payment_error?.payment_method?.card_present || null;
        return {
          id: pi.id, at: new Date(pi.created * 1000).toISOString(), amount: pi.amount / 100, status: pi.status,
          channel: pi.metadata?.channel,
          brand: pm?.brand || null, last4: pm?.last4 || null, funding: pm?.funding || null, country: pm?.country || null,
          readMethod: pm?.read_method || null, wallet: pm?.wallet?.type || null,
          error: pi.last_payment_error ? {
            code: pi.last_payment_error.code, decline: pi.last_payment_error.decline_code, message: pi.last_payment_error.message,
          } : null,
          outcome: ch?.outcome ? { type: ch.outcome.type, reason: ch.outcome.reason, network: ch.outcome.network_status, advice: ch.outcome.advice_code } : null,
        };
      }));
    } catch (e) { fail(res, e); }
  });

  app.post("/api/pay/sync", requireManager, async (_req, res) => {
    await syncRecent();
    res.json({ ok: true });
  });

  // Where Stripe Checkout sends the customer back. Public: it shows no payment details.
  app.get("/pay/done", (req, res) => {
    const ok = !req.query.cancel;
    const inApp = req.query.app === "1";
    const deep = `nova://pay-done?${ok ? "ok=1" : "cancel=1"}`;
    res.set("Content-Type", "text/html; charset=utf-8").send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ok ? "Paiement reçu" : "Paiement annulé"}</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(160deg,#F2F1ED,#FBEFB8);color:#262626}
main{background:#fff;border-radius:28px;padding:40px 32px;max-width:360px;margin:24px;text-align:center}
.dot{width:64px;height:64px;border-radius:50%;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;font-size:30px;background:${ok ? "#F9D54A" : "#EDEAE0"}}
h1{font-weight:300;font-size:28px;margin:0 0 8px}p{color:#6E6E6E;margin:0;line-height:1.5}</style>
${inApp ? `<script>location.replace(${JSON.stringify(deep)})</script>` : ""}</head>
<body><main><div class="dot">${ok ? "✓" : "×"}</div><h1>${ok ? "Merci !" : "Paiement annulé"}</h1>
<p>${ok ? "Votre paiement a bien été reçu. Un reçu vous est envoyé par courriel." : "Aucun montant n'a été prélevé."}</p></main></body></html>`);
  });
}
