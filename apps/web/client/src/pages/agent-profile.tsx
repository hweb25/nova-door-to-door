import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute, Link } from 'wouter';
import Layout from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, Area, AreaChart
} from 'recharts';
import {
  User, Mail, Phone, MapPin, Calendar, Briefcase, Star, Award, DollarSign, Clock,
  ArrowLeft, Building2, GraduationCap, Activity, Shield, UserCheck, Heart,
  Eye, Target, TrendingUp, FileText, Upload, CheckCircle2, XCircle, AlertCircle,
  Home, Users, Percent, Wallet, BadgeCheck, MapPinned, Filter,
  ClipboardList, CalendarDays, BookOpen, FolderOpen, Landmark, Timer,
  ChevronRight, Download, Printer, QrCode, Circle, Zap, Trophy, Medal, Crown,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

// ─── QR Code Component ───
function ProfileQRCode({ value, size = 96 }: { value: string; size?: number }) {
  try {
    return (
      <div className="bg-white p-2 rounded-xl shadow-lg">
        <QRCodeSVG value={value} size={size - 16} level="M" />
      </div>
    );
  } catch {
    return <QRCodeFallback value={value} />;
  }
}

function QRCodeFallback({ value }: { value: string }) {
  const cells = [];
  const size = 11;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const charCode = value.charCodeAt((row * size + col) % value.length) || 42;
      const filled = (charCode + row * col) % 3 !== 0;
      const isCorner = (row < 3 && col < 3) || (row < 3 && col >= size - 3) || (row >= size - 3 && col < 3);
      const isBorder = isCorner && (row === 0 || row === 2 || col === 0 || col === 2 || (row >= size - 3 && (row === size - 1 || row === size - 3)) || (col >= size - 3 && (col === size - 1 || col === size - 3)));
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={col * 8}
          y={row * 8}
          width="8"
          height="8"
          fill={(isBorder || filled) ? '#000' : '#fff'}
        />
      );
    }
  }
  return (
    <div className="bg-white p-2 rounded-xl shadow-lg">
      <svg width="80" height="80" viewBox={`0 0 ${size * 8} ${size * 8}`}>{cells}</svg>
    </div>
  );
}

// ─── Demo Data ───
const DEMO_AGENT = {
  id: 1,
  user_id: 1,
  employee_number: 'AZ-2024-001',
  first_name: 'Marie',
  last_name: 'Dupont',
  full_name: 'Marie Dupont',
  email: 'marie.dupont@azirm.com',
  phone: '514-555-1234',
  date_of_birth: '1995-06-15',
  gender: 'Femme',
  nationality: 'Canadienne',
  address: '1234 Rue Sainte-Catherine, Montréal, QC H3B 1A1',
  emergency_contact_name: 'Jean Dupont',
  emergency_contact_phone: '514-555-9999',
  emergency_contact_relation: 'Père',
  hire_date: '2025-09-01',
  contract_type: 'CDI',
  employment_type: 'Temps plein',
  department: 'Collecte terrain',
  team: 'Équipe Nord',
  bureau: 'Bureau Montréal Centre',
  hierarchy_level: 'Agent',
  reporting_to: 'Ahmed Benali',
  status: 'active',
  profile_image: '',
  salary: 42000,
  commission_rate: 15,
  totalCollected: 145200,
  totalDonations: 342,
  conversionRate: 38.5,
  avgPerVisit: 424,
  commission: 21780,
  hoursWorked: 1240,
  rating: 4.6,
  skills: ['Vente terrain', 'Négociation', 'CRM Avancé', 'Leadership', 'Bilingue FR/EN'],
  certifications: ['Certification Collecte Pro', 'Formation Sécurité'],
};

const DEMO_WEEKLY_PERFORMANCE = Array.from({ length: 12 }, (_, i) => ({
  week: `S${i + 1}`,
  collecté: Math.floor(Math.random() * 5000 + 8000),
  objectif: 10000,
  équipe: Math.floor(Math.random() * 3000 + 7000),
}));

const DEMO_MONTHLY_PERFORMANCE = [
  { mois: 'Janvier', dons: 28, montant: 11200, heures: 160, commission: 1680, taux: '35%' },
  { mois: 'Février', dons: 35, montant: 14800, heures: 152, commission: 2220, taux: '40%' },
  { mois: 'Mars', dons: 42, montant: 18500, heures: 168, commission: 2775, taux: '42%' },
];

