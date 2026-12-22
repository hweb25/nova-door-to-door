import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, X, Check, Search, HeartHandshake, ShoppingBag, FileSignature, CalendarClock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Initials } from "@/components/layout";

type Kind = "donation" | "sale" | "subscription" | "lead";
type Product = { id: number; company_id: number; name: string; description: string | null; price: number; unit: string; active: boolean; sort: number };
type Company = {
  id: number; name: string; kind: Kind; color: string; commission_rate: number; daily_goal: number; active: boolean;
  products: Product[]; agentCount: number; todayCount: number; todayAmount: number;
};
type Agent = { id: number; name: string; photo: string | null; companyId: number | null; onTour: boolean; status: string };

const KIND: Record<Kind, { label: string; what: string; result: string; icon: any; goal: string; productsLabel: string; priced: boolean }> = {
  donation: { label: "Dons", what: "L’agent saisit un montant et un mode de paiement.", result: "dons", icon: HeartHandshake, goal: "$ par jour", productsLabel: "Campagnes (facultatif)", priced: false },
  sale: { label: "Vente de produits", what: "L’agent compose un panier avec les produits ci-dessous ; le total est calculé.", result: "ventes", icon: ShoppingBag, goal: "$ par jour", productsLabel: "Produits", priced: true },
  subscription: { label: "Abonnements", what: "L’agent choisit un forfait et saisit les coordonnées du client.", result: "inscriptions", icon: FileSignature, goal: "inscriptions par jour", productsLabel: "Forfaits mensuels", priced: true },
  lead: { label: "Prise de rendez-vous", what: "L’agent note l’intérêt du client et fixe un rendez-vous.", result: "rendez-vous", icon: CalendarClock, goal: "rendez-vous par jour", productsLabel: "Offres proposées", priced: false },
};
const SWATCHES = ["#F9D54A", "#F5B041", "#82C99B", "#7FB3D5", "#C39BD3", "#EC7063", "#262626"];
const money = (n: number) => `${Math.round(Number(n) || 0).toLocaleString("fr-CA")} $`;

async function call(method: string, url: string, body?: unknown) {
  const r = await apiRequest(method, url, body);
  return r.status === 204 ? null : r.json();
}

