import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Mail, Phone, MapPin } from "lucide-react";
import { Initials } from "@/components/layout";
import { apiRequest } from "@/lib/queryClient";
import { Chips, ErrorBar, PageHead, SearchBox, Sheet, Stat, downloadCsv, errText, field, money } from "@/components/office/kit";

type State = "field" | "duty" | "break" | "off";
type Agent = {
  id: number; name: string; photo: string | null; email: string | null; phone: string | null;
  office: string | null; bureauId: number | null; company: { id: number; name: string; color: string } | null;
  status: string; state: State; lastSeen: string | null; battery: number | null;
  today: number; week: number; month: number; pending: number; total: number; doors30: number; yesRate: number | null; since: string;
};
type Data = { agents: Agent[]; bureaus: { id: number; name: string }[]; companies: { id: number; name: string; color: string }[] };
type Filter = "all" | "field" | "break" | "off" | "inactive";

const STATE: Record<State, { label: string; dot: string }> = {
  field: { label: "Sur le terrain", dot: "bg-[#22A06B]" },
  duty: { label: "En service", dot: "bg-[#F9D54A]" },
  break: { label: "En pause", dot: "bg-[#F5B041]" },
  off: { label: "Hors service", dot: "bg-[#B5B2A8]" },
};
const pct = (x: number | null) => (x == null ? "—" : `${Math.round(x * 100)} %`);
const since = (iso: string | null) => {
  if (!iso) return "jamais vu";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 2) return "à l’instant";
  if (m < 60) return `il y a ${m} min`;
  if (m < 1440) return `il y a ${Math.round(m / 60)} h`;
  return `il y a ${Math.round(m / 1440)} j`;
};

