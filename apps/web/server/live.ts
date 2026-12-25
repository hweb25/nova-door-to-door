import type { Express } from "express";
import { supabase } from "./supabase";
import { requireManager } from "./companies";

const ONLINE_MS = 5 * 60 * 1000; // a phone standing still reports less often

/**
 * GET /api/live — where every agent is right now, for the live map.
 * Polled every few seconds by the dashboard; kept light on purpose.
 */
export function registerLiveRoute(app: Express) {
  app.get("/api/live", requireManager, async (_req, res) => {
    try {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const since = start.toISOString();

      const [collectorsQ, usersQ, bureauQ, donationsQ, visitsQ, alertsQ] = await Promise.all([
        supabase.from("collectors").select(
          "id, user_id, full_name, name, bureau_id, status, is_on_tour, tour_started_at, last_location_lat, last_location_lng, last_location_timestamp, last_location_accuracy, last_location_heading, last_location_speed, battery_level, work_status, work_status_since",
        ),
        supabase.from("users").select("id, full_name, username, profile_image, phone_number"),
        supabase.from("bureau").select("id, name"),
        supabase.from("donations").select("collector_id, amount, status").gte("created_at", since),
        supabase.from("address_visits").select("collector_id, outcome").gte("created_at", since),
        supabase.from("safety_alerts").select("id, collector_id, latitude, longitude, accuracy, created_at")
          .is("resolved_at", null).gte("created_at", new Date(Date.now() - 24 * 3600e3).toISOString()).order("created_at", { ascending: false }),
      ]);
      if (collectorsQ.error) throw collectorsQ.error;

      const users = new Map((usersQ.data || []).map((u: any) => [u.id, u]));
      const bureaux = new Map((bureauQ.data || []).map((b: any) => [b.id, b.name]));
      const now = Date.now();

      const agents = (collectorsQ.data || [])
        .filter((c: any) => c.status !== "inactive")
        .map((c: any) => {
          const u: any = users.get(c.user_id) || {};
          const seen = c.last_location_timestamp ? new Date(c.last_location_timestamp).getTime() : 0;
          const dons = (donationsQ.data || []).filter((d: any) => d.collector_id === c.id && d.status !== "failed");
          const visits = (visitsQ.data || []).filter((v: any) => v.collector_id === c.id);
          const hasFix = c.last_location_lat != null && c.last_location_lng != null;
          return {
            id: c.id,
            name: u.full_name || c.full_name || c.name || u.username || `Agent ${c.id}`,
            photo: u.profile_image || null,
            phone: u.phone_number || null,
            office: bureaux.get(c.bureau_id) || null,
            onTour: !!c.is_on_tour,
            live: !!c.is_on_tour && now - seen < ONLINE_MS,
            tourStartedAt: c.tour_started_at,
            lat: hasFix ? Number(c.last_location_lat) : null,
            lng: hasFix ? Number(c.last_location_lng) : null,
            accuracy: c.last_location_accuracy,
            heading: c.last_location_heading,
            speed: c.last_location_speed,
            battery: c.battery_level,
            work: c.work_status || "off",
            workSince: c.work_status_since,
            lastSeen: c.last_location_timestamp,
            todayAmount: dons.reduce((s: number, d: any) => s + Number(d.amount || 0), 0),
            todayDonations: dons.length,
            todayVisits: visits.length,
          };
        })
        .sort((a: any, b: any) => Number(b.live) - Number(a.live) || Number(b.onTour) - Number(a.onTour) || (b.lastSeen || "").localeCompare(a.lastSeen || ""));

      const alerts = (alertsQ.data || []).map((a: any) => {
        const ag: any = agents.find((x: any) => x.id === a.collector_id);
        return { id: a.id, agentId: a.collector_id, name: ag?.name || `Agent ${a.collector_id}`, phone: ag?.phone || null,
          lat: a.latitude, lng: a.longitude, accuracy: a.accuracy, at: a.created_at };
      });
      res.set("Cache-Control", "no-store");
      res.json({ agents, alerts, serverTime: new Date().toISOString() });
    } catch (e) {
      console.error("live", e);
      res.status(500).json({ error: "Impossible de charger les positions" });
    }
  });

  app.post("/api/live/alerts/:id/resolve", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Alerte invalide" });
    const by = (req as any).user?.email || "bureau";
    const { error } = await supabase.from("safety_alerts").update({ resolved_at: new Date().toISOString(), resolved_by: by }).eq("id", id);
    if (error) return res.status(500).json({ error: "Impossible de clore l'alerte" });
    res.json({ ok: true });
  });

  // Today's path for one agent.
  app.get("/api/live/:id/trail", requireManager, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Agent invalide" });
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const { data, error } = await supabase
      .from("collector_locations")
      .select("latitude, longitude, timestamp")
      .eq("collector_id", id)
      .gte("timestamp", start.toISOString())
      .order("timestamp", { ascending: true })
      .limit(2000);
    if (error) return res.status(500).json({ error: "Impossible de charger le trajet" });
    res.set("Cache-Control", "no-store");
    res.json({
      points: (data || [])
        .map((p: any) => [Number(p.longitude), Number(p.latitude)])
        .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)),
    });
  });
}
