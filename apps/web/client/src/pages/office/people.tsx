import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Initials } from "@/components/layout";
import { apiRequest } from "@/lib/queryClient";
import { Chips, ErrorBar, PageHead, SearchBox, Sheet, Stat, downloadCsv, errText, field, primaryBtn, ghostBtn } from "@/components/office/kit";

type Person = {
  id: number; name: string; email: string | null; phone: string | null; photo: string | null;
  role: string; status: string; levelId: number | null; reportsTo: number | null; team: string | null;
  department: string | null; startDate: string | null; bureauId: number | null;
  collector: { id: number; companyId: number | null; status: string; onboarding: string | null; trained: boolean } | null;
};
type Level = { id: number; key: string; name: string; rank: number };
type Training = { id: number; user_id: number; course_name: string; course_type: string; status: string; progress_percent: number; is_onboarding: boolean; start_date: string | null; completed_at: string | null };
type Data = {
  people: Person[]; levels: Level[]; bureaus: { id: number; name: string; city: string | null }[];
  companies: { id: number; name: string; color: string; active: boolean }[]; training: Training[];
  candidates: { id: number; pipeline_stage: string | null; status: string | null; applied_at: string | null }[];
};
type Tab = "overview" | "training" | "assignments" | "org" | "roles";

const TABS: { key: Tab; label: string; href: string }[] = [
  { key: "overview", label: "Vue d'ensemble", href: "/hr" },
  { key: "training", label: "Formation", href: "/hr/training" },
  { key: "assignments", label: "Affectations", href: "/hr/assignments" },
  { key: "org", label: "Organigramme", href: "/organigram" },
  { key: "roles", label: "Rôles & niveaux", href: "/hr/roles" },
];
const ROLE: Record<string, string> = { admin: "Administrateur", manager: "Responsable", supervisor: "Superviseur", collector: "Agent" };
const ROLE_NOTE: Record<string, string> = {
  admin: "Tout le bureau, y compris les accès des autres.",
  manager: "Bureau complet : agents, adresses, finance, recrutement.",
  supervisor: "Bureau complet, sans changer les accès.",
  collector: "Application mobile uniquement : tournée, visites, encaissements.",
};
const TSTATUS: Record<string, string> = { not_started: "À commencer", in_progress: "En cours", completed: "Terminée" };
const date = (d: string | null) => (d ? new Date(d).toLocaleDateString("fr-CA", { day: "numeric", month: "short", year: "numeric" }) : "—");

function usePeople() {
  return useQuery<Data>({ queryKey: ["/api/people"] });
}
function useSave() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: async ({ method, url, body }: { method: string; url: string; body?: unknown }) => (await apiRequest(method, url, body)).json(),
    onSuccess: () => { setError(null); qc.invalidateQueries({ queryKey: ["/api/people"] }); qc.invalidateQueries({ queryKey: ["/api/team/agents"] }); },
    onError: (e) => setError(errText(e)),
  });
  return { save: m.mutate, saving: m.isPending, error, clear: () => setError(null) };
}

export default function PeoplePage({ tab }: { tab: Tab }) {
  const { data, isLoading, isError } = usePeople();
  const titles: Record<Tab, [string, string]> = {
    overview: ["Ressources humaines", "Votre équipe, sa formation et son recrutement en un coup d'œil."],
    training: ["Formation", "Qui est formé, qui est en cours, et ce qu'il reste à faire."],
    assignments: ["Affectations", "Pour quelle entreprise chaque agent fait du porte-à-porte."],
    org: ["Organigramme", "Qui rend compte à qui. Cliquez une personne pour changer son responsable."],
    roles: ["Rôles & niveaux", "Le niveau hiérarchique et l'accès de chaque personne."],
  };
  return (
    <div className="pt-2 pb-16">
      <PageHead title={titles[tab][0]} sub={titles[tab][1]} />
      <nav className="mb-7 mt-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <Link key={t.key} href={t.href} className={`whitespace-nowrap rounded-full px-4 py-2 text-[14px] ${t.key === tab ? "bg-[#262626] text-white" : "bg-white/70 text-[#262626] hover:bg-white"}`}>{t.label}</Link>
        ))}
      </nav>
      {isLoading && <p className="py-20 text-center text-[#6E6E6E]">Chargement…</p>}
      {isError && <p className="py-20 text-center text-[#6E6E6E]">Impossible de charger l'équipe. Rechargez la page.</p>}
      {data && tab === "overview" && <Overview d={data} />}
      {data && tab === "training" && <TrainingTab d={data} />}
      {data && tab === "assignments" && <Assignments d={data} />}
      {data && tab === "org" && <OrgChart d={data} />}
      {data && tab === "roles" && <Roles d={data} />}
    </div>
  );
}

