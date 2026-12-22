import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, X, ArrowRight, Mail, Phone, Undo2 } from "lucide-react";
import Layout, { Initials } from "@/components/layout";
import { apiRequest } from "@/lib/queryClient";

type Stage = "applied" | "screening" | "interview" | "offer" | "hired" | "rejected";
type Candidate = {
  id: number; first_name: string; last_name: string; email: string | null; phone: string | null;
  source: string | null; pipeline_stage: Stage; position_applied: string | null; notes: string | null; applied_at: string;
};

const STAGES: { key: Stage; label: string; next?: Stage; action?: string }[] = [
  { key: "applied", label: "Nouvelles", next: "screening", action: "Présélectionner" },
  { key: "screening", label: "Présélection", next: "interview", action: "Passer en entretien" },
  { key: "interview", label: "Entretien", next: "offer", action: "Faire une offre" },
  { key: "offer", label: "Offre envoyée", next: "hired", action: "Embaucher" },
  { key: "hired", label: "Embauchés" },
  { key: "rejected", label: "Non retenus" },
];
const SOURCES: Record<string, string> = { indeed: "Indeed", referral: "Recommandation", facebook: "Facebook", linkedin: "LinkedIn", direct: "Candidature directe", walkin: "Sur place" };
const sourceLabel = (s: string | null) => (s ? SOURCES[s.toLowerCase()] || s : "Source inconnue");
const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? "aujourd’hui" : d === 1 ? "hier" : `il y a ${d} j`;
};
const field = "h-12 w-full rounded-2xl bg-white border border-[#EDEAE0] px-4 text-[15px] outline-none focus:border-[#262626]";

