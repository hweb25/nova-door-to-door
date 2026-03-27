import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import Layout from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Star,
  Award,
  DollarSign,
  Clock,
  Edit,
  ArrowLeft,
  Building2,
  GraduationCap,
  Activity,
  Shield,
  UserCheck,
  Heart,
} from 'lucide-react';
import { Link } from 'wouter';

// Simple QR code placeholder component
function QRCodePlaceholder({ value }: { value: string }) {
  // Generate a deterministic grid pattern from the value string
  const cells = [];
  const size = 9;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const charCode = value.charCodeAt((row * size + col) % value.length) || 42;
      const filled = (charCode + row * col) % 3 !== 0;
      // Always fill corners (position detection patterns)
      const isCorner = (row < 3 && col < 3) || (row < 3 && col >= size - 3) || (row >= size - 3 && col < 3);
      const isBorder = isCorner && (row === 0 || row === 2 || col === 0 || col === 2 || (row >= size - 3 && (row === size - 1 || row === size - 3)) || (col >= size - 3 && (col === size - 1 || col === size - 3)));
      const isCenter = isCorner && row !== 0 && row !== 2 && col !== 0 && col !== 2 && !(row >= size - 3 && (row === size - 1 || row === size - 3)) && !(col >= size - 3 && (col === size - 1 || col === size - 3));
      cells.push(
        <div
          key={`${row}-${col}`}
          className={`${(isBorder || isCenter || filled) ? 'bg-white' : 'bg-transparent'}`}
          style={{ gridRow: row + 1, gridColumn: col + 1 }}
        />
      );
    }
  }
  return (
    <div className="w-24 h-24 p-2 bg-white rounded-lg">
      <div className="w-full h-full grid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)`, gridTemplateRows: `repeat(${size}, 1fr)`, gap: '1px', backgroundColor: '#000' }}>
        {cells}
      </div>
    </div>
  );
}

const DEMO_AGENT = {
  id: 1,
  employee_number: 'AZ-2024-001',
  first_name: 'Marie',
  last_name: 'Dupont',
  email: 'marie.dupont@azirm.com',
  phone: '514-555-1234',
  date_of_birth: '1995-06-15',
  gender: 'Femme',
  nationality: 'Canadienne',
  address: '1234 Rue Sainte-Catherine, Montr\u00e9al, QC H3B 1A1',
  emergency_contact: 'Jean Dupont - 514-555-9999',
  hire_date: '2025-09-01',
  employment_type: 'Temps plein',
  department: 'Ventes',
  team: '\u00c9quipe Nord',
  hierarchy_level: 'Agent',
  hierarchy_rank: 7,
  status: 'active',
  profile_image: '',
  totalDonations: 45200,
  commission: 6780,
  hoursWorked: 1240,
  rating: 4.6,
  recentActivity: [
    { date: '2026-03-25', action: 'Collecte effectu\u00e9e', detail: '12 portes visit\u00e9es, 3 dons' },
    { date: '2026-03-24', action: 'Formation compl\u00e9t\u00e9e', detail: 'Module vente avanc\u00e9e' },
    { date: '2026-03-22', action: 'Objectif atteint', detail: 'Objectif hebdomadaire d\u00e9pass\u00e9 de 15%' },
  ],
  trainings: [
    { id: 1, name: 'Onboarding', progress: 100, status: 'compl\u00e9t\u00e9' },
    { id: 2, name: 'Vente avanc\u00e9e', progress: 75, status: 'en cours' },
    { id: 3, name: 'Leadership', progress: 20, status: 'en cours' },
  ],
  assignments: [
    { id: 1, company: 'AZIRM Foundation', startDate: '2025-09-01', endDate: null, status: 'Actif' },
    { id: 2, company: 'SolarMax Qu\u00e9bec', startDate: '2025-11-15', endDate: '2026-01-30', status: 'Termin\u00e9' },
  ],
};

