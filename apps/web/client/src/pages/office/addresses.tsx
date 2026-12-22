import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, ChevronLeft, ChevronRight, Ban, Phone, Mail } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Chips, ErrorBar, PageHead, SearchBox, Sheet, errText, field, primaryBtn, ghostBtn } from "@/components/office/kit";

type Row = {
  id: number; full_name: string | null; address: string; city: string | null; postal_code: string | null;
  phone_number: string | null; email: string | null; status: string | null; count: number | null;
  callback_at: string | null; last_visit_at: string | null; collector_id: number | null; assigned_collector_id: number | null;
  do_not_knock: boolean; do_not_knock_at: string | null;
};
type Page = { rows: Row[]; total: number; page: number; size: number; counts: { all: number; dnk: number; unassigned: number } };
type Status = "all" | "todo" | "accepted" | "refused" | "absent" | "later" | "dnk";
type AgentLite = { id: number; name: string; status: string; company: { name: string } | null };

const OUTCOME = (s: string | null) => {
  const v = String(s || "").toLowerCase();
  if (v.includes("accept")) return { label: "Acceptée", cls: "bg-[#F9D54A] text-[#262626]" };
  if (v.includes("refus")) return { label: "Refusée", cls: "bg-[#D9D5CB] text-[#262626]" };
  if (v.includes("absent")) return { label: "Absent", cls: "bg-white border border-[#262626]/25 text-[#262626]" };
  if (v.includes("report") || v.includes("rappel")) return { label: "À rappeler", cls: "bg-white border-2 border-[#F9D54A] text-[#262626]" };
  return { label: "À visiter", cls: "bg-[#262626] text-white" };
};
const dateFr = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-CA", { day: "numeric", month: "short" }) : "—");

