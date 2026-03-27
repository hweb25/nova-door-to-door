import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { 
  Zap, 
  Plus, 
  Filter, 
  Search, 
  Calendar, 
  Users, 
  Timer, 
  Percent, 
  DollarSign,
  Trophy,
  Clock,
  User,
  Check,
  TrendingUp
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle, 
  CardFooter 
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import CampaignFormDialog from "@/components/campaigns/campaign-form-dialog";

const CampaignsPage: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("active");
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false);
  
  // Données temporaires pour la démonstration
  const activeCampaignsCount = 3;
  const draftCampaignsCount = 2;
  const completedCampaignsCount = 4;
  const totalBonusPaid = 5840.25;
  
  // Campagnes actives
  const activeCampaigns = [
    {
      id: 1,
      name: "Bonus du Nord Est",
      description: "Bonus pour les collectes dans les quartiers nord-est de Montréal",
      type: "zone",
      bonusType: "percentage",
      bonusValue: 5,
      startDate: "2025-04-15T00:00:00Z",
      endDate: "2025-05-15T23:59:59Z",
      status: "active",
      progress: 65,
      targetCollectors: ["all"],
      targetZones: ["Montréal-Nord", "Saint-Léonard", "Anjou"],
      resultsToDate: {
        donationsIncrease: 32,
        bonusPaid: 1250.75,
        topCollector: {
          id: 3,
          name: "Ahmed Ben Ali",
          avatar: null,
          bonusEarned: 425.50
        }
      }
    },
    {
      id: 2,
      name: "Prime nouveaux donneurs",
      description: "Prime fixe pour chaque nouveau donneur recruté",
      type: "all",
      bonusType: "fixed",
      bonusValue: 10,
      startDate: "2025-04-01T00:00:00Z",
      endDate: "2025-06-30T23:59:59Z",
      status: "active",
      progress: 43,
      targetCollectors: ["all"],
      targetZones: ["all"],
      resultsToDate: {
        donationsIncrease: 45,
        bonusPaid: 2230.00,
        topCollector: {
          id: 7,
          name: "Sophia Tremblay",
          avatar: null,
          bonusEarned: 780.00
        }
      }
    },
    {
      id: 3,
      name: "Challenge Équipe Alpha",
      description: "Bonus spécial pour l'équipe Alpha si objectif atteint",
      type: "collectors",
      bonusType: "percentage",
      bonusValue: 8,
      startDate: "2025-04-20T00:00:00Z",
      endDate: "2025-05-20T23:59:59Z",
      status: "active",
      progress: 22,
      targetCollectors: [3, 7, 9, 12],
      targetZones: ["all"],
      resultsToDate: {
        donationsIncrease: 18,
        bonusPaid: 645.50,
        topCollector: {
          id: 9,
          name: "Ibrahim Saad",
          avatar: null,
          bonusEarned: 315.25
        }
      }
    }
  ];
  
  // Campagnes en brouillon
  const draftCampaigns = [
    {
      id: 4,
      name: "Spécial été",
      description: "Campagne estivale avec bonus pour les zones touristiques",
      type: "zone",
      bonusType: "percentage",
      bonusValue: 6,
      startDate: "2025-06-01T00:00:00Z",
      endDate: "2025-08-31T23:59:59Z",
      status: "draft",
      targetCollectors: ["all"],
      targetZones: ["Vieux-Montréal", "Vieux-Port", "Plateau Mont-Royal"],
      estimatedIncrease: 35
    },
    {
      id: 5,
      name: "Défi des Recrues",
      description: "Bonus spécial pour les nouveaux collecteurs",
      type: "collectors",
      bonusType: "fixed",
      bonusValue: 15,
      startDate: "2025-06-15T00:00:00Z",
      endDate: "2025-07-15T23:59:59Z",
      status: "draft",
      targetCollectors: [14, 15, 16, 18, 20],
      targetZones: ["all"],
      estimatedIncrease: 40
    }
  ];
  
  // Campagnes terminées
  const completedCampaigns = [
    {
      id: 6,
      name: "Challenge de Mars",
      description: "Bonus pour atteindre l'objectif mensuel en Mars",
      type: "all",
      bonusType: "percentage",
      bonusValue: 4,
      startDate: "2025-03-01T00:00:00Z",
      endDate: "2025-03-31T23:59:59Z",
      status: "completed",
      results: {
        donationsIncrease: 28,
        bonusPaid: 1890.25,
        successRate: 95,
        topCollector: {
          id: 3,
          name: "Ahmed Ben Ali",
          avatar: null,
          bonusEarned: 625.50
        }
      }
    },
    {
      id: 7,
      name: "Saint-Valentin",
      description: "Campagne spéciale pour la Saint-Valentin",
      type: "all",
      bonusType: "fixed",
      bonusValue: 5,
      startDate: "2025-02-07T00:00:00Z",
      endDate: "2025-02-14T23:59:59Z",
      status: "completed",
      results: {
        donationsIncrease: 15,
        bonusPaid: 405.50,
        successRate: 75,
        topCollector: {
          id: 7,
          name: "Sophia Tremblay",
          avatar: null,
          bonusEarned: 150.00
        }
      }
    }
  ];
  
  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center">
            <Zap className="h-6 w-6 mr-2 text-primary" />
            {t("campaigns.title", "Gestion des Campagnes")}
          </h1>
          <p className="text-muted-foreground">{t("campaigns.subtitle", "Créez et gérez des campagnes incitatives pour les collecteurs")}</p>
        </div>
        <Button onClick={() => setCampaignDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t("campaigns.new_campaign", "Nouvelle campagne")}
        </Button>
      </div>
      
      {/* Cartes de résumé */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Zap className="h-4 w-4 mr-2 text-primary" />
              {t("campaigns.active_campaigns", "Campagnes actives")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCampaignsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("campaigns.in_progress", "en cours actuellement")}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <DollarSign className="h-4 w-4 mr-2 text-green-500" />
              {t("campaigns.total_bonus_paid", "Total des bonus versés")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalBonusPaid.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="flex items-center text-green-500">
                <TrendingUp className="h-3 w-3 mr-1" />
                {t("campaigns.this_month", "ce mois-ci")}
              </span>
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Clock className="h-4 w-4 mr-2 text-amber-500" />
              {t("campaigns.draft_campaigns", "Brouillons")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftCampaignsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("campaigns.ready_to_launch", "prêts à être lancés")}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Check className="h-4 w-4 mr-2 text-blue-500" />
              {t("campaigns.completed_campaigns", "Campagnes terminées")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCampaignsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("campaigns.success_rate", "taux de réussite moyen: 85%")}
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="active">
            <Zap className="h-4 w-4 mr-2" />
            {t("campaigns.active", "Actives")}
          </TabsTrigger>
          <TabsTrigger value="drafts">
            <Clock className="h-4 w-4 mr-2" />
            {t("campaigns.drafts", "Brouillons")}
          </TabsTrigger>
          <TabsTrigger value="completed">
            <Check className="h-4 w-4 mr-2" />
            {t("campaigns.completed", "Terminées")}
          </TabsTrigger>
        </TabsList>
        
        {/* Filtre et recherche */}
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder={t("campaigns.search_campaigns", "Rechercher des campagnes...")} 
              className="pl-8" 
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Campagnes actives */}
        <TabsContent value="active" className="space-y-6">
          {activeCampaigns.map(campaign => (
            <Card key={campaign.id}>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <CardTitle className="flex items-center">
                      <Zap className="h-5 w-5 mr-2 text-primary" />
                      {campaign.name}
                    </CardTitle>
                    <CardDescription>{campaign.description}</CardDescription>
                  </div>
                  <Badge variant="outline" className="px-3 py-1 bg-green-50 text-green-600 border-green-200 self-start">
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.period", "Période")}
                    </div>
                    <p className="text-sm">
                      {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      {campaign.bonusType === "percentage" ? (
                        <Percent className="h-4 w-4 mr-1 text-muted-foreground" />
                      ) : (
                        <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                      )}
                      {t("campaigns.bonus", "Bonus")}
                    </div>
                    <p className="text-sm">
                      {campaign.bonusType === "percentage" ? `${campaign.bonusValue}%` : `$${campaign.bonusValue}`}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.target", "Cible")}
                    </div>
                    <p className="text-sm">
                      {campaign.type === "all" && "Tous les collecteurs"}
                      {campaign.type === "zone" && "Par zone"}
                      {campaign.type === "collectors" && "Collecteurs spécifiques"}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Timer className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.progress", "Progression")}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Progress value={campaign.progress} className="h-2" />
                      <span className="text-sm">{campaign.progress}%</span>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium">{t("campaigns.donations_increase", "Augmentation des dons")}</p>
                        <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                          +{campaign.resultsToDate.donationsIncrease}%
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium">{t("campaigns.bonus_paid", "Bonus versé")}</p>
                        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                          ${campaign.resultsToDate.bonusPaid.toFixed(2)}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{t("campaigns.top_collector", "Meilleur collecteur")}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            {campaign.resultsToDate.topCollector.avatar ? (
                              <AvatarImage src={campaign.resultsToDate.topCollector.avatar} />
                            ) : (
                              <AvatarFallback>
                                <User className="h-3 w-3" />
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span className="text-sm">{campaign.resultsToDate.topCollector.name}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button variant="outline">
                  {t("campaigns.details", "Détails")}
                </Button>
                <Button variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100">
                  {t("campaigns.edit", "Modifier")}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </TabsContent>
        
        {/* Brouillons */}
        <TabsContent value="drafts" className="space-y-6">
          {draftCampaigns.map(campaign => (
            <Card key={campaign.id}>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <CardTitle className="flex items-center">
                      <Clock className="h-5 w-5 mr-2 text-amber-500" />
                      {campaign.name}
                    </CardTitle>
                    <CardDescription>{campaign.description}</CardDescription>
                  </div>
                  <Badge variant="outline" className="px-3 py-1 bg-amber-50 text-amber-600 border-amber-200 self-start">
                    Brouillon
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.planned_period", "Période prévue")}
                    </div>
                    <p className="text-sm">
                      {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      {campaign.bonusType === "percentage" ? (
                        <Percent className="h-4 w-4 mr-1 text-muted-foreground" />
                      ) : (
                        <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                      )}
                      {t("campaigns.bonus", "Bonus")}
                    </div>
                    <p className="text-sm">
                      {campaign.bonusType === "percentage" ? `${campaign.bonusValue}%` : `$${campaign.bonusValue}`}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.target", "Cible")}
                    </div>
                    <p className="text-sm">
                      {campaign.type === "all" && "Tous les collecteurs"}
                      {campaign.type === "zone" && "Par zone"}
                      {campaign.type === "collectors" && "Collecteurs spécifiques"}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.estimated_increase", "Augmentation estimée")}
                    </div>
                    <p className="text-sm">
                      {campaign.estimatedIncrease}%
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button variant="outline">
                  {t("campaigns.delete", "Supprimer")}
                </Button>
                <Button variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100">
                  {t("campaigns.edit", "Modifier")}
                </Button>
                <Button>
                  {t("campaigns.launch", "Lancer")}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </TabsContent>
        
        {/* Terminées */}
        <TabsContent value="completed" className="space-y-6">
          {completedCampaigns.map(campaign => (
            <Card key={campaign.id}>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <CardTitle className="flex items-center">
                      <Check className="h-5 w-5 mr-2 text-blue-500" />
                      {campaign.name}
                    </CardTitle>
                    <CardDescription>{campaign.description}</CardDescription>
                  </div>
                  <Badge variant="outline" className="px-3 py-1 bg-blue-50 text-blue-600 border-blue-200 self-start">
                    Terminée
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.period", "Période")}
                    </div>
                    <p className="text-sm">
                      {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      {campaign.bonusType === "percentage" ? (
                        <Percent className="h-4 w-4 mr-1 text-muted-foreground" />
                      ) : (
                        <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                      )}
                      {t("campaigns.bonus", "Bonus")}
                    </div>
                    <p className="text-sm">
                      {campaign.bonusType === "percentage" ? `${campaign.bonusValue}%` : `$${campaign.bonusValue}`}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.target", "Cible")}
                    </div>
                    <p className="text-sm">
                      {campaign.type === "all" && "Tous les collecteurs"}
                      {campaign.type === "zone" && "Par zone"}
                      {campaign.type === "collectors" && "Collecteurs spécifiques"}
                    </p>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-sm font-medium flex items-center">
                      <Trophy className="h-4 w-4 mr-1 text-muted-foreground" />
                      {t("campaigns.success_rate", "Taux de réussite")}
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={campaign.results.successRate} className="h-2" />
                      <span className="text-sm">{campaign.results.successRate}%</span>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium">{t("campaigns.donations_increase", "Augmentation des dons")}</p>
                        <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                          +{campaign.results.donationsIncrease}%
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium">{t("campaigns.bonus_paid", "Bonus versé")}</p>
                        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                          ${campaign.results.bonusPaid.toFixed(2)}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{t("campaigns.top_collector", "Meilleur collecteur")}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            {campaign.results.topCollector.avatar ? (
                              <AvatarImage src={campaign.results.topCollector.avatar} />
                            ) : (
                              <AvatarFallback>
                                <User className="h-3 w-3" />
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span className="text-sm">{campaign.results.topCollector.name}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button variant="outline">
                  {t("campaigns.full_report", "Rapport complet")}
                </Button>
                <Button variant="outline" className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100">
                  {t("campaigns.reuse", "Réutiliser")}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
      
      {/* Dialogue de création de campagne */}
      <CampaignFormDialog 
        open={campaignDialogOpen} 
        onOpenChange={setCampaignDialogOpen} 
      />
    </div>
  );
};

export default CampaignsPage;