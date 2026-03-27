import React, { useState } from "react";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Building2, Plus, Search, Users, MapPin, TrendingUp, MoreVertical,
  Heart, Sun, Shield, Wrench, Globe, Home, Bug, Megaphone, Edit, Trash2,
  BarChart3, DollarSign, Target, Clock, Star, ArrowUpRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const INDUSTRIES = [
  { key: 'charity', label: 'Charité & Dons', icon: Heart, color: '#10B981', desc: 'Collecte de dons porte-à-porte' },
  { key: 'home_improvement', label: 'Rénovation domiciliaire', icon: Home, color: '#6366F1', desc: 'Vente de services de rénovation' },
  { key: 'home_security', label: 'Sécurité résidentielle', icon: Shield, color: '#EF4444', desc: 'Systèmes de sécurité et alarmes' },
  { key: 'home_services', label: 'Services à domicile', icon: Wrench, color: '#F59E0B', desc: 'Nettoyage, entretien, plomberie' },
  { key: 'telecom', label: 'Télécommunications', icon: Globe, color: '#3B82F6', desc: 'Internet, téléphone, télévision' },
  { key: 'solar', label: 'Énergie solaire', icon: Sun, color: '#F97316', desc: 'Panneaux solaires et énergie verte' },
  { key: 'real_estate', label: 'Immobilier', icon: Building2, color: '#8B5CF6', desc: 'Agents immobiliers et prospection' },
  { key: 'pest_control', label: 'Antiparasitaire', icon: Bug, color: '#14B8A6', desc: 'Contrôle des nuisibles' },
  { key: 'political', label: 'Campagnes politiques', icon: Megaphone, color: '#EC4899', desc: 'Porte-à-porte politique' },
];

interface Company {
  id: string;
  name: string;
  industry: string;
  color: string;
  agents_count: number;
  addresses_count: number;
  conversion_rate: number;
  revenue: number;
  status: 'active' | 'inactive' | 'trial';
  created_at: string;
}

const DEMO_COMPANIES: Company[] = [
  { id: '1', name: 'AZIRM Foundation', industry: 'charity', color: '#10B981', agents_count: 8, addresses_count: 160, conversion_rate: 34, revenue: 45200, status: 'active', created_at: '2024-01-15' },
  { id: '2', name: 'SolarMax Québec', industry: 'solar', color: '#F97316', agents_count: 12, addresses_count: 240, conversion_rate: 18, revenue: 128500, status: 'active', created_at: '2024-03-22' },
  { id: '3', name: 'SecurHome MTL', industry: 'home_security', color: '#EF4444', agents_count: 6, addresses_count: 120, conversion_rate: 22, revenue: 67800, status: 'active', created_at: '2024-05-10' },
  { id: '4', name: 'Bell Porte-à-Porte', industry: 'telecom', color: '#3B82F6', agents_count: 15, addresses_count: 300, conversion_rate: 28, revenue: 195000, status: 'active', created_at: '2024-02-01' },
  { id: '5', name: 'RénoPlus Inc.', industry: 'home_improvement', color: '#6366F1', agents_count: 9, addresses_count: 180, conversion_rate: 15, revenue: 89300, status: 'active', created_at: '2024-06-18' },
  { id: '6', name: 'Immobilier Montréal', industry: 'real_estate', color: '#8B5CF6', agents_count: 7, addresses_count: 140, conversion_rate: 12, revenue: 234000, status: 'trial', created_at: '2025-01-05' },
  { id: '7', name: 'GreenPest Solutions', industry: 'pest_control', color: '#14B8A6', agents_count: 4, addresses_count: 80, conversion_rate: 41, revenue: 32100, status: 'active', created_at: '2024-09-12' },
  { id: '8', name: 'Parti Avenir QC', industry: 'political', color: '#EC4899', agents_count: 20, addresses_count: 500, conversion_rate: 52, revenue: 0, status: 'active', created_at: '2025-02-15' },
];

