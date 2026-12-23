import type { Express } from "express";
import { supabase } from "./supabase";
import { requireManager } from "./companies";

const DAY = 24 * 60 * 60 * 1000;

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

/**
 * GET /api/overview — everything the dashboard home needs, computed from the
 * live database in one round trip.
 */
export function registerOverviewRoute(app: Express) {
  app.get("/api/overview", requireManager, async (_req, res) => {
    try {
      const since = new Date(Date.now() - 30 * DAY).toISOString();

      const [collectorsQ, usersQ, bureauQ, addressesQ, donationsQ, interviewsQ, locationsQ] = await Promise.all([
        supabase.from("collectors").select("id, user_id, full_name, name, bureau_id, status, total_collected, rating, last_location_timestamp"),
        supabase.from("users").select("id, full_name, username, role, profile_image"),
        supabase.from("bureau").select("id, nom, couleur"),
        supabase.from("donor_addresses").select("id, status, city"),
        supabase.from("donations").select("id, collector_id, amount, payment_method, status, created_at").gte("created_at", since),
        supabase.from("entretien").select("id, candidat, date_heure, duree, type_entretien, statut").gte("date_heure", new Date(Date.now() - DAY).toISOString()).order("date_heure", { ascending: true }).limit(6),
        supabase.from("collector_locations").select("collector_id, timestamp").gte("timestamp", new Date(Date.now() - 60 * 60 * 1000).toISOString()),
      ]);

      const firstError = [collectorsQ, usersQ, bureauQ, addressesQ, donationsQ].find((q) => q.error)?.error;
      if (firstError) {
        console.error("overview query failed:", firstError.message);
        return res.status(500).json({ error: "Impossible de charger le tableau de bord" });
      }

      const collectors = collectorsQ.data || [];
      const users = usersQ.data || [];
      const bureaux = bureauQ.data || [];
      const addresses = addressesQ.data || [];
      const donations = (donationsQ.data || []).filter((d: any) => d.status !== "failed");

      const userById = new Map(users.map((u: any) => [u.id, u]));
      const bureauById = new Map(bureaux.map((b: any) => [b.id, b]));
      const onlineIds = new Set((locationsQ.data || []).map((l: any) => l.collector_id));

      // Address outcomes
      const statusOf = (s: string) => {
        const v = (s || "").toLowerCase();
        if (v.includes("accept")) return "accepted";
        if (v.includes("refus")) return "refused";
        if (v.includes("absent")) return "absent";
        return "todo";
      };
      const outcome = { todo: 0, accepted: 0, refused: 0, absent: 0 };
      const cities: Record<string, number> = {};
      for (const a of addresses as any[]) {
        outcome[statusOf(a.status) as keyof typeof outcome]++;
        const c = a.city || "Autre";
        cities[c] = (cities[c] || 0) + 1;
      }

      // Money
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const startOfMonth = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1);
      const completed = donations.filter((d: any) => d.status === "completed");
      const sum = (list: any[]) => Math.round(list.reduce((s, d) => s + Number(d.amount || 0), 0) * 100) / 100;
      const today = sum(completed.filter((d: any) => new Date(d.created_at) >= startOfToday));
      const month = sum(completed.filter((d: any) => new Date(d.created_at) >= startOfMonth));

      // Daily series for the last 14 days, split by payment method
      const days: { date: string; card: number; cash: number; activeAgents: number }[] = [];
      const activeByDay = new Map<string, Set<number>>();
      for (let i = 13; i >= 0; i--) {
        const d = new Date(startOfToday.getTime() - i * DAY);
        days.push({ date: dayKey(d), card: 0, cash: 0, activeAgents: 0 });
        activeByDay.set(dayKey(d), new Set());
      }
      const dayIndex = new Map(days.map((d, i) => [d.date, i]));
      for (const d of completed as any[]) {
        const k = dayKey(new Date(new Date(d.created_at).setHours(0, 0, 0, 0)));
        const i = dayIndex.get(k);
        if (i === undefined) continue;
        const isCash = /esp|cash/i.test(d.payment_method || "");
        if (isCash) days[i].cash += Number(d.amount || 0);
        else days[i].card += Number(d.amount || 0);
        if (d.collector_id) activeByDay.get(k)!.add(d.collector_id);
      }
      for (const d of days) d.activeAgents = activeByDay.get(d.date)!.size;

      // Agents table: best performers this month
      const perAgent = new Map<number, number>();
      for (const d of completed as any[]) {
        if (!d.collector_id || new Date(d.created_at) < startOfMonth) continue;
        perAgent.set(d.collector_id, (perAgent.get(d.collector_id) || 0) + Number(d.amount || 0));
      }
      const agents = (collectors as any[])
        .map((c) => {
          const u: any = userById.get(c.user_id) || {};
          const b: any = bureauById.get(c.bureau_id) || {};
          const online = onlineIds.has(c.id);
          return {
            id: c.id,
            name: u.full_name || c.full_name || c.name || u.username || `Agent ${c.id}`,
            photo: u.profile_image || null,
            office: b.nom || "—",
            month: Math.round((perAgent.get(c.id) || 0) * 100) / 100,
            status: c.status !== "active" ? "inactive" : online ? "online" : "offline",
          };
        })
        .sort((a, b) => b.month - a.month);

      const activeAgents = (collectors as any[]).filter((c) => c.status === "active").length;

      res.json({
        totals: {
          agents: collectors.length,
          activeAgents,
          online: onlineIds.size,
          addresses: addresses.length,
          today,
          month,
          donationsThisMonth: completed.filter((d: any) => new Date(d.created_at) >= startOfMonth).length,
        },
        outcome,
        cities: Object.entries(cities)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count),
        days,
        agents,
        agenda: (interviewsQ.data || []).map((i: any) => ({
          id: i.id,
          title: `Entretien avec ${i.candidat || "un candidat"}`,
          start: i.date_heure,
          minutes: i.duree || 30,
          kind: i.type_entretien || "",
        })),
      });
    } catch (err: any) {
      console.error("overview failed:", err?.message);
      res.status(500).json({ error: "Impossible de charger le tableau de bord" });
    }
  });
}
