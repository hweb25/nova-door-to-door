import type { Express, Request, Response, NextFunction } from "express";
import { supabase } from "./supabase";

const KINDS = ["donation", "sale", "subscription", "lead"] as const;
const MANAGERS = ["admin", "super_admin", "manager", "supervisor", "director"];

// Only managers may change companies, products and assignments.
export async function requireManager(req: Request, res: Response, next: NextFunction) {
  const authId = (req as any).user?.id;
  if (!authId) return res.status(401).json({ error: "Connexion requise" });
  const { data } = await supabase.from("users").select("role").eq("auth_id", authId).maybeSingle();
  // Trust only the users table: user_metadata can be edited by the user themselves.
  const role = String(data?.role || "").toLowerCase();
  if (!MANAGERS.includes(role)) return res.status(403).json({ error: "Réservé aux responsables" });
  next();
}

function cleanCompany(b: any) {
  const out: any = {};
  if (typeof b.name === "string" && b.name.trim()) out.name = b.name.trim().slice(0, 120);
  if (KINDS.includes(b.kind)) out.kind = b.kind;
  if (typeof b.color === "string" && /^#[0-9a-f]{6}$/i.test(b.color)) out.color = b.color;
  if (b.commission_rate != null && Number.isFinite(+b.commission_rate)) out.commission_rate = Math.min(1, Math.max(0, +b.commission_rate));
  if (b.daily_goal != null && Number.isFinite(+b.daily_goal)) out.daily_goal = Math.max(0, +b.daily_goal);
  if (typeof b.active === "boolean") out.active = b.active;
  if (b.settings && typeof b.settings === "object") out.settings = b.settings;
  return out;
}

function cleanProduct(b: any) {
  const out: any = {};
  if (typeof b.name === "string" && b.name.trim()) out.name = b.name.trim().slice(0, 120);
  if (typeof b.description === "string") out.description = b.description.trim().slice(0, 240) || null;
  if (b.price != null && Number.isFinite(+b.price)) out.price = Math.max(0, +b.price);
  if (typeof b.unit === "string" && b.unit.trim()) out.unit = b.unit.trim().slice(0, 20);
  if (typeof b.active === "boolean") out.active = b.active;
  if (b.sort != null && Number.isInteger(+b.sort)) out.sort = +b.sort;
  return out;
}

export function registerCompanyRoutes(app: Express) {
  app.get("/api/companies", requireManager, async (_req, res) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const [c, p, k, d, u] = await Promise.all([
      supabase.from("companies").select("*").order("id"),
      supabase.from("company_products").select("*").order("sort"),
      supabase.from("collectors").select("id, user_id, full_name, name, company_id, status, is_on_tour"),
      supabase.from("donations").select("company_id, amount, status, kind").gte("created_at", start.toISOString()),
      supabase.from("users").select("id, full_name, username, profile_image"),
    ]);
    if (c.error) return res.status(500).json({ error: "Impossible de charger les entreprises" });
    const users = new Map((u.data || []).map((x: any) => [x.id, x]));
    const agents = (k.data || []).map((a: any) => {
      const usr: any = users.get(a.user_id) || {};
      return { id: a.id, name: usr.full_name || a.full_name || a.name || `Agent ${a.id}`, photo: usr.profile_image || null, companyId: a.company_id, onTour: !!a.is_on_tour, status: a.status };
    });
    const companies = (c.data || []).map((co: any) => {
      const today = (d.data || []).filter((x: any) => x.company_id === co.id && x.status !== "failed");
      return {
        ...co,
        products: (p.data || []).filter((x: any) => x.company_id === co.id),
        agentCount: agents.filter((a) => a.companyId === co.id).length,
        todayCount: today.length,
        todayAmount: today.reduce((s: number, x: any) => s + Number(x.amount || 0), 0),
      };
    });
    res.json({ companies, agents });
  });

  app.post("/api/companies", requireManager, async (req, res) => {
    const row = cleanCompany(req.body || {});
    if (!row.name) return res.status(400).json({ error: "Le nom est obligatoire" });
    const { data, error } = await supabase.from("companies").insert([row]).select().single();
    if (error) return res.status(400).json({ error: error.code === "23505" ? "Ce nom existe déjà" : "Création impossible" });
    res.status(201).json(data);
  });

  app.patch("/api/companies/:id", requireManager, async (req, res) => {
    const row = cleanCompany(req.body || {});
    const { data, error } = await supabase.from("companies").update(row).eq("id", Number(req.params.id)).select().single();
    if (error) return res.status(400).json({ error: error.code === "23505" ? "Ce nom existe déjà" : "Mise à jour impossible" });
    res.json(data);
  });

  app.post("/api/companies/:id/products", requireManager, async (req, res) => {
    const row = cleanProduct(req.body || {});
    if (!row.name) return res.status(400).json({ error: "Le nom du produit est obligatoire" });
    const { data, error } = await supabase.from("company_products").insert([{ ...row, company_id: Number(req.params.id) }]).select().single();
    if (error) return res.status(400).json({ error: "Ajout impossible" });
    res.status(201).json(data);
  });

  app.patch("/api/products/:id", requireManager, async (req, res) => {
    const { data, error } = await supabase.from("company_products").update(cleanProduct(req.body || {})).eq("id", Number(req.params.id)).select().single();
    if (error) return res.status(400).json({ error: "Mise à jour impossible" });
    res.json(data);
  });

  app.delete("/api/products/:id", requireManager, async (req, res) => {
    const { error } = await supabase.from("company_products").delete().eq("id", Number(req.params.id));
    if (error) return res.status(400).json({ error: "Suppression impossible" });
    res.status(204).end();
  });

  // Assign agents to a company (or to none with companyId null).
  app.put("/api/companies/assign", requireManager, async (req, res) => {
    const ids = Array.isArray(req.body?.agentIds) ? req.body.agentIds.map(Number).filter(Number.isInteger) : [];
    const companyId = req.body?.companyId == null ? null : Number(req.body.companyId);
    if (!ids.length) return res.status(400).json({ error: "Aucun agent choisi" });
    const { error } = await supabase.from("collectors").update({ company_id: companyId }).in("id", ids);
    if (error) return res.status(400).json({ error: "Affectation impossible" });
    res.json({ ok: true, count: ids.length });
  });
}
