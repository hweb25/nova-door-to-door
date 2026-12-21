import { useState, useEffect } from "react";
import { useSimpleAuth } from "@/hooks/use-simple-auth";
import { Loader2, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useLocation } from "wouter";

// Dot matrix echoing the dashboard's "Présence terrain" card: decorative only.
const DOTS = Array.from({ length: 20 * 9 }, (_, i) => {
  const col = i % 20;
  const row = Math.floor(i / 20);
  const lit = (col * 7 + row * 3) % 5 < 3 && row >= (col % 4 === 0 ? 2 : 0);
  return lit;
});

export default function SimpleAuth() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const { login, isLoading, user } = useSimpleAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) setLocation("/dashboard");
  }, [user, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(username, password);
      setLocation("/dashboard");
    } catch {
      // The auth context shows the error toast.
    }
  };

  const field =
    "w-full h-12 rounded-full bg-white/80 border border-[#E3DFD3] px-5 text-[15px] text-[#262626] placeholder:text-[#B5B2A8] outline-none transition focus:border-[#262626] focus:ring-4 focus:ring-[#F9D54A]/40";

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-10 py-5 flex flex-col">
      <header className="flex items-center justify-between">
        <span className="inline-flex items-center h-10 px-5 rounded-full border border-[#262626]/30 text-[17px] font-light text-[#262626]">
          Nova
        </span>
        <span className="hidden sm:inline text-sm text-[#6E6E6E]">Door to door, au quotidien</span>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-6 items-stretch mt-8 lg:mt-10">
        {/* Form */}
        <section className="min-w-0 flex flex-col justify-center lg:pr-10">
          <h1 className="text-[44px] sm:text-[64px] leading-[1.02] font-extralight tracking-tight text-[#262626]">
            Bon retour
          </h1>
          <p className="mt-3 text-[#6E6E6E] text-base max-w-sm">
            Connectez-vous pour suivre vos agents, vos adresses et les dons du jour.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4 max-w-md">
            <div className="space-y-1.5">
              <label htmlFor="username" className="text-sm text-[#6E6E6E] pl-5">Adresse email</label>
              <input
                id="username"
                type="email"
                autoComplete="email"
                placeholder="vous@exemple.com"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={field}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm text-[#6E6E6E] pl-5">Mot de passe</label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${field} pr-12`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full grid place-items-center text-[#6E6E6E] hover:bg-[#262626]/5"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group mt-2 w-full h-12 rounded-full bg-[#262626] text-white text-[15px] flex items-center justify-between pl-6 pr-1.5 transition disabled:opacity-60"
            >
              <span>{isLoading ? "Connexion…" : "Se connecter"}</span>
              <span className="h-9 w-9 rounded-full bg-[#F9D54A] text-[#262626] grid place-items-center transition group-hover:rotate-45">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
              </span>
            </button>
          </form>
        </section>

        {/* Visual */}
        <section className="min-w-0 hidden md:grid grid-rows-[auto_1fr] gap-6">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "À visiter", cls: "bg-[#262626] text-white" },
              { label: "Acceptées", cls: "bg-[#F9D54A] text-[#262626]" },
              { label: "Absents", cls: "border border-[#262626]/40 text-[#262626]" },
            ].map((p) => (
              <div key={p.label} className="space-y-2">
                <p className="text-sm text-[#6E6E6E]">{p.label}</p>
                <div className={`h-11 rounded-full ${p.cls}`} />
              </div>
            ))}
          </div>

          <div className="rounded-[28px] bg-[#262626] text-white p-7 flex flex-col justify-between min-h-[340px]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg">Présence terrain</p>
                <p className="text-sm text-white/60 mt-1">Chaque point, un agent sur la route.</p>
              </div>
              <span className="h-10 w-10 rounded-full bg-white/10 grid place-items-center">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="grid gap-2 mt-8" style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }} aria-hidden="true">
              {DOTS.map((on, i) => (
                <span key={i} className={`aspect-square rounded-full ${on ? "bg-[#F9D54A]" : "bg-white/15"}`} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
