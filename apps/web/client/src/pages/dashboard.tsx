import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { format, addDays, startOfWeek, isSameDay, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowUpRight, ArrowDownRight, Search, Users, HandCoins, Home, ChevronDown } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Customized } from "recharts";
import Layout, { Initials } from "@/components/layout";
import { useSimpleAuth } from "@/hooks/use-simple-auth";

type Overview = {
  totals: {
    agents: number;
    activeAgents: number;
    online: number;
    addresses: number;
    today: number;
    month: number;
    donationsThisMonth: number;
  };
  outcome: { todo: number; accepted: number; refused: number; absent: number };
  cities: { name: string; count: number }[];
  days: { date: string; card: number; cash: number; activeAgents: number }[];
  agents: { id: number; name: string; photo: string | null; office: string; month: number; status: "online" | "offline" | "inactive" }[];
  agenda: { id: number; title: string; start: string; minutes: number; kind: string }[];
};

const INK = "#262626";
const YELLOW = "#F9D54A";

const money = (n: number) =>
  new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n || 0);

const card = "min-w-0 rounded-[28px] bg-white/70 border border-white backdrop-blur-xl";

function CornerLink({ href, label, dark = false }: { href: string; label: string; dark?: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
        dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-white border border-[#EDEAE0] hover:bg-[#FBEFB8]"
      }`}
    >
      <ArrowUpRight className="h-4 w-4" />
    </Link>
  );
}

/* ── Greeting row ─────────────────────────────────────────────── */

function OutcomeBars({ outcome }: { outcome: Overview["outcome"] }) {
  const total = Math.max(1, outcome.todo + outcome.accepted + outcome.refused + outcome.absent);
  const pct = (n: number) => Math.round((n / total) * 100);
  const items = [
    { key: "todo", label: "À visiter", value: outcome.todo, style: { background: INK, color: "#fff" } },
    { key: "accepted", label: "Acceptées", value: outcome.accepted, style: { background: YELLOW, color: INK } },
    {
      key: "refused",
      label: "Refusées",
      value: outcome.refused,
      style: {
        color: INK,
        background:
          "repeating-linear-gradient(-55deg, rgba(255,255,255,.85) 0 7px, rgba(38,38,38,.12) 7px 9px)",
      },
    },
    { key: "absent", label: "Absents", value: outcome.absent, style: { color: INK, border: `1.5px solid ${INK}`, background: "transparent" } },
  ];
  return (
    <div className="flex w-full gap-2" role="list" aria-label="Résultat des visites">
      {items.map((it) => (
        <div key={it.key} role="listitem" style={{ flexGrow: Math.max(pct(it.value), 9), flexBasis: 0 }} className="min-w-[64px]">
          <div className="mb-2 text-[13px] text-[#4A4A4A] whitespace-nowrap">{it.label}</div>
          <div className="flex h-11 items-center rounded-full px-4 text-[13px]" style={it.style as React.CSSProperties}>
            {pct(it.value)}%
          </div>
        </div>
      ))}
    </div>
  );
}

function BigStat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-end gap-3">
      <div className="flex flex-col items-center gap-1 pb-1.5">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-[#4A4A4A]">{icon}</span>
        <span className="text-[12px] text-[#4A4A4A] whitespace-nowrap">{label}</span>
      </div>
      <span className="text-[56px] sm:text-[64px] leading-none font-extralight tracking-tight tabular-nums">{value}</span>
    </div>
  );
}

/* ── Agenda ───────────────────────────────────────────────────── */

function Agenda({ items }: { items: Overview["agenda"] }) {
  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(today, { weekStartsOn: 0 }), i));
  const [selected, setSelected] = useState(today);
  const hours = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
  const dayItems = items.filter((it) => isSameDay(parseISO(it.start), selected));

  return (
    <section className={`${card} p-6 flex flex-col h-full`} aria-labelledby="agenda-title">
      <div className="flex items-center justify-between">
        <h2 id="agenda-title" className="text-[20px]">Agenda</h2>
        <CornerLink href="/interviews" label="Ouvrir les entretiens" />
      </div>

      <div className="mt-5 grid grid-cols-7 text-center">
        {week.map((d) => {
          const isSel = isSameDay(d, selected);
          const isWeekend = d.getDay() === 0 || d.getDay() === 6;
          return (
            <button
              key={d.toISOString()}
              type="button"
              onClick={() => setSelected(d)}
              aria-pressed={isSel}
              className={`rounded-xl py-1 ${isWeekend ? "text-[#B5B2A8]" : "text-[#6E6E6E]"} ${isSel ? "text-[#262626]" : ""}`}
            >
              <div className="text-[12px] capitalize">{format(d, "EEE", { locale: fr }).replace(".", "")}</div>
              <div className={`text-[22px] font-light ${isSel ? "text-[#262626] font-normal" : ""}`}>{format(d, "d")}</div>
            </button>
          );
        })}
      </div>

      <div className="relative mt-4 flex-1 min-h-[360px]">
        <div className="absolute left-[29px] top-3 bottom-3 border-l border-dashed border-[#262626]/30" aria-hidden />
        <ol className="space-y-3">
          {hours.map((h) => {
            const here = dayItems.filter((it) => format(parseISO(it.start), "HH") === h.slice(0, 2));
            const isNow = format(new Date(), "HH") === h.slice(0, 2) && isSameDay(selected, today);
            return (
              <li key={h} className="relative flex items-start gap-3">
                <span
                  className={`relative z-10 inline-flex h-7 w-[60px] shrink-0 items-center justify-center rounded-full text-[12px] ${
                    isNow ? "bg-[#F9D54A]" : here.length ? "bg-[#262626] text-white" : "bg-white border border-[#E3DFD3]"
                  }`}
                >
                  {h}
                </span>
                <div className="flex-1 space-y-2">
                  {here.map((it, i) => (
                    <div
                      key={it.id}
                      className={`rounded-2xl px-4 py-3 ${i === 0 ? "bg-[#262626] text-white" : "bg-white"}`}
                    >
                      <div className="text-[14px]">{it.title}</div>
                      <div className={`text-[12px] ${i === 0 ? "text-white/70" : "text-[#6E6E6E]"}`}>
                        {format(parseISO(it.start), "HH:mm")}–{format(new Date(parseISO(it.start).getTime() + it.minutes * 60000), "HH:mm")}
                        {it.kind ? `, ${it.kind}` : ""}
                      </div>
                    </div>
                  ))}
                  {!here.length && (
                    <div
                      className="h-7 rounded-xl"
                      style={{ background: "repeating-linear-gradient(-55deg, transparent 0 7px, rgba(38,38,38,.06) 7px 9px)" }}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        {!dayItems.length && (
          <p className="mt-4 text-[13px] text-[#6E6E6E]">
            Rien de prévu ce jour-là. <Link href="/interviews" className="underline underline-offset-2 text-[#262626]">Planifier un entretien</Link>
          </p>
        )}
      </div>
    </section>
  );
}

/* ── Agents table ─────────────────────────────────────────────── */

const STATUS = {
  online: { label: "En tournée", dot: "#3FA34D", bg: "#E6F4E2" },
  offline: { label: "Hors ligne", dot: "#8B8B8B", bg: "#EFEEEA" },
  inactive: { label: "Inactif", dot: "#8E6FD8", bg: "#EEE8FA" },
} as const;

function AgentsTable({ agents }: { agents: Overview["agents"] }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<number | null>(agents[1]?.id ?? null);
  const rows = agents
    .filter((a) => !q || a.name.toLowerCase().includes(q.toLowerCase()) || a.office.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 4);

  return (
    <section className={`${card} p-6`} aria-labelledby="agents-title">
      <div className="flex items-center gap-3">
        <h2 id="agents-title" className="text-[20px] mr-auto">Agents</h2>
        <label className="relative hidden sm:block">
          <span className="sr-only">Rechercher un agent</span>
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher"
            className="h-11 w-56 rounded-full bg-white border border-[#EDEAE0] pl-10 pr-4 text-[13px] outline-none focus:border-[#262626]"
          />
        </label>
        <CornerLink href="/collectors" label="Voir tous les agents" />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[12px] text-[#6E6E6E] border-b border-dashed border-[#262626]/20 [&>th]:normal-case [&>th]:tracking-normal [&>th]:whitespace-nowrap [&>th]:bg-transparent">
              <th className="hidden sm:table-cell w-8 pb-3 font-normal"><span className="sr-only">Sélection</span></th>
              <th className="pb-3 font-normal">Nom</th>
              <th className="hidden md:table-cell pb-3 font-normal">Bureau</th>
              <th className="pb-3 font-normal">Ce mois</th>
              <th className="pb-3 font-normal">Statut</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const s = STATUS[a.status];
              const on = picked === a.id;
              return (
                <tr key={a.id} className={on ? "bg-white shadow-[0_1px_0_rgba(0,0,0,0.02)]" : ""}>
                  <td className={`hidden sm:table-cell py-3 pl-1 ${on ? "rounded-l-2xl" : ""}`}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => setPicked(on ? null : a.id)}
                      aria-label={`Sélectionner ${a.name}`}
                      className="h-4 w-4 rounded border-[#C9C5B9] accent-[#262626]"
                    />
                  </td>
                  <td className="py-3">
                    <Link href={`/hr/agent/${a.id}`} className="flex items-center gap-3 hover:underline underline-offset-2">
                      <Initials name={a.name} photo={a.photo} size={32} />
                      <span className="sm:whitespace-nowrap">{a.name}</span>
                    </Link>
                  </td>
                  <td className="hidden md:table-cell py-3 text-[#4A4A4A] whitespace-nowrap">{a.office}</td>
                  <td className="py-3 tabular-nums">{money(a.month)}</td>
                  <td className={`py-3 pr-2 ${on ? "rounded-r-2xl" : ""}`}>
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] whitespace-nowrap" style={{ background: s.bg }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.dot }} aria-hidden />
                      <span className="sr-only sm:not-sr-only">{s.label}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#6E6E6E]">
                  Aucun agent ne correspond. <Link href="/collectors" className="underline underline-offset-2 text-[#262626]">Ajouter un agent</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ── Field presence (dark card) ───────────────────────────────── */

function Presence({ days, totals }: { days: Overview["days"]; totals: Overview["totals"] }) {
  const rows = Math.max(4, Math.min(6, totals.activeAgents || 4));
  const cols = days.slice(-12);
  const today = cols[cols.length - 1]?.activeAgents ?? 0;
  const yesterday = cols[cols.length - 2]?.activeAgents ?? 0;
  const idle = Math.max(0, totals.activeAgents - today);

  return (
    <section className="min-w-0 rounded-[28px] bg-[#262626] text-white p-6 flex flex-col" aria-labelledby="presence-title">
      <div className="flex items-center justify-between">
        <h2 id="presence-title" className="text-[20px]">Présence terrain</h2>
        <CornerLink href="/collector-tracking" label="Ouvrir le suivi en temps réel" dark />
      </div>
      <div className="mt-4 flex items-baseline gap-6">
        <span className="text-[40px] font-extralight leading-none tabular-nums">
          {today}
          <ArrowUpRight className="inline h-4 w-4 ml-1 text-[#F9D54A] align-top" aria-label="agents actifs aujourd'hui" />
        </span>
        <span className="text-[40px] font-extralight leading-none tabular-nums text-white/80">
          {idle}
          <ArrowDownRight className="inline h-4 w-4 ml-1 text-white/50 align-top" aria-label="agents sans don aujourd'hui" />
        </span>
      </div>
      <p className="mt-1 text-[12px] text-white/60">
        Actifs aujourd'hui, et sans don. Hier : {yesterday}.
      </p>
      <div
        className="mt-auto pt-5 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`Agents ayant collecté chaque jour, sur ${cols.length} jours`}
      >
        {Array.from({ length: rows }).map((_, r) =>
          cols.map((d, c) => {
            const level = rows - r; // bottom row = 1
            const on = d.activeAgents >= level;
            return (
              <span
                key={`${r}-${c}`}
                className="aspect-square w-full max-w-[14px] rounded-full justify-self-center"
                style={{ background: on ? YELLOW : "rgba(255,255,255,0.16)" }}
              />
            );
          }),
        )}
      </div>
    </section>
  );
}

/* ── Donations chart ──────────────────────────────────────────── */

function Marker({ xAxisMap, offset, point }: any) {
  const axis = xAxisMap && (Object.values(xAxisMap)[0] as any);
  if (!axis?.scale || !point || !offset) return null;
  const x = axis.scale(point.label);
  if (typeof x !== "number" || Number.isNaN(x)) return null;
  const text = `Carte ${Math.round(point.card)} $`;
  const w = text.length * 6.4 + 22;
  const top = 2;
  const px = Math.min(Math.max(x - w / 2, offset.left - 8), offset.left + offset.width + 26 - w);
  return (
    <g pointerEvents="none">
      <line x1={x} x2={x} y1={top + 26} y2={offset.top + offset.height} stroke={INK} strokeWidth={1} />
      <circle cx={x} cy={top + 30} r={3} fill={INK} />
      <rect x={px} y={top} width={w} height={26} rx={13} fill={INK} />
      <text x={px + w / 2} y={top + 17} textAnchor="middle" fontSize={12} fill="#fff">{text}</text>
    </g>
  );
}

function DonationsChart({ days }: { days: Overview["days"] }) {
  const data = days.map((d) => ({ ...d, label: format(parseISO(d.date), "d MMM", { locale: fr }) }));
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? data.length - 1;
  const point = data[active];

  return (
    <section className={`${card} p-6 flex flex-col`} aria-labelledby="dons-title">
      <div className="flex flex-wrap items-center gap-4">
        <h2 id="dons-title" className="text-[20px]">Dons sur 14 jours</h2>
        <div className="flex items-center gap-4 text-[13px] text-[#4A4A4A]">
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#F9D54A]" />Carte</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#262626]" />Espèces</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="inline-flex h-11 items-center gap-1 rounded-full bg-white border border-[#EDEAE0] px-4 text-[13px]">
            {format(new Date(), "MMMM yyyy", { locale: fr })}
            <ChevronDown className="h-3.5 w-3.5 opacity-60" />
          </span>
          <CornerLink href="/finance" label="Ouvrir la finance" />
        </div>
      </div>

      <div className="mt-4 h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 34, right: 30, bottom: 0, left: -12 }}
            onMouseMove={(s: any) => s?.activeTooltipIndex != null && setHovered(s.activeTooltipIndex)}
            onMouseLeave={() => setHovered(null)}
          >
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={(props: any) => {
                const isActive = props.index === active;
                if (!isActive && props.index % 2 !== (data.length - 1) % 2) return <g />;
                return (
                  <g transform={`translate(${props.x},${props.y + 12})`}>
                    {isActive && <rect x={-28} y={-12} width={56} height={24} rx={12} fill="#fff" />}
                    <text textAnchor="middle" dy={4} fontSize={12} fill={isActive ? INK : "#6E6E6E"}>
                      {props.payload.value}
                    </text>
                  </g>
                );
              }}
              height={36}
            />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6E6E6E" }} width={48} />
            <Tooltip content={() => null} cursor={false} isAnimationActive={false} />
            <Customized component={(props: any) => <Marker {...props} point={point} />} />
            <Line type="monotone" dataKey="card" stroke={YELLOW} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: YELLOW, stroke: "#fff" }} />
            <Line type="monotone" dataKey="cash" stroke={INK} strokeWidth={1.6} strokeDasharray="3 4" dot={false} activeDot={{ r: 4, fill: INK, stroke: "#fff" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {point && (
        <p className="mt-2 text-[13px] text-[#4A4A4A]" aria-live="polite">
          {format(parseISO(point.date), "EEEE d MMMM", { locale: fr })} :{" "}
          <span className="inline-flex items-center rounded-full bg-[#262626] text-white px-3 py-0.5 text-[12px]">
            Carte {money(point.card)}
          </span>{" "}
          <span className="inline-flex items-center rounded-full bg-white px-3 py-0.5 text-[12px]">Espèces {money(point.cash)}</span>
        </p>
      )}
    </section>
  );
}

/* ── Address split donut ──────────────────────────────────────── */

function CitySplit({ cities, total }: { cities: Overview["cities"]; total: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const gap = 10;
  const colors = [YELLOW, INK, "#C9C5B9", "#8E6FD8"];
  let offset = 0;
  const parts = cities.slice(0, 4).map((city, i) => {
    const frac = total ? city.count / total : 0;
    const len = Math.max(0, frac * c - gap);
    const seg = { ...city, color: colors[i], dash: `${len} ${c - len}`, offset: -offset, pct: Math.round(frac * 100) };
    offset += frac * c;
    return seg;
  });

  return (
    <section className={`${card} p-6 flex flex-col items-center`} aria-labelledby="villes-title">
      <h2 id="villes-title" className="text-[20px] self-stretch text-center">Adresses par ville</h2>
      <div className="relative mt-4">
        <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label={parts.map((p) => `${p.name} ${p.pct}%`).join(", ")}>
          <g transform="rotate(-90 90 90)">
            {parts.map((p) => (
              <circle
                key={p.name}
                cx="90"
                cy="90"
                r={r}
                fill="none"
                stroke={p.color}
                strokeWidth={p.color === INK ? 12 : 16}
                strokeDasharray={p.dash}
                strokeDashoffset={p.offset}
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[44px] font-extralight leading-none tabular-nums">{total}</span>
          <span className="text-[12px] text-[#6E6E6E]">adresses</span>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
        {parts.map((p) => (
          <li key={p.name} className="flex items-baseline gap-2">
            <span className="h-2 w-2 rounded-full self-center" style={{ background: p.color }} />
            <span className="text-[30px] font-extralight tabular-nums">{p.pct}%</span>
            <span className="text-[13px] text-[#4A4A4A]">{p.name}</span>
          </li>
        ))}
        {!parts.length && (
          <li className="text-[13px] text-[#6E6E6E]">
            Aucune adresse. <Link href="/bulk-address-management" className="underline underline-offset-2 text-[#262626]">Importer des adresses</Link>
          </li>
        )}
      </ul>
    </section>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */

const EMPTY: Overview = {
  totals: { agents: 0, activeAgents: 0, online: 0, addresses: 0, today: 0, month: 0, donationsThisMonth: 0 },
  outcome: { todo: 0, accepted: 0, refused: 0, absent: 0 },
  cities: [],
  days: [],
  agents: [],
  agenda: [],
};

const Dashboard: React.FC = () => {
  const { user } = useSimpleAuth();
  const { data, isLoading, isError, refetch } = useQuery<Overview>({
    queryKey: ["/api/overview"],
    refetchInterval: 60_000,
  });
  const o = data || EMPTY;
  const firstName = useMemo(() => {
    const n = (user as any)?.full_name || (user as any)?.username || "";
    return n.split(/\s+/)[0] || "";
  }, [user]);

  return (
    <Layout>
      <div className={isLoading ? "opacity-60 transition-opacity" : "transition-opacity"} aria-busy={isLoading}>
        <section className="pt-6 pb-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
          <div className="min-w-0">
            <h1 className="text-[44px] sm:text-[52px] font-light leading-[1.05] tracking-tight">
              Bonjour {firstName}
            </h1>
            <div className="mt-6 max-w-[620px]">
              <OutcomeBars outcome={o.outcome} />
            </div>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            <BigStat icon={<Users className="h-3.5 w-3.5" />} value={String(o.totals.activeAgents)} label="Agents" />
            <BigStat icon={<HandCoins className="h-3.5 w-3.5" />} value={money(o.totals.month).replace(/\s?\$/, "")} label="Dons $ ce mois" />
            <BigStat icon={<Home className="h-3.5 w-3.5" />} value={String(o.totals.addresses)} label="Adresses" />
          </div>
        </section>

        {isError && (
          <div className="mb-4 rounded-2xl bg-white/80 border border-white px-5 py-4 text-[14px] flex items-center gap-4">
            <span>Les chiffres n'ont pas pu être chargés. Vérifiez la connexion puis réessayez.</span>
            <button type="button" onClick={() => refetch()} className="ml-auto rounded-full bg-[#262626] text-white px-4 h-9 text-[13px]">
              Réessayer
            </button>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,1.6fr)_minmax(260px,0.9fr)]">
          <div className="lg:row-span-2 flex min-w-0">
            <div className="flex-1 min-w-0 flex flex-col"><Agenda items={o.agenda} /></div>
          </div>
          <AgentsTable agents={o.agents} />
          <Presence days={o.days} totals={o.totals} />
          <DonationsChart days={o.days} />
          <CitySplit cities={o.cities} total={o.totals.addresses} />
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
