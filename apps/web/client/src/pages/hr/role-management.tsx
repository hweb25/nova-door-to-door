import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Award,
  Shield,
  Users,
  UserPlus,
  Crown,
  Star,
  ChevronDown,
} from 'lucide-react';

interface HierarchyLevel {
  rank: number;
  name: string;
  permissions: string[];
  color: string;
  userCount: number;
}

interface UserAtLevel {
  id: number;
  name: string;
  email: string;
  level: string;
  department: string;
}

const DEMO_LEVELS: HierarchyLevel[] = [
  { rank: 1, name: 'CEO', permissions: ['Acc\u00e8s total', 'Gestion financi\u00e8re', 'Strat\u00e9gie'], color: 'text-purple-400', userCount: 1 },
  { rank: 2, name: 'VP', permissions: ['Gestion \u00e9quipes', 'Rapports', 'Recrutement'], color: 'text-indigo-400', userCount: 2 },
  { rank: 3, name: 'Directeur', permissions: ['Gestion r\u00e9gionale', 'Rapports', 'Formation'], color: 'text-blue-400', userCount: 3 },
  { rank: 4, name: 'Manager', permissions: ['Gestion \u00e9quipe', 'Performance', 'Planification'], color: 'text-cyan-400', userCount: 4 },
  { rank: 5, name: 'Superviseur', permissions: ['Suivi terrain', 'Coaching', '\u00c9valuations'], color: 'text-teal-400', userCount: 6 },
  { rank: 6, name: 'Chef d\u2019\u00e9quipe', permissions: ['Coordination', 'Mentorat', 'Rapports \u00e9quipe'], color: 'text-emerald-400', userCount: 8 },
  { rank: 7, name: 'Agent', permissions: ['Collecte', 'Saisie donn\u00e9es', 'Auto-\u00e9valuation'], color: 'text-slate-300', userCount: 58 },
];

const DEMO_USERS: UserAtLevel[] = [
  { id: 1, name: 'Alexandre Tremblay', email: 'alex.t@azirm.com', level: 'CEO', department: 'Direction' },
  { id: 2, name: 'Sophie Martin', email: 'sophie.m@azirm.com', level: 'VP', department: 'Op\u00e9rations' },
  { id: 3, name: 'Jean-Fran\u00e7ois Boucher', email: 'jf.b@azirm.com', level: 'VP', department: 'Ventes' },
  { id: 4, name: 'Luc Bergeron', email: 'luc.b@azirm.com', level: 'Directeur', department: 'Montr\u00e9al' },
  { id: 5, name: 'Isabelle Gauthier', email: 'isabelle.g@azirm.com', level: 'Directeur', department: 'Qu\u00e9bec' },
  { id: 6, name: 'Caroline B\u00e9langer', email: 'caroline.b@azirm.com', level: 'Directeur', department: 'Ventes' },
  { id: 7, name: 'Marc Leblanc', email: 'marc.l@azirm.com', level: 'Manager', department: 'Montr\u00e9al Nord' },
  { id: 8, name: 'Nathalie Lavoie', email: 'nathalie.l@azirm.com', level: 'Manager', department: 'Montr\u00e9al Sud' },
  { id: 9, name: 'Julie Roy', email: 'julie.r@azirm.com', level: 'Superviseur', department: 'Montr\u00e9al Nord' },
  { id: 10, name: 'Marie Dupont', email: 'marie.d@azirm.com', level: 'Agent', department: 'Ventes' },
];

const LEVEL_BG: Record<string, string> = {
  'CEO': 'bg-purple-500/10 border-purple-500/30',
  'VP': 'bg-indigo-500/10 border-indigo-500/30',
  'Directeur': 'bg-blue-500/10 border-blue-500/30',
  'Manager': 'bg-cyan-500/10 border-cyan-500/30',
  'Superviseur': 'bg-teal-500/10 border-teal-500/30',
  'Chef d\u2019\u00e9quipe': 'bg-emerald-500/10 border-emerald-500/30',
  'Agent': 'bg-slate-500/10 border-slate-500/30',
};

