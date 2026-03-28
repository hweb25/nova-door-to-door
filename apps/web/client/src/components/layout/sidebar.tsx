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
  Heart,
  Briefcase,
  Network,
  Sparkles
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LogoutButton } from "@/components/logout-button";
import { useCompany } from "@/hooks/use-company";

// Industry definitions
export const INDUSTRIES = [
  { key: 'charity', label: 'Charit\u00e9 & Dons', icon: Heart, color: '#10B981', initials: 'CD' },
  { key: 'home_improvement', label: 'R\u00e9novation', icon: HomeIcon, color: '#6366F1', initials: 'RN' },
  { key: 'home_security', label: 'S\u00e9curit\u00e9', icon: Shield, color: '#EF4444', initials: 'SC' },
  { key: 'home_services', label: 'Services', icon: Wrench, color: '#F59E0B', initials: 'SV' },
  { key: 'telecom', label: 'T\u00e9l\u00e9com', icon: Globe, color: '#3B82F6', initials: 'TL' },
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
  { id: '2', name: 'SolarMax Qu\u00e9bec', industry: 'solar', color: '#F97316', initials: 'SM', agents_count: 12 },
  { id: '3', name: 'SecurHome MTL', industry: 'home_security', color: '#EF4444', initials: 'SH', agents_count: 6 },
  { id: '4', name: 'Bell Porte-\u00e0-Porte', industry: 'telecom', color: '#3B82F6', initials: 'BP', agents_count: 15 },
  { id: '5', name: 'R\u00e9noPlus Inc.', industry: 'home_improvement', color: '#6366F1', initials: 'RP', agents_count: 9 },
  { id: '6', name: 'Immobilier Montr\u00e9al', industry: 'real_estate', color: '#8B5CF6', initials: 'IM', agents_count: 7 },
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
    'Agents': true,
    'Ressources Humaines': false,
    'Adresses': false,
    'Finance': false,
    'Gestion': false,
    'Avanc\u00e9': false,
    'Communication': false,
    'Syst\u00e8me': false,
  });
  const [showCompanySwitcher, setShowCompanySwitcher] = useState(false);
  const { selectedCompany, setSelectedCompany, companies } = useCompany();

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
      title: "Agents",
      items: [
        { href: "/collectors", icon: <Users className="w-4 h-4" />, label: "Agents actifs" },
        { href: "/collector-tracking", icon: <Navigation className="w-4 h-4" />, label: "Suivi temps r\u00e9el" },
        { href: "/performance", icon: <BarChart className="w-4 h-4" />, label: "Performance" },
      ]
    },
    {
      title: "Ressources Humaines",
      items: [
        { href: "/hr", icon: <Briefcase className="w-4 h-4" />, label: "Dashboard RH" },
        { href: "/hr/recruitment", icon: <UserPlus className="w-4 h-4" />, label: "Recrutement" },
        { href: "/hr/training", icon: <GraduationCap className="w-4 h-4" />, label: "Formation & Onboarding" },
        { href: "/hr/assignments", icon: <Building2 className="w-4 h-4" />, label: "Affectations" },
        { href: "/organigram", icon: <Network className="w-4 h-4" />, label: "Organigramme" },
        { href: "/hr/roles", icon: <Shield className="w-4 h-4" />, label: "Gestion des R\u00f4les" },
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
      title: "Avanc\u00e9",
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
      title: "Syst\u00e8me",
      items: [
        { href: "/settings", icon: <Settings className="w-4 h-4" />, label: "Param\u00e8tres" },
        { href: "/mobile", icon: <Smartphone className="w-4 h-4" />, label: "Application mobile" },
      ]
    },
  ];

  // Collapsed sidebar - icon only with tooltips
  if (!isOpen) {
    return (
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-16 z-30 flex-col"
        style={{
          background: 'linear-gradient(180deg, #080C15 0%, #0B1020 50%, #080C15 100%)',
          borderRight: '1px solid rgba(255,255,255,0.04)',
          boxShadow: '4px 0 24px rgba(0,0,0,0.3)',
        }}
      >
        {/* Logo */}
        <div className="h-14 flex items-center justify-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <Link href="/dashboard">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center hover:scale-110 transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                boxShadow: '0 0 20px rgba(16, 185, 129, 0.3)',
              }}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </Link>
        </div>

        {/* Expand button */}
        <button
          onClick={toggleSidebar}
          className="mx-auto mt-2 mb-1 p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-300"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {/* Icon nav */}
        <nav className="flex-1 overflow-y-auto py-2 space-y-1 px-2 custom-scrollbar">
          <TooltipProvider delayDuration={0}>
            {sections.flatMap(section => section.items).map((item, i) => (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    className={`relative flex items-center justify-center p-2.5 rounded-xl transition-all duration-300 ${
                      isActive(item.href)
                        ? "text-white"
                        : "text-slate-500 hover:text-emerald-400 hover:bg-white/[0.03]"
                    }`}
                    style={isActive(item.href) ? {
                      background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                      boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
                    } : {}}
                  >
                    {item.icon}
                    {item.badge && item.badge > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)', boxShadow: '0 2px 8px rgba(239,68,68,0.4)' }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8} className="bg-popover border-border text-popover-foreground">
                  <p className="text-xs font-medium">{item.label}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </nav>

        {/* User avatar */}
        <div className="p-2" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="flex items-center justify-center">
            <div className="relative group">
              <img
                src={user.avatar}
                alt=""
                className="h-8 w-8 rounded-full object-cover ring-2 ring-emerald-500/20 group-hover:ring-emerald-500/50 transition-all duration-300"
              />
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#080C15]"
                style={{ boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)' }}
              ></span>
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
      className={`fixed inset-y-0 left-0 w-60 z-40 md:z-30 transform transition-transform duration-300 ease-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col`}
      style={{
        background: 'linear-gradient(180deg, #080C15 0%, #0B1020 50%, #080C15 100%)',
        borderRight: '1px solid rgba(255,255,255,0.04)',
        boxShadow: '4px 0 30px rgba(0,0,0,0.4)',
      }}
    >
      {/* Header: Logo + collapse */}
      <div className="h-14 flex items-center justify-between px-4 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
            style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
            }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold nova-gradient-text tracking-tight">Nova</span>
        </Link>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-300 hidden md:flex"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Company Switcher */}
      <div className="px-3 py-3 shrink-0 relative" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <button
          onClick={() => setShowCompanySwitcher(!showCompanySwitcher)}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/[0.03] transition-all duration-300 group"
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105"
            style={{ backgroundColor: `${selectedCompany.color}15`, border: `1px solid ${selectedCompany.color}25` }}
          >
            <span className="font-bold text-sm" style={{ color: selectedCompany.color }}>{selectedCompany.initials}</span>
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-semibold text-slate-200 truncate">{selectedCompany.name}</p>
            <p className="text-[10px] text-slate-500">{currentIndustry?.label || 'Organisation'}</p>
          </div>
          <ChevronDown className={`w-3 h-3 text-slate-500 group-hover:text-slate-300 shrink-0 transition-transform duration-300 ${showCompanySwitcher ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown */}
        {showCompanySwitcher && (
          <div className="absolute left-3 right-3 top-full mt-1 rounded-xl z-50 max-h-[400px] overflow-y-auto custom-scrollbar"
            style={{
              background: 'rgba(26, 31, 46, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            <div className="p-2">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-1.5">Changer d'entreprise</p>
              {companies.map((company) => {
                const ind = INDUSTRIES.find(i => i.key === company.industry);
                const IndIcon = ind?.icon || Building2;
                return (
                  <button
                    key={company.id}
                    onClick={() => switchCompany(company)}
                    className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-xl transition-all duration-200 ${
                      selectedCompany.id === company.id
                        ? ''
                        : 'hover:bg-white/[0.03]'
                    }`}
                    style={selectedCompany.id === company.id ? {
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.2)',
                    } : { border: '1px solid transparent' }}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${company.color}15` }}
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
            <div className="p-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <Link
                href="/companies"
                onClick={() => setShowCompanySwitcher(false)}
                className="flex items-center gap-2 px-2 py-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-white/[0.03] transition-all duration-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="text-xs">G\u00e9rer les entreprises</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 custom-scrollbar">
        {sections.map((section) => (
          <div key={section.title} className="mb-0.5">
            {/* Section header */}
            <button
              onClick={() => toggleSection(section.title)}
              className="w-full flex items-center justify-between px-4 py-2 text-[10px] font-bold text-slate-500/70 uppercase tracking-[0.1em] hover:text-slate-400 transition-all duration-200"
            >
              <span>{section.title}</span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${expandedSections[section.title] ? '' : '-rotate-90'}`} />
            </button>

            {/* Section items with smooth collapse */}
            <div className={`overflow-hidden transition-all duration-300 ${expandedSections[section.title] ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <ul className="px-2 space-y-0.5 pb-1">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (window.innerWidth < 768) {
                          toggleSidebar();
                        }
                      }}
                      className={`relative flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-xl transition-all duration-300 group ${
                        isActive(item.href)
                          ? "text-white font-medium"
                          : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                      }`}
                      style={isActive(item.href) ? {
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.05) 100%)',
                      } : {}}
                    >
                      {/* Active indicator bar */}
                      {isActive(item.href) && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                          style={{
                            background: 'linear-gradient(180deg, #10B981, #06B6D4)',
                            boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)',
                          }}
                        />
                      )}
                      <span className={`transition-all duration-300 ${isActive(item.href) ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300"}`}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${
                          isActive(item.href)
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-red-500/15 text-red-400"
                        }`}
                          style={!isActive(item.href) ? { boxShadow: '0 0 8px rgba(239, 68, 68, 0.2)' } : {}}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </nav>

      {/* User info */}
      <div className="p-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(0,0,0,0.2)' }}>
        <div className="flex items-center gap-2.5">
          <div className="relative shrink-0">
            <img
              src={user.avatar}
              alt=""
              className="h-9 w-9 rounded-full object-cover ring-2 ring-emerald-500/20"
            />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#080C15]"
              style={{ boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)' }}
            ></span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md text-emerald-400"
                style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
              >
                {user.role}
              </span>
            </div>
          </div>
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