const DEMO_ACHIEVEMENTS = [
  { icon: '🏆', name: 'Top Collecteur du mois', date: '2026-02', color: 'text-amber-400' },
  { icon: '⭐', name: '100 dons collectés', date: '2026-01', color: 'text-yellow-400' },
  { icon: '🎯', name: 'Objectif mensuel x3', date: '2025-12', color: 'text-emerald-400' },
  { icon: '🔥', name: '30 jours consécutifs', date: '2025-11', color: 'text-orange-400' },
];

const DEMO_MISSIONS = {
  total: 890,
  visited: 542,
  accepted: 342,
  refused: 120,
  absent: 80,
  remaining: 348,
  recent: [
    { id: 1, address: '45 Rue Sherbrooke O, Montréal', date: '2026-03-27 14:30', status: 'accepted', amount: 50, donor: 'P. Martin' },
    { id: 2, address: '120 Av. du Parc, Montréal', date: '2026-03-27 13:15', status: 'refused', amount: 0, donor: 'L. Tremblay' },
    { id: 3, address: '88 Bd Saint-Laurent, Montréal', date: '2026-03-27 11:45', status: 'absent', amount: 0, donor: 'Résident' },
    { id: 4, address: '200 Rue Peel, Montréal', date: '2026-03-26 16:00', status: 'accepted', amount: 100, donor: 'S. Roy' },
    { id: 5, address: '55 Rue Notre-Dame E, Montréal', date: '2026-03-26 14:20', status: 'accepted', amount: 75, donor: 'M. Gagnon' },
    { id: 6, address: '310 Rue Saint-Jacques, Montréal', date: '2026-03-26 12:00', status: 'refused', amount: 0, donor: 'J. Lavoie' },
  ],
};

const DEMO_TRAINING = [
  { id: 1, name: 'Onboarding - Introduction', progress: 100, status: 'complété', score: 95, date: '2025-09-05', modules: 8, completed: 8 },
  { id: 2, name: 'Techniques de vente avancée', progress: 100, status: 'complété', score: 88, date: '2025-10-20', modules: 12, completed: 12 },
  { id: 3, name: 'Communication & Persuasion', progress: 75, status: 'en cours', score: null, date: '2026-02-15', modules: 10, completed: 7 },
  { id: 4, name: 'Leadership & Management', progress: 20, status: 'en cours', score: null, date: '2026-03-01', modules: 15, completed: 3 },
  { id: 5, name: 'Conformité & Éthique', progress: 0, status: 'non commencé', score: null, date: null, modules: 6, completed: 0 },
];

const DEMO_DOCUMENTS = [
  { id: 1, name: 'Contrat de travail', type: 'Contrat', date: '2025-09-01', status: 'verified', size: '245 KB' },
  { id: 2, name: 'Pièce d\'identité', type: 'Identité', date: '2025-09-01', status: 'verified', size: '1.2 MB' },
  { id: 3, name: 'Certificat de formation sécurité', type: 'Certification', date: '2025-10-15', status: 'verified', size: '380 KB' },
  { id: 4, name: 'Attestation bilingue', type: 'Certification', date: '2025-11-20', status: 'pending', size: '190 KB' },
  { id: 5, name: 'Relevé bancaire (RIB)', type: 'Bancaire', date: '2025-09-01', status: 'verified', size: '85 KB' },
  { id: 6, name: 'Permis de conduire', type: 'Identité', date: '2024-05-10', status: 'expired', size: '950 KB' },
];

const DEMO_HR = {
  attendance: { present: 220, absent: 5, late: 8, totalDays: 233 },
  leave: { vacation: { total: 20, used: 8, remaining: 12 }, sick: { total: 10, used: 2, remaining: 8 }, personal: { total: 5, used: 1, remaining: 4 } },
  reviews: [
    { date: '2026-03-01', reviewer: 'Ahmed Benali', score: 4.5, notes: 'Excellente progression, dépasse régulièrement les objectifs.' },
    { date: '2025-12-15', reviewer: 'Ahmed Benali', score: 4.2, notes: 'Bonne intégration, montre du leadership naturel.' },
    { date: '2025-10-01', reviewer: 'Sophie Martin', score: 3.8, notes: 'Période d\'adaptation, résultats encourageants.' },
  ],
  salaryHistory: [
    { date: '2026-01-01', amount: 44000, reason: 'Augmentation annuelle' },
    { date: '2025-09-01', amount: 42000, reason: 'Embauche initiale' },
  ],
};