export default function AddressesPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<Status>("all");
  const [agent, setAgent] = useState("");
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [openId, setOpenId] = useState<number | null>(null);
  const [importing, setImporting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => { const t = setTimeout(() => setDebounced(q), 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { setPage(0); setPicked(new Set()); }, [status, agent, debounced]);

  const params = new URLSearchParams({ status, page: String(page), ...(agent ? { agent } : {}), ...(debounced ? { q: debounced } : {}) });
  const key = `/api/team/addresses?${params}`;
  const { data, isLoading, isError } = useQuery<Page>({ queryKey: [key] });
  const { data: team } = useQuery<{ agents: AgentLite[] }>({ queryKey: ["/api/team/agents"] });
  const agents = (team?.agents || []).filter((a) => a.status === "active");
  const nameOf = useMemo(() => new Map((team?.agents || []).map((a) => [a.id, a.name])), [team]);

  const rows = data?.rows || [];
  const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;
  const open = rows.find((r) => r.id === openId) || null;
  const refresh = () => qc.invalidateQueries({ predicate: (x) => String(x.queryKey[0]).startsWith("/api/team/addresses") });

  const run = useMutation({
    mutationFn: async ({ method, url, body }: { method: string; url: string; body: unknown }) => (await apiRequest(method, url, body)).json(),
    onSuccess: () => { setErr(null); refresh(); },
    onError: (e) => setErr(errText(e)),
  });
  const assign = async (agentId: number | null) => {
    const ids = Array.from(picked);
    const r: any = await run.mutateAsync({ method: "PUT", url: "/api/team/addresses/assign", body: { ids, agentId } }).catch(() => null);
    if (r?.ok) { setPicked(new Set()); setNote(agentId ? `${r.count} adresse${r.count > 1 ? "s" : ""} assignée${r.count > 1 ? "s" : ""} à ${nameOf.get(agentId)}.` : `${r.count} adresse${r.count > 1 ? "s" : ""} retirée${r.count > 1 ? "s" : ""} de leur agent.`); }
  };
  const toggle = (id: number) => setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allOnPage = rows.length > 0 && rows.every((r) => picked.has(r.id));

  return (
    <div className="pt-2">
      <PageHead title="Adresses" sub={data ? `${data.counts.all.toLocaleString("fr-CA")} adresses dans vos tournées, dont ${data.counts.unassigned} sans agent.` : "Chargement…"}>
        <SearchBox value={q} onChange={setQ} label="Adresse, nom, ville, code postal" width="w-72" />
        <button onClick={() => setImporting(true)} className="h-12 rounded-full bg-[#262626] pl-5 pr-2 text-white flex items-center gap-3">
          Importer une liste <span className="h-8 w-8 rounded-full bg-[#F9D54A] grid place-items-center"><Upload className="h-4 w-4 text-[#262626]" /></span>
        </button>
      </PageHead>
      <ErrorBar message={err} onClose={() => setErr(null)} />
      {note && (
        <div role="status" className="mt-4 flex items-center justify-between rounded-2xl bg-[#FBEFB8] px-4 py-3 text-sm text-[#262626]">
          {note}<button onClick={() => setNote(null)} className="underline underline-offset-2">OK</button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Chips value={status} onChange={setStatus} items={[
          { key: "all", label: "Toutes" }, { key: "todo", label: "À visiter" }, { key: "later", label: "À rappeler" },
          { key: "accepted", label: "Acceptées" }, { key: "refused", label: "Refusées" }, { key: "absent", label: "Absents" },
          { key: "dnk", label: "Ne pas solliciter", count: data?.counts.dnk },
        ]} />
        <select aria-label="Agent" value={agent} onChange={(e) => setAgent(e.target.value)} className="h-10 rounded-full bg-white/70 px-4 text-[14px] outline-none">
          <option value="">Tous les agents</option>
          <option value="none">Sans agent</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      {picked.size > 0 && (
        <div className="sticky top-2 z-20 mt-4 flex flex-wrap items-center gap-3 rounded-[22px] bg-[#262626] px-5 py-3 text-white">
          <span className="mr-auto">{picked.size} sélectionnée{picked.size > 1 ? "s" : ""}</span>
          <label className="flex items-center gap-2 text-[14px]">
            Assigner à
            <select aria-label="Assigner à" defaultValue="" disabled={run.isPending}
              onChange={(e) => { const v = e.target.value; e.target.value = ""; if (v) assign(v === "none" ? null : Number(v)); }}
              className="h-10 rounded-full bg-white px-4 text-[#262626] outline-none">
              <option value="" disabled>Choisir un agent</option>
              {agents.map((a) => <option key={a.id} value={a.id}>{a.name}{a.company ? `, ${a.company.name}` : ""}</option>)}
              <option value="none">Retirer l’agent</option>
            </select>
          </label>
          <button onClick={() => setPicked(new Set())} className="h-10 rounded-full border border-white/30 px-4 text-[14px]">Annuler</button>
        </div>
      )}

      {isError ? <p className="mt-10 text-red-700">Impossible de charger les adresses.</p> : (
        <div className="mt-4 overflow-x-auto rounded-[28px] bg-white/70">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="text-[13px] text-[#6E6E6E]">
                <th className="w-12 pl-5 py-4"><input type="checkbox" aria-label="Tout sélectionner" checked={allOnPage} onChange={() => setPicked(allOnPage ? new Set() : new Set(rows.map((r) => r.id)))} className="h-4 w-4 accent-[#262626]" /></th>
                <th className="px-3 py-4 font-normal">Adresse</th>
                <th className="px-3 py-4 font-normal">Résident</th>
                <th className="px-3 py-4 font-normal">Résultat</th>
                <th className="px-3 py-4 font-normal">Agent</th>
                <th className="px-3 py-4 font-normal text-right">Passages</th>
                <th className="px-5 py-4 font-normal text-right">Dernière visite</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const o = OUTCOME(r.status);
                const who = r.assigned_collector_id ?? r.collector_id;
                return (
                  <tr key={r.id} className="border-t border-[#EDEAE0] hover:bg-white">
                    <td className="pl-5 py-3"><input type="checkbox" aria-label={`Sélectionner ${r.address}`} checked={picked.has(r.id)} onChange={() => toggle(r.id)} className="h-4 w-4 accent-[#262626]" /></td>
                    <td className="px-3 py-3">
                      <button onClick={() => setOpenId(r.id)} className="text-left">
                        <span className="block text-[15px] text-[#262626]">{r.address}</span>
                        <span className="block text-[12px] text-[#6E6E6E]">{[r.city, r.postal_code].filter(Boolean).join(", ") || "—"}</span>
                      </button>
                    </td>
                    <td className="px-3 py-3 text-[14px]">{r.full_name || <span className="text-[#6E6E6E]">Inconnu</span>}</td>
                    <td className="px-3 py-3">
                      {r.do_not_knock ? <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[12px] text-red-700"><Ban className="h-3 w-3" />Ne pas solliciter</span>
                        : <span className={`rounded-full px-3 py-1 text-[12px] ${o.cls}`}>{o.label}</span>}
                    </td>
                    <td className="px-3 py-3 text-[14px]">{who ? nameOf.get(who) || `Agent ${who}` : <span className="text-[#6E6E6E]">Sans agent</span>}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{r.count || 0}</td>
                    <td className="px-5 py-3 text-right text-[14px]">{dateFr(r.last_visit_at)}</td>
                  </tr>
                );
              })}
              {!isLoading && !rows.length && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-[#6E6E6E]">{debounced ? "Aucune adresse ne correspond à cette recherche." : "Aucune adresse dans cette catégorie."}</td></tr>
              )}
              {isLoading && <tr><td colSpan={7} className="px-5 py-10 text-center text-[#6E6E6E]">Chargement…</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {data && data.total > data.size && (
        <div className="mt-4 flex items-center justify-end gap-3 text-[14px] text-[#6E6E6E]">
          {page * data.size + 1}–{Math.min(data.total, (page + 1) * data.size)} sur {data.total.toLocaleString("fr-CA")}
          <button aria-label="Page précédente" disabled={page === 0} onClick={() => setPage(page - 1)} className="h-10 w-10 rounded-full bg-white grid place-items-center disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          <button aria-label="Page suivante" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} className="h-10 w-10 rounded-full bg-white grid place-items-center disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </div>
      )}

      {open && <AddressSheet r={open} agentName={nameOf.get((open.assigned_collector_id ?? open.collector_id) as number)} busy={run.isPending} onClose={() => setOpenId(null)}
        onSave={(body) => run.mutateAsync({ method: "PATCH", url: `/api/team/addresses/${open.id}`, body }).catch(() => null)} />}
      {importing && <ImportSheet agents={agents} onClose={() => setImporting(false)}
        onDone={(n, skipped) => { setImporting(false); refresh(); setNote(`${n} adresse${n > 1 ? "s" : ""} importée${n > 1 ? "s" : ""}${skipped ? `, ${skipped} ligne${skipped > 1 ? "s" : ""} ignorée${skipped > 1 ? "s" : ""} (sans adresse)` : ""}.`); }} />}
    </div>
  );
}

function AddressSheet({ r, agentName, busy, onClose, onSave }: { r: Row; agentName?: string; busy: boolean; onClose: () => void; onSave: (b: any) => Promise<any> }) {
  const [f, setF] = useState({ fullName: r.full_name || "", address: r.address, city: r.city || "", postalCode: r.postal_code || "", phone: r.phone_number || "", email: r.email || "" });
  const set = (k: keyof typeof f) => (e: any) => setF({ ...f, [k]: e.target.value });
  const dirty = f.fullName !== (r.full_name || "") || f.address !== r.address || f.city !== (r.city || "") || f.postalCode !== (r.postal_code || "") || f.phone !== (r.phone_number || "") || f.email !== (r.email || "");
  const o = OUTCOME(r.status);
  return (
    <Sheet title={r.address} sub={`${o.label}${r.count ? `, ${r.count} passage${r.count > 1 ? "s" : ""}` : ""}${agentName ? `, ${agentName}` : ", sans agent"}`} onClose={onClose}>
      {r.callback_at && <p className="mt-4 rounded-[20px] bg-[#FBEFB8] px-5 py-4 text-[14px] text-[#262626]">Rappel prévu le {new Date(r.callback_at).toLocaleString("fr-CA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.</p>}

      {r.do_not_knock ? (
        <div className="mt-4 rounded-[22px] bg-red-50 p-5">
          <div className="flex items-center gap-2 text-[15px] text-red-800"><Ban className="h-4 w-4" />Ne pas solliciter</div>
          <p className="mt-1 text-[13px] text-red-800/80">Le résident l’a demandé{r.do_not_knock_at ? ` le ${new Date(r.do_not_knock_at).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" })}` : ""}. L’adresse n’apparaît plus dans aucune tournée.</p>
          <button disabled={busy} onClick={() => onSave({ doNotKnock: false })} className={`${ghostBtn} mt-3 bg-white`}>Remettre dans les tournées</button>
        </div>
      ) : (
        <button disabled={busy} onClick={() => onSave({ doNotKnock: true })} className={`${ghostBtn} mt-4`}>Marquer « ne pas solliciter »</button>
      )}

      <div className="mt-3 grid gap-2">
        {r.phone_number && <a href={`tel:${r.phone_number}`} className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><Phone className="h-4 w-4" />{r.phone_number}</a>}
        {r.email && <a href={`mailto:${r.email}`} className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><Mail className="h-4 w-4" />{r.email}</a>}
      </div>

      <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); if (dirty) onSave(f); }}>
        <div className="text-[13px] text-[#6E6E6E]">Coordonnées</div>
        <input aria-label="Nom du résident" placeholder="Nom du résident" value={f.fullName} onChange={set("fullName")} className={field} />
        <input aria-label="Adresse" placeholder="Adresse" value={f.address} onChange={set("address")} className={field} required minLength={4} />
        <div className="grid grid-cols-2 gap-3">
          <input aria-label="Ville" placeholder="Ville" value={f.city} onChange={set("city")} className={field} />
          <input aria-label="Code postal" placeholder="Code postal" value={f.postalCode} onChange={set("postalCode")} className={field} />
        </div>
        <input aria-label="Téléphone" placeholder="Téléphone" value={f.phone} onChange={set("phone")} className={field} />
        <input aria-label="Email" type="email" placeholder="Email" value={f.email} onChange={set("email")} className={field} />
        <button type="submit" disabled={!dirty || busy} className={`${primaryBtn} w-full`}>Enregistrer</button>
      </form>
    </Sheet>
  );
}

// ---------- Import ----------
const HEADERS: Record<string, string[]> = {
  address: ["adresse", "address", "rue", "street"],
  city: ["ville", "city", "municipalité"],
  postal_code: ["code postal", "postal", "cp", "zip", "postal_code"],
  full_name: ["nom", "name", "résident", "resident", "full_name", "client"],
  phone_number: ["téléphone", "telephone", "tel", "phone", "phone_number"],
  email: ["email", "courriel", "e-mail"],
};
function parseCsv(text: string): string[][] {
  const first = text.split(/\r?\n/)[0] || "";
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : first.includes("\t") ? "\t" : ",";
  const out: string[][] = []; let row: string[] = []; let cur = ""; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') quoted = false; else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cur.trim()); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur.trim()); if (row.some(Boolean)) out.push(row); row = []; cur = ""; }
    else cur += ch;
  }
  row.push(cur.trim()); if (row.some(Boolean)) out.push(row);
  return out;
}
function mapRows(table: string[][]) {
  if (!table.length) return { rows: [], mapped: [] as string[] };
  const head = table[0].map((h) => h.toLowerCase().replace(/^\ufeff/, "").trim());
  const idx: Record<string, number> = {};
  Object.entries(HEADERS).forEach(([k, names]) => { const i = head.findIndex((h) => names.includes(h)); if (i >= 0) idx[k] = i; });
  const hasHeader = "address" in idx;
  if (!hasHeader) idx.address = 0; // No recognisable header: first column is the address.
  const body = hasHeader ? table.slice(1) : table;
  const rows = body.map((r) => Object.fromEntries(Object.entries(idx).map(([k, i]) => [k, r[i] || ""])));
  return { rows, mapped: Object.keys(idx) };
}
const LABEL: Record<string, string> = { address: "adresse", city: "ville", postal_code: "code postal", full_name: "nom", phone_number: "téléphone", email: "email" };

function ImportSheet({ agents, onClose, onDone }: { agents: AgentLite[]; onClose: () => void; onDone: (n: number, skipped: number) => void }) {
  const [text, setText] = useState("");
  const [agentId, setAgentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { rows, mapped } = useMemo(() => mapRows(parseCsv(text)), [text]);
  const valid = rows.filter((r: any) => String(r.address || "").trim().length >= 4);
  const send = async () => {
    setBusy(true); setErr(null);
    try {
      let done = 0, skipped = 0;
      for (let i = 0; i < rows.length; i += 2000) {
        const r: any = await (await apiRequest("POST", "/api/team/addresses/import", { rows: rows.slice(i, i + 2000), agentId: agentId ? Number(agentId) : null })).json();
        done += r.count || 0; skipped += r.skipped || 0;
      }
      onDone(done, skipped);
    } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };
  return (
    <Sheet title="Importer des adresses" sub="Collez un tableau (Excel, Google Sheets) ou choisissez un fichier CSV. La première ligne peut contenir les titres : adresse, ville, code postal, nom, téléphone, email." onClose={onClose} wide>
      <label className="mt-5 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-[#262626]">
        <Upload className="h-4 w-4" />Choisir un fichier CSV
        <input type="file" accept=".csv,.txt,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} />
      </label>
      <textarea aria-label="Données à importer" value={text} onChange={(e) => setText(e.target.value)} rows={9} placeholder={"adresse;ville;code postal;nom\n4520 Rue Saint-Denis;Montréal;H2J 2L3;Marie Gagnon"}
        className="mt-3 w-full rounded-[20px] bg-white border border-[#EDEAE0] p-4 font-mono text-[13px] outline-none focus:border-[#262626]" />
      {text.trim() && (
        <div className="mt-3 rounded-[20px] bg-white p-4 text-[14px] text-[#262626]">
          <div>{valid.length} adresse{valid.length > 1 ? "s" : ""} prête{valid.length > 1 ? "s" : ""} à importer{rows.length - valid.length ? `, ${rows.length - valid.length} ligne${rows.length - valid.length > 1 ? "s" : ""} sans adresse ignorée${rows.length - valid.length > 1 ? "s" : ""}` : ""}.</div>
          <div className="mt-1 text-[13px] text-[#6E6E6E]">Colonnes reconnues : {mapped.map((m) => LABEL[m]).join(", ")}.</div>
          {valid.slice(0, 3).map((r: any, i: number) => <div key={i} className="mt-2 truncate text-[13px]">{r.address}{r.city ? `, ${r.city}` : ""}{r.full_name ? ` (${r.full_name})` : ""}</div>)}
        </div>
      )}
      <label className="mt-4 block">
        <span className="text-[13px] text-[#6E6E6E]">Assigner directement à</span>
        <select value={agentId} onChange={(e) => setAgentId(e.target.value)} className={`${field} mt-1`}>
          <option value="">Personne pour l’instant</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      {err && <p role="alert" className="mt-3 text-[14px] text-red-700">{err}</p>}
      <button disabled={!valid.length || busy} onClick={send} className={`${primaryBtn} mt-4 w-full`}>{busy ? "Import en cours…" : valid.length ? `Importer ${valid.length} adresse${valid.length > 1 ? "s" : ""}` : "Importer"}</button>
    </Sheet>
  );
}
