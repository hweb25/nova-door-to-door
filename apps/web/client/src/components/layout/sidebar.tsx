import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  BarChart,
  MapPin,
  Users,
  UserPlus,
  Wallet,
  GraduationCap,
  Bell,
  Settings,
  LineChart,
  UserRoundPlus,
  Brain,
  Zap,
  Award,
  Layers,
  CreditCard,
  Home,
  LayoutDashboard,
  FileText,
  LogOut,
  QrCode,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Navigation,
  Upload,
  Gamepad2,
  Smartphone,
  ClipboardCheck,
  PanelLeftClose,
  PanelLeft,
  Building2,
  Plus,
  Check,
  Sun,
  Shield,
  Wrench,
  Globe,
  HomeIcon,
  Bug,
  Megaphone,
  Heart
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LogoutButton } from "@/components/logout-button";

// Industry definitions
export const INDUSTRIES = [
  { key: 'charity', label: 'Charité & Dons', icon: Heart, color: '#10B981', initials: 'CD' },
  { key: 'home_improvement', label: 'Rénovation', icon: HomeIcon, color: '#6366F1', initials: 'RN' },
  { key: 'home_security', label: 'Sécurité', icon: Shield, color: '#EF4444', initials: 'SC' },
  { key: 'home_services', label: 'Services', icon: Wrench, color: '#F59E0B', initials: 'SV' },
  { key: 'telecom', label: 'Télécom', icon: Globe, color: '#3B82F6', initials: 'TL' },
  { key: 'solar', label: 'Solaire', icon: Sun, color: '#F97316', initials: 'SL' },
  { key: 'real_estate', label: 'Immobilier', icon: Building2, color: '#8B5CF6', initials: 'IM' },
  { key: 'pest_control', label: 'Antiparasitaire', icon: Bug, color: '#14B8A6', initials: 'AP' },
  { key: 'political', label: 'Campagnes', icon: Megaphone, color: '#EC4899', initials: 'CP' },
];

export interface Company {
  id: string;
  name: string;
  industry: string;
  color: string;
  initials: string;
  agents_count: number;
}

// Demo companies
const DEMO_COMPANIES: Company[] = [
  { id: '1', name: 'AZIRM Foundation', industry: 'charity', color: '#10B981', initials: 'AF', agents_count: 8 },
  { id: '2', name: 'SolarMax Québec', industry: 'solar', color: '#F97316', initials: 'SM', agents_count: 12 },
  { id: '3', name: 'SecurHome MTL', industry: 'home_security', color: '#EF4444', initials: 'SH', agents_count: 6 },
  { id: '4', name: 'Bell Porte-à-Porte', industry: 'telecom', color: '#3B82F6', initials: 'BP', agents_count: 15 },
  { id: '5', name: 'RénoPlus Inc.', industry: 'home_improvement', color: '#6366F1', initials: 'RP', agents_count: 9 },
  { id: '6', name: 'Immobilier Montréal', industry: 'real_estate', color: '#8B5CF6', initials: 'IM', agents_count: 7 },
  { id: '7', name: 'GreenPest Solutions', industry: 'pest_control', color: '#14B8A6', initials: 'GP', agents_count: 4 },
  { id: '8', name: 'Parti Avenir QC', industry: 'political', color: '#EC4899', initials: 'PA', agents_count: 20 },
];

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  user: {
    name: string;
    role: string;
    avatar: string;
  };
}

type MenuItem = {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
};

