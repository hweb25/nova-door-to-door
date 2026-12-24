import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  Download, 
  Eye, 
  Code, 
  Users, 
  Target, 
  Shield, 
  Database,
  Layers,
  Settings,
  BookOpen,
  Star,
  CheckCircle
} from "lucide-react";

interface DocumentSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  items: string[];
}

export default function DocumentationPage() {
  const [activeSection, setActiveSection] = useState("overview");

  const brdSections: DocumentSection[] = [
    {
      id: "executive",
      title: "Résumé Exécutif",
      icon: <Target className="h-5 w-5" />,
      description: "Vision stratégique et objectifs du portail Association Khouna",
      items: ["Mission organisationnelle", "Bénéfices clés", "Impact attendu"]
    },
    {
      id: "stakeholders",
      title: "Parties Prenantes",
      icon: <Users className="h-5 w-5" />,
      description: "Identification des utilisateurs et responsables",
      items: ["Direction exécutive", "Gestionnaires de dons", "Coordinateurs terrain", "Équipe finance"]
    },
    {
      id: "functional",
      title: "Exigences Fonctionnelles",
      icon: <CheckCircle className="h-5 w-5" />,
      description: "63 exigences détaillées par module",
      items: ["Dashboard & Analytics", "Gestion des donateurs", "Gestion des collecteurs", "Agent Classement ⭐", "Missions", "Recrutement", "Formation", "Finance"]
    },
    {
      id: "agent-classement",
      title: "Module Agent Classement",
      icon: <Star className="h-5 w-5" />,
      description: "Système de classement hiérarchique complet (FR-018 à FR-027)",
      items: ["Progression par rangs", "Badges visuels", "Calculs de commissions", "Historique des réussites"]
    },
    {
      id: "nonfunctional",
      title: "Exigences Non-Fonctionnelles",
      icon: <Shield className="h-5 w-5" />,
      description: "Sécurité, performance et conformité",
      items: ["Sécurité & authentification", "Performance (99.5% uptime)", "Accessibilité WCAG 2.1", "Support multilingue"]
    }
  ];

  const sddSections: DocumentSection[] = [
    {
      id: "architecture",
      title: "Architecture Système",
      icon: <Layers className="h-5 w-5" />,
      description: "Architecture microservices avec Supabase",
      items: ["React SPA frontend", "Node.js/Express backend", "PostgreSQL via Supabase", "Architecture temps réel"]
    },
    {
      id: "components",
      title: "Composants Techniques",
      icon: <Code className="h-5 w-5" />,
      description: "Composants React réutilisables",
      items: ["Navigation & Layout", "Visualisation de données", "Gestion des collecteurs", "Agent Classement", "Modules métier"]
    },
    {
      id: "api",
      title: "API Endpoints",
      icon: <Settings className="h-5 w-5" />,
      description: "Plus de 40 endpoints RESTful documentés",
      items: ["Authentification", "Gestion des données", "Agent Classement API", "Analytics & rapports"]
    },
    {
      id: "database",
      title: "Modèles de Données",
      icon: <Database className="h-5 w-5" />,
      description: "Schémas PostgreSQL complets",
      items: ["Tables utilisateurs", "Schéma Agent Classement", "Données financières", "Audit & sécurité"]
    }
  ];

  const agentClassementFeatures = [
    "Système de rangs hiérarchique complet",
    "Critères de progression (commissions, épargnes, taille équipe)",
    "Calculs automatiques basés sur les performances",
    "Badges visuels et indicateurs de progression",
    "Ajustements des taux de commission par rang",
    "Système de multiplicateurs de bonus",
    "Suivi des séries de commissions hebdomadaires",
    "Exigences de leadership d'équipe",
    "Contrôle d'accès basé sur les rangs",
    "Historique de progression et réalisations"
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Documentation Association Khouna Portal</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Documentation professionnelle complète comprenant les exigences métier (BRD) 
          et les spécifications techniques (SDD) avec le système Agent Classement intégré
        </p>
        <div className="flex items-center justify-center gap-4">
          <Badge variant="outline" className="text-primary">
            <Star className="h-3 w-3 mr-1" />
            Agent Classement Inclus
          </Badge>
          <Badge variant="outline">Version 1.0</Badge>
          <Badge variant="outline">{new Date().toLocaleDateString('fr-CA')}</Badge>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center justify-center gap-4">
        <Button 
          onClick={() => window.open('/docs/AZIRM-Portal-Complete-Documentation.html', '_blank')}
          className="gap-2"
        >
          <Eye className="h-4 w-4" />
          Voir Documentation Complète
        </Button>
        <Button 
          variant="outline" 
          onClick={() => {
            const link = document.createElement('a');
            link.href = '/BRD-AZIRM-Portal.md';
            link.download = 'BRD-AZIRM-Portal.md';
            link.click();
          }}
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          Télécharger BRD
        </Button>
        <Button 
          variant="outline"
          onClick={() => {
            const link = document.createElement('a');
            link.href = '/SDD-AZIRM-Portal.md';
            link.download = 'SDD-AZIRM-Portal.md';
            link.click();
          }}
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          Télécharger SDD
        </Button>
      </div>

      <Tabs value={activeSection} onValueChange={setActiveSection} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Aperçu</TabsTrigger>
          <TabsTrigger value="brd">BRD - Exigences Métier</TabsTrigger>
          <TabsTrigger value="sdd">SDD - Conception Technique</TabsTrigger>
          <TabsTrigger value="agent-classement">Agent Classement</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Business Requirements Document (BRD)
                </CardTitle>
                <CardDescription>
                  Document des exigences métier définissant les besoins fonctionnels et non-fonctionnels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Sections principales</p>
                    <p className="text-muted-foreground">5 modules métier</p>
                  </div>
                  <div>
                    <p className="font-medium">Exigences fonctionnelles</p>
                    <p className="text-muted-foreground">63 exigences détaillées</p>
                  </div>
                  <div>
                    <p className="font-medium">Agent Classement</p>
                    <p className="text-muted-foreground">FR-018 à FR-027</p>
                  </div>
                  <div>
                    <p className="font-medium">Parties prenantes</p>
                    <p className="text-muted-foreground">8 rôles définis</p>
                  </div>
                </div>
                <Button 
                  onClick={() => setActiveSection("brd")} 
                  className="w-full"
                  variant="outline"
                >
                  Explorer le BRD
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Software Design Document (SDD)
                </CardTitle>
                <CardDescription>
                  Spécifications techniques détaillées pour l'implémentation du portail
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Technologies</p>
                    <p className="text-muted-foreground">React, Node.js, Supabase</p>
                  </div>
                  <div>
                    <p className="font-medium">API Endpoints</p>
                    <p className="text-muted-foreground">40+ endpoints RESTful</p>
                  </div>
                  <div>
                    <p className="font-medium">Tables BD</p>
                    <p className="text-muted-foreground">20+ tables PostgreSQL</p>
                  </div>
                  <div>
                    <p className="font-medium">Composants</p>
                    <p className="text-muted-foreground">50+ composants React</p>
                  </div>
                </div>
                <Button 
                  onClick={() => setActiveSection("sdd")} 
                  className="w-full"
                  variant="outline"
                >
                  Explorer le SDD
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                Module Agent Classement - Fonctionnalité Phare
              </CardTitle>
              <CardDescription>
                Système de classement hiérarchique complet pour la progression des agents collecteurs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Fonctionnalités Métier</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• 10 exigences fonctionnelles (FR-018 à FR-027)</li>
                    <li>• Système de rangs hiérarchique</li>
                    <li>• Critères de progression définis</li>
                    <li>• Badges visuels et indicateurs</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Implémentation Technique</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• 8 composants React dédiés</li>
                    <li>• 9 endpoints API spécialisés</li>
                    <li>• 3 tables de base de données</li>
                    <li>• Calculs automatiques temps réel</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Avantages Business</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Motivation des collecteurs</li>
                    <li>• Progression transparente</li>
                    <li>• Commissions optimisées</li>
                    <li>• Rétention améliorée</li>
                  </ul>
                </div>
              </div>
              <div className="mt-4">
                <Button 
                  onClick={() => setActiveSection("agent-classement")} 
                  className="gap-2"
                >
                  <Star className="h-4 w-4" />
                  Voir Détails Agent Classement
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* BRD Tab */}
        <TabsContent value="brd" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Requirements Document (BRD)</CardTitle>
              <CardDescription>
                Exigences métier complètes pour le portail Association Khouna avec système Agent Classement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-6">
                  {brdSections.map((section, index) => (
                    <Card key={section.id} className={section.id === 'agent-classement' ? 'border-primary/30 bg-primary/5' : ''}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          {section.icon}
                          {section.title}
                          {section.id === 'agent-classement' && (
                            <Badge variant="secondary" className="ml-2">
                              <Star className="h-3 w-3 mr-1" />
                              Nouveau
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription>{section.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-3">
                          {section.items.map((item, itemIndex) => (
                            <div key={itemIndex} className="flex items-center gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SDD Tab */}
        <TabsContent value="sdd" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Software Design Document (SDD)</CardTitle>
              <CardDescription>
                Spécifications techniques détaillées avec architecture Agent Classement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-6">
                  {sddSections.map((section, index) => (
                    <Card key={section.id}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          {section.icon}
                          {section.title}
                        </CardTitle>
                        <CardDescription>{section.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-3">
                          {section.items.map((item, itemIndex) => (
                            <div key={itemIndex} className="flex items-center gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-blue-500 flex-shrink-0" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {/* Technology Stack Overview */}
                  <Card className="border-blue-200 bg-blue-50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Layers className="h-5 w-5" />
                        Stack Technologique
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <h4 className="font-medium mb-2">Frontend</h4>
                          <ul className="text-sm space-y-1">
                            <li>• React 18.x + TypeScript</li>
                            <li>• Tailwind CSS + Shadcn/ui</li>
                            <li>• TanStack Query</li>
                            <li>• Wouter (routing)</li>
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Backend</h4>
                          <ul className="text-sm space-y-1">
                            <li>• Node.js + Express.js</li>
                            <li>• Drizzle ORM</li>
                            <li>• Passport.js (auth)</li>
                            <li>• Zod (validation)</li>
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Services</h4>
                          <ul className="text-sm space-y-1">
                            <li>• Supabase (BaaS)</li>
                            <li>• PostgreSQL</li>
                            <li>• Google Maps API</li>
                            <li>• Email SMTP</li>
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Agent Classement Tab */}
        <TabsContent value="agent-classement" className="space-y-6">
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-6 w-6 text-primary" />
                Module Agent Classement - Spécifications Complètes
              </CardTitle>
              <CardDescription>
                Système de classement hiérarchique pour la progression des agents collecteurs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Exigences Fonctionnelles (BRD)</h3>
                  <div className="space-y-3">
                    {agentClassementFeatures.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <Badge variant="outline" className="text-xs mt-0.5">
                          FR-{18 + index}
                        </Badge>
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Implémentation Technique (SDD)</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Composants React</h4>
                      <ul className="text-sm space-y-1">
                        <li>• CollectorRanksList - Affichage système complet</li>
                        <li>• CollectorRankBadge - Indicateurs visuels</li>
                        <li>• RankProgressTracker - Suivi progression</li>
                        <li>• CommissionCalculator - Calculs rang</li>
                      </ul>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-2">API Endpoints</h4>
                      <ul className="text-sm space-y-1">
                        <li>• GET /api/agent-ranks - Liste rangs</li>
                        <li>• POST /api/rankings/calculate - Calculs</li>
                        <li>• GET /api/rankings/leaderboard - Classement</li>
                        <li>• GET /api/rankings/progression/:id - Historique</li>
                      </ul>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-2">Tables Base de Données</h4>
                      <ul className="text-sm space-y-1">
                        <li>• agent_ranks - Définition des rangs</li>
                        <li>• rank_progressions - Historique</li>
                        <li>• rank_requirements_tracking - Suivi</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="bg-white p-4 rounded-lg border">
                <h4 className="font-medium mb-3">Exemple de Rangs du Système</h4>
                <div className="grid md:grid-cols-4 gap-4">
                  {[
                    { name: "Distributeur", color: "#6B7280", desc: "Niveau débutant" },
                    { name: "Gestionnaire", color: "#3B82F6", desc: "Expérience confirmée" },
                    { name: "Directeur", color: "#8B5CF6", desc: "Leadership équipe" },
                    { name: "Vice-Président", color: "#F59E0B", desc: "Direction régionale" }
                  ].map((rank, index) => (
                    <div key={index} className="text-center p-3 border rounded-lg">
                      <div 
                        className="w-8 h-8 rounded-full mx-auto mb-2"
                        style={{ backgroundColor: rank.color }}
                      ></div>
                      <h5 className="font-medium text-sm">{rank.name}</h5>
                      <p className="text-xs text-muted-foreground">{rank.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}