export default function Companies() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery<{ companies: Company[]; agents: Agent[] }>({ queryKey: ["/api/companies"] });
  const companies = data?.companies || [];
  const agents = data?.agents || [];
  const [selId, setSelId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const sel = companies.find((c) => c.id === selId) || companies[0] || null;

  const refresh = () => qc.invalidateQueries({ queryKey: ["/api/companies"] });
  const run = useMutation({
    mutationFn: ({ method, url, body }: { method: string; url: string; body?: unknown }) => call(method, url, body),
    onSuccess: () => { setErr(null); refresh(); },
    onError: (e: any) => setErr(String(e?.message || "Action impossible").replace(/^\d+:\s*/, "")),
  });
  const act = (method: string, url: string, body?: unknown) => run.mutateAsync({ method, url, body }).catch(() => null);

  return (
    <div className="pt-2">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-[40px] sm:text-[52px] leading-none font-extralight tracking-tight text-[#262626]">Entreprises</h1>
          <p className="mt-2 max-w-xl text-[#6E6E6E]">Chaque entreprise a son type d’activité et ses produits. L’app de l’agent s’adapte à l’entreprise à laquelle il est affecté.</p>
        </div>
        <button onClick={() => setCreating(true)} className="h-12 rounded-full bg-[#262626] pl-5 pr-2 text-white flex items-center gap-3">
          Nouvelle entreprise <span className="h-8 w-8 rounded-full bg-[#F9D54A] grid place-items-center"><Plus className="h-4 w-4 text-[#262626]" /></span>
        </button>
      </div>

      {err && (
        <div role="alert" className="mt-4 flex items-center justify-between rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {err}<button onClick={() => setErr(null)} aria-label="Fermer"><X className="h-4 w-4" /></button>
        </div>
      )}

      {isLoading ? <p className="mt-10 text-[#6E6E6E]">Chargement…</p> : isError ? <p className="mt-10 text-red-700">Impossible de charger les entreprises.</p> : (
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]">
          <ul className="space-y-3">
            {companies.map((c) => {
              const K = KIND[c.kind] || KIND.donation;
              const on = sel?.id === c.id;
              return (
                <li key={c.id}>
                  <button onClick={() => setSelId(c.id)}
                    className={`w-full rounded-[24px] p-5 text-left transition ${on ? "bg-[#262626] text-white" : "bg-white/70 hover:bg-white"}`}>
                    <div className="flex items-center gap-3">
                      <span className="h-10 w-10 rounded-full grid place-items-center" style={{ background: c.color }}>
                        <K.icon className="h-5 w-5 text-[#262626]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[17px]">{c.name}</span>
                        <span className={`block text-xs ${on ? "text-white/60" : "text-[#6E6E6E]"}`}>{K.label}{c.active ? "" : " · désactivée"}</span>
                      </span>
                    </div>
                    <div className={`mt-4 flex justify-between text-sm ${on ? "text-white/80" : "text-[#6E6E6E]"}`}>
                      <span>{c.agentCount} agent{c.agentCount > 1 ? "s" : ""}</span>
                      <span>{c.todayCount} {K.result} aujourd’hui{c.todayAmount ? ` · ${money(c.todayAmount)}` : ""}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {sel && <Detail key={sel.id} c={sel} agents={agents} companies={companies} act={act} busy={run.isPending} />}
        </div>
      )}

      {creating && (
        <CreateDialog onClose={() => setCreating(false)} onCreate={async (body) => {
          const r = await act("POST", "/api/companies", body);
          if (r) { setCreating(false); setSelId(r.id); }
        }} />
      )}
    </div>
  );
}

function Detail({ c, agents, companies, act, busy }: { c: Company; agents: Agent[]; companies: Company[]; act: (m: string, u: string, b?: unknown) => Promise<any>; busy: boolean }) {
  const K = KIND[c.kind] || KIND.donation;
  const [name, setName] = useState(c.name);
  const [goal, setGoal] = useState(String(c.daily_goal ?? ""));
  const [rate, setRate] = useState(String(Math.round((c.commission_rate ?? 0) * 100)));
  const [q, setQ] = useState("");
  const [np, setNp] = useState({ name: "", description: "", price: "", unit: c.kind === "subscription" ? "mois" : "unité" });
  const dirty = name !== c.name || goal !== String(c.daily_goal ?? "") || rate !== String(Math.round((c.commission_rate ?? 0) * 100));
  const mine = agents.filter((a) => a.companyId === c.id);
  const others = useMemo(() => {
    const s = q.trim().toLowerCase();
    return agents.filter((a) => a.companyId !== c.id && (!s || a.name.toLowerCase().includes(s)));
  }, [agents, c.id, q]);
  const companyName = (id: number | null) => companies.find((x) => x.id === id)?.name || "Aucune entreprise";

  const saveMain = () => act("PATCH", `/api/companies/${c.id}`, { name, daily_goal: Number(goal) || 0, commission_rate: (Number(rate) || 0) / 100 });
  const addProduct = async () => {
    if (!np.name.trim()) return;
    const r = await act("POST", `/api/companies/${c.id}/products`, { ...np, price: Number(np.price) || 0, sort: c.products.length + 1 });
    if (r) setNp({ ...np, name: "", description: "", price: "" });
  };

  return (
    <section className="min-w-0 space-y-5">
      <div className="rounded-[28px] bg-white/70 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Nom de l’entreprise"
            className="min-w-0 flex-1 bg-transparent text-3xl font-light text-[#262626] outline-none focus:underline decoration-[#F9D54A] underline-offset-8" />
          <label className="flex items-center gap-2 text-sm text-[#6E6E6E]">
            <input type="checkbox" checked={c.active} onChange={(e) => act("PATCH", `/api/companies/${c.id}`, { active: e.target.checked })} className="h-4 w-4 accent-[#262626]" />
            Active
          </label>
        </div>

        <p className="mt-6 text-sm text-[#6E6E6E]">Type d’activité</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(KIND) as Kind[]).map((k) => {
            const on = c.kind === k;
            const I = KIND[k].icon;
            return (
              <button key={k} disabled={busy} onClick={() => !on && act("PATCH", `/api/companies/${c.id}`, { kind: k })}
                className={`rounded-2xl p-4 text-left transition ${on ? "bg-[#262626] text-white" : "border border-[#E3DFD3] hover:border-[#262626]/40"}`}>
                <I className={`h-5 w-5 ${on ? "text-[#F9D54A]" : "text-[#262626]"}`} />
                <p className="mt-2 text-[15px]">{KIND[k].label}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-[#6E6E6E]">{K.what}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Num label={`Objectif (${K.goal})`} value={goal} onChange={setGoal} />
          <Num label="Commission agent (%)" value={rate} onChange={setRate} />
          <div>
            <p className="text-sm text-[#6E6E6E]">Couleur</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SWATCHES.map((s) => (
                <button key={s} aria-label={`Couleur ${s}`} onClick={() => act("PATCH", `/api/companies/${c.id}`, { color: s })}
                  className={`h-8 w-8 rounded-full ring-offset-2 ${c.color.toLowerCase() === s.toLowerCase() ? "ring-2 ring-[#262626]" : ""}`} style={{ background: s }} />
              ))}
            </div>
          </div>
        </div>
        {dirty && (
          <div className="mt-5 flex justify-end gap-2">
            <button onClick={() => { setName(c.name); setGoal(String(c.daily_goal ?? "")); setRate(String(Math.round((c.commission_rate ?? 0) * 100))); }}
              className="h-11 rounded-full px-5 text-sm border border-[#E3DFD3]">Annuler</button>
            <button onClick={saveMain} disabled={busy || !name.trim()} className="h-11 rounded-full px-5 text-sm bg-[#262626] text-white disabled:opacity-50">Enregistrer</button>
          </div>
        )}
      </div>

      <div className="rounded-[28px] bg-white/70 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-[#262626]">{K.productsLabel}</h2>
          <span className="text-sm text-[#6E6E6E]">{c.products.length}</span>
        </div>
        <ul className="mt-4 divide-y divide-[#E3DFD3]">
          {c.products.map((p) => (
            <li key={p.id} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className={`truncate ${p.active ? "text-[#262626]" : "text-[#B5B2A8] line-through"}`}>{p.name}</p>
                {p.description && <p className="truncate text-sm text-[#6E6E6E]">{p.description}</p>}
              </div>
              {K.priced && <span className="text-[#262626]">{money(p.price)}{p.unit === "mois" ? " / mois" : ""}</span>}
              <label className="flex items-center gap-2 text-xs text-[#6E6E6E]">
                <input type="checkbox" checked={p.active} onChange={(e) => act("PATCH", `/api/products/${p.id}`, { active: e.target.checked })} className="h-4 w-4 accent-[#262626]" />
                Visible
              </label>
              <button aria-label={`Supprimer ${p.name}`} onClick={() => confirm(`Supprimer « ${p.name} » ?`) && act("DELETE", `/api/products/${p.id}`)}
                className="h-9 w-9 rounded-full grid place-items-center hover:bg-red-50 text-[#6E6E6E] hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          {!c.products.length && <li className="py-4 text-sm text-[#6E6E6E]">{c.kind === "donation" ? "Aucune campagne : l’agent saisit simplement un montant." : "Ajoutez au moins un élément pour que vos agents puissent l’enregistrer."}</li>}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); addProduct(); }} className="mt-4 grid gap-2 sm:grid-cols-[1.2fr_1.5fr_110px_auto]">
          <input value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} placeholder="Nom" className="h-11 rounded-full border border-[#E3DFD3] bg-white px-4 text-sm outline-none focus:border-[#262626]" />
          <input value={np.description} onChange={(e) => setNp({ ...np, description: e.target.value })} placeholder="Description (facultatif)" className="h-11 rounded-full border border-[#E3DFD3] bg-white px-4 text-sm outline-none focus:border-[#262626]" />
          {K.priced
            ? <input value={np.price} onChange={(e) => setNp({ ...np, price: e.target.value.replace(/[^0-9.]/g, "") })} placeholder="Prix $" inputMode="decimal" className="h-11 rounded-full border border-[#E3DFD3] bg-white px-4 text-sm outline-none focus:border-[#262626]" />
            : <span className="hidden sm:block" />}
          <button type="submit" disabled={!np.name.trim() || busy} className="h-11 rounded-full bg-[#F9D54A] px-5 text-sm text-[#262626] disabled:opacity-50 flex items-center justify-center gap-2">
            <Plus className="h-4 w-4" /> Ajouter
          </button>
        </form>
      </div>

      <div className="rounded-[28px] bg-white/70 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-[#262626]">Agents affectés</h2>
          <span className="text-sm text-[#6E6E6E]">{mine.length}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {mine.map((a) => (
            <span key={a.id} className="flex items-center gap-2 rounded-full bg-[#FBEFB8] py-1 pl-1 pr-2 text-sm text-[#262626]">
              <Initials name={a.name} photo={a.photo} size={28} />
              {a.name}
              <button aria-label={`Retirer ${a.name}`} onClick={() => act("PUT", "/api/companies/assign", { agentIds: [a.id], companyId: null })}
                className="h-6 w-6 rounded-full grid place-items-center hover:bg-[#262626]/10"><X className="h-3.5 w-3.5" /></button>
            </span>
          ))}
          {!mine.length && <p className="text-sm text-[#6E6E6E]">Aucun agent pour l’instant. Ajoutez-en ci-dessous.</p>}
        </div>

        <label className="mt-6 flex h-11 items-center gap-2 rounded-full border border-[#E3DFD3] bg-white px-4">
          <Search className="h-4 w-4 text-[#6E6E6E]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ajouter un agent" className="w-full bg-transparent text-sm outline-none placeholder:text-[#B5B2A8]" />
        </label>
        <ul className="mt-2 max-h-72 overflow-y-auto">
          {others.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-[#262626]/[0.03]">
              <Initials name={a.name} photo={a.photo} size={34} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-[#262626]">{a.name}</span>
                <span className="block truncate text-xs text-[#6E6E6E]">{companyName(a.companyId)}</span>
              </span>
              <button disabled={busy} onClick={() => {
                if (a.companyId && !confirm(`${a.name} travaille pour ${companyName(a.companyId)}. L’affecter à ${c.name} ?`)) return;
                act("PUT", "/api/companies/assign", { agentIds: [a.id], companyId: c.id });
              }} className="h-9 rounded-full border border-[#262626]/20 px-4 text-sm hover:bg-[#262626] hover:text-white flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Affecter
              </button>
            </li>
          ))}
          {!others.length && <li className="px-2 py-3 text-sm text-[#6E6E6E]">{q ? "Aucun agent ne correspond." : "Tous les agents sont déjà affectés ici."}</li>}
        </ul>
        <p className="mt-3 text-xs text-[#6E6E6E]">L’agent voit le nouveau formulaire à la prochaine ouverture de l’app.</p>
      </div>
    </section>
  );
}

function Num({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm text-[#6E6E6E]">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))} inputMode="decimal"
        className="mt-2 h-11 w-full rounded-full border border-[#E3DFD3] bg-white px-4 text-[#262626] outline-none focus:border-[#262626]" />
    </label>
  );
}

function CreateDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (b: any) => void }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Kind>("sale");
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#262626]/40 p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (name.trim()) onCreate({ name, kind }); }}
        className="w-full max-w-lg rounded-[28px] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-light text-[#262626]">Nouvelle entreprise</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="h-9 w-9 rounded-full grid place-items-center hover:bg-[#262626]/5"><X className="h-4 w-4" /></button>
        </div>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom de l’entreprise"
          className="mt-5 h-12 w-full rounded-full border border-[#E3DFD3] px-5 outline-none focus:border-[#262626]" />
        <p className="mt-5 text-sm text-[#6E6E6E]">Que font vos agents à la porte ?</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(Object.keys(KIND) as Kind[]).map((k) => {
            const I = KIND[k].icon;
            return (
              <button type="button" key={k} onClick={() => setKind(k)}
                className={`rounded-2xl p-4 text-left ${kind === k ? "bg-[#262626] text-white" : "border border-[#E3DFD3]"}`}>
                <I className={`h-5 w-5 ${kind === k ? "text-[#F9D54A]" : ""}`} />
                <p className="mt-2 text-sm">{KIND[k].label}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-[#6E6E6E]">{KIND[kind].what}</p>
        <button type="submit" disabled={!name.trim()} className="mt-6 h-12 w-full rounded-full bg-[#262626] text-white disabled:opacity-50">Créer l’entreprise</button>
      </form>
    </div>
  );
}
