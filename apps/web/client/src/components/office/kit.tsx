import React from "react";
import { X, Search } from "lucide-react";

// Shared pieces for the office pages, so every page speaks the same visual language.

export const money = (n: number, digits = 0) =>
  `${(Number(n) || 0).toLocaleString("fr-CA", { minimumFractionDigits: digits, maximumFractionDigits: digits })} $`;

export function PageHead({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <h1 className="text-[40px] sm:text-[52px] leading-none font-extralight tracking-tight text-[#262626]">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[#6E6E6E]">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

export function SearchBox({ value, onChange, label = "Rechercher", width = "w-60" }: { value: string; onChange: (v: string) => void; label?: string; width?: string }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={label}
        className={`h-12 ${width} rounded-full bg-white border border-[#EDEAE0] pl-10 pr-4 text-[14px] outline-none focus:border-[#262626]`} />
    </label>
  );
}

export function Chips<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { key: T; label: string; count?: number }[] }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {items.map((it) => {
        const on = it.key === value;
        return (
          <button key={it.key} role="tab" aria-selected={on} onClick={() => onChange(it.key)}
            className={`h-10 rounded-full px-4 text-[14px] flex items-center gap-2 transition ${on ? "bg-[#262626] text-white" : "bg-white/70 text-[#262626] hover:bg-white"}`}>
            {it.label}
            {it.count != null && <span className={`text-[12px] ${on ? "text-[#F9D54A]" : "text-[#6E6E6E]"}`}>{it.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Sheet({ title, sub, onClose, children, wide }: { title: string; sub?: React.ReactNode; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`h-full w-full ${wide ? "max-w-[560px]" : "max-w-[440px]"} overflow-y-auto bg-[#F6F5F0] p-6`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-[26px] leading-tight font-light text-[#262626]">{title}</h2>
            {sub && <p className="mt-1 text-[#6E6E6E]">{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="Fermer" className="h-10 w-10 flex-none rounded-full bg-white grid place-items-center"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Stat({ label, value, note, dark }: { label: string; value: React.ReactNode; note?: React.ReactNode; dark?: boolean }) {
  return (
    <div className={`rounded-[22px] p-4 ${dark ? "bg-[#262626] text-white" : "bg-white"}`}>
      <div className={`text-[13px] ${dark ? "text-white/60" : "text-[#6E6E6E]"}`}>{label}</div>
      <div className="mt-1 text-[28px] leading-none font-extralight tabular-nums">{value}</div>
      {note && <div className={`mt-2 text-[12px] ${dark ? "text-[#F9D54A]" : "text-[#6E6E6E]"}`}>{note}</div>}
    </div>
  );
}

export function ErrorBar({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null;
  return (
    <div role="alert" className="mt-4 flex items-center justify-between rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}<button onClick={onClose} aria-label="Fermer"><X className="h-4 w-4" /></button>
    </div>
  );
}

export const field = "h-12 w-full rounded-2xl bg-white border border-[#EDEAE0] px-4 text-[15px] outline-none focus:border-[#262626]";
export const primaryBtn = "h-12 rounded-full bg-[#262626] px-5 text-white disabled:opacity-40";
export const ghostBtn = "h-11 rounded-full border border-[#262626]/20 px-5 text-[#262626] disabled:opacity-40";

export const errText = (e: any) => String(e?.message || "Action impossible").replace(/^\d+:\s*/, "").replace(/^\{"error":"(.*)"\}$/, "$1");

export function downloadCsv(name: string, rows: (string | number | null | undefined)[][]) {
  const esc = (v: any) => { const s = v == null ? "" : String(v); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(esc).join(";")).join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