const LEVEL_COLORS: Record<string, string> = {
  'CEO': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'VP': 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  'Directeur': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Manager': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  'Superviseur': 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  'Chef d\u2019\u00e9quipe': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Agent': 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

export default function AgentProfilePage() {
  const [, params] = useRoute('/hr/agent/:id');
  const agentId = params?.id;
  const [showEditDialog, setShowEditDialog] = useState(false);

  const { data: agentData } = useQuery({
    queryKey: [`/api/hr/agents/${agentId}`],
    enabled: !!agentId,
    queryFn: async () => {
      try {
        const res = await fetch(`/api/hr/agents/${agentId}`);
        if (!res.ok) return null;
        return res.json();
      } catch {
        return null;
      }
    },
  });

  const { data: profileData } = useQuery({
    queryKey: [`/api/hr/employee-profiles/${agentId}`],
    enabled: !!agentId,
    queryFn: async () => {
      try {
        const res = await fetch(`/api/hr/employee-profiles/${agentId}`);
        if (!res.ok) return null;
        return res.json();
      } catch {
        return null;
      }
    },
  });

  const agent = agentData || DEMO_AGENT;
  const levelColor = LEVEL_COLORS[agent.hierarchy_level] || LEVEL_COLORS['Agent'];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Back Button */}
        <Link href="/agents">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Retour aux agents
          </Button>
        </Link>

        {/* Profile Header */}
        <Card className="border-[#1E293B] bg-[#0F172A]/50">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-start gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-500 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                {agent.profile_image ? (
                  <img src={agent.profile_image} alt="" className="w-full h-full rounded-2xl object-cover" />
                ) : (
                  `${agent.first_name[0]}${agent.last_name[0]}`
                )}
              </div>

              {/* Info */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold">{agent.first_name} {agent.last_name}</h1>
                  <Badge className={levelColor}>{agent.hierarchy_level}</Badge>
                  <Badge variant="outline" className={agent.status === 'active' ? 'border-emerald-500/30 text-emerald-400' : 'border-red-500/30 text-red-400'}>
                    {agent.status === 'active' ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>
                <p className="text-muted-foreground">{agent.department} - {agent.team}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {agent.email}</span>
                  <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {agent.phone}</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" /> {agent.employee_number}</span>
                </div>
              </div>

              {/* QR Code + Edit */}
              <div className="flex flex-col items-center gap-2">
                <QRCodePlaceholder value={agent.employee_number || 'AZ-0000'} />
                <p className="text-[10px] text-muted-foreground">{agent.employee_number}</p>
                <Button variant="outline" size="sm" onClick={() => setShowEditDialog(true)}>
                  <Edit className="mr-1 h-3 w-3" /> Modifier
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="profil">
          <TabsList className="w-full lg:w-auto">
            <TabsTrigger value="profil"><User className="mr-2 h-4 w-4" />Profil</TabsTrigger>
            <TabsTrigger value="performance"><Activity className="mr-2 h-4 w-4" />Performance</TabsTrigger>
            <TabsTrigger value="formation"><GraduationCap className="mr-2 h-4 w-4" />Formation</TabsTrigger>
            <TabsTrigger value="affectations"><Building2 className="mr-2 h-4 w-4" />Affectations</TabsTrigger>
          </TabsList>

          {/* Profil Tab */}
          <TabsContent value="profil" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-[#1E293B] bg-[#0F172A]/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4" /> Informations personnelles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InfoRow label="Date de naissance" value={agent.date_of_birth} icon={<Calendar className="h-4 w-4" />} />
                  <InfoRow label="Genre" value={agent.gender} icon={<User className="h-4 w-4" />} />
                  <InfoRow label="Nationalit\u00e9" value={agent.nationality} icon={<Shield className="h-4 w-4" />} />
                  <InfoRow label="Adresse" value={agent.address} icon={<MapPin className="h-4 w-4" />} />
                  <InfoRow label="Contact d'urgence" value={agent.emergency_contact} icon={<Heart className="h-4 w-4" />} />
                </CardContent>
              </Card>

              <Card className="border-[#1E293B] bg-[#0F172A]/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><Briefcase className="h-4 w-4" /> Informations emploi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InfoRow label="Date d'embauche" value={agent.hire_date} icon={<Calendar className="h-4 w-4" />} />
                  <InfoRow label="Type d'emploi" value={agent.employment_type} icon={<Briefcase className="h-4 w-4" />} />
                  <InfoRow label="D\u00e9partement" value={agent.department} icon={<Building2 className="h-4 w-4" />} />
                  <InfoRow label="\u00c9quipe" value={agent.team} icon={<UserCheck className="h-4 w-4" />} />
                  <InfoRow label="Niveau hi\u00e9rarchique" value={agent.hierarchy_level} icon={<Award className="h-4 w-4" />} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total dons collect\u00e9s" value={`${(agent.totalDonations || 0).toLocaleString('fr-CA')} $`} icon={<DollarSign className="h-5 w-5" />} color="text-emerald-400" bg="bg-emerald-500/10" />
              <StatCard label="Commission cumul\u00e9e" value={`${(agent.commission || 0).toLocaleString('fr-CA')} $`} icon={<DollarSign className="h-5 w-5" />} color="text-blue-400" bg="bg-blue-500/10" />
              <StatCard label="Heures travaill\u00e9es" value={`${agent.hoursWorked || 0}h`} icon={<Clock className="h-5 w-5" />} color="text-indigo-400" bg="bg-indigo-500/10" />
              <StatCard label="\u00c9valuation" value={`${agent.rating || 0} / 5`} icon={<Star className="h-5 w-5" />} color="text-amber-400" bg="bg-amber-500/10" />
            </div>

            <Card className="border-[#1E293B] bg-[#0F172A]/50">
              <CardHeader>
                <CardTitle className="text-base">Activit\u00e9 r\u00e9cente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(agent.recentActivity || []).map((activity: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 pb-3 border-b border-[#1E293B] last:border-0">
                      <div className="w-2 h-2 mt-2 rounded-full bg-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{activity.action}</p>
                        <p className="text-xs text-muted-foreground">{activity.detail}</p>
                        <p className="text-[11px] text-muted-foreground mt-1">{activity.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Formation Tab */}
          <TabsContent value="formation" className="mt-6">
            <Card className="border-[#1E293B] bg-[#0F172A]/50">
              <CardHeader>
                <CardTitle className="text-base">Inscriptions aux formations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(agent.trainings || []).map((training: any) => (
                    <div key={training.id} className="p-4 rounded-lg border border-[#1E293B] bg-[#0F172A]/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-indigo-400" />
                          <span className="font-medium">{training.name}</span>
                        </div>
                        <Badge className={
                          training.status === 'compl\u00e9t\u00e9' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                          'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                        }>
                          {training.status}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Progression</span>
                          <span>{training.progress}%</span>
                        </div>
                        <Progress value={training.progress} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Affectations Tab */}
          <TabsContent value="affectations" className="mt-6">
            <Card className="border-[#1E293B] bg-[#0F172A]/50">
              <CardHeader>
                <CardTitle className="text-base">Historique des affectations</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#1E293B]">
                      <TableHead>Entreprise</TableHead>
                      <TableHead>Date d\u00e9but</TableHead>
                      <TableHead>Date fin</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(agent.assignments || []).map((a: any) => (
                      <TableRow key={a.id} className="border-[#1E293B]">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            {a.company}
                          </div>
                        </TableCell>
                        <TableCell>{a.startDate}</TableCell>
                        <TableCell>{a.endDate || '-'}</TableCell>
                        <TableCell>
                          <Badge className={
                            a.status === 'Actif' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                            'bg-slate-500/20 text-slate-300 border-slate-500/30'
                          }>
                            {a.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Modifier le profil</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pr\u00e9nom</Label>
                  <Input defaultValue={agent.first_name} />
                </div>
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input defaultValue={agent.last_name} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input defaultValue={agent.email} />
              </div>
              <div className="space-y-2">
                <Label>T\u00e9l\u00e9phone</Label>
                <Input defaultValue={agent.phone} />
              </div>
              <div className="space-y-2">
                <Label>Adresse</Label>
                <Input defaultValue={agent.address} />
              </div>
              <div className="space-y-2">
                <Label>D\u00e9partement</Label>
                <Input defaultValue={agent.department} />
              </div>
              <div className="space-y-2">
                <Label>\u00c9quipe</Label>
                <Input defaultValue={agent.team} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>Annuler</Button>
              <Button onClick={() => setShowEditDialog(false)}>Sauvegarder</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-muted-foreground shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm">{value || 'Non sp\u00e9cifi\u00e9'}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, bg }: { label: string; value: string; icon: React.ReactNode; color: string; bg: string }) {
  return (
    <Card className="border-[#1E293B] bg-[#0F172A]/50">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-bold mt-1">{value}</p>
          </div>
          <div className={`p-2.5 rounded-xl ${bg}`}>
            <span className={color}>{icon}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
