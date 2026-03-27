import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Network,
  User,
  Mail,
  Phone,
  Building2,
  ChevronDown,
  ChevronRight,
  X,
  Users,
} from 'lucide-react';

interface OrgNode {
  id: number;
  name: string;
  title: string;
  level: string;
  team: string;
  email: string;
  phone: string;
  avatar?: string;
  children?: OrgNode[];
}

const LEVEL_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  'CEO': { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/40', dot: 'bg-purple-500' },
  'VP': { bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/40', dot: 'bg-indigo-500' },
  'Directeur': { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/40', dot: 'bg-blue-500' },
  'Manager': { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/40', dot: 'bg-cyan-500' },
  'Superviseur': { bg: 'bg-teal-500/15', text: 'text-teal-400', border: 'border-teal-500/40', dot: 'bg-teal-500' },
  'Chef d\u2019\u00e9quipe': { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/40', dot: 'bg-emerald-500' },
  'Agent': { bg: 'bg-slate-500/15', text: 'text-slate-300', border: 'border-slate-500/40', dot: 'bg-slate-400' },
};

const DEMO_ORG: OrgNode = {
  id: 1,
  name: 'Alexandre Tremblay',
  title: 'Pr\u00e9sident-Directeur G\u00e9n\u00e9ral',
  level: 'CEO',
  team: 'Direction',
  email: 'alex.t@azirm.com',
  phone: '514-555-0001',
  children: [
    {
      id: 2,
      name: 'Sophie Martin',
      title: 'VP Op\u00e9rations',
      level: 'VP',
      team: 'Op\u00e9rations',
      email: 'sophie.m@azirm.com',
      phone: '514-555-0002',
      children: [
        {
          id: 4,
          name: 'Luc Bergeron',
          title: 'Directeur Montr\u00e9al',
          level: 'Directeur',
          team: 'Montr\u00e9al',
          email: 'luc.b@azirm.com',
          phone: '514-555-0004',
          children: [
            {
              id: 7,
              name: 'Marc Leblanc',
              title: 'Manager Nord',
              level: 'Manager',
              team: 'Montr\u00e9al Nord',
              email: 'marc.l@azirm.com',
              phone: '514-555-0007',
              children: [
                {
                  id: 11,
                  name: 'Julie Roy',
                  title: 'Superviseur',
                  level: 'Superviseur',
                  team: 'Montr\u00e9al Nord',
                  email: 'julie.r@azirm.com',
                  phone: '514-555-0011',
                  children: [
                    {
                      id: 15,
                      name: 'Francis Morin',
                      title: 'Chef d\u2019\u00e9quipe A',
                      level: 'Chef d\u2019\u00e9quipe',
                      team: '\u00c9quipe Alpha',
                      email: 'francis.m@azirm.com',
                      phone: '514-555-0015',
                      children: [
                        { id: 20, name: 'Marie Dupont', title: 'Agent', level: 'Agent', team: '\u00c9quipe Alpha', email: 'marie.d@azirm.com', phone: '514-555-0020' },
                        { id: 21, name: 'Pierre Gagnon', title: 'Agent', level: 'Agent', team: '\u00c9quipe Alpha', email: 'pierre.g@azirm.com', phone: '514-555-0021' },
                        { id: 22, name: 'Am\u00e9lie Fortin', title: 'Agent', level: 'Agent', team: '\u00c9quipe Alpha', email: 'amelie.f@azirm.com', phone: '514-555-0022' },
                      ]
                    },
                    {
                      id: 16,
                      name: 'Camille Pelletier',
                      title: 'Chef d\u2019\u00e9quipe B',
                      level: 'Chef d\u2019\u00e9quipe',
                      team: '\u00c9quipe Beta',
                      email: 'camille.p@azirm.com',
                      phone: '514-555-0016',
                      children: [
                        { id: 23, name: 'Samuel Bouchard', title: 'Agent', level: 'Agent', team: '\u00c9quipe Beta', email: 'samuel.b@azirm.com', phone: '514-555-0023' },
                        { id: 24, name: 'Val\u00e9rie C\u00f4t\u00e9', title: 'Agent', level: 'Agent', team: '\u00c9quipe Beta', email: 'valerie.c@azirm.com', phone: '514-555-0024' },
                      ]
                    },
                  ]
                },
              ]
            },
            {
              id: 8,
              name: 'Nathalie Lavoie',
              title: 'Manager Sud',
              level: 'Manager',
              team: 'Montr\u00e9al Sud',
              email: 'nathalie.l@azirm.com',
              phone: '514-555-0008',
              children: [
                {
                  id: 12,
                  name: 'Daniel Simard',
                  title: 'Superviseur',
                  level: 'Superviseur',
                  team: 'Montr\u00e9al Sud',
                  email: 'daniel.s@azirm.com',
                  phone: '514-555-0012',
                  children: [
                    { id: 25, name: 'Hugo Paradis', title: 'Agent', level: 'Agent', team: 'Sud A', email: 'hugo.p@azirm.com', phone: '514-555-0025' },
                    { id: 26, name: 'L\u00e9a Dufour', title: 'Agent', level: 'Agent', team: 'Sud A', email: 'lea.d@azirm.com', phone: '514-555-0026' },
                  ]
                },
              ]
            },
          ]
        },
        {
          id: 5,
          name: 'Isabelle Gauthier',
          title: 'Directrice Qu\u00e9bec',
          level: 'Directeur',
          team: 'Qu\u00e9bec',
          email: 'isabelle.g@azirm.com',
          phone: '514-555-0005',
          children: [
            {
              id: 9,
              name: 'Martin Lapointe',
              title: 'Manager',
              level: 'Manager',
              team: 'Qu\u00e9bec Ville',
              email: 'martin.l@azirm.com',
              phone: '418-555-0009',
            },
          ]
        },
      ]
    },
    {
      id: 3,
      name: 'Jean-Fran\u00e7ois Boucher',
      title: 'VP Ventes',
      level: 'VP',
      team: 'Ventes',
      email: 'jf.b@azirm.com',
      phone: '514-555-0003',
      children: [
        {
          id: 6,
          name: 'Caroline B\u00e9langer',
          title: 'Directrice Ventes',
          level: 'Directeur',
          team: 'Ventes',
          email: 'caroline.b@azirm.com',
          phone: '514-555-0006',
          children: [
            {
              id: 10,
              name: '\u00c9ric Th\u00e9riault',
              title: 'Manager Formation',
              level: 'Manager',
              team: 'Formation',
              email: 'eric.t@azirm.com',
              phone: '514-555-0010',
            },
          ]
        },
      ]
    },
  ]
};

function OrgTreeNode({ node, onSelect, depth = 0 }: { node: OrgNode; onSelect: (n: OrgNode) => void; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 3);
  const colors = LEVEL_COLORS[node.level] || LEVEL_COLORS['Agent'];
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      {/* Node */}
      <div
        className={`relative p-3 rounded-xl border ${colors.border} ${colors.bg} cursor-pointer hover:scale-105 transition-transform min-w-[160px] max-w-[200px]`}
        onClick={() => onSelect(node)}
      >
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full ${colors.bg} border ${colors.border} flex items-center justify-center ${colors.text} text-xs font-bold`}>
            {node.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">{node.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{node.title}</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${colors.border} ${colors.text}`}>
            {node.level}
          </Badge>
          {hasChildren && (
            <button
              onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
              className="p-0.5 rounded hover:bg-white/10"
            >
              {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <>
          <div className="w-px h-4 bg-[#334155]" />
          <div className="flex gap-4 relative">
            {/* Horizontal connector line */}
            {node.children!.length > 1 && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px bg-[#334155]" style={{ width: `calc(100% - 160px)` }} />
            )}
            {node.children!.map((child, i) => (
              <div key={child.id} className="flex flex-col items-center">
                <div className="w-px h-4 bg-[#334155]" />
                <OrgTreeNode node={child} onSelect={onSelect} depth={depth + 1} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function OrganigramPage() {
  const [selectedNode, setSelectedNode] = useState<OrgNode | null>(null);

  const { data: orgData } = useQuery({
    queryKey: ['/api/hr/org-chart'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/hr/org-chart');
        if (!res.ok) return null;
        return res.json();
      } catch {
        return null;
      }
    },
  });

  const orgTree = orgData || DEMO_ORG;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Organigramme</h1>
            <p className="text-muted-foreground">Structure organisationnelle de l'entreprise</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3">
          {Object.entries(LEVEL_COLORS).map(([level, colors]) => (
            <div key={level} className="flex items-center gap-1.5 text-xs">
              <div className={`w-2.5 h-2.5 rounded-full ${colors.dot}`} />
              <span className="text-muted-foreground">{level}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Org Chart */}
          <div className="lg:col-span-3">
            <Card className="border-[#1E293B] bg-[#0F172A]/50 overflow-x-auto">
              <CardContent className="p-6">
                <div className="flex justify-center min-w-[800px]">
                  <OrgTreeNode node={orgTree} onSelect={setSelectedNode} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detail Panel */}
          <div>
            <Card className="border-[#1E293B] bg-[#0F172A]/50 sticky top-6">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {selectedNode ? 'D\u00e9tails' : 'S\u00e9lectionnez un membre'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedNode ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full ${LEVEL_COLORS[selectedNode.level]?.bg || 'bg-slate-500/15'} border ${LEVEL_COLORS[selectedNode.level]?.border || 'border-slate-500/40'} flex items-center justify-center ${LEVEL_COLORS[selectedNode.level]?.text || 'text-slate-300'} font-bold`}>
                        {selectedNode.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold">{selectedNode.name}</p>
                        <p className="text-sm text-muted-foreground">{selectedNode.title}</p>
                      </div>
                    </div>
                    <Separator className="bg-[#1E293B]" />
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Network className="h-4 w-4 text-muted-foreground" />
                        <span>Niveau: </span>
                        <Badge className={`${LEVEL_COLORS[selectedNode.level]?.bg} ${LEVEL_COLORS[selectedNode.level]?.text} ${LEVEL_COLORS[selectedNode.level]?.border}`}>
                          {selectedNode.level}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>\u00c9quipe: {selectedNode.team}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs">{selectedNode.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{selectedNode.phone}</span>
                      </div>
                      {selectedNode.children && selectedNode.children.length > 0 && (
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>Rapports directs: {selectedNode.children.length}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Network className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">Cliquez sur un membre de l'organigramme pour voir ses d\u00e9tails</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
