// Équipe: people, hierarchy levels, reporting lines, training. Office staff only.
import type { Express, Request, Response } from "express";
import { supabase } from "./supabase";
import { requireManager } from "./companies";

const ROLES = ["admin", "manager", "supervisor", "collector"];
const TRAINING_STATUS = ["not_started", "in_progress", "completed"];
const fail = (res: Response, msg: string, code = 500) => res.status(code).json({ error: msg });

async function me(req: Request) {
  const { data } = await supabase.from("users").select("id, role").eq("auth_id", (req as any).user?.id).maybeSingle();
  return data as { id: number; role: string } | null;
}

export function registerHrRoutes(app: Express) {
  app.get("/api/people", requireManager, async (_req, res) => {
    const [u, c, l, b, co, o, t, cand] = await Promise.all([
      supabase.from("users").select("id, full_name, username, email, phone_number, role, status, bureau_id, hierarchy_level_id, reports_to, profile_image, created_at").order("full_name"),
      supabase.from("collectors").select("id, user_id, company_id, bureau_id, status, onboarding_status, is_training_completed, created_at"),
      supabase.from("hierarchy_levels").select("id, name, display_name_fr, rank_order").order("rank_order"),
      supabase.from("bureau").select("id, nom, ville"),
      supabase.from("companies").select("id, name, color, active").order("name"),
      supabase.from("org_hierarchy").select("id, user_id, parent_user_id, hierarchy_level_id, team_name, department, start_date, is_active").eq("is_active", true),
      supabase.from("training_enrollments").select("id, user_id, course_name, course_type, status, progress_percent, started_at, completed_at, is_onboarding, start_date, created_at").order("created_at", { ascending: false }),
      supabase.from("candidates").select("id, pipeline_stage, status, applied_at, created_at"),
    ]);
    const err = [u, c, l, b, co, o, t, cand].find((r) => r.error);
    if (err) return fail(res, "Impossible de charger l'équipe");
    const collectorBy = new Map((c.data || []).map((x: any) => [x.user_id, x]));
    const orgBy = new Map((o.data || []).map((x: any) => [x.user_id, x]));
    const people = (u.data || []).map((x: any) => {
      const col: any = collectorBy.get(x.id);
      const org: any = orgBy.get(x.id);
      return {
        id: x.id,
        name: x.full_name || x.username || x.email || `Utilisateur ${x.id}`,
        email: x.email, phone: x.phone_number, photo: x.profile_image,
        role: x.role || "collector", status: x.status || "active",
        levelId: x.hierarchy_level_id ?? org?.hierarchy_level_id ?? null,
        reportsTo: x.reports_to ?? org?.parent_user_id ?? null,
        team: org?.team_name || null, department: org?.department || null,
        startDate: org?.start_date || (col?.created_at || x.created_at || "").slice(0, 10) || null,
        bureauId: col?.bureau_id ?? x.bureau_id ?? null,
        collector: col ? { id: col.id, companyId: col.company_id, status: col.status, onboarding: col.onboarding_status, trained: !!col.is_training_completed } : null,
      };
    });
    res.json({
      people,
      levels: (l.data || []).map((x: any) => ({ id: x.id, key: x.name, name: x.display_name_fr || x.name, rank: x.rank_order })),
      bureaus: (b.data || []).map((x: any) => ({ id: x.id, name: x.nom, city: x.ville })),
      companies: co.data || [],
      training: t.data || [],
      candidates: cand.data || [],
    });
  });

  // Level, manager, team; the access role only by an admin, and never your own.
  app.patch("/api/people/:id", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return fail(res, "Requête invalide", 400);
    const b = req.body || {};
    const actor = await me(req);
    const upd: any = {};
    if (b.levelId !== undefined) upd.hierarchy_level_id = b.levelId === null ? null : Number(b.levelId);
    if (b.reportsTo !== undefined) {
      if (Number(b.reportsTo) === id) return fail(res, "Une personne ne peut pas être son propre responsable", 400);
      upd.reports_to = b.reportsTo === null ? null : Number(b.reportsTo);
    }
    if (b.role !== undefined) {
      if (!ROLES.includes(b.role)) return fail(res, "Rôle inconnu", 400);
      if (actor?.role !== "admin") return fail(res, "Seul un administrateur peut changer un accès", 403);
      if (actor?.id === id) return fail(res, "Vous ne pouvez pas changer votre propre accès", 400);
      upd.role = b.role;
    }
    if (b.status !== undefined) {
      if (!["active", "inactive"].includes(b.status)) return fail(res, "Statut inconnu", 400);
      if (actor?.id === id) return fail(res, "Vous ne pouvez pas désactiver votre propre compte", 400);
      upd.status = b.status;
    }
    if (Object.keys(upd).length) {
      upd.updated_at = new Date().toISOString();
      const { error } = await supabase.from("users").update(upd).eq("id", id);
      if (error) return fail(res, "Modification impossible");
    }
    // Keep the org chart row in step.
    if (b.reportsTo !== undefined || b.levelId !== undefined || b.team !== undefined) {
      const { data: row } = await supabase.from("org_hierarchy").select("id").eq("user_id", id).eq("is_active", true).maybeSingle();
      const o: any = {};
      if (b.reportsTo !== undefined) o.parent_user_id = upd.reports_to;
      if (b.levelId !== undefined) o.hierarchy_level_id = upd.hierarchy_level_id;
      if (b.team !== undefined) o.team_name = String(b.team || "").trim().slice(0, 80) || null;
      const r = row
        ? await supabase.from("org_hierarchy").update(o).eq("id", row.id)
        : await supabase.from("org_hierarchy").insert([{ user_id: id, is_active: true, effective_date: new Date().toISOString().slice(0, 10), department: "Collecte", ...o }]);
      if (r.error) return fail(res, "Organigramme non mis à jour");
    }
    res.json({ ok: true });
  });

  app.post("/api/people/:id/training", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    const name = String(req.body?.courseName || "").trim().slice(0, 120);
    if (!Number.isInteger(id) || !name) return fail(res, "Nom de la formation requis", 400);
    const onboarding = !!req.body?.onboarding;
    const { error } = await supabase.from("training_enrollments").insert([{
      user_id: id, course_name: name, course_type: onboarding ? "onboarding" : "skill", is_onboarding: onboarding,
      status: "not_started", progress_percent: 0, start_date: new Date().toISOString().slice(0, 10),
    }]);
    if (error) return fail(res, "Inscription impossible");
    res.json({ ok: true });
  });

  app.patch("/api/training/:id", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const { data: row } = await supabase.from("training_enrollments").select("id, user_id, is_onboarding, started_at").eq("id", id).maybeSingle();
    if (!row) return fail(res, "Formation introuvable", 404);
    const upd: any = {};
    if (b.progress !== undefined) upd.progress_percent = Math.max(0, Math.min(100, Math.round(Number(b.progress) || 0)));
    if (b.status !== undefined) {
      if (!TRAINING_STATUS.includes(b.status)) return fail(res, "Statut inconnu", 400);
      upd.status = b.status;
    }
    if (upd.progress_percent === 100 && !upd.status) upd.status = "completed";
    if (upd.status === "completed") { upd.progress_percent = 100; upd.completed_at = new Date().toISOString(); }
    if (upd.status === "in_progress" || (upd.progress_percent > 0 && upd.status !== "completed")) {
      upd.status = upd.status || "in_progress";
      if (!row.started_at) upd.started_at = new Date().toISOString();
      upd.completed_at = null;
    }
    if (upd.status === "not_started") { upd.progress_percent = 0; upd.completed_at = null; }
    const { error } = await supabase.from("training_enrollments").update(upd).eq("id", id);
    if (error) return fail(res, "Modification impossible");
    // Finishing onboarding marks the agent as trained.
    if (row.is_onboarding && upd.status) {
      const done = upd.status === "completed";
      await supabase.from("collectors").update({ is_training_completed: done, onboarding_status: done ? "completed" : "in_progress" }).eq("user_id", row.user_id);
    }
    res.json({ ok: true });
  });

  app.delete("/api/training/:id", requireManager, async (req, res) => {
    const { error } = await supabase.from("training_enrollments").delete().eq("id", Number(req.params.id));
    if (error) return fail(res, "Suppression impossible");
    res.json({ ok: true });
  });
}
