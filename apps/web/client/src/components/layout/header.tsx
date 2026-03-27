import React from "react";
import { Globe, Smartphone, Download, Search, Sparkles, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NotificationBell } from "@/components/notifications/notification-bell";
import ProfileDropdown from "@/components/profile/profile-dropdown";
import { ThemeToggle } from "@/components/theme/theme-toggle";

interface HeaderProps {
  toggleSidebar: () => void;
  user: {
    id: number;
    name: string;
    role: string;
    avatar: string;
  };
}

const getBreadcrumb = (path: string, t: Function): { label: string; parent?: string }[] => {
  const crumbs: { label: string; parent?: string }[] = [];

  if (path === '/' || path === '/dashboard') {
    crumbs.push({ label: 'Tableau de bord' });
  } else if (path.startsWith('/hr')) {
    crumbs.push({ label: 'RH', parent: '/hr' });
    if (path === '/hr/recruitment') crumbs.push({ label: 'Recrutement' });
    else if (path === '/hr/roles') crumbs.push({ label: 'R\u00f4les' });
    else if (path === '/hr/training') crumbs.push({ label: 'Formation' });
  } else if (path === '/collectors') {
    crumbs.push({ label: 'Agents actifs' });
  } else if (path === '/map') {
    crumbs.push({ label: 'Carte' });
  } else if (path === '/finance') {
    crumbs.push({ label: 'Finance' });
  } else if (path === '/analytics') {
    crumbs.push({ label: 'Analytics' });
  } else if (path === '/settings') {
    crumbs.push({ label: 'Param\u00e8tres' });
  } else if (path === '/notifications') {
    crumbs.push({ label: 'Notifications' });
  } else {
    const name = path.split('/').pop() || 'Page';
    crumbs.push({ label: name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ') });
  }

  return crumbs;
};

const Header: React.FC<HeaderProps> = ({ toggleSidebar, user }) => {
  const [location] = useLocation();
  const { t, i18n } = useTranslation();
  const breadcrumbs = getBreadcrumb(location, t);

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
  };

  return (
    <>
      {/* Mobile Navigation Header */}
      <div className="md:hidden fixed top-0 left-0 w-full z-50 flex flex-col h-auto"
        style={{
          background: 'rgba(11, 15, 26, 0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.04)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.3)',
        }}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center">
            <button id="mobile-menu-button" className="mr-3 p-1.5 rounded-xl hover:bg-white/[0.05] transition-all duration-300" onClick={toggleSidebar}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', boxShadow: '0 0 12px rgba(16,185,129,0.25)' }}
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-bold nova-gradient-text">Nova</span>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger className="p-2 rounded-xl hover:bg-white/[0.05] transition-all duration-300">
                <Globe className="h-4 w-4 text-slate-400" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[#1A1F2E] border-white/10">
                <DropdownMenuItem onClick={() => changeLanguage('en')} className="text-slate-200 hover:bg-white/[0.05]">
                  {t("settings.english")}
                  {i18n.language === 'en' && <span className="ml-2 text-emerald-400">&#10003;</span>}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('fr')} className="text-slate-200 hover:bg-white/[0.05]">
                  {t("settings.french")}
                  {i18n.language === 'fr' && <span className="ml-2 text-emerald-400">&#10003;</span>}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <ThemeToggle />
            <a href="/mobile-download" className="p-2 rounded-xl text-slate-400 hover:bg-white/[0.05] transition-all duration-300">
              <Smartphone className="h-4 w-4" />
            </a>
            <NotificationBell userId={user.id} />
            <ProfileDropdown />
          </div>
        </div>

        {/* Mobile search */}
        <div className="pb-3 pt-0 px-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="w-4 h-4 text-slate-500" />
            </div>
            <input
              type="search"
              className="w-full py-2.5 pl-10 pr-4 rounded-xl text-sm text-slate-200 placeholder-slate-500 outline-none transition-all duration-300"
              placeholder={t("common.search")}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.08)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>
      </div>

      {/* Desktop Navigation Header */}
      <header className="hidden md:flex items-center justify-between px-6 py-3"
        style={{
          background: 'rgba(11, 15, 26, 0.6)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.04)',
        }}
      >
        <div className="flex items-center gap-3">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm">
            <span className="text-slate-500">Nova</span>
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={i}>
                <ChevronRight className="h-3 w-3 text-slate-600" />
                <span className={i === breadcrumbs.length - 1 ? "text-slate-200 font-medium" : "text-slate-400"}>
                  {crumb.label}
                </span>
              </React.Fragment>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-2">
          {/* Search bar */}
          <div className="relative mr-2 hidden lg:block w-72">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="w-4 h-4 text-slate-500" />
            </div>
            <input
              type="search"
              className="w-full py-2 pl-10 pr-4 rounded-xl text-sm text-slate-200 placeholder-slate-500 outline-none transition-all duration-300"
              placeholder={t("common.search")}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.08), 0 0 20px rgba(16, 185, 129, 0.05)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Language Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] transition-all duration-300">
              <Globe className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-[#1A1F2E] border-white/10">
              <DropdownMenuItem onClick={() => changeLanguage('en')} className="text-slate-200 hover:bg-white/[0.05]">
                {t("settings.english")}
                {i18n.language === 'en' && <span className="ml-2 text-emerald-400">&#10003;</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeLanguage('fr')} className="text-slate-200 hover:bg-white/[0.05]">
                {t("settings.french")}
                {i18n.language === 'fr' && <span className="ml-2 text-emerald-400">&#10003;</span>}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme toggle */}
          <ThemeToggle />

          {/* Mobile App Download */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href="/downloads/download-instructions.html"
                  target="_blank"
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] transition-all duration-300"
                >
                  <Smartphone className="h-4 w-4" />
                </a>
              </TooltipTrigger>
              <TooltipContent className="bg-[#1A1F2E] border-white/10 text-slate-200">
                <p>{t("common.downloadCollectorApp")}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Notification button */}
          <div className="relative">
            <NotificationBell userId={user.id} />
          </div>

          {/* User menu */}
          <ProfileDropdown />
        </div>
      </header>
    </>
  );
};

export default Header;