export default function Companies() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);

  const filteredCompanies = DEMO_COMPANIES.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = !selectedIndustry || c.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

  const totalAgents = DEMO_COMPANIES.reduce((s, c) => s + c.agents_count, 0);
  const totalAddresses = DEMO_COMPANIES.reduce((s, c) => s + c.addresses_count, 0);
  const totalRevenue = DEMO_COMPANIES.reduce((s, c) => s + c.revenue, 0);

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Entreprises</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Gérez vos entreprises et industries de porte-à-porte</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white gap-2">
            <Plus className="w-4 h-4" />
            Nouvelle entreprise
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Entreprises actives</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{DEMO_COMPANIES.length}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Agents total</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalAgents}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Adresses</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalAddresses.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Revenus total</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">${(totalRevenue / 1000).toFixed(0)}K</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Industry Filter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedIndustry(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              !selectedIndustry
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Tout ({DEMO_COMPANIES.length})
          </button>
          {INDUSTRIES.map(ind => {
            const count = DEMO_COMPANIES.filter(c => c.industry === ind.key).length;
            if (count === 0) return null;
            const IndIcon = ind.icon;
            return (
              <button
                key={ind.key}
                onClick={() => setSelectedIndustry(selectedIndustry === ind.key ? null : ind.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  selectedIndustry === ind.key
                    ? 'text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                style={selectedIndustry === ind.key ? { backgroundColor: ind.color } : {}}
              >
                <IndIcon className="w-3 h-3" />
                {ind.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher une entreprise..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Companies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredCompanies.map((company, index) => {
              const ind = INDUSTRIES.find(i => i.key === company.industry);
              const IndIcon = ind?.icon || Building2;
              return (
                <motion.div
                  key={company.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="group hover:shadow-lg transition-all duration-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 overflow-hidden">
                    {/* Color bar */}
                    <div className="h-1.5" style={{ backgroundColor: company.color }} />
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: `${company.color}15` }}
                          >
                            <IndIcon className="w-5 h-5" style={{ color: company.color }} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{company.name}</h3>
                            <p className="text-xs text-slate-500">{ind?.label}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge
                            variant={company.status === 'active' ? 'default' : 'secondary'}
                            className={`text-[10px] ${
                              company.status === 'active'
                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                : company.status === 'trial'
                                ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                : 'bg-slate-500/10 text-slate-500'
                            }`}
                          >
                            {company.status === 'active' ? 'Actif' : company.status === 'trial' ? 'Essai' : 'Inactif'}
                          </Badge>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="text-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{company.agents_count}</p>
                          <p className="text-[10px] text-slate-500">Agents</p>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{company.addresses_count}</p>
                          <p className="text-[10px] text-slate-500">Adresses</p>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                          <p className="text-lg font-bold" style={{ color: company.color }}>{company.conversion_rate}%</p>
                          <p className="text-[10px] text-slate-500">Conversion</p>
                        </div>
                      </div>

                      {/* Revenue */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {company.revenue > 0 ? `$${(company.revenue).toLocaleString()}` : 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Edit className="w-3.5 h-3.5 text-slate-400" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-slate-400 hover:text-emerald-500">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Add new company card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: filteredCompanies.length * 0.05 }}
          >
            <Card
              className="border-dashed border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors cursor-pointer group h-full min-h-[250px] flex items-center justify-center"
              onClick={() => setShowCreateModal(true)}
            >
              <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-emerald-500/10 transition-colors">
                  <Plus className="w-6 h-6 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 group-hover:text-emerald-500 transition-colors">Ajouter une entreprise</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Choisissez parmi 9 industries</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Create Company Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowCreateModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
              >
                <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nouvelle entreprise</h2>
                  <p className="text-sm text-slate-500 mt-1">Choisissez l'industrie et configurez votre entreprise</p>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Nom de l'entreprise</label>
                    <Input placeholder="Ex: SolarMax Québec" />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">Industrie</label>
                    <div className="grid grid-cols-3 gap-2">
                      {INDUSTRIES.map(ind => {
                        const IndIcon = ind.icon;
                        return (
                          <button
                            key={ind.key}
                            className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 transition-colors text-center group"
                          >
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                              style={{ backgroundColor: `${ind.color}15` }}
                            >
                              <IndIcon className="w-5 h-5" style={{ color: ind.color }} />
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{ind.label}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{ind.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                  <Button variant="outline" onClick={() => setShowCreateModal(false)}>Annuler</Button>
                  <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => setShowCreateModal(false)}>
                    Créer l'entreprise
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