/* ---------- Vue d'ensemble ---------- */
function Overview({ d }: { d: Data }) {
  const active = d.people.filter((p) => p.status === "active");
  const agents = active.filter((p) => p.collector);
  const inTraining = d.training.filter((t) => t.status !== "completed");
  const openCand = d.candidates.filter((c) => !["hired", "rejected", "embauché", "refusé"].includes(String(c.pipeline_stage || c.status || "").toLowerCase()));
  const recent = [...active].sort((a, b) => String(b.startDate).localeCompare(String(a.startDate))).slice(0, 5);
  const byLevel = d.levels.map((l) => ({ ...l, n: active.filter((p) => p.levelId === l.id).length }));
  const noLevel = active.filter((p) => !p.levelId).length;
  const links = [
    { href: "/hr/recruitment", t: "Recrutement", s: `${openCand.length} candidat${openCand.length > 1 ? "s" : ""} en cours` },
    { href: "/hr/training", t: "Formation", s: `${inTraining.length} formation${inTraining.length > 1 ? "s" : ""} à terminer` },
    { href: "/hr/assignments", t: "Affectations", s: `${agents.filter((a) => !a.collector?.companyId).length} agent(s) sans entreprise` },
    { href: "/organigram", t: "Organigramme", s: `${active.filter((p) => !p.reportsTo && p.role === "collector").length} agent(s) sans responsable` },
    { href: "/hr/roles", t: "Rôles & niveaux", s: noLevel ? `${noLevel} personne(s) sans niveau` : "Tout le monde a un niveau" },
    { href: "/collectors", t: "Agents", s: `${agents.length} agent(s) actif(s)` },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat dark label="Personnes actives" value={active.length} note={`${d.people.length - active.length} inactive(s)`} />
        <Stat label="Agents terrain" value={agents.length} note={`${agents.filter((a) => a.collector?.trained).length} formé(s)`} />
        <Stat label="Formations en cours" value={inTraining.length} />
        <Stat label="Candidats en cours" value={openCand.length} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-[28px] bg-white/70 p-6">
          <h2 className="mb-4 text-[18px] text-[#262626]">Dernières arrivées</h2>
          {recent.map((p) => (
            <div key={p.id} className="flex items-center gap-3 border-t border-[#EDEAE0] py-3 first:border-0">
              <Initials name={p.name} photo={p.photo} />
              <div className="min-w-0 flex-1"><div className="truncate text-[15px]">{p.name}</div><div className="text-[13px] text-[#6E6E6E]">{ROLE[p.role] || p.role}{p.team ? ` · ${p.team}` : ""}</div></div>
              <div className="text-[13px] text-[#6E6E6E]">{date(p.startDate)}</div>
            </div>
          ))}
        </section>
        <section className="rounded-[28px] bg-white/70 p-6">
          <h2 className="mb-4 text-[18px] text-[#262626]">Par niveau</h2>
          {byLevel.map((l) => (
            <div key={l.id} className="mb-3">
              <div className="mb-1 flex justify-between text-[14px]"><span>{l.name}</span><span className="text-[#6E6E6E]">{l.n}</span></div>
              <div className="h-2 rounded-full bg-[#EDEAE0]"><div className="h-2 rounded-full bg-[#F9D54A]" style={{ width: `${active.length ? (l.n / active.length) * 100 : 0}%` }} /></div>
            </div>
          ))}
          {noLevel > 0 && <p className="mt-2 text-[13px] text-[#6E6E6E]">{noLevel} sans niveau</p>}
        </section>
      </div>
      <h2 className="mb-4 mt-10 text-[20px] text-[#262626]">Accès rapide</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="block rounded-[24px] bg-white/70 p-5 transition-colors hover:bg-white">
              <div className="text-[16px] text-[#262626]">{l.t}</div><div className="text-[14px] text-[#6E6E6E]">{l.s}</div>
            </Link>
        ))}
      </div>
    </>
  );
}