export default function RecruitmentPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery<{ candidates: Candidate[] }>({ queryKey: ["/api/team/candidates"] });
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const all = data?.candidates || [];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? all.filter((c) => `${c.first_name} ${c.last_name} ${c.position_applied || ""} ${sourceLabel(c.source)}`.toLowerCase().includes(s)) : all;
  }, [all, q]);
  const open = all.find((c) => c.id === openId) || null;
  const active = all.filter((c) => !["hired", "rejected"].includes(c.pipeline_stage)).length;

  const save = useMutation({
    mutationFn: async ({ method, url, body }: { method: string; url: string; body: unknown }) => (await apiRequest(method, url, body)).json(),
    onSuccess: () => { setErr(null); qc.invalidateQueries({ queryKey: ["/api/team/candidates"] }); },
    onError: (e: any) => setErr(String(e?.message || "Action impossible").replace(/^\d+:\s*/, "")),
  });
  const move = (c: Candidate, stage: Stage) => save.mutate({ method: "PATCH", url: `/api/team/candidates/${c.id}`, body: { stage } });

  return (
    <Layout>
      <div className="pt-2">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[40px] sm:text-[52px] leading-none font-extralight tracking-tight text-[#262626]">Recrutement</h1>
            <p className="mt-2 text-[#6E6E6E]">{active} candidature{active > 1 ? "s" : ""} en cours. Faites avancer chaque personne d’une étape à l’autre.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="relative">
              <span className="sr-only">Rechercher un candidat</span>
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" className="h-12 w-56 rounded-full bg-white border border-[#EDEAE0] pl-10 pr-4 text-[14px] outline-none focus:border-[#262626]" />
            </label>
            <button onClick={() => setAdding(true)} className="h-12 rounded-full bg-[#262626] pl-5 pr-2 text-white flex items-center gap-3">
              Ajouter un candidat <span className="h-8 w-8 rounded-full bg-[#F9D54A] grid place-items-center"><Plus className="h-4 w-4 text-[#262626]" /></span>
            </button>
          </div>
        </div>

        {err && (
          <div role="alert" className="mt-4 flex items-center justify-between rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {err}<button onClick={() => setErr(null)} aria-label="Fermer"><X className="h-4 w-4" /></button>
          </div>
        )}

        {isLoading ? <p className="mt-10 text-[#6E6E6E]">Chargement…</p> : isError ? <p className="mt-10 text-red-700">Impossible de charger les candidats.</p> : (
          <div className="mt-8 -mx-4 overflow-x-auto px-4 pb-4">
            <div className="flex gap-3">
              {STAGES.map((st) => {
                const items = list.filter((c) => c.pipeline_stage === st.key);
                const dark = st.key === "hired";
                return (
                  <section key={st.key} aria-label={st.label} className={`flex-1 basis-0 min-w-[212px] rounded-[28px] p-3 ${dark ? "bg-[#262626]" : "bg-white/55"}`}>
                    <div className="flex items-center justify-between px-2 pt-1 pb-3">
                      <h2 className={`text-[15px] ${dark ? "text-white" : "text-[#262626]"}`}>{st.label}</h2>
                      <span className={`h-7 min-w-7 px-2 rounded-full grid place-items-center text-[13px] ${dark ? "bg-[#F9D54A] text-[#262626]" : "bg-white text-[#262626]"}`}>{items.length}</span>
                    </div>
                    <ul className="space-y-2">
                      {items.map((c) => (
                        <li key={c.id}>
                          <button onClick={() => setOpenId(c.id)} className="w-full rounded-[20px] bg-white p-4 text-left hover:shadow-[0_8px_24px_rgba(38,38,38,0.08)] transition">
                            <div className="flex items-center gap-3">
                              <Initials name={`${c.first_name} ${c.last_name}`} size={36} />
                              <div className="min-w-0">
                                <div className="truncate text-[15px] text-[#262626]">{c.first_name} {c.last_name}</div>
                                <div className="truncate text-[13px] text-[#6E6E6E]">{c.position_applied || "Poste non précisé"}</div>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2 text-[12px] text-[#6E6E6E]">
                              <span className="truncate">{sourceLabel(c.source)}</span><span className="whitespace-nowrap">{ago(c.applied_at)}</span>
                            </div>
                          </button>
                        </li>
                      ))}
                      {!items.length && <li className="rounded-[20px] border border-dashed border-[#262626]/15 px-4 py-6 text-center text-[13px] text-[#6E6E6E]">Personne pour l’instant</li>}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {open && <Detail c={open} busy={save.isPending} onClose={() => setOpenId(null)} onMove={(s) => move(open, s)}
        onNotes={(notes) => save.mutate({ method: "PATCH", url: `/api/team/candidates/${open.id}`, body: { notes } })} />}
      {adding && <AddForm busy={save.isPending} onClose={() => setAdding(false)}
        onSave={(body) => save.mutateAsync({ method: "POST", url: "/api/team/candidates", body }).then(() => setAdding(false)).catch(() => null)} />}
    </Layout>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-[440px] overflow-y-auto bg-[#F6F5F0] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[24px] font-light text-[#262626]">{title}</h2>
          <button onClick={onClose} aria-label="Fermer" className="h-10 w-10 rounded-full bg-white grid place-items-center"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Detail({ c, busy, onClose, onMove, onNotes }: { c: Candidate; busy: boolean; onClose: () => void; onMove: (s: Stage) => void; onNotes: (n: string) => void }) {
  const st = STAGES.find((s) => s.key === c.pipeline_stage) || STAGES[0];
  const [notes, setNotes] = useState(c.notes || "");
  return (
    <Sheet title={`${c.first_name} ${c.last_name}`} onClose={onClose}>
      <p className="mt-1 text-[#6E6E6E]">{c.position_applied || "Poste non précisé"}, {sourceLabel(c.source).toLowerCase()}, candidature reçue {ago(c.applied_at).replace(/ j$/, " jours")}.</p>
      <div className="mt-5 rounded-[24px] bg-white p-5">
        <div className="text-[13px] text-[#6E6E6E]">Étape actuelle</div>
        <div className="mt-1 text-[20px] text-[#262626]">{st.label}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {st.next && (
            <button disabled={busy} onClick={() => onMove(st.next!)} className="h-11 rounded-full bg-[#262626] pl-5 pr-2 text-white flex items-center gap-3 disabled:opacity-50">
              {st.action}<span className="h-7 w-7 rounded-full bg-[#F9D54A] grid place-items-center"><ArrowRight className="h-4 w-4 text-[#262626]" /></span>
            </button>
          )}
          {c.pipeline_stage !== "rejected" && c.pipeline_stage !== "hired" && (
            <button disabled={busy} onClick={() => onMove("rejected")} className="h-11 rounded-full border border-[#262626]/20 px-5 text-[#262626] disabled:opacity-50">Ne pas retenir</button>
          )}
          {(c.pipeline_stage === "rejected" || c.pipeline_stage === "hired") && (
            <button disabled={busy} onClick={() => onMove("applied")} className="h-11 rounded-full border border-[#262626]/20 px-5 text-[#262626] flex items-center gap-2 disabled:opacity-50"><Undo2 className="h-4 w-4" />Remettre en nouvelle candidature</button>
          )}
        </div>
      </div>
      <div className="mt-3 grid gap-2">
        {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><Mail className="h-4 w-4" />{c.email}</a>}
        {c.phone && <a href={`tel:${c.phone}`} className="flex items-center gap-3 rounded-[20px] bg-white px-5 py-4 text-[#262626]"><Phone className="h-4 w-4" />{c.phone}</a>}
      </div>
      <label className="mt-5 block">
        <span className="text-[13px] text-[#6E6E6E]">Notes</span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} placeholder="Disponibilités, impressions après l’entretien…"
          className="mt-1 w-full rounded-[20px] bg-white border border-[#EDEAE0] p-4 text-[15px] outline-none focus:border-[#262626]" />
      </label>
      <button disabled={busy || notes === (c.notes || "")} onClick={() => onNotes(notes)} className="mt-2 h-11 rounded-full bg-white px-5 text-[#262626] disabled:opacity-40">Enregistrer les notes</button>
    </Sheet>
  );
}

function AddForm({ busy, onClose, onSave }: { busy: boolean; onClose: () => void; onSave: (b: any) => void }) {
  const [f, setF] = useState({ first_name: "", last_name: "", email: "", phone: "", position_applied: "Agent terrain", source: "direct", notes: "" });
  const set = (k: keyof typeof f) => (e: any) => setF({ ...f, [k]: e.target.value });
  const ok = f.first_name.trim() && f.last_name.trim();
  return (
    <Sheet title="Nouveau candidat" onClose={onClose}>
      <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); if (ok) onSave(f); }}>
        <div className="grid grid-cols-2 gap-3">
          <input aria-label="Prénom" placeholder="Prénom" value={f.first_name} onChange={set("first_name")} className={field} required />
          <input aria-label="Nom" placeholder="Nom" value={f.last_name} onChange={set("last_name")} className={field} required />
        </div>
        <input aria-label="Email" type="email" placeholder="Email (facultatif)" value={f.email} onChange={set("email")} className={field} />
        <input aria-label="Téléphone" placeholder="Téléphone (facultatif)" value={f.phone} onChange={set("phone")} className={field} />
        <input aria-label="Poste" placeholder="Poste" value={f.position_applied} onChange={set("position_applied")} className={field} />
        <select aria-label="Source" value={f.source} onChange={set("source")} className={field}>
          {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <textarea aria-label="Notes" placeholder="Notes (facultatif)" value={f.notes} onChange={set("notes")} rows={3} className="w-full rounded-2xl bg-white border border-[#EDEAE0] p-4 text-[15px] outline-none focus:border-[#262626]" />
        <button type="submit" disabled={!ok || busy} className="h-12 w-full rounded-full bg-[#262626] text-white disabled:opacity-40">Ajouter au recrutement</button>
      </form>
    </Sheet>
  );
}
