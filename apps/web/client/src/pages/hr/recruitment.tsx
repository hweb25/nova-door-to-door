import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import Layout from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import {
  UserPlus,
  Search,
  ChevronRight,
  Mail,
  Phone,
  Calendar,
  User,
  ArrowRight,
  Eye,
  MoreVertical,
  TrendingUp,
  X,
} from 'lucide-react';

type CandidateStage = 'nouveau' | 'screening' | 'entrevue' | 'offre' | 'embauche' | 'rejete';

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  position_applied: string;
  source: string;
  stage: CandidateStage;
  recruiter_name: string;
  created_at: string;
  notes: string;
}

const STAGES: { key: CandidateStage; label: string; color: string; bgColor: string }[] = [
  { key: 'nouveau', label: 'Nouveau', color: 'text-slate-300', bgColor: 'bg-slate-500/10 border-slate-500/30' },
  { key: 'screening', label: 'Screening', color: 'text-blue-400', bgColor: 'bg-blue-500/10 border-blue-500/30' },
  { key: 'entrevue', label: 'Entrevue', color: 'text-indigo-400', bgColor: 'bg-indigo-500/10 border-indigo-500/30' },
  { key: 'offre', label: 'Offre', color: 'text-amber-400', bgColor: 'bg-amber-500/10 border-amber-500/30' },
  { key: 'embauche', label: 'Embauch\u00e9', color: 'text-emerald-400', bgColor: 'bg-emerald-500/10 border-emerald-500/30' },
  { key: 'rejete', label: 'Rejet\u00e9', color: 'text-red-400', bgColor: 'bg-red-500/10 border-red-500/30' },
];

const SOURCES = ['R\u00e9f\u00e9rence', 'Site emploi', 'Walk-in', 'LinkedIn', 'Autre'];

const DEMO_CANDIDATES: Candidate[] = [
  { id: 1, first_name: 'Marc', last_name: 'Leblanc', email: 'marc.l@email.com', phone: '514-555-0101', position_applied: 'Agent terrain', source: 'LinkedIn', stage: 'nouveau', recruiter_name: 'Admin', created_at: '2026-03-24', notes: '' },
  { id: 2, first_name: 'Julie', last_name: 'Roy', email: 'julie.r@email.com', phone: '514-555-0102', position_applied: 'Superviseur', source: 'R\u00e9f\u00e9rence', stage: 'screening', recruiter_name: 'Admin', created_at: '2026-03-22', notes: '' },
  { id: 3, first_name: 'Pierre', last_name: 'Gagnon', email: 'pierre.g@email.com', phone: '514-555-0103', position_applied: 'Agent terrain', source: 'Site emploi', stage: 'entrevue', recruiter_name: 'Admin', created_at: '2026-03-20', notes: '' },
  { id: 4, first_name: 'Am\u00e9lie', last_name: 'Fortin', email: 'amelie.f@email.com', phone: '514-555-0104', position_applied: 'Chef d\u2019\u00e9quipe', source: 'Walk-in', stage: 'entrevue', recruiter_name: 'Admin', created_at: '2026-03-18', notes: '' },
  { id: 5, first_name: 'Samuel', last_name: 'Bouchard', email: 'samuel.b@email.com', phone: '514-555-0105', position_applied: 'Agent terrain', source: 'LinkedIn', stage: 'offre', recruiter_name: 'Admin', created_at: '2026-03-15', notes: '' },
  { id: 6, first_name: 'Camille', last_name: 'Pelletier', email: 'camille.p@email.com', phone: '514-555-0106', position_applied: 'Agent terrain', source: 'R\u00e9f\u00e9rence', stage: 'nouveau', recruiter_name: 'Admin', created_at: '2026-03-25', notes: '' },
  { id: 7, first_name: 'Francis', last_name: 'Morin', email: 'francis.m@email.com', phone: '514-555-0107', position_applied: 'Directeur r\u00e9gional', source: 'LinkedIn', stage: 'screening', recruiter_name: 'Admin', created_at: '2026-03-21', notes: '' },
  { id: 8, first_name: 'Val\u00e9rie', last_name: 'C\u00f4t\u00e9', email: 'valerie.c@email.com', phone: '514-555-0108', position_applied: 'Agent terrain', source: 'Site emploi', stage: 'embauche', recruiter_name: 'Admin', created_at: '2026-03-10', notes: '' },
  { id: 9, first_name: 'Daniel', last_name: 'Lavoie', email: 'daniel.l@email.com', phone: '514-555-0109', position_applied: 'Agent terrain', source: 'Autre', stage: 'rejete', recruiter_name: 'Admin', created_at: '2026-03-08', notes: 'Pas disponible avant 3 mois' },
];

