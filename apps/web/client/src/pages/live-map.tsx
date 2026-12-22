import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Search, Phone, Crosshair, BatteryMedium, Gauge, Target, X, Maximize2 } from "lucide-react";
import { Initials } from "@/components/layout";
import { apiRequest } from "@/lib/queryClient";

type Alert = { id: number; agentId: number; name: string; phone: string | null; lat: number | null; lng: number | null; accuracy: number | null; at: string };

type Agent = {
  id: number;
  name: string;
  photo: string | null;
  phone: string | null;
  office: string | null;
  onTour: boolean;
  live: boolean;
  tourStartedAt: string | null;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  battery: number | null;
  work: "off" | "working" | "break";
  workSince: string | null;
  lastSeen: string | null;
  todayAmount: number;
  todayDonations: number;
  todayVisits: number;
};

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const money = (n: number) => `${Math.round(n).toLocaleString("fr-CA")} $`;

function ago(iso: string | null, now: number) {
  if (!iso) return "jamais";
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `il y a ${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  return new Date(iso).toLocaleDateString("fr-CA", { day: "numeric", month: "short" });
}

function statusOf(a: Agent) {
  if (a.work === "break") return { label: "En pause", tone: "stale" as const };
  if (a.live) return { label: "En direct", tone: "live" as const };
  if (a.onTour) return { label: "Signal perdu", tone: "stale" as const };
  return { label: "Hors tournée", tone: "off" as const };
}

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "N";
}

// Smoothly glide a marker to a new position, like a live-location dot.
function glide(marker: maplibregl.Marker, to: [number, number], ms = 1200) {
  const from = marker.getLngLat();
  const t0 = performance.now();
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / ms);
    const e = 1 - Math.pow(1 - k, 3);
    marker.setLngLat([from.lng + (to[0] - from.lng) * e, from.lat + (to[1] - from.lat) * e]);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export default function LiveMap() {
  const { data, isError, dataUpdatedAt, refetch } = useQuery<{ agents: Agent[]; alerts: Alert[] }>({
    queryKey: ["/api/live"],
    refetchInterval: 4000,
    refetchIntervalInBackground: false,
  });
  const agents = data?.agents || [];
  const alerts = data?.alerts || [];
  const alertIds = new Set(alerts.map((a) => a.agentId));
  const resolve = async (id: number) => { await apiRequest("POST", `/api/live/alerts/${id}/resolve`).catch(() => null); refetch(); };
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const selected = agents.find((a) => a.id === selectedId) || null;
  const { data: trail } = useQuery<{ points: [number, number][] }>({
    queryKey: [`/api/live/${selectedId}/trail`],
    enabled: selectedId != null,
    refetchInterval: 15000,
  });

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? agents.filter((a) => a.name.toLowerCase().includes(s) || (a.office || "").toLowerCase().includes(s)) : agents;
  }, [agents, q]);

  const liveCount = agents.filter((a) => a.live).length;
  const tourCount = agents.filter((a) => a.onTour).length;
  const todayTotal = agents.reduce((s, a) => s + a.todayAmount, 0);

  // ---------- Map ----------
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef(new Map<number, maplibregl.Marker>());
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const fitted = useRef(false);

  useEffect(() => {
    if (!box.current) return;
    const m = new maplibregl.Map({
      container: box.current,
      style: STYLE,
      center: [-73.5673, 45.5017],
      zoom: 11,
      attributionControl: { compact: true },
      dragRotate: false,
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => {
      m.addSource("trail", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      m.addLayer({ id: "trail-casing", type: "line", source: "trail", paint: { "line-color": "#262626", "line-width": 7, "line-opacity": 0.12 }, layout: { "line-cap": "round", "line-join": "round" } });
      m.addLayer({ id: "trail", type: "line", source: "trail", paint: { "line-color": "#F2C230", "line-width": 4 }, layout: { "line-cap": "round", "line-join": "round" } });
      setMapReady(true);
    });
    m.on("error", () => { if (!m.loaded()) setMapFailed(true); });
    map.current = m;
    return () => { m.remove(); map.current = null; markers.current.clear(); };
  }, []);

  // Markers: create, glide, restyle, remove.
  useEffect(() => {
    const m = map.current;
    if (!m || !mapReady) return;
    const seen = new Set<number>();
    for (const a of agents) {
      if (a.lat == null || a.lng == null) continue;
      seen.add(a.id);
      let mk = markers.current.get(a.id);
      if (!mk) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "nova-agent";
        el.addEventListener("click", (e) => { e.stopPropagation(); setSelectedId(a.id); });
        mk = new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat([a.lng, a.lat]).addTo(m);
        markers.current.set(a.id, mk);
      } else {
        const cur = mk.getLngLat();
        if (Math.abs(cur.lng - a.lng) > 1e-7 || Math.abs(cur.lat - a.lat) > 1e-7) glide(mk, [a.lng, a.lat]);
      }
      const el = mk.getElement();
      const st = statusOf(a).tone;
      el.setAttribute("aria-label", `${a.name}, ${statusOf(a).label}`);
      el.dataset.tone = alertIds.has(a.id) ? "alert" : st;
      el.dataset.selected = String(a.id === selectedId);
      el.innerHTML = `<span class="halo"></span><span class="dot">${initialsOf(a.name)}</span>${a.id === selectedId ? `<span class="tag">${a.name.replace(/</g, "&lt;")}</span>` : ""}`;
    }
    markers.current.forEach((mk, id) => { if (!seen.has(id)) { mk.remove(); markers.current.delete(id); } });

    if (!fitted.current) {
      const pts = agents.filter((a) => a.lat != null && a.onTour).map((a) => [a.lng!, a.lat!] as [number, number]);
      const all = pts.length ? pts : agents.filter((a) => a.lat != null).map((a) => [a.lng!, a.lat!] as [number, number]);
      if (all.length) {
        fitted.current = true;
        const b = new maplibregl.LngLatBounds(all[0], all[0]);
        all.forEach((p) => b.extend(p));
        m.fitBounds(b, { padding: 80, maxZoom: 15, duration: 0 });
      }
    }
  }, [agents, mapReady, selectedId, alerts]);

  // Trail of the selected agent.
  useEffect(() => {
    const m = map.current;
    if (!m || !mapReady) return;
    const src = m.getSource("trail") as maplibregl.GeoJSONSource | undefined;
    const pts = selectedId != null ? trail?.points || [] : [];
    const withLive = selected?.lat != null ? [...pts, [selected.lng!, selected.lat!] as [number, number]] : pts;
    src?.setData({
      type: "FeatureCollection",
      features: withLive.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: withLive } }] : [],
    });
  }, [trail, selectedId, selected?.lat, selected?.lng, mapReady]);

  const focus = (a: Agent) => {
    setSelectedId(a.id);
    if (a.lat != null && map.current) map.current.easeTo({ center: [a.lng!, a.lat!], zoom: 16, duration: 700 });
  };
  const fitAll = () => {
    const pts = agents.filter((a) => a.lat != null).map((a) => [a.lng!, a.lat!] as [number, number]);
    if (!pts.length || !map.current) return;
    const b = new maplibregl.LngLatBounds(pts[0], pts[0]);
    pts.forEach((p) => b.extend(p));
    map.current.fitBounds(b, { padding: 80, maxZoom: 15, duration: 700 });
  };

  const updated = dataUpdatedAt ? Math.max(0, Math.round((now - dataUpdatedAt) / 1000)) : null;

  return (
    <div className="pt-2">
      <style>{MARKER_CSS}</style>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-[40px] sm:text-[52px] leading-none font-extralight tracking-tight text-[#262626]">Suivi en direct</h1>
          <p className="mt-2 text-[#6E6E6E] flex items-center gap-2">
            <span className={`inline-block h-2 w-2 rounded-full ${isError ? "bg-red-500" : "bg-emerald-500 animate-pulse"}`} />
            {isError ? "Connexion perdue, nouvel essai…" : updated == null ? "Chargement…" : `Mis à jour il y a ${updated} s`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Stat label="En direct" value={liveCount} cls="bg-[#262626] text-white" />
          <Stat label="En tournée" value={tourCount} cls="bg-[#F9D54A] text-[#262626]" />
          <Stat label="Dons aujourd'hui" value={money(todayTotal)} cls="border border-[#262626]/30 text-[#262626]" />
        </div>
      </div>

      {alerts.map((al) => (
        <div key={al.id} role="alert" className="mt-5 flex flex-wrap items-center gap-4 rounded-[24px] bg-[#B42318] px-5 py-4 text-white">
          <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-white" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-lg">Alerte sécurité : {al.name}</p>
            <p className="text-sm text-white/75">Envoyée {ago(al.at, now)}{al.accuracy ? `, position à ±${Math.round(al.accuracy)} m` : ""}</p>
          </div>
          {al.lat != null && (
            <button onClick={() => map.current?.easeTo({ center: [al.lng!, al.lat!], zoom: 17, duration: 700 })} className="h-11 rounded-full bg-white/15 px-5 text-sm hover:bg-white/25">Voir sur la carte</button>
          )}
          {al.phone && <a href={`tel:${al.phone}`} className="h-11 rounded-full bg-white px-5 text-sm text-[#B42318] flex items-center">Appeler</a>}
          <button onClick={() => resolve(al.id)} className="h-11 rounded-full border border-white/40 px-5 text-sm hover:bg-white/10">Marquer comme réglée</button>
        </div>
      ))}

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
        {/* Agents */}
        <section className="min-w-0 rounded-[28px] bg-white/70 backdrop-blur p-5 flex flex-col lg:h-[calc(100vh-220px)] lg:min-h-[560px]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl text-[#262626]">Agents</h2>
            <span className="text-sm text-[#6E6E6E]">{agents.length}</span>
          </div>
          <label className="mt-4 flex h-11 items-center gap-2 rounded-full border border-[#E3DFD3] bg-white px-4">
            <Search className="h-4 w-4 text-[#6E6E6E]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un agent ou un bureau"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#B5B2A8]" />
          </label>
          <ul className="mt-3 -mx-2 flex-1 overflow-y-auto">
            {shown.map((a) => {
              const st = statusOf(a);
              const on = a.id === selectedId;
              return (
                <li key={a.id}>
                  <button onClick={() => focus(a)}
                    className={`w-full flex items-center gap-3 rounded-2xl px-2 py-3 text-left transition ${on ? "bg-[#FBEFB8]/70" : "hover:bg-[#262626]/[0.03]"}`}>
                    <span className="relative">
                      <Initials name={a.name} photo={a.photo} size={40} />
                      <span className={`absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${st.tone === "live" ? "bg-emerald-500" : st.tone === "stale" ? "bg-[#F9D54A]" : "bg-[#C9C5B9]"}`} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-[#262626]">{a.name}</span>
                      <span className="block truncate text-xs text-[#6E6E6E]">
                        {st.label} · {ago(a.lastSeen, now)}{a.office ? ` · ${a.office}` : ""}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block text-sm text-[#262626]">{money(a.todayAmount)}</span>
                      <span className="block text-xs text-[#6E6E6E]">{a.todayVisits} portes</span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!shown.length && (
              <li className="px-2 py-10 text-center text-sm text-[#6E6E6E]">
                {agents.length ? "Aucun agent ne correspond." : "Aucun agent pour l'instant."}
              </li>
            )}
          </ul>
        </section>

        {/* Map */}
        <section className="relative min-w-0 overflow-hidden rounded-[28px] bg-[#E9E6DE] h-[520px] lg:h-[calc(100vh-220px)] lg:min-h-[560px]">
          <div ref={box} className="absolute inset-0" />
          {mapFailed && (
            <div className="absolute inset-0 grid place-items-center text-sm text-[#6E6E6E]">La carte n'a pas pu se charger. Vérifiez la connexion.</div>
          )}
          <button onClick={fitAll} aria-label="Voir tous les agents"
            className="absolute right-4 top-4 h-11 w-11 rounded-full bg-white grid place-items-center shadow-sm hover:bg-[#FBEFB8]">
            <Maximize2 className="h-4 w-4" />
          </button>
          {!liveCount && agents.length > 0 && !selected && (
            <div className="absolute left-4 top-4 max-w-xs rounded-2xl bg-white/90 px-4 py-3 text-sm text-[#6E6E6E] shadow-sm">
              Aucun agent en direct. Les positions s'affichent dès qu'un agent appuie sur « Démarrer » dans l'app.
            </div>
          )}

          {selected && (
            <div className="absolute left-4 right-4 bottom-4 sm:right-auto sm:w-[360px] rounded-[24px] bg-[#262626] text-white p-5 shadow-xl">
              <div className="flex items-start gap-3">
                <Initials name={selected.name} photo={selected.photo} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg">{selected.name}</p>
                  <p className="text-sm text-white/60">{statusOf(selected).label} · {ago(selected.lastSeen, now)}</p>
                </div>
                <button onClick={() => setSelectedId(null)} aria-label="Fermer" className="h-8 w-8 rounded-full bg-white/10 grid place-items-center hover:bg-white/20">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Mini icon={<BatteryMedium className="h-4 w-4" />} value={selected.battery != null ? `${Math.round(selected.battery * 100)} %` : "—"} label="Batterie" />
                <Mini icon={<Gauge className="h-4 w-4" />} value={selected.speed != null && selected.speed >= 0 ? `${Math.round(selected.speed * 3.6)} km/h` : "—"} label="Vitesse" />
                <Mini icon={<Target className="h-4 w-4" />} value={selected.accuracy != null ? `±${Math.round(selected.accuracy)} m` : "—"} label="Précision" />
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm">
                <span className="text-white/60">Aujourd'hui</span>
                <span>{selected.todayVisits} portes · {selected.todayDonations} dons · <span className="text-[#F9D54A]">{money(selected.todayAmount)}</span></span>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => focus(selected)} disabled={selected.lat == null}
                  className="flex-1 h-11 rounded-full bg-[#F9D54A] text-[#262626] text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  <Crosshair className="h-4 w-4" /> Centrer
                </button>
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="flex-1 h-11 rounded-full border border-white/20 text-sm flex items-center justify-center gap-2 hover:bg-white/10">
                    <Phone className="h-4 w-4" /> Appeler
                  </a>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, cls }: { label: string; value: string | number; cls: string }) {
  return (
    <div className={`flex items-center gap-3 h-12 rounded-full pl-5 pr-2 ${cls}`}>
      <span className="text-sm opacity-80">{label}</span>
      <span className="h-8 min-w-8 px-3 rounded-full bg-white/15 grid place-items-center text-sm font-medium">{value}</span>
    </div>
  );
}

function Mini({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/5 py-3">
      <div className="flex items-center justify-center gap-1.5 text-[#F9D54A]">{icon}</div>
      <p className="mt-1 text-sm">{value}</p>
      <p className="text-[11px] text-white/50">{label}</p>
    </div>
  );
}

const MARKER_CSS = `
.nova-agent{position:relative;width:40px;height:40px;border:0;padding:0;background:none;cursor:pointer}
.nova-agent .dot{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font:500 13px Outfit,system-ui;
  background:#262626;color:#fff;border:3px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.22);transition:transform .2s}
.nova-agent[data-tone=live] .dot{border-color:#F9D54A}
.nova-agent[data-tone=stale] .dot{background:#6E6E6E}
.nova-agent[data-tone=off] .dot{background:#B5B2A8;color:#262626}
.nova-agent[data-tone=alert] .dot{background:#B42318;border-color:#fff}
.nova-agent[data-tone=alert] .halo{background:rgba(180,35,24,.5);animation:nova-ping 1s cubic-bezier(0,0,.2,1) infinite}
.nova-agent[data-selected=true] .dot{transform:scale(1.18)}
.nova-agent .halo{position:absolute;inset:0;border-radius:50%;background:rgba(249,213,74,.45);opacity:0}
.nova-agent[data-tone=live] .halo{animation:nova-ping 1.8s cubic-bezier(0,0,.2,1) infinite}
.nova-agent .tag{position:absolute;left:50%;bottom:48px;transform:translateX(-50%);white-space:nowrap;background:#262626;color:#fff;
  font:400 12px Outfit,system-ui;padding:6px 10px;border-radius:999px}
@keyframes nova-ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.4);opacity:0}}
@media (prefers-reduced-motion: reduce){.nova-agent .halo{animation:none!important}}
.maplibregl-ctrl-group{border-radius:999px!important;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)!important}
`;