export default function RoleManagementPage() {
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [expandedLevel, setExpandedLevel] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  const { data: levelsData } = useQuery({
    queryKey: ['/api/hr/hierarchy-levels'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/hr/hierarchy-levels');
        if (!res.ok) return null;
        return res.json();
      } catch {
        return null;
      }
    },
  });

  const levels = levelsData || DEMO_LEVELS;
  const users = DEMO_USERS;

  const getUsersByLevel = (level: string) => users.filter(u => u.level === level);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">R\u00f4les & Niveaux</h1>
            <p className="text-muted-foreground">Gestion de la hi\u00e9rarchie et des permissions</p>
          </div>
          <Button onClick={() => setShowAssignDialog(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Assigner un niveau
          </Button>
        </div>

        {/* Hierarchy Levels Table */}
        <Card className="border-[#1E293B] bg-[#0F172A]/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><Crown className="h-5 w-5 text-amber-400" /> Niveaux hi\u00e9rarchiques</CardTitle>
            <CardDescription>Structure des r\u00f4les et permissions associ\u00e9es</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-[#1E293B]">
                  <TableHead className="w-16">Rang</TableHead>
                  <TableHead>Niveau</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead className="text-center">Utilisateurs</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {levels.map((level: HierarchyLevel) => (
                  <React.Fragment key={level.rank}>
                    <TableRow className="border-[#1E293B] hover:bg-[#1E293B]/30">
                      <TableCell>
                        <div className="w-8 h-8 rounded-lg bg-[#1E293B] flex items-center justify-center font-bold text-sm">
                          {level.rank}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Award className={`h-4 w-4 ${level.color}`} />
                          <span className={`font-semibold ${level.color}`}>{level.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {level.permissions.map((perm: string) => (
                            <Badge key={perm} variant="outline" className="text-[10px] border-[#334155]">
                              {perm}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={LEVEL_BG[level.name] || 'bg-slate-500/10'}>
                          {level.userCount}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedLevel(expandedLevel === level.name ? null : level.name)}
                        >
                          <ChevronDown className={`h-4 w-4 transition-transform ${expandedLevel === level.name ? 'rotate-180' : ''}`} />
                        </Button>
                      </TableCell>
                    </TableRow>
                    {expandedLevel === level.name && (
                      <TableRow className="border-[#1E293B]">
                        <TableCell colSpan={5} className="p-0">
                          <div className="bg-[#0F172A]/80 p-4 border-t border-[#1E293B]">
                            <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              Utilisateurs au niveau {level.name}
                            </h4>
                            {getUsersByLevel(level.name).length > 0 ? (
                              <div className="space-y-2">
                                {getUsersByLevel(level.name).map(user => (
                                  <div key={user.id} className="flex items-center gap-3 p-2 rounded-lg bg-[#1E293B]/40">
                                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-[10px] font-bold">
                                      {user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-sm font-medium">{user.name}</p>
                                      <p className="text-[11px] text-muted-foreground">{user.email} - {user.department}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">Aucun utilisateur \u00e0 ce niveau</p>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Visual Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {levels.map((level: HierarchyLevel) => (
            <Card key={level.rank} className={`border ${LEVEL_BG[level.name]} cursor-pointer hover:scale-105 transition-transform`} onClick={() => setExpandedLevel(expandedLevel === level.name ? null : level.name)}>
              <CardContent className="p-4 text-center">
                <Award className={`h-6 w-6 mx-auto mb-1 ${level.color}`} />
                <p className={`text-xs font-semibold ${level.color}`}>{level.name}</p>
                <p className="text-2xl font-bold mt-1">{level.userCount}</p>
                <p className="text-[10px] text-muted-foreground">personnes</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Assign Level Dialog */}
        <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Assigner un niveau hi\u00e9rarchique</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Utilisateur</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger><SelectValue placeholder="S\u00e9lectionner un utilisateur" /></SelectTrigger>
                  <SelectContent>
                    {users.map(u => (
                      <SelectItem key={u.id} value={u.id.toString()}>{u.name} ({u.level})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nouveau niveau</Label>
                <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                  <SelectTrigger><SelectValue placeholder="S\u00e9lectionner un niveau" /></SelectTrigger>
                  <SelectContent>
                    {levels.map((l: HierarchyLevel) => (
                      <SelectItem key={l.rank} value={l.name}>{l.rank}. {l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAssignDialog(false)}>Annuler</Button>
              <Button onClick={() => setShowAssignDialog(false)}>Assigner</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
