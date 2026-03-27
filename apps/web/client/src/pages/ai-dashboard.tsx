import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { 
  Brain, 
  Map, 
  AlertTriangle, 
  Zap, 
  Info, 
  TrendingUp, 
  TrendingDown, 
  BarChart,
  ChevronRight
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HotspotMap from "@/components/ai/hotspot-map";
import PerformanceAlerts from "@/components/ai/performance-alerts";
import CampaignSuggestions from "@/components/ai/campaign-suggestions";
import AiInsightsList from "@/components/ai/ai-insights-list";
import Layout from '@/components/layout';

const AiDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Données temporaires pour la démonstration
  const insightsCount = 12;
  const pendingInsightsCount = 5;
  const aiConfidenceScore = 89;
  const totalHotspots = 8;
  
  const recentInsights = [
    {
      id: 1,
      type: "hotspot_prediction",
      content: "Zone à forte concentration d'opportunités de collecte identifiée à Saint-Laurent avec 94% de confiance",
      status: "pending" as const,
      createdAt: "2025-05-03T15:45:00Z",
      confidence: 0.94
    },
    {
      id: 2,
      type: "performance_drop",
      content: "Baisse de performance détectée pour le collecteur Ahmed Ben Ali - 35% sous la moyenne sur les 7 derniers jours",
      status: "pending" as const,
      createdAt: "2025-05-02T09:30:00Z",
      confidence: 0.86
    },
    {
      id: 3,
      type: "campaign_suggestion",
      content: "Suggestion de campagne: bonus de 5% pour les collectes dans le quartier Saint-Michel pendant 2 semaines. Augmentation estimée de 22%",
      status: "applied" as const,
      createdAt: "2025-04-28T11:20:00Z",
      confidence: 0.82
    }
  ];
  
  const hotspotData = [
    { lat: 45.5107, lng: -73.6267, weight: 1.0 },   // Saint-Laurent
    { lat: 45.5088, lng: -73.5878, weight: 0.8 },   // Parc-Extension
    { lat: 45.5461, lng: -73.6086, weight: 0.9 },   // Ahuntsic
    { lat: 45.5302, lng: -73.5795, weight: 0.85 },  // Villeray
    { lat: 45.5574, lng: -73.5523, weight: 0.78 },  // Montréal-Nord
    { lat: 45.5161, lng: -73.5563, weight: 0.92 },  // Plateau Mont-Royal
    { lat: 45.4697, lng: -73.6090, weight: 0.75 },  // Côte-des-Neiges
    { lat: 45.5236, lng: -73.5825, weight: 0.81 }   // Mile End
  ];
  
  const performanceAlerts = [
    {
      id: 1,
      collectorId: 3,
      collectorName: "Ahmed Ben Ali",
      collectorAvatar: null,
      dropPercentage: 35,
      timeframe: "7 derniers jours",
      severity: "high" as const,
      issue: "Baisse significative des collectes effectuées et diminution du taux de réussite de 45%",
      recommendations: [
        "Planifier une session de formation supplémentaire sur les techniques de sollicitation",
        "Réaffecter temporairement à des zones à fort potentiel",
        "Organiser un appel de suivi pour discuter des difficultés rencontrées"
      ]
    },
    {
      id: 2,
      collectorId: 7,
      collectorName: "Sophia Tremblay",
      collectorAvatar: null,
      dropPercentage: 22,
      timeframe: "14 derniers jours",
      severity: "medium" as const,
      issue: "Diminution graduelle de la performance, particulièrement dans les quartiers résidentiels",
      recommendations: [
        "Suggérer un ajustement de la stratégie d'approche dans les zones résidentielles",
        "Fournir du matériel de support supplémentaire spécifique à ce segment"
      ]
    }
  ];
  
  const campaignSuggestions = [
    {
      id: 1,
      title: "Campagne de bonus Saint-Michel",
      description: "Offrir un bonus de 5% pour toutes les collectes effectuées dans le quartier Saint-Michel pendant deux semaines pourrait stimuler significativement les résultats.",
      bonusType: "percentage" as const,
      bonusValue: 5,
      targetType: "zone" as const,
      startDate: "2025-05-10T00:00:00Z",
      endDate: "2025-05-24T23:59:59Z",
      expectedIncrease: "Augmentation de 22% des dons",
      confidence: 0.82
    },
    {
      id: 2,
      title: "Prime fixe pour nouveaux donneurs",
      description: "Mettre en place une prime fixe de CAD 10 pour chaque nouveau donneur recruté. Cette campagne pourrait augmenter significativement le taux d'acquisition.",
      bonusType: "fixed" as const,
      bonusValue: 10,
      targetType: "all" as const,
      startDate: "2025-05-15T00:00:00Z",
      endDate: "2025-06-15T23:59:59Z",
      expectedIncrease: "Augmentation de 35% des nouveaux donneurs",
      confidence: 0.78
    }
  ];
  
  // Initialiser l'état insights à partir de recentInsights
  const [insights, setInsights] = useState(recentInsights);
  
  // Liste complète des insights pour l'onglet dédié
  const allInsights = [
    ...recentInsights,
    {
      id: 4,
      type: "hotspot_prediction",
      content: "Nouveau hotspot identifié dans le quartier Côte-des-Neiges avec un potentiel estimé à 25 collectes par semaine",
      status: "pending" as const,
      createdAt: "2025-04-25T14:10:00Z",
      confidence: 0.76
    },
    {
      id: 5,
      type: "campaign_suggestion",
      content: "Suggestion: bonus temporaire de CAD 2 par don pour les collecteurs les moins performants",
      status: "ignored" as const,
      createdAt: "2025-04-22T08:45:00Z",
      confidence: 0.64
    }
  ];
  
  // Fonction pour générer un nouvel insight
  const generateNewInsight = () => {
    setIsGenerating(true);
    
    // Simulation de l'appel API avec un délai
    setTimeout(() => {
      const insightTypes = ["hotspot_prediction", "performance_drop", "campaign_suggestion"];
      const type = insightTypes[Math.floor(Math.random() * insightTypes.length)] as "hotspot_prediction" | "performance_drop" | "campaign_suggestion";
      
      const insightContents = {
        hotspot_prediction: [
          "Nouveau hotspot identifié dans Rosemont avec 83% de confiance. Potentiel estimé de 15-20 donations par semaine.",
          "Zone à fort potentiel détectée à NDG avec concentration d'habitants à revenu élevé, taux de conversion estimé à 28%.",
          "Hotspot émergent à Westmount basé sur l'analyse des données démographiques et historiques de donation."
        ],
        performance_drop: [
          "Baisse de performance détectée pour le collecteur Jean Tremblay - 28% sous sa moyenne mensuelle.",
          "Diminution du taux de conversion pour l'équipe Est de 15% sur les 10 derniers jours.",
          "Alerte: collecteur Marie Dubois montre une baisse constante depuis 3 semaines, intervention recommandée."
        ],
        campaign_suggestion: [
          "Suggestion de campagne: bonus de performance pour les collectes le weekend pourrait augmenter les résultats de 18%.",
          "Campagne ciblée recommandée pour Outremont avec incitations spécifiques, ROI estimé de 145%.",
          "Opportunité de campagne détectée: 2x bonus pour nouveaux donneurs pendant les festivals d'été."
        ]
      };
      
      const content = insightContents[type][Math.floor(Math.random() * 3)];
      const confidence = 0.7 + Math.random() * 0.25;
      
      const newInsight = {
        id: Date.now(),
        type,
        content,
        status: "pending" as const,
        createdAt: new Date().toISOString(),
        confidence
      };
      
      // Ajouter le nouvel insight
      setInsights(prevInsights => [newInsight, ...prevInsights]);
      setIsGenerating(false);
    }, 1500);
  };
  
  return (
    <Layout>
      <div className="p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center">
            <Brain className="h-6 w-6 mr-2 text-primary" />
            {t("ai_dashboard.title", "Intelligence Artificielle")}
          </h1>
          <p className="text-muted-foreground">{t("ai_dashboard.subtitle", "Analyses prédictives et recommandations basées sur l'IA")}</p>
        </div>
        <Button 
          onClick={generateNewInsight} 
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <span className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              {t("ai_dashboard.generating", "Génération en cours...")}
            </>
          ) : (
            <>
              <Brain className="h-4 w-4 mr-2" />
              {t("ai_dashboard.generate_insights", "Générer des insights")}
            </>
          )}
        </Button>
      </div>
      
      {/* Cartes de résumé */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Brain className="h-4 w-4 mr-2 text-primary" />
              {t("ai_dashboard.total_insights", "Total des insights")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insightsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {pendingInsightsCount} {t("ai_dashboard.pending", "en attente d'action")}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Info className="h-4 w-4 mr-2 text-blue-500" />
              {t("ai_dashboard.confidence_score", "Score de confiance IA")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{aiConfidenceScore}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="flex items-center text-green-500">
                <TrendingUp className="h-3 w-3 mr-1" />
                +5% {t("ai_dashboard.this_month", "ce mois-ci")}
              </span>
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Map className="h-4 w-4 mr-2 text-green-500" />
              {t("ai_dashboard.hotspots_identified", "Hotspots identifiés")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalHotspots}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("ai_dashboard.across_montreal", "à travers Montréal")}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <AlertTriangle className="h-4 w-4 mr-2 text-yellow-500" />
              {t("ai_dashboard.performance_alerts", "Alertes de performance")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceAlerts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="flex items-center text-amber-500">
                <TrendingUp className="h-3 w-3 mr-1" />
                {t("ai_dashboard.requiring_attention", "nécessitant attention")}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto">
          <TabsTrigger value="overview">
            <BarChart className="h-4 w-4 mr-2" />
            {t("ai_dashboard.overview", "Aperçu")}
          </TabsTrigger>
          <TabsTrigger value="hotspots">
            <Map className="h-4 w-4 mr-2" />
            {t("ai_dashboard.hotspots", "Hotspots")}
          </TabsTrigger>
          <TabsTrigger value="performance">
            <AlertTriangle className="h-4 w-4 mr-2" />
            {t("ai_dashboard.alerts", "Alertes")}
          </TabsTrigger>
          <TabsTrigger value="campaigns">
            <Zap className="h-4 w-4 mr-2" />
            {t("ai_dashboard.suggestions", "Suggestions")}
          </TabsTrigger>
        </TabsList>
        
        {/* Aperçu */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2 text-primary" />
                  {t("ai_dashboard.recent_insights", "Insights récents")}
                </CardTitle>
                <CardDescription>
                  {t("ai_dashboard.generated_by_ai", "Générés par l'intelligence artificielle")}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <AiInsightsList insights={insights} limit={3} />
              </CardContent>
              <CardFooter className="flex justify-end pt-6">
                <Button variant="outline" className="w-full sm:w-auto">
                  {t("ai_dashboard.view_all_insights", "Voir tous les insights")}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardFooter>
            </Card>
            
            <Card className="min-h-[400px]">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Map className="h-5 w-5 mr-2 text-primary" />
                  {t("ai_dashboard.donation_hotspots", "Hotspots de collecte")}
                </CardTitle>
                <CardDescription>
                  {t("ai_dashboard.high_potential_areas", "Zones à fort potentiel pour les collecteurs")}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <HotspotMap hotspots={hotspotData} height="300px" />
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => setActiveTab("hotspots")}>
                  {t("ai_dashboard.explore_hotspots", "Explorer les hotspots")}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardFooter>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
                  {t("ai_dashboard.performance_alerts", "Alertes de performance")}
                </CardTitle>
                <CardDescription>
                  {t("ai_dashboard.collectors_requiring_attention", "Collecteurs nécessitant une attention particulière")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PerformanceAlerts alerts={performanceAlerts.slice(0, 1)} />
              </CardContent>
              <CardFooter className="flex justify-end pt-2">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => setActiveTab("performance")}>
                  {t("ai_dashboard.view_all_alerts", "Voir toutes les alertes")}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                  {t("ai_dashboard.campaign_suggestions", "Suggestions de campagnes")}
                </CardTitle>
                <CardDescription>
                  {t("ai_dashboard.ai_recommended_campaigns", "Campagnes recommandées par l'IA")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CampaignSuggestions suggestions={campaignSuggestions.slice(0, 1)} />
              </CardContent>
              <CardFooter className="flex justify-end pt-2">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => setActiveTab("campaigns")}>
                  {t("ai_dashboard.view_all_suggestions", "Voir toutes les suggestions")}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        {/* Hotspots */}
        <TabsContent value="hotspots" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Map className="h-5 w-5 mr-2 text-primary" />
                {t("ai_dashboard.donation_hotspots", "Hotspots de collecte")}
              </CardTitle>
              <CardDescription>
                {t("ai_dashboard.ai_identified_zones", "Zones identifiées par l'IA comme ayant un fort potentiel pour les collecteurs")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HotspotMap hotspots={hotspotData} height="500px" />
              
              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { area: "Saint-Laurent", potential: "Très élevé", confidence: 0.94 },
                  { area: "Plateau Mont-Royal", potential: "Élevé", confidence: 0.92 },
                  { area: "Ahuntsic", potential: "Élevé", confidence: 0.9 },
                  { area: "Villeray", potential: "Moyen", confidence: 0.85 }
                ].map((hotspot, index) => (
                  <Card key={index} className="bg-muted/50">
                    <CardContent className="p-3">
                      <div className="font-medium text-sm">{hotspot.area}</div>
                      <div className="flex items-center justify-between mt-1">
                        <Badge variant="outline" className={
                          hotspot.potential === "Très élevé" ? "bg-green-50 text-green-600 border-green-200" :
                          hotspot.potential === "Élevé" ? "bg-blue-50 text-blue-600 border-blue-200" :
                          "bg-yellow-50 text-yellow-600 border-yellow-200"
                        }>
                          {hotspot.potential}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {Math.round(hotspot.confidence * 100)}% conf.
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Alertes de performance */}
        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
                {t("ai_dashboard.collector_performance_alerts", "Alertes de performance des collecteurs")}
              </CardTitle>
              <CardDescription>
                {t("ai_dashboard.drop_in_performance", "Collecteurs montrant une baisse significative de performance")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PerformanceAlerts alerts={performanceAlerts} />
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Suggestions de campagnes */}
        <TabsContent value="campaigns" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                {t("ai_dashboard.campaign_suggestions", "Suggestions de campagnes")}
              </CardTitle>
              <CardDescription>
                {t("ai_dashboard.ai_recommended_campaigns", "Campagnes recommandées par l'IA pour augmenter les performances")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CampaignSuggestions suggestions={campaignSuggestions} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </Layout>
  );
};

export default AiDashboardPage;