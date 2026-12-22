import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Bell, ChevronDown, LogOut, Menu, Settings, User, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSimpleAuth } from "@/hooks/use-simple-auth";

interface LayoutProps {
  children: React.ReactNode;
  disableSidebar?: boolean;
}

type NavLink = { href: string; label: string };
type NavGroup = { label: string; href?: string; links?: NavLink[] };

export const NAV: NavGroup[] = [
  { label: "Tableau de bord", href: "/dashboard" },
  {
    label: "Agents",
    links: [
      { href: "/collectors", label: "Agents actifs" },
      { href: "/collector-tracking", label: "Suivi en temps réel" },
      { href: "/performance", label: "Performance" },
      { href: "/ranks", label: "Rangs" },
    ],
  },
  {
    label: "Adresses",
    links: [
      { href: "/donor-addresses", label: "Adresses donateurs" },
      { href: "/address-assignment", label: "Assignation" },
      { href: "/bulk-address-management", label: "Import en masse" },
    ],
  },
  {
    label: "Équipe",
    links: [
      { href: "/hr", label: "Ressources humaines" },
      { href: "/hr/recruitment", label: "Recrutement" },
      { href: "/interviews", label: "Entretiens" },
      { href: "/training-management", label: "Formations" },
      { href: "/organigram", label: "Organigramme" },
      { href: "/hr/roles", label: "Rôles" },
    ],
  },
  {
    label: "Finance",
    links: [
      { href: "/finance", label: "Dons et dépenses" },
      { href: "/wallets", label: "Portefeuilles" },
      { href: "/gestion-portefeuilles", label: "Gestion des portefeuilles" },
    ],
  },
  { label: "En direct", href: "/live" },
  {
    label: "Plus",
    links: [
      { href: "/companies", label: "Entreprises" },
      { href: "/analytics", label: "Analyses" },
      { href: "/campaigns", label: "Campagnes" },
      { href: "/documents", label: "Documents" },
      { href: "/badges", label: "Badges" },
      { href: "/gamification", label: "Défis" },
      { href: "/chat", label: "Messagerie" },
      { href: "/mobile", label: "Application mobile" },
    ],
  },
];

function isGroupActive(group: NavGroup, path: string) {
  if (group.href) return path === group.href || (group.href !== "/" && path.startsWith(group.href + "/"));
  return !!group.links?.some((l) => path === l.href || path.startsWith(l.href + "/"));
}

const pill =
  "inline-flex items-center gap-1 h-9 px-4 rounded-full text-[13px] font-normal whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262626]";

export function Initials({ name, photo, size = 36 }: { name: string; photo?: string | null; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  if (photo) {
    return <img src={photo} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#FBEFB8] text-[#262626] font-medium"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials || "N"}
    </span>
  );
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [location, setLocation] = useLocation();
  const { user, logout } = useSimpleAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const name = (user as any)?.full_name || (user as any)?.username || "Utilisateur";
  const role = (user as any)?.role === "admin" ? "Administrateur" : "Utilisateur";

  const signOut = async () => {
    try {
      await logout();
    } finally {
      setLocation("/auth");
    }
  };

  return (
    <div className="min-h-screen w-full text-[#262626]">
      <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-10 pt-5 pb-3 backdrop-blur-md bg-[#ECEBE6]/60">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center h-11 px-5 rounded-full border border-[#262626]/40 text-[22px] font-light tracking-tight"
          >
            Nova
          </Link>

          <nav aria-label="Navigation principale" className="hidden lg:flex flex-1 justify-center">
            <div className="flex items-center gap-1 p-1 rounded-full bg-white/70 border border-white">
              {NAV.map((group) => {
                const active = isGroupActive(group, location);
                const cls = `${pill} ${active ? "bg-[#262626] text-white" : "text-[#262626] hover:bg-[#262626]/5"}`;
                if (group.href) {
                  return (
                    <Link key={group.label} href={group.href} className={cls} aria-current={active ? "page" : undefined}>
                      {group.label}
                    </Link>
                  );
                }
                return (
                  <DropdownMenu key={group.label}>
                    <DropdownMenuTrigger className={cls}>
                      {group.label}
                      <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="rounded-2xl p-1.5 min-w-[220px] bg-white/95 border-white">
                      {group.links!.map((l) => (
                        <DropdownMenuItem key={l.href} onSelect={() => setLocation(l.href)} className="rounded-xl px-3 py-2 text-[13px] cursor-pointer">
                          {l.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link href="/settings" className={`${pill} hidden sm:inline-flex bg-white/70 border border-white h-11 px-4 gap-2`}>
              <Settings className="h-4 w-4" />
              Paramètres
            </Link>
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center h-11 w-11 rounded-full bg-white/70 border border-white"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2.5 right-3 h-2 w-2 rounded-full bg-[#F9D54A] ring-2 ring-white" />
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Mon compte"
                className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-white/70 border border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#262626]"
              >
                <User className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-2xl p-1.5 min-w-[220px] bg-white/95 border-white">
                <DropdownMenuLabel className="px-3 py-2">
                  <div className="text-[14px] font-normal">{name}</div>
                  <div className="text-[12px] text-[#6E6E6E] font-normal">{role}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setLocation("/profile")} className="rounded-xl px-3 py-2 text-[13px] cursor-pointer">
                  Mon profil
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLocation("/settings")} className="rounded-xl px-3 py-2 text-[13px] cursor-pointer">
                  Paramètres
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={signOut} className="rounded-xl px-3 py-2 text-[13px] cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              type="button"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-full bg-[#262626] text-white"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Navigation mobile" className="lg:hidden mt-3 rounded-3xl bg-white/90 border border-white p-3 max-h-[70vh] overflow-y-auto">
            {NAV.map((group) => (
              <div key={group.label} className="py-1">
                {group.href ? (
                  <Link
                    href={group.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block rounded-2xl px-4 py-3 text-[15px] ${isGroupActive(group, location) ? "bg-[#262626] text-white" : ""}`}
                  >
                    {group.label}
                  </Link>
                ) : (
                  <>
                    <div className="px-4 pt-2 pb-1 text-[12px] text-[#6E6E6E]">{group.label}</div>
                    {group.links!.map((l) => (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setMenuOpen(false)}
                        className={`block rounded-2xl px-4 py-2.5 text-[15px] ${location === l.href ? "bg-[#262626] text-white" : ""}`}
                      >
                        {l.label}
                      </Link>
                    ))}
                  </>
                )}
              </div>
            ))}
          </nav>
        )}
      </header>

      <main className="w-full px-4 sm:px-6 lg:px-10 pb-10">{children}</main>
    </div>
  );
};

export default Layout;