export default function RecruitmentPage() {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>(DEMO_CANDIDATES);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    position_applied: '',
    source: '',
    notes: '',
  });

  const { data: apiCandidates } = useQuery({
    queryKey: ['/api/hr/candidates'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/hr/candidates');
        if (!res.ok) return null;
        return res.json();
      } catch {
        return null;
      }
    },
  });

  const displayCandidates = apiCandidates || candidates;

  const filteredCandidates = displayCandidates.filter((c: Candidate) => {
    const q = searchQuery.toLowerCase();
    return !q || `${c.first_name} ${c.last_name} ${c.position_applied} ${c.source}`.toLowerCase().includes(q);
  });

  const getCandidatesByStage = (stage: CandidateStage) =>
    filteredCandidates.filter((c: Candidate) => c.stage === stage);

  const totalCandidates = displayCandidates.length;
  const stageStats = STAGES.map(s => ({
    ...s,
    count: displayCandidates.filter((c: Candidate) => c.stage === s.key).length,
  }));

  const advanceCandidate = (candidate: Candidate) => {
    const stageOrder: CandidateStage[] = ['nouveau', 'screening', 'entrevue', 'offre', 'embauche'];
    const currentIndex = stageOrder.indexOf(candidate.stage);
    if (currentIndex < stageOrder.length - 1) {
      const nextStage = stageOrder[currentIndex + 1];
      setCandidates(prev => prev.map(c => c.id === candidate.id ? { ...c, stage: nextStage } : c));
      toast({
        title: 'Candidat avanc\u00e9',
        description: `${candidate.first_name} ${candidate.last_name} d\u00e9plac\u00e9 vers "${STAGES.find(s => s.key === nextStage)?.label}"`,
      });
    }
  };

  const handleAddCandidate = () => {
    if (!formData.first_name || !formData.last_name || !formData.position_applied || !formData.source) {
      toast({ title: 'Erreur', description: 'Veuillez remplir tous les champs requis', variant: 'destructive' });
      return;
    }
    const newCandidate: Candidate = {
      id: Date.now(),
      ...formData,
      stage: 'nouveau',
      recruiter_name: 'Admin',
      created_at: new Date().toISOString().split('T')[0],
    };
    setCandidates(prev => [newCandidate, ...prev]);
    setFormData({ first_name: '', last_name: '', email: '', phone: '', position_applied: '', source: '', notes: '' });
    setShowAddDialog(false);
    toast({ title: 'Succ\u00e8s', description: 'Candidat ajout\u00e9 au pipeline' });
  };

  const openDetail = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setShowDetailDialog(true);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Recrutement</h1>
            <p className="text-muted-foreground">Pipeline d'acquisition de talents</p>
          </div>
          <Button onClick={() => setShowAddDialog(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Ajouter candidat
          </Button>
        </div>

        {/* Stats Bar */}
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-[#1E293B] bg-[#0F172A]/50">
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span className="text-muted-foreground">Total:</span>
            <span className="font-bold">{totalCandidates}</span>
          </div>
          <div className="h-4 w-px bg-[#334155]" />
          {stageStats.map(s => (
            <div key={s.key} className="flex items-center gap-1.5 text-sm">
              <div className={`w-2 h-2 rounded-full ${s.bgColor.split(' ')[0].replace('/10', '')}`} />
              <span className="text-muted-foreground">{s.label}:</span>
              <span className="font-semibold">{s.count}</span>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un candidat..."
            className="pl-10 bg-[#0F172A] border-[#1E293B]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto">
          {STAGES.map((stage) => {
            const stageCandidates = getCandidatesByStage(stage.key);
            return (
              <div key={stage.key} className="min-w-[250px]">
                <div className={`rounded-t-lg px-3 py-2 border ${stage.bgColor} flex items-center justify-between`}>
                  <span className={`text-sm font-semibold ${stage.color}`}>{stage.label}</span>
                  <Badge variant="outline" className="border-[#334155] text-xs">{stageCandidates.length}</Badge>
                </div>
                <div className="space-y-2 pt-2 min-h-[200px]">
                  {stageCandidates.map((candidate: Candidate) => (
                    <Card
                      key={candidate.id}
                      className="border-[#1E293B] bg-[#0F172A]/80 hover:bg-[#1E293B]/60 transition-colors cursor-pointer"
                      onClick={() => openDetail(candidate)}
                    >
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-[10px] font-bold">
                              {candidate.first_name[0]}{candidate.last_name[0]}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{candidate.first_name} {candidate.last_name}</p>
                              <p className="text-[11px] text-muted-foreground">{candidate.position_applied}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>{candidate.source}</span>
                          <span>{candidate.created_at}</span>
                        </div>
                        {stage.key !== 'embauche' && stage.key !== 'rejete' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="w-full h-7 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                            onClick={(e) => {
                              e.stopPropagation();
                              advanceCandidate(candidate);
                            }}
                          >
                            Avancer <ArrowRight className="ml-1 h-3 w-3" />
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                  {stageCandidates.length === 0 && (
                    <div className="text-center text-xs text-muted-foreground py-8 border border-dashed border-[#1E293B] rounded-lg">
                      Aucun candidat
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Candidate Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Ajouter un candidat</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pr\u00e9nom *</Label>
                  <Input value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} placeholder="Pr\u00e9nom" />
                </div>
                <div className="space-y-2">
                  <Label>Nom *</Label>
                  <Input value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} placeholder="Nom" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="email@exemple.com" />
              </div>
              <div className="space-y-2">
                <Label>T\u00e9l\u00e9phone</Label>
                <Input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="(514) 123-4567" />
              </div>
              <div className="space-y-2">
                <Label>Poste vis\u00e9 *</Label>
                <Input value={formData.position_applied} onChange={e => setFormData({ ...formData, position_applied: e.target.value })} placeholder="Ex: Agent terrain" />
              </div>
              <div className="space-y-2">
                <Label>Source *</Label>
                <Select value={formData.source} onValueChange={v => setFormData({ ...formData, source: v })}>
                  <SelectTrigger><SelectValue placeholder="S\u00e9lectionner la source" /></SelectTrigger>
                  <SelectContent>
                    {SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} placeholder="Notes sur le candidat..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>Annuler</Button>
              <Button onClick={handleAddCandidate}>
                <UserPlus className="mr-2 h-4 w-4" />
                Ajouter
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Candidate Detail Dialog */}
        <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>D\u00e9tails du candidat</DialogTitle>
            </DialogHeader>
            {selectedCandidate && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
                    {selectedCandidate.first_name[0]}{selectedCandidate.last_name[0]}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedCandidate.first_name} {selectedCandidate.last_name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedCandidate.position_applied}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> Email</p>
                    <p className="text-sm">{selectedCandidate.email || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> T\u00e9l\u00e9phone</p>
                    <p className="text-sm">{selectedCandidate.phone || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Date de candidature</p>
                    <p className="text-sm">{selectedCandidate.created_at}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Source</p>
                    <p className="text-sm">{selectedCandidate.source}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">\u00c9tape actuelle</p>
                  <Badge className={STAGES.find(s => s.key === selectedCandidate.stage)?.bgColor}>
                    {STAGES.find(s => s.key === selectedCandidate.stage)?.label}
                  </Badge>
                </div>
                {selectedCandidate.notes && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm bg-[#1E293B] p-3 rounded-lg">{selectedCandidate.notes}</p>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  {selectedCandidate.stage !== 'embauche' && selectedCandidate.stage !== 'rejete' && (
                    <Button className="flex-1" onClick={() => { advanceCandidate(selectedCandidate); setShowDetailDialog(false); }}>
                      <ArrowRight className="mr-2 h-4 w-4" /> Avancer
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => setShowDetailDialog(false)}>Fermer</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
