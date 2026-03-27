import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { 
  Award, 
  Zap, 
  Target, 
  Trophy, 
  CheckCircle, 
  Timer, 
  Users,
  Search,
  Filter,
  Plus,
  TrendingUp,
  ChevronRight,
  Calendar,
  User,
  Star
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
import Layout from "@/components/layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import MissionFormDialog from "@/components/gamification/mission-form-dialog";

// Type de valeur de récompense
type BadgeReward = { badgeId: number; badgeName: string; };
type BadgeAndBonusReward = { badgeId: number; badgeName: string; bonus: number; };
type RewardValue = number | BadgeReward | BadgeAndBonusReward;

// Type pour une exigence de mission
interface MissionRequirement {
  description: string;
  progress: number;
  total: number;
  unit?: string;
}

// Type pour une récompense de mission
interface MissionReward {
  type: 'badge' | 'bonus' | 'badge_and_bonus';
  value: RewardValue;
}

// Type pour un participant au classement
interface LeaderboardParticipant {
  collectorId: number;
  collectorName: string;
  progress: number;
}

// Type pour une mission
interface Mission {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'completed';
  startDate: string;
  endDate: string;
  progress?: number;
  completionRate?: number;
  requirements?: MissionRequirement[];
  reward: MissionReward;
  participants: number;
  leaderboard?: LeaderboardParticipant[];
  winners?: { collectorId: number; collectorName: string; rank: number; }[];
}

const GamificationPage: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("badges");
  const [missionDialogOpen, setMissionDialogOpen] = useState(false);
  
  // Données temporaires pour la démonstration
  const totalBadges = 12;
  const totalMissions = 8;
  const activeMissions = 3;
  const totalCollectorsWithBadges = 18;
  
  const badges = [
    {
      id: 1,
      name: "Expert Collecteur",
      description: "Atteindre 100 collectes réussies",
      type: "achievement",
      icon: "🏆",
      level: "gold",
      requirements: "100 collectes réussies",
      collectorsCount: 5,
      topCollector: {
        id: 3,
        name: "Ahmed Ben Ali",
        avatar: null,
        earnedAt: "2025-03-15T10:30:45Z"
      }
    },
    {
      id: 2,
      name: "Champion du Quartier",
      description: "Devenir le meilleur collecteur dans une zone spécifique pendant un mois",
      type: "achievement",
      icon: "🌟",
      level: "silver",
      requirements: "Collecteur #1 dans une zone pendant 30 jours",
      collectorsCount: 3,
      topCollector: {
        id: 7,
        name: "Sophia Tremblay",
        avatar: null,
        earnedAt: "2025-04-02T14:22:10Z"
      }
    },
    {
      id: 3,
      name: "Premier Pas",
      description: "Compléter la formation initiale et réaliser la première collecte",
      type: "milestone",
      icon: "🚀",
      level: "bronze",
      requirements: "Formation initiale complétée + 1 collecte",
      collectorsCount: 22,
      topCollector: {
        id: 15,
        name: "Lucas Bergeron",
        avatar: null,
        earnedAt: "2025-02-08T09:15:30Z"
      }
    },
    {
      id: 4,
      name: "Mentor Exceptionnel",
      description: "Aider 5 nouveaux collecteurs à atteindre leurs objectifs mensuels",
      type: "social",
      icon: "👨‍🏫",
      level: "gold",
      requirements: "5 collecteurs aidés atteignant leurs objectifs",
      collectorsCount: 2,
      topCollector: {
        id: 3,
        name: "Ahmed Ben Ali",
        avatar: null,
        earnedAt: "2025-03-28T16:40:20Z"
      }
    }
  ];
  
  const missions: Mission[] = [
    {
      id: 1,
      name: "Challenge du Mois de Mai",
      description: "Atteindre 30 collectes dans le mois avec un taux de réussite de 80%",
      status: "active",
      startDate: "2025-05-01T00:00:00Z",
      endDate: "2025-05-31T23:59:59Z",
      progress: 42,
      requirements: [
        { description: "30 collectes réalisées", progress: 12, total: 30 },
        { description: "Taux de réussite de 80%", progress: 85, total: 80, unit: "%" }
      ],
      reward: {
        type: "badge",
        value: { badgeId: 5, badgeName: "Champion de Mai" }
      },
      participants: 15,
      leaderboard: [
        { collectorId: 7, collectorName: "Sophia Tremblay", progress: 75 },
        { collectorId: 3, collectorName: "Ahmed Ben Ali", progress: 68 },
        { collectorId: 12, collectorName: "Amir Hassan", progress: 60 }
      ]
    },
    {
      id: 2,
      name: "Recruteur d'Élite",
      description: "Recruter 3 nouveaux donneurs qui complètent chacun au moins 2 dons",
      status: "active",
      startDate: "2025-04-15T00:00:00Z",
      endDate: "2025-06-15T23:59:59Z",
      progress: 35,
      requirements: [
        { description: "3 nouveaux donneurs recrutés", progress: 2, total: 3 },
        { description: "Chaque donneur fait 2+ dons", progress: 1, total: 3 }
      ],
      reward: {
        type: "bonus",
        value: 50
      },
      participants: 22,
      leaderboard: [
        { collectorId: 9, collectorName: "Ibrahim Saad", progress: 83 },
        { collectorId: 7, collectorName: "Sophia Tremblay", progress: 66 },
        { collectorId: 5, collectorName: "Jasmine Roy", progress: 50 }
      ]
    },
    {
      id: 3,
      name: "Explorateur Urbain",
      description: "Compléter au moins une collecte dans 5 quartiers différents de Montréal",
      status: "active",
      startDate: "2025-04-01T00:00:00Z",
      endDate: "2025-07-31T23:59:59Z",
      progress: 28,
      requirements: [
        { description: "Collectes dans 5 quartiers différents", progress: 3, total: 5 }
      ],
      reward: {
        type: "badge_and_bonus",
        value: { badgeId: 8, badgeName: "Explorateur Urbain", bonus: 25 }
      },
      participants: 14,
      leaderboard: [
        { collectorId: 3, collectorName: "Ahmed Ben Ali", progress: 80 },
        { collectorId: 12, collectorName: "Amir Hassan", progress: 60 },
        { collectorId: 7, collectorName: "Sophia Tremblay", progress: 40 }
      ]
    }
  ];
  
  const completedMissions: Mission[] = [
    {
      id: 4,
      name: "Défi du Printemps",
      description: "Collecter 20 dons en 30 jours",
      status: "completed",
      startDate: "2025-03-01T00:00:00Z",
      endDate: "2025-03-31T23:59:59Z",
      completionRate: 75,
      reward: {
        type: "badge",
        value: { badgeId: 6, badgeName: "Champion du Printemps" }
      },
      participants: 20,
      winners: [
        { collectorId: 3, collectorName: "Ahmed Ben Ali", rank: 1 },
        { collectorId: 7, collectorName: "Sophia Tremblay", rank: 2 },
        { collectorId: 9, collectorName: "Ibrahim Saad", rank: 3 }
      ]
    },
    {
      id: 5,
      name: "Expert Démarcheur",
      description: "Obtenir un taux de conversion de 90% sur au moins 10 visites",
      status: "completed",
      startDate: "2025-02-15T00:00:00Z",
      endDate: "2025-03-15T23:59:59Z",
      completionRate: 60,
      reward: {
        type: "bonus",
        value: 75
      },
      participants: 18,
      winners: [
        { collectorId: 7, collectorName: "Sophia Tremblay", rank: 1 },
        { collectorId: 5, collectorName: "Jasmine Roy", rank: 2 },
        { collectorId: 12, collectorName: "Amir Hassan", rank: 3 }
      ]
    }
  ];
  
  const leaderboard = [
    {
      rank: 1,
      collector: {
        id: 3,
        name: "Ahmed Ben Ali",
        avatar: null,
        level: 15,
        score: 8750,
        badges: 8,
        missionsCompleted: 12
      },
      change: "same"
    },
    {
      rank: 2,
      collector: {
        id: 7,
        name: "Sophia Tremblay",
        avatar: null,
        level: 14,
        score: 8320,
        badges: 7,
        missionsCompleted: 10
      },
      change: "up"
    },
    {
      rank: 3,
      collector: {
        id: 9,
        name: "Ibrahim Saad",
        avatar: null,
        level: 12,
        score: 7150,
        badges: 6,
        missionsCompleted: 9
      },
      change: "down"
    },
    {
      rank: 4,
      collector: {
        id: 12,
        name: "Amir Hassan",
        avatar: null,
        level: 10,
        score: 6320,
        badges: 5,
        missionsCompleted: 7
      },
      change: "up"
    },
    {
      rank: 5,
      collector: {
        id: 5,
        name: "Jasmine Roy",
        avatar: null,
        level: 9,
        score: 5890,
        badges: 4,
        missionsCompleted: 6
      },
      change: "down"
    }
  ];
  
  // Afficher la récompense d'une mission
  const renderReward = (reward: MissionReward) => {
    if (reward.type === "badge" && typeof reward.value === "object" && 'badgeName' in reward.value) {
      return `Badge: ${reward.value.badgeName}`;
    } else if (reward.type === "bonus" && typeof reward.value === "number") {
      return `Bonus: $${reward.value}`;
    } else if (reward.type === "badge_and_bonus" && typeof reward.value === "object" && 'bonus' in reward.value) {
      return `Badge + $${reward.value.bonus}`;
    }
    return "Récompense";
  };
  
  return (
    <Layout>
      <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center">
            <Award className="h-6 w-6 mr-2 text-primary" />
            {t("gamification.title", "Gamification")}
          </h1>
          <p className="text-muted-foreground">{t("gamification.subtitle", "Badges, missions et classements pour motiver les collecteurs")}</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Trophy className="h-4 w-4 mr-2" />
            {t("gamification.export_stats", "Exporter les statistiques")}
          </Button>
          <Button onClick={() => setMissionDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t("gamification.new_mission", "Nouvelle mission")}
          </Button>
        </div>
      </div>
      
      {/* Cartes de résumé */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Award className="h-4 w-4 mr-2 text-primary" />
              {t("gamification.total_badges", "Total des badges")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBadges}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("gamification.badges_awarded", "badges décernés")}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Target className="h-4 w-4 mr-2 text-amber-500" />
              {t("gamification.active_missions", "Missions actives")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeMissions}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="flex items-center">
                <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                {t("gamification.participant_collectors", "collecteurs participants")}
              </span>
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              {t("gamification.completed_missions", "Missions terminées")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedMissions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("gamification.avg_completion", "taux de réussite moyen: 67%")}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Users className="h-4 w-4 mr-2 text-blue-500" />
              {t("gamification.collectors_with_badges", "Collecteurs avec badges")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCollectorsWithBadges}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("gamification.percentage", "sur 25 collecteurs (72%)")}
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="badges">
            <Award className="h-4 w-4 mr-2" />
            {t("gamification.badges", "Badges")}
          </TabsTrigger>
          <TabsTrigger value="missions">
            <Target className="h-4 w-4 mr-2" />
            {t("gamification.missions", "Missions")}
          </TabsTrigger>
          <TabsTrigger value="leaderboard">
            <Trophy className="h-4 w-4 mr-2" />
            {t("gamification.leaderboard", "Classement")}
          </TabsTrigger>
        </TabsList>
        
        {/* Filtre et recherche */}
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder={t("gamification.search", "Rechercher...")} 
              className="pl-8" 
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Badges */}
        <TabsContent value="badges" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {badges.map(badge => (
              <Card key={badge.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center">
                        <span className="text-2xl mr-2">{badge.icon}</span>
                        <CardTitle className="text-base">{badge.name}</CardTitle>
                      </div>
                      <CardDescription>{badge.description}</CardDescription>
                    </div>
                    
                    <Badge variant="outline" className={
                      badge.level === "gold" ? "bg-amber-50 text-amber-600 border-amber-200" :
                      badge.level === "silver" ? "bg-slate-50 text-slate-600 border-slate-200" :
                      "bg-orange-50 text-orange-600 border-orange-200"
                    }>
                      {badge.level.charAt(0).toUpperCase() + badge.level.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-1">{t("gamification.requirements", "Exigences")}</h4>
                    <p className="text-sm text-muted-foreground">{badge.requirements}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-1">{t("gamification.stats", "Statistiques")}</h4>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{t("gamification.collectors_earned", "Collecteurs ayant gagné")}:</span>
                      <span className="font-medium">{badge.collectorsCount}</span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-1">{t("gamification.top_earner", "Premier gagnant")}</h4>
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-2">
                        {badge.topCollector.avatar ? (
                          <AvatarImage src={badge.topCollector.avatar} alt={badge.topCollector.name} />
                        ) : (
                          <AvatarFallback>
                            {badge.topCollector.name.charAt(0)}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{badge.topCollector.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(badge.topCollector.earnedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        {/* Missions */}
        <TabsContent value="missions" className="space-y-6">
          <h3 className="text-xl font-bold mb-4">{t("gamification.active_missions", "Missions actives")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {missions.map(mission => (
              <Card key={mission.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center">
                        <Target className="h-5 w-5 mr-2 text-primary" />
                        <CardTitle className="text-base">{mission.name}</CardTitle>
                      </div>
                      <CardDescription>{mission.description}</CardDescription>
                    </div>
                    
                    <Badge className="bg-green-50 text-green-600 border-green-200">
                      {t("gamification.active", "Active")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">{t("gamification.progress", "Progrès")}</span>
                      <span className="text-sm text-muted-foreground">{mission.progress}%</span>
                    </div>
                    <Progress value={mission.progress} className="h-2" />
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-2">{t("gamification.requirements", "Exigences")}</h4>
                    <div className="space-y-2">
                      {mission.requirements?.map((req, idx) => (
                        <div key={idx} className="bg-muted rounded-md p-2">
                          <div className="flex justify-between items-center mb-1">
                            <p className="text-sm">{req.description}</p>
                            <Badge variant="outline" className="text-xs">
                              {req.progress} / {req.total}{req.unit ? req.unit : ''}
                            </Badge>
                          </div>
                          <Progress 
                            value={(req.progress / req.total) * 100} 
                            className="h-1.5" 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.participants", "Participants")}
                      </div>
                      <p className="text-sm font-medium">{mission.participants}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Trophy className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.reward", "Récompense")}
                      </div>
                      <p className="text-sm">
                        {renderReward(mission.reward)}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Timer className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.time_remaining", "Temps restant")}
                      </div>
                      <p className="text-sm">
                        {Math.ceil((new Date(mission.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} jours
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.end_date", "Date de fin")}
                      </div>
                      <p className="text-sm">
                        {new Date(mission.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium">{t("gamification.leaderboard", "Classement")}</h4>
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        {t("gamification.view_all", "Voir tout")}
                        <ChevronRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      {mission.leaderboard?.slice(0, 2).map((entry, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="bg-muted h-6 w-6 rounded-full flex items-center justify-center text-xs font-medium mr-2">
                              {idx + 1}
                            </div>
                            <span className="text-sm">{entry.collectorName}</span>
                          </div>
                          <div className="flex items-center">
                            <Progress value={entry.progress} className="w-16 h-1.5 mr-2" />
                            <span className="text-xs font-medium">{entry.progress}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button size="sm">
                    {t("gamification.view_details", "Voir les détails")}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          
          <h3 className="text-xl font-bold mb-4 mt-8">{t("gamification.completed_missions", "Missions terminées")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {completedMissions.map(mission => (
              <Card key={mission.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
                        <CardTitle className="text-base">{mission.name}</CardTitle>
                      </div>
                      <CardDescription>{mission.description}</CardDescription>
                    </div>
                    
                    <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                      {t("gamification.completed", "Terminée")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.participants", "Participants")}
                      </div>
                      <p className="text-sm font-medium">{mission.participants}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Trophy className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.reward", "Récompense")}
                      </div>
                      <p className="text-sm">
                        {renderReward(mission.reward)}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <CheckCircle className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.completion_rate", "Taux de complétion")}
                      </div>
                      <p className="text-sm">
                        {mission.completionRate}%
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                        {t("gamification.duration", "Durée")}
                      </div>
                      <p className="text-sm">
                        {new Date(mission.startDate).toLocaleDateString()} - {new Date(mission.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="text-sm font-medium mb-2">{t("gamification.winners", "Gagnants")}</h4>
                    <div className="space-y-3">
                      {mission.winners?.map((winner) => (
                        <div key={winner.collectorId} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs mr-2 ${
                              winner.rank === 1 ? "bg-yellow-100 text-yellow-600" :
                              winner.rank === 2 ? "bg-slate-100 text-slate-600" :
                              "bg-orange-100 text-orange-600"
                            }`}>
                              {winner.rank}
                            </div>
                            <span className="text-sm font-medium">{winner.collectorName}</span>
                          </div>
                          <div className="flex items-center">
                            {winner.rank === 1 && (
                              <Trophy className="h-4 w-4 text-yellow-500" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button size="sm" variant="outline">
                    {t("gamification.view_details", "Voir les détails")}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        {/* Classement */}
        <TabsContent value="leaderboard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("gamification.collectors_leaderboard", "Classement des collecteurs")}</CardTitle>
              <CardDescription>
                {t("gamification.leaderboard_description", "Basé sur le score global incluant badges, missions et collectes")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">{t("gamification.rank", "Rang")}</TableHead>
                    <TableHead>{t("gamification.collector", "Collecteur")}</TableHead>
                    <TableHead className="text-center">{t("gamification.level", "Niveau")}</TableHead>
                    <TableHead className="text-center">{t("gamification.score", "Score")}</TableHead>
                    <TableHead className="text-center">{t("gamification.badges", "Badges")}</TableHead>
                    <TableHead className="text-center">{t("gamification.completed_missions", "Missions terminées")}</TableHead>
                    <TableHead className="text-right">{t("gamification.change", "Variation")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry) => (
                    <TableRow key={entry.collector.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          {entry.rank <= 3 ? (
                            <div className={`
                              h-7 w-7 rounded-full flex items-center justify-center mr-2 text-sm font-bold
                              ${entry.rank === 1 ? "bg-yellow-100 text-yellow-700" :
                                entry.rank === 2 ? "bg-gray-100 text-gray-700" :
                                "bg-amber-100 text-amber-700"
                              }
                            `}>
                              {entry.rank}
                            </div>
                          ) : (
                            <div className="h-7 w-7 rounded-full flex items-center justify-center mr-2 text-sm text-muted-foreground">
                              {entry.rank}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8 mr-2">
                            {entry.collector.avatar ? (
                              <AvatarImage src={entry.collector.avatar} alt={entry.collector.name} />
                            ) : (
                              <AvatarFallback>
                                {entry.collector.name.charAt(0)}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div>
                            <div className="font-medium">{entry.collector.name}</div>
                            <div className="text-xs text-muted-foreground">ID: {entry.collector.id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center">
                          <Badge className="bg-primary-foreground text-primary border-primary mb-1">
                            {entry.collector.level}
                          </Badge>
                          <div className="text-xs text-muted-foreground">
                            {entry.rank === 1 && "Maître"}
                            {entry.rank === 2 && "Expert"}
                            {entry.rank === 3 && "Avancé"}
                            {entry.rank > 3 && "Intermédiaire"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        {entry.collector.score.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center">
                          <div className="font-medium">{entry.collector.badges}</div>
                          <div className="flex">
                            {Array.from({ length: Math.min(5, entry.collector.badges) }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {entry.collector.missionsCompleted}
                      </TableCell>
                      <TableCell className="text-right">
                        {entry.change === "up" && (
                          <Badge className="bg-green-50 text-green-600 border-green-200">
                            <TrendingUp className="h-3.5 w-3.5 mr-1" />
                            {t("gamification.up", "Hausse")}
                          </Badge>
                        )}
                        {entry.change === "down" && (
                          <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
                            <TrendingUp className="h-3.5 w-3.5 mr-1 rotate-180" />
                            {t("gamification.down", "Baisse")}
                          </Badge>
                        )}
                        {entry.change === "same" && (
                          <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                            {t("gamification.no_change", "Stable")}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default GamificationPage;