export default function AgentsPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery<Data>({ queryKey: ["/api/team/agents"], refetchInterval: 30000 });
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [company, setCompany] = useState<string>("all");
  const [openId, setOpenId] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const agents = data?.agents || [];
  const isInactive = (a: Agent) => a.status !== "active";
  const count = (f: Filter) => agents.filter((a) => match(a, f)).length;
  function match(a: Agent, f: Filter) {
    if (f === "inactive") return isInactive(a);
    if (isInactive(a)) return f === "all" ? true : false;
    if (f === "field") return a.state === "field" || a.state === "duty";
    if (f === "break") return a.state === "break";
    if (f === "off") return a.state === "off";
    return true;
  }
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return agents
      .filter((a) => match(a, filter))
      .filter((a) => company === "all" || String(a.company?.id ?? "none") === company)
      .filter((a) => !s || `${a.name} ${a.office || ""} ${a.company?.name || ""}`.toLowerCase().includes(s))
      .sort((a, b) => Number(isInactive(a)) - Number(isInactive(b)) || b.month - a.month);
  }, [agents, filter, company, q]);
  const open = agents.find((a) => a.id === openId) || null;
  const totals = useMemo(() => ({
    today: list.reduce((s, a) => s + a.today, 0),
    month: list.reduce((s, a) => s + a.month, 0),
    pending: list.reduce((s, a) => s + a.pending, 0),
  }), [list]);

  const save = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: unknown }) => (await apiRequest("PATCH", `/api/team/agents/${id}`, body)).json(),
    onSuccess: () => { setErr(null); qc.invalidateQueries({ queryKey: ["/api/team/agents"] }); qc.invalidateQueries({ queryKey: ["/api/companies"] }); },
    onError: (e) => setErr(errText(e)),
  });

  const exportCsv = () => downloadCsv("agents.csv", [
    ["Agent", "Bureau", "Entreprise", "État", "Aujourd'hui", "7 jours", "Ce mois", "En attente", "Portes (30 j)", "Taux de oui", "Email", "Téléphone"],
    ...list.map((a) => [a.name, a.office, a.company?.name, isInactive(a) ? "Inactif" : STATE[a.state].label, a.today, a.week, a.month, a.pending, a.doors30, a.yesRate == null ? "" : Math.round(a.yesRate * 100) + " %", a.email, a.phone]),
  ]);

  const onField = agents.filter((a) => !isInactive(a) && a.state === "field").length;
  return (
    <div className="pt-2">
      <PageHead title="Agents" sub={isLoading ? "Chargement…" : `${agents.filter((a) => !isInactive(a)).length} agents actifs, dont ${onField} sur le terrain en ce moment.`}>
        <SearchBox value={q} onChange={setQ} label="Rechercher un agent" />
        <button onClick={exportCsv} disabled={!list.length} className="h-12 rounded-full bg-white px-5 text-[#262626] disabled:opacity-40">Exporter</button>
      </PageHead>
      <ErrorBar message={err} onClose={() => setErr(null)} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Chips value={filter} onChange={setFilter} items={[
          { key: "all", label: "Tous", count: agents.length },
          { key: "field", label: "En service", count: count("field") },
          { key: "break", label: "En pause", count: count("break") },
          { key: "off", label: "Hors service", count: count("off") },
          { key: "inactive", label: "Inactifs", count: count("inactive") },
        ]} />
        <select aria-label="Entreprise" value={company} onChange={(e) => setCompany(e.target.value)} className="h-10 rounded-full bg-white/70 px-4 text-[14px] outline-none">
          <option value="all">Toutes les entreprises</option>
          {(data?.companies || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value="none">Sans entreprise</option>
        </select>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Encaissé aujourd’hui" value={money(totals.today)} dark />
        <Stat label="Encaissé ce mois" value={money(totals.month)} />
        <Stat label="Virements en attente" value={money(totals.pending)} note={totals.pending ? <Link href="/finance" className="underline underline-offset-2">Voir dans Finance</Link> : null} />
      </div>

      {isError ? <p className="mt-10 text-red-700">Impossible de charger les agents.</p> : (
        <div className="mt-5 overflow-x-auto rounded-[28px] bg-white/70">
          <table className="w-full min-w-[920px] text-left">
            <thead>
              <tr className="text-[13px] text-[#6E6E6E]">
                <th className="px-5 py-4 font-normal">Agent</th>
                <th className="px-3 py-4 font-normal">Entreprise</th>
                <th className="px-3 py-4 font-normal">État</th>
                <th className="px-3 py-4 font-normal text-right">Aujourd’hui</th>
                <th className="px-3 py-4 font-normal text-right">7 jours</th>
                <th className="px-3 py-4 font-normal text-right">Ce mois</th>
                <th className="px-3 py-4 font-normal text-right">Portes, 30 j</th>
                <th className="px-5 py-4 font-normal text-right">Disent oui</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => {
                const st = STATE[a.state];
                return (
                  <tr key={a.id} onClick={() => setOpenId(a.id)} className={`cursor-pointer border-t border-[#EDEAE0] hover:bg-white ${isInactive(a) ? "opacity-55" : ""}`}>
                    <td className="px-5 py-3">
                      <button className="flex items-center gap-3 text-left" onClick={(e) => { e.stopPropagation(); setOpenId(a.id); }}>
                        <Initials name={a.name} photo={a.photo} size={38} />
                        <span>
                          <span className="block text-[15px] text-[#262626]">{a.name}</span>
                          <span className="block text-[12px] text-[#6E6E6E]">{a.office || "Sans bureau"}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-3 text-[14px]">
                      {a.company ? <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: a.company.color }} />{a.company.name}</span> : <span className="text-[#6E6E6E]">Aucune</span>}
                    </td>
                    <td className="px-3 py-3 text-[14px]">
                      {isInactive(a) ? <span className="text-[#6E6E6E]">Inactif</span> : (
                        <span className="inline-flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${st.dot}`} />{st.label}</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{money(a.today)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{money(a.week)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-[#262626]">{money(a.month)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{a.doors30}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{pct(a.yesRate)}</td>
                  </tr>
                );
              })}
              {!isLoading && !list.length && (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-[#6E6E6E]">Aucun agent ne correspond à ces filtres.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {open && data && <AgentSheet a={open} data={data} busy={save.isPending} onClose={() => setOpenId(null)} onSave={(body) => save.mutate({ id: open.id, body })} />}
    </div>
  );
}

function AgentSheet({ a, data, busy, onClose, onSave }: { a: Agent; data: Data; busy: boolean; onClose: () => void; onSave: (b: any) => void }) {
  const active = a.status === "active";
  const st = STATE[a.state];
  return (
    <Sheet title={a.name} sub={`${active ? st.label : "Inactif"}, vu ${since(a.lastSeen)}${a.battery != null ? `, batterie ${Math.round(a.battery * 100)} %` : ""}`} onClose={onClose}>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Stat label="Aujourd’hui" value={money(a.today)} dark />
        <Stat label="Ce mois" value={money(a.month)} />
        <Stat label="Portes, 30 jours" value={a.doors30} note={a.yesRate != null ? `${pct(a.yesRate)} disent oui` : undefined} />
        <Stat label="Total encaissé" value={money(a.total)} note={a.pending ? `${money(a.pending)} en attente` : undefined} />
      </div>

      <div className="mt-3 grid gap-2">
        {a.phone && <a href={`tel:${a.phone}`} className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><Phone className="h-4 w-4" />{a.phone}</a>}
        {a.email && <a href={`mailto:${a.email}`} className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><Mail className="h-4 w-4" />{a.email}</a>}
        <Link href="/live" className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><MapPin className="h-4 w-4" />Voir sur la carte en direct</Link>
      </div>

      <div className="mt-6 space-y-3">
        <label className="block">
          <span className="text-[13px] text-[#6E6E6E]">Entreprise : l’app de l’agent s’adapte à ce qu’elle vend</span>
          <select className={`${field} mt-1`} value={a.company?.id ?? ""} disabled={busy} onChange={(e) => onSave({ companyId: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Aucune</option>
            {data.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[13px] text-[#6E6E6E]">Bureau</span>
          <select className={`${field} mt-1`} value={a.bureauId ?? ""} disabled={busy} onChange={(e) => onSave({ bureauId: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Sans bureau</option>
            {data.bureaus.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-6 rounded-[22px] bg-white p-5">
        <div className="text-[15px] text-[#262626]">{active ? "Compte actif" : "Compte inactif"}</div>
        <p className="mt-1 text-[13px] text-[#6E6E6E]">{active ? "Un agent inactif n’apparaît plus dans les classements ni sur la carte. Ses résultats sont conservés." : "Réactivez l’agent pour qu’il réapparaisse dans l’équipe."}</p>
        <button disabled={busy} onClick={() => onSave({ status: active ? "inactive" : "active" })}
          className={`mt-3 h-11 rounded-full px-5 disabled:opacity-40 ${active ? "border border-[#262626]/20 text-[#262626]" : "bg-[#262626] text-white"}`}>
          {active ? "Désactiver l’agent" : "Réactiver l’agent"}
        </button>
      </div>
    </Sheet>
  );
}
