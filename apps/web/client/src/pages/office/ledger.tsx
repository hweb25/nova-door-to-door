import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Chips, ErrorBar, PageHead, SearchBox, Sheet, Stat, downloadCsv, errText, money, primaryBtn, ghostBtn } from "@/components/office/kit";

type Row = {
  id: number; collector_id: number; company_id: number | null; amount: number; payment_method: string | null; status: string;
  kind: string | null; donor_name: string | null; donor_phone: string | null; donor_email: string | null; address: string | null;
  items: { name: string; qty?: number }[] | null; created_at: string; agent: string;
  stripe_payment_id?: string | null; card_brand?: string | null; card_last4?: string | null; receipt_url?: string | null; notes?: string | null;
};
type Data = { from: string; rows: Row[]; agents: { id: number; name: string }[]; companies: { id: number; name: string; color: string }[] };
type Period = "1" | "7" | "30" | "90";
type StatusF = "all" | "completed" | "pending" | "failed";

const STATUS: Record<string, { label: string; cls: string }> = {
  completed: { label: "Encaissé", cls: "bg-[#F9D54A] text-[#262626]" },
  pending: { label: "En attente", cls: "bg-white border border-[#262626]/25 text-[#262626]" },
  failed: { label: "Annulé", cls: "bg-[#D9D5CB] text-[#262626]" },
  refunded: { label: "Remboursé", cls: "bg-[#D9D5CB] text-[#262626]" },
};
const KIND: Record<string, string> = { donation: "Don", sale: "Vente", subscription: "Abonnement", lead: "Rendez-vous" };
// The field app has used a few spellings over time: show one name per method.
const method = (m: string | null) => {
  const v = String(m || "").toLowerCase();
  if (v.startsWith("carte")) return "Carte";
  if (v.startsWith("esp")) return "Espèces";
  if (v.startsWith("ch")) return "Chèque";
  if (v.startsWith("vir")) return "Virement";
  return m || "Autre";
};
const when = (iso: string) => new Date(iso).toLocaleString("fr-CA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function LedgerPage() {
  const qc = useQueryClient();
  const [period, setPeriod] = useState<Period>("30");
  const [status, setStatus] = useState<StatusF>("all");
  const [agent, setAgent] = useState("all");
  const [company, setCompany] = useState("all");
  const [pay, setPay] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [limit, setLimit] = useState(100);
  const [err, setErr] = useState<string | null>(null);
  const key = `/api/team/ledger?days=${period}`;
  const { data, isLoading, isError } = useQuery<Data>({ queryKey: [key] });

  const all = data?.rows || [];
  const scoped = useMemo(() => {
    const s = q.trim().toLowerCase();
    return all
      .filter((r) => agent === "all" || String(r.collector_id) === agent)
      .filter((r) => company === "all" || String(r.company_id ?? "none") === company)
      .filter((r) => pay === "all" || method(r.payment_method) === pay)
      .filter((r) => !s || `${r.agent} ${r.donor_name || ""} ${r.address || ""} ${r.id}`.toLowerCase().includes(s));
  }, [all, agent, company, pay, q]);
  const list = scoped.filter((r) => status === "all" || r.status === status);
  const sum = (st: string) => scoped.filter((r) => r.status === st).reduce((s, r) => s + r.amount, 0);
  const done = scoped.filter((r) => r.status === "completed");
  const byMethod = useMemo(() => {
    const m = new Map<string, number>();
    done.forEach((r) => m.set(method(r.payment_method), (m.get(method(r.payment_method)) || 0) + r.amount));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [done]);
  const total = sum("completed");
  const methods = useMemo(() => Array.from(new Set(all.map((r) => method(r.payment_method)))).sort(), [all]);
  const open = all.find((r) => r.id === openId) || null;
  const companyName = useMemo(() => new Map((data?.companies || []).map((c) => [c.id, c.name])), [data]);

  const run = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => (await apiRequest("PATCH", `/api/team/ledger/${id}`, { status })).json(),
    onSuccess: () => { setErr(null); qc.invalidateQueries({ queryKey: [key] }); qc.invalidateQueries({ queryKey: ["/api/team/agents"] }); qc.invalidateQueries({ queryKey: ["/api/overview"] }); },
    onError: (e) => setErr(errText(e)),
  });

  const refund = useMutation({
    mutationFn: async (id: number) => (await apiRequest("POST", `/api/pay/refund/${id}`, {})).json(),
    onSuccess: () => { setErr(null); qc.invalidateQueries({ queryKey: [key] }); qc.invalidateQueries({ queryKey: ["/api/team/agents"] }); },
    onError: (e) => setErr(errText(e)),
  });

  const exportCsv = () => downloadCsv(`operations-${period}j.csv`, [
    ["Référence", "Date", "Agent", "Entreprise", "Type", "Montant", "Mode", "Statut", "Client", "Adresse"],
    ...list.map((r) => [r.id, new Date(r.created_at).toLocaleString("fr-CA"), r.agent, r.company_id ? companyName.get(r.company_id) : "", KIND[r.kind || "donation"], r.amount.toFixed(2).replace(".", ","), method(r.payment_method), STATUS[r.status]?.label || r.status, r.donor_name, r.address]),
  ]);

  const periodLabel = { "1": "aujourd’hui", "7": "ces 7 derniers jours", "30": "ces 30 derniers jours", "90": "ces 90 derniers jours" }[period];
  return (
    <div className="pt-2">
      <PageHead title="Finance" sub={`Tous les paiements saisis par les agents ${periodLabel}. Confirmez ici les virements reçus.`}>
        <SearchBox value={q} onChange={setQ} label="Agent, client, adresse, référence" width="w-72" />
        <button onClick={exportCsv} disabled={!list.length} className="h-12 rounded-full bg-white px-5 text-[#262626] disabled:opacity-40">Exporter en CSV</button>
      </PageHead>
      <ErrorBar message={err} onClose={() => setErr(null)} />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Chips value={period} onChange={(p) => { setPeriod(p); setLimit(100); }} items={[
          { key: "1", label: "Aujourd’hui" }, { key: "7", label: "7 jours" }, { key: "30", label: "30 jours" }, { key: "90", label: "90 jours" },
        ]} />
        <div className="ml-auto flex flex-wrap gap-2">
          <select aria-label="Agent" value={agent} onChange={(e) => setAgent(e.target.value)} className="h-10 rounded-full bg-white/70 px-4 text-[14px] outline-none">
            <option value="all">Tous les agents</option>
            {(data?.agents || []).sort((a, b) => a.name.localeCompare(b.name)).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select aria-label="Entreprise" value={company} onChange={(e) => setCompany(e.target.value)} className="h-10 rounded-full bg-white/70 px-4 text-[14px] outline-none">
            <option value="all">Toutes les entreprises</option>
            {(data?.companies || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select aria-label="Mode de paiement" value={pay} onChange={(e) => setPay(e.target.value)} className="h-10 rounded-full bg-white/70 px-4 text-[14px] outline-none">
            <option value="all">Tous les modes</option>
            {methods.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_1.4fr]">
        <Stat label="Encaissé" value={money(total)} note={`${done.length} opération${done.length > 1 ? "s" : ""}`} dark />
        <Stat label="En attente" value={money(sum("pending"))} note={`${scoped.filter((r) => r.status === "pending").length} à confirmer`} />
        <Stat label="Montant moyen" value={money(done.length ? total / done.length : 0)} />
        <div className="rounded-[22px] bg-white p-4">
          <div className="text-[13px] text-[#6E6E6E]">Répartition de l’encaissé</div>
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[#EDEAE0]" aria-hidden>
            {byMethod.map(([m, v], i) => <div key={m} style={{ width: `${(v / (total || 1)) * 100}%`, background: ["#262626", "#F9D54A", "#B5B2A8", "#FBEFB8"][i % 4] }} />)}
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px]">
            {byMethod.map(([m, v], i) => (
              <li key={m} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: ["#262626", "#F9D54A", "#B5B2A8", "#FBEFB8"][i % 4] }} /><span className="flex-1">{m}</span><span className="tabular-nums text-[#6E6E6E]">{Math.round((v / (total || 1)) * 100)} %</span></li>
            ))}
            {!byMethod.length && <li className="text-[#6E6E6E]">Rien sur cette période.</li>}
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <Chips value={status} onChange={setStatus} items={[
          { key: "all", label: "Toutes", count: scoped.length },
          { key: "pending", label: "En attente", count: scoped.filter((r) => r.status === "pending").length },
          { key: "completed", label: "Encaissées", count: done.length },
          { key: "failed", label: "Annulées", count: scoped.filter((r) => r.status === "failed").length },
        ]} />
      </div>

      {isError ? <p className="mt-10 text-red-700">Impossible de charger les opérations.</p> : (
        <div className="mt-4 overflow-x-auto rounded-[28px] bg-white/70">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="text-[13px] text-[#6E6E6E]">
                <th className="px-5 py-4 font-normal">Date</th>
                <th className="px-3 py-4 font-normal">Agent</th>
                <th className="px-3 py-4 font-normal">Client</th>
                <th className="px-3 py-4 font-normal">Mode</th>
                <th className="px-3 py-4 font-normal">Statut</th>
                <th className="px-3 py-4 font-normal text-right">Montant</th>
                <th className="px-5 py-4 font-normal text-right"><span className="sr-only">Action</span></th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, limit).map((r) => {
                const st = STATUS[r.status] || { label: r.status, cls: "bg-white" };
                return (
                  <tr key={r.id} onClick={() => setOpenId(r.id)} className="cursor-pointer border-t border-[#EDEAE0] hover:bg-white">
                    <td className="px-5 py-3 text-[14px] whitespace-nowrap">{when(r.created_at)}</td>
                    <td className="px-3 py-3 text-[14px]">{r.agent}</td>
                    <td className="px-3 py-3 text-[14px]">
                      <span className="block">{r.donor_name || <span className="text-[#6E6E6E]">Anonyme</span>}</span>
                      {r.address && <span className="block max-w-[260px] truncate text-[12px] text-[#6E6E6E]">{r.address}</span>}
                    </td>
                    <td className="px-3 py-3 text-[14px]">{method(r.payment_method)}</td>
                    <td className="px-3 py-3"><span className={`rounded-full px-3 py-1 text-[12px] ${st.cls}`}>{st.label}</span></td>
                    <td className="px-3 py-3 text-right tabular-nums text-[15px] text-[#262626]">{money(r.amount, 2)}</td>
                    <td className="px-5 py-3 text-right">
                      {r.status === "pending" && (
                        <button disabled={run.isPending} onClick={(e) => { e.stopPropagation(); run.mutate({ id: r.id, status: "completed" }); }}
                          className="h-9 rounded-full bg-[#262626] px-4 text-[13px] text-white disabled:opacity-40">Confirmer la réception</button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!isLoading && !list.length && <tr><td colSpan={7} className="px-5 py-10 text-center text-[#6E6E6E]">Aucune opération ne correspond à ces filtres.</td></tr>}
              {isLoading && <tr><td colSpan={7} className="px-5 py-10 text-center text-[#6E6E6E]">Chargement…</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {list.length > limit && (
        <div className="mt-4 flex justify-center">
          <button onClick={() => setLimit(limit + 200)} className="h-11 rounded-full bg-white px-5 text-[#262626]">Afficher plus ({list.length - limit} restantes)</button>
        </div>
      )}

      {open && (
        <Sheet title={money(open.amount, 2)} sub={`${KIND[open.kind || "donation"]} du ${new Date(open.created_at).toLocaleString("fr-CA", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}`} onClose={() => setOpenId(null)}>
          <dl className="mt-5 grid gap-2">
            {([
              ["Statut", STATUS[open.status]?.label || open.status],
              ["Mode de paiement", open.payment_method || method(open.payment_method)],
              ["Carte", open.card_last4 ? `${(open.card_brand || "").toUpperCase()} •••• ${open.card_last4}` : null],
              ["Stripe", open.stripe_payment_id],
              ["Note", open.notes],
              ["Agent", open.agent],
              ["Entreprise", open.company_id ? companyName.get(open.company_id) : null],
              ["Client", open.donor_name],
              ["Téléphone", open.donor_phone],
              ["Email", open.donor_email],
              ["Adresse", open.address],
              ["Articles", open.items?.length ? open.items.map((i) => `${i.qty && i.qty > 1 ? `${i.qty} × ` : ""}${i.name}`).join(", ") : null],
              ["Référence", String(open.id)],
            ] as [string, string | null | undefined][]).filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 rounded-[18px] bg-white px-5 py-3 text-[14px]">
                <dt className="text-[#6E6E6E]">{k}</dt><dd className="text-right text-[#262626]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            {open.status === "pending" && <button disabled={run.isPending} onClick={() => run.mutate({ id: open.id, status: "completed" })} className={primaryBtn}>Confirmer la réception</button>}
            {open.stripe_payment_id && open.status === "completed" && (
              <button disabled={refund.isPending} onClick={() => { if (confirm(`Rembourser ${money(open.amount, 2)} sur la carte du client ?`)) refund.mutate(open.id); }} className={ghostBtn}>
                {refund.isPending ? "Remboursement…" : "Rembourser la carte"}
              </button>
            )}
            {open.receipt_url && <a href={open.receipt_url} target="_blank" rel="noreferrer" className={ghostBtn}>Reçu Stripe</a>}
            {open.status !== "failed" && !open.stripe_payment_id && <button disabled={run.isPending} onClick={() => run.mutate({ id: open.id, status: "failed" })} className={ghostBtn}>Annuler l’opération</button>}
            {open.status === "failed" && <button disabled={run.isPending} onClick={() => run.mutate({ id: open.id, status: "pending" })} className={ghostBtn}>Rétablir en attente</button>}
          </div>
          <p className="mt-3 text-[13px] text-[#6E6E6E]">Le total de l’agent se met à jour automatiquement.</p>
        </Sheet>
      )}
    </div>
  );
}