type MenuSection = {
  title: string;
  items: MenuItem[];
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, user }) => {
  const [location] = useLocation();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'Principal': true,
    'Collecteurs': true,
    'Adresses': false,
    'Finance': false,
    'Gestion': false,
    'Avancé': false,
    'Communication': false,
    'Système': false,
  });
  const [showCompanySwitcher, setShowCompanySwitcher] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company>(DEMO_COMPANIES[0]);

  const currentIndustry = INDUSTRIES.find(i => i.key === selectedCompany.industry);

  const switchCompany = (company: Company) => {
    setSelectedCompany(company);
    setShowCompanySwitcher(false);
  };

  const toggleSection = (title: string) => {
    setExpandedSections(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const isActive = (href: string) => {
    return location === href || (href !== '/' && href !== '/dashboard' && location.startsWith(href));
  };

  const sections: MenuSection[] = [
    {
      title: "Principal",
      items: [
        { href: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "Tableau de bord" },
        { href: "/companies", icon: <Building2 className="w-4 h-4" />, label: "Entreprises" },
        { href: "/map", icon: <MapPin className="w-4 h-4" />, label: "Carte" },
        { href: "/notifications", icon: <Bell className="w-4 h-4" />, label: "Notifications", badge: 3 },
      ]
    },
    {
      title: "Collecteurs",
      items: [
        { href: "/collectors", icon: <Users className="w-4 h-4" />, label: "Collecteurs actifs" },
        { href: "/collector-tracking", icon: <Navigation className="w-4 h-4" />, label: "Suivi temps réel" },
        { href: "/performance", icon: <BarChart className="w-4 h-4" />, label: "Performance" },
      ]
    },
    {
      title: "Adresses",
      items: [
        { href: "/donor-addresses", icon: <Home className="w-4 h-4" />, label: "Adresses donateurs" },
        { href: "/address-assignment", icon: <UserPlus className="w-4 h-4" />, label: "Assignation" },
        { href: "/bulk-address-management", icon: <Upload className="w-4 h-4" />, label: "Gestion en masse" },
      ]
    },
    {
      title: "Finance",
      items: [
        { href: "/finance", icon: <CreditCard className="w-4 h-4" />, label: "Finance" },
        { href: "/wallets", icon: <Wallet className="w-4 h-4" />, label: "Portefeuilles" },
        { href: "/gestion-portefeuilles", icon: <Wallet className="w-4 h-4" />, label: "Gestion portefeuilles" },
      ]
    },
    {
      title: "Gestion",
      items: [
        { href: "/documents", icon: <FileText className="w-4 h-4" />, label: "Documents" },
        { href: "/badges", icon: <QrCode className="w-4 h-4" />, label: "Badges" },
        { href: "/training", icon: <GraduationCap className="w-4 h-4" />, label: "Formations" },
        { href: "/interview-management", icon: <ClipboardCheck className="w-4 h-4" />, label: "Entretiens" },
      ]
    },
    {
      title: "Avancé",
      items: [
        { href: "/analytics", icon: <LineChart className="w-4 h-4" />, label: "Analytics" },
        { href: "/ai-dashboard", icon: <Brain className="w-4 h-4" />, label: "IA Dashboard" },
        { href: "/gamification", icon: <Gamepad2 className="w-4 h-4" />, label: "Gamification" },
        { href: "/campaigns", icon: <Zap className="w-4 h-4" />, label: "Campagnes" },
        { href: "/mlm", icon: <Layers className="w-4 h-4" />, label: "MLM" },
      ]
    },
    {
      title: "Communication",
      items: [
        { href: "/chat", icon: <MessageSquare className="w-4 h-4" />, label: "Chat" },
        { href: "/collaboration", icon: <UserRoundPlus className="w-4 h-4" />, label: "Collaboration" },
      ]
    },
    {
      title: "Système",
      items: [
        { href: "/settings", icon: <Settings className="w-4 h-4" />, label: "Paramètres" },
        { href: "/mobile", icon: <Smartphone className="w-4 h-4" />, label: "Application mobile" },
      ]
    },
  ];

  // Collapsed sidebar - icon only with tooltips
  if (!isOpen) {
    return (
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-16 bg-[#0F172A] border-r border-[#1E293B] z-30 flex-col shadow-sm">
        {/* Logo */}
        <div className="h-14 flex items-center justify-center border-b border-[#1E293B]">
          <Link href="/dashboard">
            <div className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center hover:scale-105 transition-transform">
              <span className="text-white font-bold text-sm">A</span>
            </div>
          </Link>
        </div>

        {/* Expand button */}
        <button
          onClick={toggleSidebar}
          className="mx-auto mt-2 mb-1 p-1.5 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {/* Icon nav */}
        <nav className="flex-1 overflow-y-auto py-2 space-y-1 px-2">
          <TooltipProvider delayDuration={0}>
            {sections.flatMap(section => section.items).map((item, i) => (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    className={`relative flex items-center justify-center p-2.5 rounded-lg transition-colors ${
                      isActive(item.href)
                        ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"
                        : "text-slate-400 hover:bg-[#1E293B] hover:text-emerald-400"
                    }`}
                  >
                    {item.icon}
                    {item.badge && item.badge > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  <p className="text-xs">{item.label}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </nav>

        {/* User avatar */}
        <div className="p-2 border-t border-[#1E293B]">
          <div className="flex items-center justify-center">
            <div className="relative">
              <img
                src={user.avatar}
                alt=""
                className="h-8 w-8 rounded-full object-cover ring-2 ring-[#1E293B]"
              />
              <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 border border-[#0F172A]"></span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // Expanded sidebar
  return (
    <aside
      id="sidebar"
      className={`fixed inset-y-0 left-0 w-60 bg-[#0F172A] border-r border-[#1E293B] z-40 md:z-30 transform transition-transform duration-200 ease-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col shadow-lg md:shadow-sm`}
    >
      {/* Header: Logo + collapse */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-[#1E293B] shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <img
            src="/assets/azirm-logo-transparent.png"
            alt="AZIRM"
            className="h-7 w-auto group-hover:scale-105 transition-transform brightness-0 invert"
          />
        </Link>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors hidden md:flex"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Company Switcher */}
      <div className="px-3 py-3 border-b border-[#1E293B] shrink-0 relative">
        <button
          onClick={() => setShowCompanySwitcher(!showCompanySwitcher)}
          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[#1E293B] transition-colors group"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${selectedCompany.color}20` }}
          >
            <span className="font-bold text-sm" style={{ color: selectedCompany.color }}>{selectedCompany.initials}</span>
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-semibold text-slate-200 truncate">{selectedCompany.name}</p>
            <p className="text-[10px] text-slate-500">{currentIndustry?.label || 'Organisation'}</p>
          </div>
          <ChevronDown className={`w-3 h-3 text-slate-500 group-hover:text-slate-300 shrink-0 transition-transform ${showCompanySwitcher ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown */}
        {showCompanySwitcher && (
          <div className="absolute left-3 right-3 top-full mt-1 bg-[#1E293B] rounded-xl border border-[#334155] shadow-2xl z-50 max-h-[400px] overflow-y-auto">
            <div className="p-2">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-1.5">Changer d'entreprise</p>
              {DEMO_COMPANIES.map((company) => {
                const ind = INDUSTRIES.find(i => i.key === company.industry);
                const IndIcon = ind?.icon || Building2;
                return (
                  <button
                    key={company.id}
                    onClick={() => switchCompany(company)}
                    className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg transition-colors ${
                      selectedCompany.id === company.id
                        ? 'bg-emerald-500/10 border border-emerald-500/30'
                        : 'hover:bg-[#0F172A]'
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${company.color}20` }}
                    >
                      <IndIcon className="w-3.5 h-3.5" style={{ color: company.color }} />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-xs font-medium text-slate-200 truncate">{company.name}</p>
                      <p className="text-[10px] text-slate-500">{ind?.label} · {company.agents_count} agents</p>
                    </div>
                    {selectedCompany.id === company.id && (
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="border-t border-[#334155] p-2">
              <Link
                href="/companies"
                onClick={() => setShowCompanySwitcher(false)}
                className="flex items-center gap-2 px-2 py-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-[#0F172A] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="text-xs">Gérer les entreprises</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2">
        {sections.map((section) => (
          <div key={section.title} className="mb-0.5">
            {/* Section header - clickable to expand/collapse */}
            <button
              onClick={() => toggleSection(section.title)}
              className="w-full flex items-center justify-between px-4 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-300 transition-colors"
            >
              <span>{section.title}</span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${expandedSections[section.title] ? '' : '-rotate-90'}`} />
            </button>

            {/* Section items */}
            {expandedSections[section.title] && (
              <ul className="px-2 space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (window.innerWidth < 768) {
                          toggleSidebar();
                        }
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-all duration-150 ${
                        isActive(item.href)
                          ? "bg-emerald-500 text-white font-medium shadow-sm shadow-emerald-500/20"
                          : "text-slate-300 hover:bg-[#1E293B] hover:text-white"
                      }`}
                    >
                      <span className={isActive(item.href) ? "text-white" : "text-slate-500"}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${
                          isActive(item.href)
                            ? "bg-white/20 text-white"
                            : "bg-red-500/20 text-red-400"
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>

      {/* User info */}
      <div className="p-3 border-t border-[#1E293B] shrink-0 bg-[#0F172A]">
        <div className="flex items-center gap-2.5">
          <div className="relative shrink-0">
            <img
              src={user.avatar}
              alt=""
              className="h-8 w-8 rounded-full object-cover ring-2 ring-[#1E293B]"
            />
            <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 border border-[#0F172A]"></span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-200 truncate">{user.name}</p>
            <p className="text-[10px] text-slate-500">{user.role}</p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
