import type { Express } from "express";
import { supabase } from "./supabase";
import { requireManager } from "./companies";

/**
 * Data for the office pages: agents, addresses and the money ledger.
 * Reads go through the server's Supabase client; every write is manager-only.
 */

const DAY = 24 * 3600e3;
const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

// Supabase caps a select at 1000 rows: page through for the aggregates.
async function all<T = any>(build: (from: number, to: number) => any, max = 20000): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < max; from += 1000) {
    const { data, error } = await build(from, from + 999);
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

const fail = (res: any, msg: string) => res.status(500).json({ error: msg });
const intOrNull = (v: any) => (v === null || v === "" || v === undefined ? null : Number.isInteger(+v) ? +v : undefined);

export function registerTeamRoutes(app: Express) {
  // ---------- Agents ----------
  app.get("/api/team/agents", requireManager, async (_req, res) => {
    try {
      const today = startOfDay();
      const month = new Date(today.getFullYear(), today.getMonth(), 1);
      const since = new Date(Math.min(month.getTime(), today.getTime() - 30 * DAY)).toISOString();
      const [k, u, b, c, d, v] = await Promise.all([
        supabase.from("collectors").select("id, user_id, full_name, name, bureau_id, company_id, status, total_collected, is_on_tour, work_status, work_status_since, last_location_timestamp, battery_level, created_at"),
        supabase.from("users").select("id, full_name, username, email, phone_number, role, profile_image"),
        supabase.from("bureau").select("id, nom"),
        supabase.from("companies").select("id, name, color, kind"),
        all((f, t) => supabase.from("donations").select("collector_id, amount, status, created_at").gte("created_at", since).range(f, t)),
        all((f, t) => supabase.from("address_visits").select("collector_id, outcome, created_at").gte("created_at", since).range(f, t)),
      ]);
      if (k.error) return fail(res, "Impossible de charger les agents");
      const users = new Map((u.data || []).map((x: any) => [x.id, x]));
      const bureaus = new Map((b.data || []).map((x: any) => [x.id, x.nom]));
      const companies = new Map((c.data || []).map((x: any) => [x.id, x]));
      const now = Date.now();
      const agents = (k.data || []).map((a: any) => {
        const usr: any = users.get(a.user_id) || {};
        const mine = d.filter((x: any) => x.collector_id === a.id && x.status === "completed");
        const pending = d.filter((x: any) => x.collector_id === a.id && x.status === "pending");
        const visits = v.filter((x: any) => x.collector_id === a.id);
        const sum = (arr: any[], from: Date) => arr.filter((x) => new Date(x.created_at) >= from).reduce((s, x) => s + Number(x.amount || 0), 0);
        const v30 = visits.filter((x: any) => new Date(x.created_at) >= new Date(now - 30 * DAY));
        const answered = v30.filter((x: any) => x.outcome !== "absent").length;
        const yes = v30.filter((x: any) => x.outcome === "accepted").length;
        const lastSeen = a.last_location_timestamp ? new Date(a.last_location_timestamp).getTime() : 0;
        const co: any = companies.get(a.company_id);
        return {
          id: a.id,
          name: usr.full_name || a.full_name || a.name || `Agent ${a.id}`,
          photo: usr.profile_image || null,
          email: usr.email || null,
          phone: usr.phone_number || null,
          office: bureaus.get(a.bureau_id) || null,
          bureauId: a.bureau_id,
          company: co ? { id: co.id, name: co.name, color: co.color } : null,
          status: a.status || "active",
          state: a.is_on_tour && now - lastSeen < 2 * 60e3 ? (a.work_status === "break" ? "break" : "field") : a.work_status === "working" ? "duty" : a.work_status === "break" ? "break" : "off",
          lastSeen: a.last_location_timestamp,
          battery: a.battery_level,
          today: sum(mine, startOfDay()),
          week: sum(mine, new Date(today.getTime() - 6 * DAY)),
          month: sum(mine, month),
          pending: pending.reduce((s: number, x: any) => s + Number(x.amount || 0), 0),
          total: Number(a.total_collected || 0),
          doors30: v30.length,
          yesRate: answered ? yes / answered : null,
          since: a.created_at,
        };
      });
      res.set("Cache-Control", "no-store");
      res.json({
        agents,
        bureaus: (b.data || []).map((x: any) => ({ id: x.id, name: x.nom })),
        companies: (c.data || []).map((x: any) => ({ id: x.id, name: x.name, color: x.color })),
      });
    } catch {
      fail(res, "Impossible de charger les agents");
    }
  });

  app.patch("/api/team/agents/:id", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Agent invalide" });
    const patch: any = {};
    if (["active", "inactive", "suspended"].includes(req.body?.status)) patch.status = req.body.status;
    const co = intOrNull(req.body?.companyId); if (co !== undefined && "companyId" in (req.body || {})) patch.company_id = co;
    const bu = intOrNull(req.body?.bureauId); if (bu !== undefined && "bureauId" in (req.body || {})) patch.bureau_id = bu;
    if (!Object.keys(patch).length) return res.status(400).json({ error: "Rien à modifier" });
    const { error } = await supabase.from("collectors").update(patch).eq("id", id);
    if (error) return fail(res, "Modification impossible");
    res.json({ ok: true });
  });

  // ---------- Addresses ----------
  app.get("/api/team/addresses", requireManager, async (req, res) => {
    const page = Math.max(0, Number(req.query.page) || 0);
    const size = 50;
    const q = String(req.query.q || "").trim().slice(0, 80);
    const status = String(req.query.status || "all");
    const agent = String(req.query.agent || "");
    let query = supabase.from("donor_addresses")
      .select("id, full_name, address, city, postal_code, phone_number, email, status, count, callback_at, last_visit_at, collector_id, assigned_collector_id, company_id, do_not_knock, do_not_knock_at, location_lat, location_lng", { count: "exact" });
    if (status === "dnk") query = query.eq("do_not_knock", true);
    else {
      query = query.eq("do_not_knock", false);
      if (status === "todo") query = query.or("status.is.null,status.eq.non visité");
      else if (status === "accepted") query = query.ilike("status", "%accept%");
      else if (status === "refused") query = query.ilike("status", "%refus%");
      else if (status === "absent") query = query.ilike("status", "%absent%");
      else if (status === "later") query = query.or("status.ilike.%report%,status.ilike.%rappel%");
    }
    if (agent === "none") query = query.is("assigned_collector_id", null).is("collector_id", null);
    else if (/^\d+$/.test(agent)) query = query.or(`assigned_collector_id.eq.${agent},collector_id.eq.${agent}`);
    if (q) {
      const s = q.replace(/[%,()]/g, " ");
      query = query.or(`address.ilike.%${s}%,full_name.ilike.%${s}%,city.ilike.%${s}%,postal_code.ilike.%${s}%`);
    }
    const { data, error, count } = await query.order("id", { ascending: false }).range(page * size, page * size + size - 1);
    if (error) return fail(res, "Impossible de charger les adresses");
    // Counters for the filter chips (cheap head-only counts).
    const head = () => supabase.from("donor_addresses").select("id", { count: "exact", head: true });
    const [tAll, tDnk, tNone] = await Promise.all([
      head().eq("do_not_knock", false),
      head().eq("do_not_knock", true),
      head().eq("do_not_knock", false).is("assigned_collector_id", null).is("collector_id", null),
    ]);
    res.set("Cache-Control", "no-store");
    res.json({ rows: data || [], total: count || 0, page, size, counts: { all: tAll.count || 0, dnk: tDnk.count || 0, unassigned: tNone.count || 0 } });
  });

  app.put("/api/team/addresses/assign", requireManager, async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((x: any) => Number.isInteger(x)).slice(0, 2000) : [];
    const agentId = intOrNull(req.body?.agentId);
    if (!ids.length || agentId === undefined) return res.status(400).json({ error: "Sélection invalide" });
    let companyId: number | null = null;
    if (agentId) {
      const { data } = await supabase.from("collectors").select("company_id").eq("id", agentId).maybeSingle();
      companyId = data?.company_id ?? null;
    }
    const patch: any = { assigned_collector_id: agentId, collector_id: agentId };
    if (companyId) patch.company_id = companyId;
    const { error } = await supabase.from("donor_addresses").update(patch).in("id", ids);
    if (error) return fail(res, "Assignation impossible");
    res.json({ ok: true, count: ids.length });
  });

  app.patch("/api/team/addresses/:id", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Adresse invalide" });
    const patch: any = {};
    if (req.body?.doNotKnock === false) { patch.do_not_knock = false; patch.do_not_knock_at = null; }
    if (req.body?.doNotKnock === true) { patch.do_not_knock = true; patch.do_not_knock_at = new Date().toISOString(); }
    for (const [k, col, max] of [["fullName", "full_name", 120], ["address", "address", 200], ["city", "city", 80], ["postalCode", "postal_code", 12], ["phone", "phone_number", 30], ["email", "email", 120]] as const) {
      if (typeof req.body?.[k] === "string") patch[col] = req.body[k].trim().slice(0, max) || null;
    }
    if (!Object.keys(patch).length) return res.status(400).json({ error: "Rien à modifier" });
    const { error } = await supabase.from("donor_addresses").update(patch).eq("id", id);
    if (error) return fail(res, "Modification impossible");
    res.json({ ok: true });
  });

  app.post("/api/team/addresses/import", requireManager, async (req, res) => {
    const rows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 2000) : [];
    const agentId = intOrNull(req.body?.agentId) ?? null;
    const clean = rows
      .map((r: any) => ({
        full_name: String(r.full_name || "").trim().slice(0, 120) || null,
        address: String(r.address || "").trim().slice(0, 200),
        city: String(r.city || "").trim().slice(0, 80) || null,
        postal_code: String(r.postal_code || "").trim().slice(0, 12) || null,
        phone_number: String(r.phone_number || "").trim().slice(0, 30) || null,
        email: String(r.email || "").trim().slice(0, 120) || null,
        status: "non visité",
        count: 0,
        do_not_knock: false,
        assigned_collector_id: agentId,
        collector_id: agentId,
      }))
      .filter((r: any) => r.address.length >= 4);
    if (!clean.length) return res.status(400).json({ error: "Aucune ligne valide : il faut au moins une colonne adresse." });
    const { error } = await supabase.from("donor_addresses").insert(clean);
    if (error) return fail(res, "Import impossible");
    res.json({ ok: true, count: clean.length, skipped: rows.length - clean.length });
  });

  // ---------- Ledger ----------
  app.get("/api/team/ledger", requireManager, async (req, res) => {
    try {
      const days = Math.min(366, Math.max(1, Number(req.query.days) || 30));
      const from = days === 1 ? startOfDay() : new Date(startOfDay().getTime() - (days - 1) * DAY);
      const rows = await all((f, t) => supabase.from("donations")
        .select("id, collector_id, company_id, amount, payment_method, status, kind, donor_name, donor_phone, donor_email, address, items, created_at, stripe_payment_id, card_brand, card_last4, receipt_url, notes")
        .gte("created_at", from.toISOString()).order("created_at", { ascending: false }).range(f, t), 10000);
      const [k, u, c] = await Promise.all([
        supabase.from("collectors").select("id, user_id, full_name, name"),
        supabase.from("users").select("id, full_name"),
        supabase.from("companies").select("id, name, color"),
      ]);
      const users = new Map((u.data || []).map((x: any) => [x.id, x.full_name]));
      const names = new Map((k.data || []).map((a: any) => [a.id, users.get(a.user_id) || a.full_name || a.name || `Agent ${a.id}`]));
      res.set("Cache-Control", "no-store");
      res.json({
        from: from.toISOString(),
        rows: rows.map((r: any) => ({ ...r, amount: Number(r.amount || 0), agent: names.get(r.collector_id) || "—" })),
        agents: Array.from(names.entries()).map(([id, name]) => ({ id, name })),
        companies: c.data || [],
      });
    } catch {
      fail(res, "Impossible de charger les opérations");
    }
  });

  app.patch("/api/team/ledger/:id", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!Number.isInteger(id) || !["completed", "failed", "pending"].includes(status)) return res.status(400).json({ error: "Requête invalide" });
    // The status trigger keeps collectors.total_collected in step.
    const { error } = await supabase.from("donations").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) return fail(res, "Modification impossible");
    res.json({ ok: true });
  });

  // ---------- Recruitment ----------
  const STAGES = ["applied", "screening", "interview", "offer", "hired", "rejected"];
  app.get("/api/team/candidates", requireManager, async (_req, res) => {
    const { data, error } = await supabase.from("candidates")
      .select("id, first_name, last_name, email, phone, source, pipeline_stage, position_applied, notes, applied_at, updated_at")
      .order("applied_at", { ascending: false }).limit(1000);
    if (error) return fail(res, "Impossible de charger les candidats");
    res.set("Cache-Control", "no-store");
    res.json({ candidates: data || [] });
  });

  app.post("/api/team/candidates", requireManager, async (req, res) => {
    const b = req.body || {};
    const first = String(b.first_name || "").trim().slice(0, 80), last = String(b.last_name || "").trim().slice(0, 80);
    if (!first || !last) return res.status(400).json({ error: "Prénom et nom requis" });
    const row = {
      first_name: first, last_name: last,
      email: String(b.email || "").trim().slice(0, 120) || null,
      phone: String(b.phone || "").trim().slice(0, 30) || null,
      source: String(b.source || "").trim().slice(0, 40) || null,
      position_applied: String(b.position_applied || "").trim().slice(0, 80) || null,
      notes: String(b.notes || "").trim().slice(0, 2000) || null,
      pipeline_stage: "applied", status: "active", applied_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from("candidates").insert(row).select().single();
    if (error) return fail(res, "Ajout impossible");
    res.status(201).json(data);
  });

  app.patch("/api/team/candidates/:id", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Candidat invalide" });
    const patch: any = { updated_at: new Date().toISOString() };
    if (STAGES.includes(req.body?.stage)) {
      patch.pipeline_stage = req.body.stage;
      patch.status = req.body.stage === "rejected" ? "rejected" : req.body.stage === "hired" ? "hired" : "active";
    }
    if (typeof req.body?.notes === "string") patch.notes = req.body.notes.trim().slice(0, 2000) || null;
    if (Object.keys(patch).length < 2) return res.status(400).json({ error: "Rien à modifier" });
    const { error } = await supabase.from("candidates").update(patch).eq("id", id);
    if (error) return fail(res, "Modification impossible");
    res.json({ ok: true });
  });
}