// ─── Role Colors ───
const LEVEL_COLORS: Record<string, string> = {
  'CEO': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'CFO': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  'VP': 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  'Directeur': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Director': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Manager': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  'Superviseur': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  'Supervisor': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  'Chef d\u2019équipe': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Team Lead': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Agent': 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

// ─── Helpers ───
function formatCurrency(amount: number) {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(amount);
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return dateStr; }
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

// ─── Sub-components ───
function InfoRow({ label, value, icon }: { label: string; value: string | React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="text-muted-foreground shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value || 'Non spécifié'}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, bg, subtitle }: { label: string; value: string; icon: React.ReactNode; color: string; bg: string; subtitle?: string }) {
  return (
    <Card className="border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-300">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground truncate">{label}</p>
            <p className="text-xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          <div className={`p-2.5 rounded-xl ${bg} shrink-0`}>
            <span className={color}>{icon}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusDot({ status }: { status: string }) {
  const isOnline = status === 'active' || status === 'online';
  return (
    <span className="relative flex h-3 w-3">
      {isOnline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />}
      <span className={`relative inline-flex rounded-full h-3 w-3 ${isOnline ? 'bg-emerald-500' : 'bg-red-400'}`} />
    </span>
  );
}

function MissionStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; cls: string }> = {
    accepted: { label: 'Accepté', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    refused: { label: 'Refusé', cls: 'bg-red-500/20 text-red-400 border-red-500/30' },
    absent: { label: 'Absent', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    pending: { label: 'En attente', cls: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  };
  const c = config[status] || config.pending;
  return <Badge className={c.cls}>{c.label}</Badge>;
}

function DocStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
    verified: { label: 'Vérifié', icon: <CheckCircle2 className="h-3 w-3" />, cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    pending: { label: 'En attente', icon: <AlertCircle className="h-3 w-3" />, cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    expired: { label: 'Expiré', icon: <XCircle className="h-3 w-3" />, cls: 'bg-red-500/20 text-red-400 border-red-500/30' },
  };
  const c = config[status] || config.pending;
  return <Badge className={`${c.cls} gap-1`}>{c.icon}{c.label}</Badge>;
}


// ════════════════════════════════════════════════════════════════
// ─── MAIN COMPONENT ───
// ════════════════════════════════════════════════════════════════
export default function AgentProfilePage() {
  const [, params] = useRoute('/agents/:id');
  const agentId = params?.id;
  const [activeTab, setActiveTab] = useState('apercu');
  const [missionFilter, setMissionFilter] = useState('all');

  // ── Fetch agent data from collectors API ──
  const { data: collectorsData } = useQuery({
    queryKey: ['/api/collectors'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/collectors-fresh', { credentials: 'include' });
        if (!res.ok) return [];
        return res.json();
      } catch { return []; }
    },
  });

  // ── Fetch from HR API ──
  const { data: hrAgentData } = useQuery({
    queryKey: [`/api/hr/agents/${agentId}`],
    enabled: !!agentId,
    queryFn: async () => {
      try {
        const res = await fetch(`/api/hr/agents/${agentId}`);
        if (!res.ok) return null;
        return res.json();
      } catch { return null; }
    },
  });

  const { data: hrProfileData } = useQuery({
    queryKey: [`/api/hr/employee-profiles/${agentId}`],
    enabled: !!agentId,
    queryFn: async () => {
      try {
        const res = await fetch(`/api/hr/employee-profiles/${agentId}`);
        if (!res.ok) return null;
        return res.json();
      } catch { return null; }
    },
  });

  // ── Merge data ──
  const collectorMatch = useMemo(() => {
    if (!collectorsData || !agentId) return null;
    return (collectorsData as any[]).find((c: any) =>
      String(c.id) === String(agentId) || String(c.user_id) === String(agentId)
    );
  }, [collectorsData, agentId]);

  const agent = useMemo(() => {
    const base = { ...DEMO_AGENT };
    if (hrAgentData) {
      Object.assign(base, hrAgentData);
    }
    if (hrProfileData) {
      Object.assign(base, hrProfileData);
    }
    if (collectorMatch) {
      if (collectorMatch.users?.full_name) base.full_name = collectorMatch.users.full_name;
      if (collectorMatch.users?.email) base.email = collectorMatch.users.email;
      if (collectorMatch.users?.profile_image) base.profile_image = collectorMatch.users.profile_image;
      if (collectorMatch.status) base.status = collectorMatch.status;
      if (collectorMatch.rating) base.rating = Number(collectorMatch.rating);
      if (collectorMatch.total_collected) base.totalCollected = Number(collectorMatch.total_collected);
      if (collectorMatch.bureau_id) base.bureau = `Bureau #${collectorMatch.bureau_id}`;
    }
    if (!base.full_name && base.first_name) base.full_name = `${base.first_name} ${base.last_name}`;
    return base;
  }, [hrAgentData, hrProfileData, collectorMatch]);

  const levelColor = LEVEL_COLORS[agent.hierarchy_level] || LEVEL_COLORS['Agent'];
  const profileUrl = typeof window !== 'undefined' ? `${window.location.origin}/agents/${agentId}` : `/agents/${agentId}`;

  // Filtered missions
  const filteredMissions = useMemo(() => {
    if (missionFilter === 'all') return DEMO_MISSIONS.recent;
    return DEMO_MISSIONS.recent.filter(m => m.status === missionFilter);
  }, [missionFilter]);

  return (
    <Layout>
      <div className="space-y-6 pb-8">
        {/* ── Back button ── */}
        <Link href="/collectors">
          <Button variant="ghost" size="sm" className="gap-2 hover:bg-card/50">
            <ArrowLeft className="h-4 w-4" />
            Retour aux agents
          </Button>
        </Link>

        {/* ════════════════════════════════════════════ */}
        {/* ── HERO SECTION ── */}
        {/* ════════════════════════════════════════════ */}
        <Card className="border-border bg-card/60 backdrop-blur-xl overflow-hidden">
          {/* Gradient accent bar */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-start gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg ring-4 ring-emerald-500/20">
                  {agent.profile_image ? (
                    <img src={agent.profile_image} alt="" className="w-full h-full rounded-2xl object-cover" />
                  ) : (
                    getInitials(agent.full_name || `${agent.first_name} ${agent.last_name}`)
                  )}
                </div>
                {/* Online indicator */}
                <div className="absolute -bottom-1 -right-1 p-0.5 bg-card rounded-full">
                  <StatusDot status={agent.status} />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-foreground">
                    {agent.full_name || `${agent.first_name} ${agent.last_name}`}
                  </h1>
                  <Badge className={levelColor}>{agent.hierarchy_level}</Badge>
                  <Badge variant="outline" className={agent.status === 'active' ? 'border-emerald-500/30 text-emerald-400' : 'border-red-500/30 text-red-400'}>
                    <StatusDot status={agent.status} />
                    <span className="ml-1.5">{agent.status === 'active' ? 'En ligne' : 'Hors ligne'}</span>
                  </Badge>
                </div>
                <p className="text-muted-foreground text-sm">{agent.department} — {agent.team}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {agent.email}</span>
                  <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {agent.phone}</span>
                  <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" /> {agent.employee_number}</span>
                </div>
              </div>

              {/* QR + Actions */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <ProfileQRCode value={profileUrl} />
                <p className="text-[10px] text-muted-foreground font-mono">{agent.employee_number}</p>
                <div className="flex gap-1.5">
                  <Button variant="outline" size="sm" className="text-xs h-7 px-2">
                    <Printer className="h-3 w-3 mr-1" /> Imprimer
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7 px-2">
                    <Download className="h-3 w-3 mr-1" /> PDF
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ════════════════════════════════════════════ */}
        {/* ── TAB NAVIGATION ── */}
        {/* ════════════════════════════════════════════ */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-card/50 backdrop-blur-sm p-1.5 rounded-xl border border-border">
            <TabsTrigger value="apercu" className="gap-1.5 text-xs sm:text-sm"><Eye className="h-4 w-4" />Aperçu</TabsTrigger>
            <TabsTrigger value="performance" className="gap-1.5 text-xs sm:text-sm"><Activity className="h-4 w-4" />Performance</TabsTrigger>
            <TabsTrigger value="missions" className="gap-1.5 text-xs sm:text-sm"><MapPinned className="h-4 w-4" />Missions</TabsTrigger>
            <TabsTrigger value="formation" className="gap-1.5 text-xs sm:text-sm"><GraduationCap className="h-4 w-4" />Formation</TabsTrigger>
            <TabsTrigger value="documents" className="gap-1.5 text-xs sm:text-sm"><FolderOpen className="h-4 w-4" />Documents</TabsTrigger>
            <TabsTrigger value="rh" className="gap-1.5 text-xs sm:text-sm"><Landmark className="h-4 w-4" />RH</TabsTrigger>
          </TabsList>

          {/* ══════════════════════════════════════ */}
          {/* TAB: Aperçu */}
          {/* ══════════════════════════════════════ */}
          <TabsContent value="apercu" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Personal Info */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-emerald-400" /> Informations personnelles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  <InfoRow label="Nom complet" value={agent.full_name || `${agent.first_name} ${agent.last_name}`} icon={<User className="h-4 w-4" />} />
                  <InfoRow label="Email" value={agent.email} icon={<Mail className="h-4 w-4" />} />
                  <InfoRow label="Téléphone" value={agent.phone} icon={<Phone className="h-4 w-4" />} />
                  <InfoRow label="Adresse" value={agent.address} icon={<MapPin className="h-4 w-4" />} />
                  <InfoRow label="Date de naissance" value={formatDate(agent.date_of_birth)} icon={<Calendar className="h-4 w-4" />} />
                  <InfoRow label="Date d'embauche" value={formatDate(agent.hire_date)} icon={<CalendarDays className="h-4 w-4" />} />
                  <InfoRow label="N° Employé" value={agent.employee_number} icon={<BadgeCheck className="h-4 w-4" />} />
                </CardContent>
              </Card>

              {/* Role & Hierarchy */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2"><Briefcase className="h-4 w-4 text-emerald-400" /> Rôle & Hiérarchie</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  <InfoRow label="Rôle actuel" value={<Badge className={levelColor}>{agent.hierarchy_level}</Badge>} icon={<Award className="h-4 w-4" />} />
                  <InfoRow label="Département" value={agent.department} icon={<Building2 className="h-4 w-4" />} />
                  <InfoRow label="Bureau" value={agent.bureau} icon={<Home className="h-4 w-4" />} />
                  <InfoRow label="Équipe" value={agent.team} icon={<Users className="h-4 w-4" />} />
                  <InfoRow label="Supérieur hiérarchique" value={agent.reporting_to} icon={<UserCheck className="h-4 w-4" />} />
                </CardContent>
              </Card>

              {/* Contract Info */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2"><FileText className="h-4 w-4 text-emerald-400" /> Informations contractuelles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  <InfoRow label="Type de contrat" value={agent.contract_type} icon={<ClipboardList className="h-4 w-4" />} />
                  <InfoRow label="Date de début" value={formatDate(agent.hire_date)} icon={<Calendar className="h-4 w-4" />} />
                  <InfoRow label="Salaire annuel" value={formatCurrency(agent.salary)} icon={<DollarSign className="h-4 w-4" />} />
                  <InfoRow label="Taux de commission" value={`${agent.commission_rate}%`} icon={<Percent className="h-4 w-4" />} />
                  <InfoRow label="Type d'emploi" value={agent.employment_type} icon={<Briefcase className="h-4 w-4" />} />
                </CardContent>
              </Card>

              {/* Emergency Contact + Skills */}
              <div className="space-y-6">
                <Card className="border-border bg-card/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2"><Heart className="h-4 w-4 text-red-400" /> Contact d'urgence</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    <InfoRow label="Nom" value={agent.emergency_contact_name} icon={<User className="h-4 w-4" />} />
                    <InfoRow label="Téléphone" value={agent.emergency_contact_phone} icon={<Phone className="h-4 w-4" />} />
                    <InfoRow label="Relation" value={agent.emergency_contact_relation} icon={<Heart className="h-4 w-4" />} />
                  </CardContent>
                </Card>

                <Card className="border-border bg-card/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2"><Zap className="h-4 w-4 text-amber-400" /> Compétences & Certifications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {(agent.skills || []).map((skill: string, i: number) => (
                        <Badge key={i} variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">{skill}</Badge>
                      ))}
                    </div>
                    <Separator className="my-3" />
                    <div className="flex flex-wrap gap-2">
                      {(agent.certifications || []).map((cert: string, i: number) => (
                        <Badge key={i} className="bg-blue-500/20 text-blue-400 border-blue-500/30 gap-1">
                          <Award className="h-3 w-3" />{cert}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ══════════════════════════════════════ */}
          {/* TAB: Performance */}
          {/* ══════════════════════════════════════ */}
          <TabsContent value="performance" className="mt-6 space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard label="Total collecté" value={formatCurrency(agent.totalCollected)} icon={<DollarSign className="h-5 w-5" />} color="text-emerald-400" bg="bg-emerald-500/10" />
              <StatCard label="Taux conversion" value={`${agent.conversionRate}%`} icon={<Percent className="h-5 w-5" />} color="text-blue-400" bg="bg-blue-500/10" />
              <StatCard label="Moy. par visite" value={formatCurrency(agent.avgPerVisit)} icon={<TrendingUp className="h-5 w-5" />} color="text-cyan-400" bg="bg-cyan-500/10" />
              <StatCard label="Commission" value={formatCurrency(agent.commission)} icon={<Wallet className="h-5 w-5" />} color="text-purple-400" bg="bg-purple-500/10" />
              <StatCard label="Heures travaillées" value={`${agent.hoursWorked}h`} icon={<Clock className="h-5 w-5" />} color="text-indigo-400" bg="bg-indigo-500/10" />
              <StatCard label="Évaluation" value={`${agent.rating}/5`} icon={<Star className="h-5 w-5" />} color="text-amber-400" bg="bg-amber-500/10" subtitle="⭐⭐⭐⭐½" />
            </div>

            {/* Performance Chart */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  Performance hebdomadaire (12 dernières semaines)
                </CardTitle>
                <CardDescription>Montants collectés vs objectif et moyenne de l'équipe</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={DEMO_WEEKLY_PERFORMANCE}>
                      <defs>
                        <linearGradient id="colorCollecte" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                        formatter={(value: number) => [formatCurrency(value), '']}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="collecté" stroke="#10B981" fill="url(#colorCollecte)" strokeWidth={2} name="Collecté" />
                      <Line type="monotone" dataKey="objectif" stroke="#F59E0B" strokeDasharray="5 5" strokeWidth={2} dot={false} name="Objectif" />
                      <Line type="monotone" dataKey="équipe" stroke="#6366F1" strokeWidth={1.5} dot={false} name="Moy. équipe" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Monthly table + Achievements */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="border-border bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-base">Performance mensuelle</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border">
                          <TableHead>Mois</TableHead>
                          <TableHead className="text-right">Dons</TableHead>
                          <TableHead className="text-right">Montant</TableHead>
                          <TableHead className="text-right">Heures</TableHead>
                          <TableHead className="text-right">Commission</TableHead>
                          <TableHead className="text-right">Taux</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {DEMO_MONTHLY_PERFORMANCE.map((row) => (
                          <TableRow key={row.mois} className="border-border">
                            <TableCell className="font-medium">{row.mois}</TableCell>
                            <TableCell className="text-right">{row.dons}</TableCell>
                            <TableCell className="text-right font-medium text-emerald-400">{formatCurrency(row.montant)}</TableCell>
                            <TableCell className="text-right">{row.heures}h</TableCell>
                            <TableCell className="text-right text-purple-400">{formatCurrency(row.commission)}</TableCell>
                            <TableCell className="text-right">{row.taux}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {/* Achievements */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><Trophy className="h-4 w-4 text-amber-400" /> Réalisations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {DEMO_ACHIEVEMENTS.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-card/80 border border-border">
                      <span className="text-2xl">{a.icon}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{a.name}</p>
                        <p className="text-xs text-muted-foreground">{a.date}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ══════════════════════════════════════ */}
          {/* TAB: Missions */}
          {/* ══════════════════════════════════════ */}
          <TabsContent value="missions" className="mt-6 space-y-6">
            {/* Mission Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard label="Total adresses" value={String(DEMO_MISSIONS.total)} icon={<MapPinned className="h-5 w-5" />} color="text-blue-400" bg="bg-blue-500/10" />
              <StatCard label="Visitées" value={String(DEMO_MISSIONS.visited)} icon={<CheckCircle2 className="h-5 w-5" />} color="text-emerald-400" bg="bg-emerald-500/10" />
              <StatCard label="Acceptées" value={String(DEMO_MISSIONS.accepted)} icon={<Heart className="h-5 w-5" />} color="text-green-400" bg="bg-green-500/10" />
              <StatCard label="Refusées" value={String(DEMO_MISSIONS.refused)} icon={<XCircle className="h-5 w-5" />} color="text-red-400" bg="bg-red-500/10" />
              <StatCard label="Absents" value={String(DEMO_MISSIONS.absent)} icon={<AlertCircle className="h-5 w-5" />} color="text-amber-400" bg="bg-amber-500/10" />
              <StatCard label="Restantes" value={String(DEMO_MISSIONS.remaining)} icon={<Target className="h-5 w-5" />} color="text-purple-400" bg="bg-purple-500/10" />
            </div>

            {/* Progress bar */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Progression des visites</span>
                  <span className="text-sm text-muted-foreground">{DEMO_MISSIONS.visited}/{DEMO_MISSIONS.total} ({Math.round(DEMO_MISSIONS.visited / DEMO_MISSIONS.total * 100)}%)</span>
                </div>
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden flex">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${(DEMO_MISSIONS.accepted / DEMO_MISSIONS.total) * 100}%` }} title="Acceptées" />
                  <div className="bg-red-400 h-full transition-all" style={{ width: `${(DEMO_MISSIONS.refused / DEMO_MISSIONS.total) * 100}%` }} title="Refusées" />
                  <div className="bg-amber-400 h-full transition-all" style={{ width: `${(DEMO_MISSIONS.absent / DEMO_MISSIONS.total) * 100}%` }} title="Absents" />
                </div>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />Acceptées</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400" />Refusées</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />Absents</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-muted-foreground/30" />Restantes</span>
                </div>
              </CardContent>
            </Card>

            {/* Filter + Recent visits */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <CardTitle className="text-base">Visites récentes</CardTitle>
                  <Select value={missionFilter} onValueChange={setMissionFilter}>
                    <SelectTrigger className="w-[180px] h-8 text-xs">
                      <Filter className="h-3 w-3 mr-1" />
                      <SelectValue placeholder="Filtrer par statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="accepted">Accepté</SelectItem>
                      <SelectItem value="refused">Refusé</SelectItem>
                      <SelectItem value="absent">Absent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead>Adresse</TableHead>
                      <TableHead>Donateur</TableHead>
                      <TableHead>Date & Heure</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Montant</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMissions.map((m) => (
                      <TableRow key={m.id} className="border-border">
                        <TableCell className="font-medium text-sm">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="truncate max-w-[200px]">{m.address}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{m.donor}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{m.date}</TableCell>
                        <TableCell><MissionStatusBadge status={m.status} /></TableCell>
                        <TableCell className="text-right font-medium">
                          {m.amount > 0 ? (
                            <span className="text-emerald-400">{formatCurrency(m.amount)}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ══════════════════════════════════════ */}
          {/* TAB: Formation */}
          {/* ══════════════════════════════════════ */}
          <TabsContent value="formation" className="mt-6 space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Modules complétés"
                value={`${DEMO_TRAINING.filter(t => t.status === 'complété').length}/${DEMO_TRAINING.length}`}
                icon={<CheckCircle2 className="h-5 w-5" />}
                color="text-emerald-400"
                bg="bg-emerald-500/10"
              />
              <StatCard
                label="En cours"
                value={String(DEMO_TRAINING.filter(t => t.status === 'en cours').length)}
                icon={<BookOpen className="h-5 w-5" />}
                color="text-blue-400"
                bg="bg-blue-500/10"
              />
              <StatCard
                label="Score moyen"
                value={`${Math.round(DEMO_TRAINING.filter(t => t.score).reduce((a, t) => a + (t.score || 0), 0) / DEMO_TRAINING.filter(t => t.score).length)}%`}
                icon={<Star className="h-5 w-5" />}
                color="text-amber-400"
                bg="bg-amber-500/10"
              />
            </div>

            {/* Training modules */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-emerald-400" />
                  Modules de formation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {DEMO_TRAINING.map((training) => (
                  <div key={training.id} className="p-4 rounded-xl border border-border bg-card/30 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-indigo-400" />
                        <span className="font-medium text-sm">{training.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {training.score && (
                          <Badge variant="outline" className="text-xs">Score: {training.score}%</Badge>
                        )}
                        <Badge className={
                          training.status === 'complété' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                          training.status === 'en cours' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                          'bg-slate-500/20 text-slate-400 border-slate-500/30'
                        }>
                          {training.status === 'complété' ? <CheckCircle2 className="h-3 w-3 mr-1" /> : null}
                          {training.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{training.completed}/{training.modules} modules</span>
                        <span>{training.progress}%</span>
                      </div>
                      <Progress value={training.progress} className="h-2" />
                    </div>
                    {training.date && (
                      <p className="text-xs text-muted-foreground">
                        {training.status === 'complété' ? 'Complété le' : 'Commencé le'} {formatDate(training.date)}
                      </p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ══════════════════════════════════════ */}
          {/* TAB: Documents */}
          {/* ══════════════════════════════════════ */}
          <TabsContent value="documents" className="mt-6 space-y-6">
            {/* Upload area */}
            <Card className="border-border bg-card/50 backdrop-blur-sm border-dashed">
              <CardContent className="p-6">
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="p-4 rounded-full bg-emerald-500/10 mb-3">
                    <Upload className="h-8 w-8 text-emerald-400" />
                  </div>
                  <h3 className="text-sm font-medium mb-1">Téléverser un document</h3>
                  <p className="text-xs text-muted-foreground mb-3">Glissez-déposez ou cliquez pour sélectionner</p>
                  <Button variant="outline" size="sm">
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Choisir un fichier
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Documents list */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-emerald-400" />
                  Documents de l'agent
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead>Document</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Taille</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DEMO_DOCUMENTS.map((doc) => (
                      <TableRow key={doc.id} className="border-border">
                        <TableCell className="font-medium text-sm">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            {doc.name}
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-xs">{doc.type}</Badge></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(doc.date)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{doc.size}</TableCell>
                        <TableCell><DocStatusBadge status={doc.status} /></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ══════════════════════════════════════ */}
          {/* TAB: RH */}
          {/* ══════════════════════════════════════ */}
          <TabsContent value="rh" className="mt-6 space-y-6">
            {/* Attendance */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Timer className="h-4 w-4 text-emerald-400" /> Registre de présence</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <p className="text-2xl font-bold text-emerald-400">{DEMO_HR.attendance.present}</p>
                    <p className="text-xs text-muted-foreground mt-1">Jours présent</p>
                  </div>
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
                    <p className="text-2xl font-bold text-red-400">{DEMO_HR.attendance.absent}</p>
                    <p className="text-xs text-muted-foreground mt-1">Jours absent</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                    <p className="text-2xl font-bold text-amber-400">{DEMO_HR.attendance.late}</p>
                    <p className="text-xs text-muted-foreground mt-1">Retards</p>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center">
                    <p className="text-2xl font-bold text-blue-400">{Math.round((DEMO_HR.attendance.present / DEMO_HR.attendance.totalDays) * 100)}%</p>
                    <p className="text-xs text-muted-foreground mt-1">Taux de présence</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Leave Balance */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><CalendarDays className="h-4 w-4 text-emerald-400" /> Solde de congés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Vacances', data: DEMO_HR.leave.vacation, color: 'emerald' },
                    { label: 'Maladie', data: DEMO_HR.leave.sick, color: 'blue' },
                    { label: 'Personnel', data: DEMO_HR.leave.personal, color: 'purple' },
                  ].map((leave) => (
                    <div key={leave.label} className="p-4 rounded-xl border border-border bg-card/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{leave.label}</span>
                        <Badge variant="outline" className="text-xs">{leave.data.remaining} restants</Badge>
                      </div>
                      <Progress value={(leave.data.used / leave.data.total) * 100} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{leave.data.used} utilisés</span>
                        <span>{leave.data.total} total</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Reviews */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Star className="h-4 w-4 text-amber-400" /> Évaluations de performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {DEMO_HR.reviews.map((review, i) => (
                  <div key={i} className="p-4 rounded-xl border border-border bg-card/30">
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{formatDate(review.date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Par {review.reviewer}</span>
                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                          <Star className="h-3 w-3 mr-1" />{review.score}/5
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.notes}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Salary History */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-emerald-400" /> Historique salarial</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead>Date</TableHead>
                      <TableHead>Salaire annuel</TableHead>
                      <TableHead>Raison</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DEMO_HR.salaryHistory.map((entry, i) => (
                      <TableRow key={i} className="border-border">
                        <TableCell className="font-medium">{formatDate(entry.date)}</TableCell>
                        <TableCell className="text-emerald-400 font-medium">{formatCurrency(entry.amount)}</TableCell>
                        <TableCell className="text-muted-foreground">{entry.reason}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Disciplinary (empty) */}
            <Card className="border-border bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-muted-foreground" /> Notes disciplinaires</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-emerald-400/40" />
                  <p className="text-sm">Aucune note disciplinaire</p>
                  <p className="text-xs mt-1">Dossier vierge</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
