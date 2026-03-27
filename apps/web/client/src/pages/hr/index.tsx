import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import Layout from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Users,
  UserPlus,
  GraduationCap,
  Briefcase,
  TrendingUp,
  ArrowRight,
  Building2,
  Award,
  ClipboardList,
  Network,
  ChevronRight,
  Calendar,
  UserCheck,
} from 'lucide-react';

// Demo data for HR dashboard
const DEMO_STATS = {
  totalAgents: 82,
  activeCandidates: 14,
  trainingInProgress: 7,
  openPositions: 5,
};

const DEMO_RECENT_HIRES = [
  { id: 1, name: 'Marie Dupont', position: 'Agent terrain', department: 'Ventes', hireDate: '2026-03-20', status: 'En onboarding' },
  { id: 2, name: 'Jean Tremblay', position: 'Chef d\'equipe', department: 'Operations', hireDate: '2026-03-15', status: 'Formation' },
  { id: 3, name: 'Sophie Martin', position: 'Agent terrain', department: 'Ventes', hireDate: '2026-03-10', status: 'Actif' },
  { id: 4, name: 'Luc Bergeron', position: 'Superviseur', department: 'Montreal Nord', hireDate: '2026-03-05', status: 'En onboarding' },
];

const DEMO_PIPELINE = [
  { stage: 'Nouveau', count: 5, color: 'bg-slate-500' },
  { stage: 'Screening', count: 3, color: 'bg-blue-500' },
  { stage: 'Entrevue', count: 4, color: 'bg-indigo-500' },
  { stage: 'Offre', count: 1, color: 'bg-amber-500' },
  { stage: 'Embauch\u00e9', count: 1, color: 'bg-emerald-500' },
  { stage: 'Rejet\u00e9', count: 0, color: 'bg-red-500' },
];

const QUICK_LINKS = [
  { href: '/hr/recruitment', label: 'Recrutement', icon: UserPlus, description: 'G\u00e9rer le pipeline de candidats' },
  { href: '/hr/training', label: 'Formation', icon: GraduationCap, description: 'Onboarding et formations' },
  { href: '/hr/assignments', label: 'Affectations', icon: Building2, description: 'Assigner agents aux entreprises' },
  { href: '/organigram', label: 'Organigramme', icon: Network, description: 'Structure organisationnelle' },
  { href: '/hr/roles', label: 'R\u00f4les & Niveaux', icon: Award, description: 'Hi\u00e9rarchie et permissions' },
  { href: '/agents', label: 'Agents', icon: Users, description: 'Liste de tous les agents' },
];

export default function HRDashboard() {
  const { data: hrData } = useQuery({
    queryKey: ['/api/hr/'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/hr/');
        if (!res.ok) return null;
        return res.json();
      } catch {
        return null;
      }
    },
  });

  const stats = hrData?.stats || DEMO_STATS;
  const recentHires = hrData?.recentHires || DEMO_RECENT_HIRES;
  const pipeline = hrData?.pipeline || DEMO_PIPELINE;

  const statCards = [
    { label: 'Total Agents', value: stats.totalAgents, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Candidats actifs', value: stats.activeCandidates, icon: UserPlus, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Formation en cours', value: stats.trainingInProgress, icon: GraduationCap, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Postes ouverts', value: stats.openPositions, icon: Briefcase, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Ressources Humaines</h1>
            <p className="text-muted-foreground">
              Tableau de bord RH - Vue d'ensemble du personnel et du recrutement
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/hr/recruitment">
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Nouveau candidat
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <Card key={stat.label} className="border-[#1E293B] bg-[#0F172A]/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Hires */}
          <div className="lg:col-span-2">
            <Card className="border-[#1E293B] bg-[#0F172A]/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Embauches r\u00e9centes</CardTitle>
                  <CardDescription>Derniers agents int\u00e9gr\u00e9s</CardDescription>
                </div>
                <Link href="/hr/recruitment">
                  <Button variant="ghost" size="sm">
                    Voir tout <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#1E293B]">
                      <TableHead>Nom</TableHead>
                      <TableHead>Poste</TableHead>
                      <TableHead>D\u00e9partement</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentHires.map((hire: any) => (
                      <TableRow key={hire.id} className="border-[#1E293B]">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">
                              {hire.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            {hire.name}
                          </div>
                        </TableCell>
                        <TableCell>{hire.position}</TableCell>
                        <TableCell>{hire.department}</TableCell>
                        <TableCell className="text-muted-foreground">{hire.hireDate}</TableCell>
                        <TableCell>
                          <Badge variant={hire.status === 'Actif' ? 'default' : 'secondary'} className={
                            hire.status === 'Actif' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                            hire.status === 'Formation' ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' :
                            'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          }>
                            {hire.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Pipeline Summary */}
          <div>
            <Card className="border-[#1E293B] bg-[#0F172A]/50">
              <CardHeader>
                <CardTitle className="text-lg">Pipeline recrutement</CardTitle>
                <CardDescription>R\u00e9sum\u00e9 par \u00e9tape</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {pipeline.map((stage: any) => (
                  <div key={stage.stage} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                      <span className="text-sm">{stage.stage}</span>
                    </div>
                    <Badge variant="outline" className="border-[#334155]">
                      {stage.count}
                    </Badge>
                  </div>
                ))}
                <div className="pt-3 border-t border-[#1E293B]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Taux de conversion</span>
                    <span className="font-semibold text-emerald-400">
                      {pipeline.length > 0 ? Math.round((pipeline.find((s: any) => s.stage === 'Embauch\u00e9')?.count || 0) / Math.max(pipeline.reduce((a: number, b: any) => a + b.count, 0), 1) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Acc\u00e8s rapide</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {QUICK_LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                <Card className="border-[#1E293B] bg-[#0F172A]/50 hover:bg-[#1E293B]/50 transition-colors cursor-pointer group">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-emerald-500/10">
                        <link.icon className="h-5 w-5 text-emerald-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{link.label}</p>
                        <p className="text-xs text-muted-foreground">{link.description}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-400 transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