/* ---------- Formation ---------- */
function TrainingTab({ d }: { d: Data }) {
  const { save, saving, error, clear } = useSave();
  const [filter, setFilter] = useState<"all" | "not_started" | "in_progress" | "completed">("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ userId: "", courseName: "Formation porte-à-porte", onboarding: true });
  const nameOf = useMemo(() => new Map(d.people.map((p) => [p.id, p])), [d.people]);
  const rows = d.training.filter((t) => (filter === "all" || t.status === filter) && (!q || (nameOf.get(t.user_id)?.name || "").toLowerCase().includes(q.toLowerCase()) || t.course_name.toLowerCase().includes(q.toLowerCase())));
  const count = (s: string) => d.training.filter((t) => t.status === s).length;
  return (
    <>
      <ErrorBar message={error} onClose={clear} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Chips value={filter} onChange={setFilter} items={[
          { key: "all", label: "Toutes", count: d.training.length },
          { key: "not_started", label: "À commencer", count: count("not_started") },
          { key: "in_progress", label: "En cours", count: count("in_progress") },
          { key: "completed", label: "Terminées", count: count("completed") },
        ]} />
        <div className="ml-auto flex gap-2">
          <SearchBox value={q} onChange={setQ} />
          <button className={ghostBtn} onClick={() => downloadCsv("formations.csv", [["Personne", "Formation", "Statut", "Progression", "Début"], ...rows.map((t) => [nameOf.get(t.user_id)?.name, t.course_name, TSTATUS[t.status] || t.status, t.progress_percent, t.start_date])])}>Exporter</button>
          <button className={primaryBtn} onClick={() => setAdding(true)}>Inscrire</button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-[28px] bg-white/70">
        <table className="w-full text-left text-[14px]">
          <thead><tr className="text-[#6E6E6E]"><th>Personne</th><th>Formation</th><th>Progression</th><th>Statut</th><th>Début</th><th /></tr></thead>
          <tbody>
            {rows.map((t) => {
              const p = nameOf.get(t.user_id);
              return (
                <tr key={t.id} className="border-t border-[#EDEAE0]">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><Initials name={p?.name || "?"} photo={p?.photo} size={32} />{p?.name || `#${t.user_id}`}</div></td>
                  <td className="px-4 py-3">{t.course_name}{t.is_onboarding && <span className="ml-2 rounded-full bg-[#FBEFB8] px-2 py-0.5 text-[12px]">Intégration</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input type="range" min={0} max={100} step={5} defaultValue={t.progress_percent} aria-label="Progression"
                        onMouseUp={(e) => save({ method: "PATCH", url: `/api/training/${t.id}`, body: { progress: Number((e.target as HTMLInputElement).value) } })}
                        onKeyUp={(e) => save({ method: "PATCH", url: `/api/training/${t.id}`, body: { progress: Number((e.target as HTMLInputElement).value) } })}
                        className="w-28 accent-[#262626]" />
                      <span className="w-10 text-[#6E6E6E]">{t.progress_percent} %</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select className="rounded-full border border-[#EDEAE0] bg-white px-3 py-1.5" value={t.status} disabled={saving}
                      onChange={(e) => save({ method: "PATCH", url: `/api/training/${t.id}`, body: { status: e.target.value } })}>
                      {Object.entries(TSTATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-[#6E6E6E]">{date(t.start_date)}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-[13px] text-[#6E6E6E] hover:text-[#262626]" onClick={() => { if (confirm("Retirer cette formation ?")) save({ method: "DELETE", url: `/api/training/${t.id}` }); }}>Retirer</button>
                  </td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-[#6E6E6E]">Aucune formation ici. Inscrivez une personne pour commencer.</td></tr>}
          </tbody>
        </table>
      </div>
      {adding && (
        <Sheet title="Inscrire à une formation" onClose={() => setAdding(false)}>
          <label className="mb-1 block text-[13px] text-[#6E6E6E]">Personne</label>
          <select className={field} value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
            <option value="">Choisir…</option>
            {d.people.filter((p) => p.status === "active").map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <label className="mb-1 mt-4 block text-[13px] text-[#6E6E6E]">Formation</label>
          <input className={field} value={form.courseName} onChange={(e) => setForm({ ...form, courseName: e.target.value })} />
          <label className="mt-4 flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={form.onboarding} onChange={(e) => setForm({ ...form, onboarding: e.target.checked })} className="accent-[#262626]" />
            Formation d'intégration (une fois terminée, l'agent est marqué « formé »)
          </label>
          <button className={`${primaryBtn} mt-6 w-full`} disabled={!form.userId || !form.courseName.trim() || saving}
            onClick={() => { save({ method: "POST", url: `/api/people/${form.userId}/training`, body: form }); setAdding(false); }}>Inscrire</button>
        </Sheet>
      )}
    </>
  );
}

/* ---------- Affectations ---------- */
function Assignments({ d }: { d: Data }) {
  const { save, saving, error, clear } = useSave();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const agents = d.people.filter((p) => p.collector && p.status === "active");
  const rows = agents.filter((p) => (filter === "all" || (filter === "none" ? !p.collector?.companyId : String(p.collector?.companyId) === filter)) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const companyItems = [
    { key: "all", label: "Tous", count: agents.length },
    ...d.companies.map((c) => ({ key: String(c.id), label: c.name, count: agents.filter((a) => a.collector?.companyId === c.id).length })),
    { key: "none", label: "Sans entreprise", count: agents.filter((a) => !a.collector?.companyId).length },
  ];
  return (
    <>
      <ErrorBar message={error} onClose={clear} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {d.companies.slice(0, 4).map((c) => (
          <div key={c.id} className="rounded-[24px] bg-white/70 p-5">
            <div className="flex items-center gap-2 text-[14px] text-[#6E6E6E]"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.name}</div>
            <div className="mt-1 text-[36px] font-extralight text-[#262626]">{agents.filter((a) => a.collector?.companyId === c.id).length}</div>
          </div>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Chips value={filter} onChange={setFilter} items={companyItems} />
        <div className="ml-auto"><SearchBox value={q} onChange={setQ} /></div>
      </div>
      <div className="overflow-x-auto rounded-[28px] bg-white/70">
        <table className="w-full text-left text-[14px]">
          <thead><tr className="text-[#6E6E6E]"><th>Agent</th><th>Bureau</th><th>Équipe</th><th>Entreprise</th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-[#EDEAE0]">
                <td className="px-4 py-3"><div className="flex items-center gap-3"><Initials name={p.name} photo={p.photo} size={32} />{p.name}</div></td>
                <td className="px-4 py-3 text-[#6E6E6E]">{d.bureaus.find((b) => b.id === p.bureauId)?.name || "—"}</td>
                <td className="px-4 py-3 text-[#6E6E6E]">{p.team || "—"}</td>
                <td className="px-4 py-3">
                  <select className="rounded-full border border-[#EDEAE0] bg-white px-3 py-1.5" disabled={saving} value={p.collector?.companyId ?? ""}
                    onChange={(e) => save({ method: "PATCH", url: `/api/team/agents/${p.collector!.id}`, body: { companyId: e.target.value ? Number(e.target.value) : null } })}>
                    <option value="">Aucune</option>
                    {d.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={4} className="px-4 py-12 text-center text-[#6E6E6E]">Aucun agent ici.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-[#6E6E6E]">Le changement s'applique tout de suite : l'agent voit les adresses et les produits de sa nouvelle entreprise à sa prochaine ouverture de l'application.</p>
    </>
  );
}

/* ---------- Organigramme ---------- */
function OrgChart({ d }: { d: Data }) {
  const { save, saving, error, clear } = useSave();
  const [editing, setEditing] = useState<Person | null>(null);
  const [form, setForm] = useState({ reportsTo: "", team: "" });
  const active = d.people.filter((p) => p.status === "active");
  const ids = new Set(active.map((p) => p.id));
  const kids = (id: number | null) => active.filter((p) => (id === null ? !p.reportsTo || !ids.has(p.reportsTo) : p.reportsTo === id))
    .sort((a, b) => (d.levels.find((l) => l.id === a.levelId)?.rank ?? 9) - (d.levels.find((l) => l.id === b.levelId)?.rank ?? 9) || a.name.localeCompare(b.name));
  const top = kids(null);
  // Only the top of the hierarchy starts a tree; anyone else without a manager is listed apart.
  const isHead = (p: Person) => p.role === "admin" || (d.levels.find((l) => l.id === p.levelId)?.rank ?? 9) <= 2;
  const roots = top.filter(isHead).length ? top.filter(isHead) : top;
  const loose = top.filter((p) => !roots.includes(p));
  const open = (p: Person) => { setEditing(p); setForm({ reportsTo: p.reportsTo ? String(p.reportsTo) : "", team: p.team || "" }); };
  // Never let someone report to one of their own reports.
  const below = (id: number): Set<number> => { const s = new Set<number>(); const walk = (x: number) => kids(x).forEach((k) => { if (!s.has(k.id)) { s.add(k.id); walk(k.id); } }); walk(id); return s; };
  const Node = ({ p, depth }: { p: Person; depth: number }) => {
    const ch = kids(p.id);
    const lvl = d.levels.find((l) => l.id === p.levelId);
    return (
      <li className="relative">
        <button onClick={() => open(p)} className={`flex w-full max-w-[420px] items-center gap-3 rounded-[20px] p-3 text-left transition-colors ${depth === 0 ? "bg-[#262626] text-white" : "bg-white/80 hover:bg-white"}`}>
          <Initials name={p.name} photo={p.photo} size={36} />
          <div className="min-w-0 flex-1"><div className="truncate text-[15px]">{p.name}</div><div className={`text-[13px] ${depth === 0 ? "text-white/60" : "text-[#6E6E6E]"}`}>{lvl?.name || ROLE[p.role]}{p.team ? ` · ${p.team}` : ""}</div></div>
          {ch.length > 0 && <span className={`rounded-full px-2 py-0.5 text-[12px] ${depth === 0 ? "bg-[#F9D54A] text-[#262626]" : "bg-[#FBEFB8]"}`}>{ch.length}</span>}
        </button>
        {ch.length > 0 && (
          <ul className="ml-6 mt-2 space-y-2 border-l-2 border-[#EDEAE0] pl-6">
            {ch.map((k) => <Node key={k.id} p={k} depth={depth + 1} />)}
          </ul>
        )}
      </li>
    );
  };
  const blocked = editing ? below(editing.id) : new Set<number>();
  return (
    <>
      <ErrorBar message={error} onClose={clear} />
      <div className="rounded-[28px] bg-white/50 p-6">
        <ul className="space-y-3">{roots.map((p) => <Node key={p.id} p={p} depth={0} />)}</ul>
      </div>
      {loose.length > 0 && (
        <section className="mt-6 rounded-[28px] bg-white/50 p-6">
          <h2 className="text-[18px] text-[#262626]">Sans responsable</h2>
          <p className="mb-4 text-[14px] text-[#6E6E6E]">Cliquez une personne pour lui choisir un responsable.</p>
          <ul className="grid gap-2 md:grid-cols-2">{loose.map((p) => <Node key={p.id} p={p} depth={1} />)}</ul>
        </section>
      )}
      {editing && (
        <Sheet title={editing.name} sub={ROLE[editing.role] || editing.role} onClose={() => setEditing(null)}>
          <label className="mb-1 block text-[13px] text-[#6E6E6E]">Rend compte à</label>
          <select className={field} value={form.reportsTo} onChange={(e) => setForm({ ...form, reportsTo: e.target.value })}>
            <option value="">Personne (en haut de l'organigramme)</option>
            {active.filter((p) => p.id !== editing.id && !blocked.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <label className="mb-1 mt-4 block text-[13px] text-[#6E6E6E]">Équipe</label>
          <input className={field} value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} placeholder="Ex. Équipe 1" />
          <button className={`${primaryBtn} mt-6 w-full`} disabled={saving}
            onClick={() => { save({ method: "PATCH", url: `/api/people/${editing.id}`, body: { reportsTo: form.reportsTo ? Number(form.reportsTo) : null, team: form.team } }); setEditing(null); }}>Enregistrer</button>
        </Sheet>
      )}
    </>
  );
}

/* ---------- Rôles & niveaux ---------- */
function Roles({ d }: { d: Data }) {
  const { save, saving, error, clear } = useSave();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const rows = d.people.filter((p) => (filter === "all" || p.role === filter) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const roleItems = [{ key: "all", label: "Tous", count: d.people.length }, ...Object.keys(ROLE).map((r) => ({ key: r, label: ROLE[r], count: d.people.filter((p) => p.role === r).length }))];
  return (
    <>
      <ErrorBar message={error} onClose={clear} />
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Object.keys(ROLE).map((r) => (
          <div key={r} className="rounded-[24px] bg-white/70 p-5">
            <div className="flex items-baseline justify-between"><span className="text-[16px] text-[#262626]">{ROLE[r]}</span><span className="text-[28px] font-extralight">{d.people.filter((p) => p.role === r).length}</span></div>
            <p className="mt-1 text-[13px] text-[#6E6E6E]">{ROLE_NOTE[r]}</p>
          </div>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Chips value={filter} onChange={setFilter} items={roleItems} />
        <div className="ml-auto"><SearchBox value={q} onChange={setQ} /></div>
      </div>
      <div className="overflow-x-auto rounded-[28px] bg-white/70">
        <table className="w-full text-left text-[14px]">
          <thead><tr className="text-[#6E6E6E]"><th>Personne</th><th>Niveau</th><th>Accès</th><th>Compte</th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-[#EDEAE0]">
                <td className="px-4 py-3"><div className="flex items-center gap-3"><Initials name={p.name} photo={p.photo} size={32} /><div><div>{p.name}</div><div className="text-[12px] text-[#6E6E6E]">{p.email || "—"}</div></div></div></td>
                <td className="px-4 py-3">
                  <select className="rounded-full border border-[#EDEAE0] bg-white px-3 py-1.5" disabled={saving} value={p.levelId ?? ""}
                    onChange={(e) => save({ method: "PATCH", url: `/api/people/${p.id}`, body: { levelId: e.target.value ? Number(e.target.value) : null } })}>
                    <option value="">—</option>
                    {d.levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select className="rounded-full border border-[#EDEAE0] bg-white px-3 py-1.5" disabled={saving} value={p.role}
                    onChange={(e) => { if (confirm(`Changer l'accès de ${p.name} en « ${ROLE[e.target.value]} » ?`)) save({ method: "PATCH", url: `/api/people/${p.id}`, body: { role: e.target.value } }); }}>
                    {Object.keys(ROLE).map((r) => <option key={r} value={r}>{ROLE[r]}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button className={`rounded-full px-3 py-1.5 text-[13px] ${p.status === "active" ? "bg-[#E7F5EE] text-[#1E7A4F]" : "bg-[#EDEAE0] text-[#6E6E6E]"}`} disabled={saving}
                    onClick={() => { const next = p.status === "active" ? "inactive" : "active"; if (confirm(next === "inactive" ? `Désactiver le compte de ${p.name} ? Il ne pourra plus se connecter au bureau.` : `Réactiver le compte de ${p.name} ?`)) save({ method: "PATCH", url: `/api/people/${p.id}`, body: { status: next } }); }}>
                    {p.status === "active" ? "Actif" : "Inactif"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-[#6E6E6E]">Seul un administrateur peut changer un accès. Personne ne peut changer son propre accès ni désactiver son propre compte.</p>
    </>
  );
}
