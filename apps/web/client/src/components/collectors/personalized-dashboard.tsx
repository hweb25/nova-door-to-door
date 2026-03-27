import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { CircleDollarSign, Award, Users, Calendar, TrendingUp, Target, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CollectorRankBadge } from "@/components/collectors/collector-rank-badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface GoalProgress {
  id: number;
  title: string;
  target: number;
  current: number;
  unit: string;
  type: "money" | "count" | "percent";
  dueDate?: string;
  color?: string;
  icon: React.ReactNode;
}

interface PersonalizedDashboardProps {
  collectorId?: number;
}

const PersonalizedDashboard: React.FC<PersonalizedDashboardProps> = ({ collectorId }) => {
  const { data: collector, isLoading: isLoadingCollector } = useQuery({
    queryKey: [`/api/collectors/${collectorId}`],
    enabled: !!collectorId,
  });

  const { data: collectorRanks } = useQuery({
    queryKey: ["/api/agent-ranks"],
  });

  const { data: activities } = useQuery({
    queryKey: [`/api/collectors/${collectorId}/activities`],
    enabled: !!collectorId,
  });

  // Format currency values
  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("fr-CA", {
      style: "currency",
      currency: "CAD",
    }).format(num);
  };

  // Format date values
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fr-CA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  // Get current rank data
  const getCurrentRank = () => {
    if (!collector?.currentRankId || !collectorRanks) return null;
    return collectorRanks.find((rank: any) => rank.id === collector.currentRankId);
  };

  // Get next rank data
  const getNextRank = () => {
    if (!collector?.currentRankId || !collectorRanks) return null;
    const currentRank = getCurrentRank();
    if (!currentRank) return null;
    
    return collectorRanks.find(
      (rank: any) => rank.order === currentRank.order + 1
    );
  };

  // Example goals (would normally come from API)
  const goals: GoalProgress[] = [
    {
      id: 1,
      title: "Collecte mensuelle",
      target: 5000,
      current: parseFloat(collector?.thisMonthCollected || "0"),
      unit: "$",
      type: "money",
      dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString(),
      icon: <CircleDollarSign className="h-5 w-5 text-primary" />,
    },
    {
      id: 2,
      title: "Nouveau rang",
      target: getNextRank()?.requiredCommission ? parseFloat(getNextRank()?.requiredCommission) : 10000,
      current: parseFloat(collector?.totalCollected || "0"),
      unit: "$",
      type: "money",
      icon: <Award className="h-5 w-5 text-indigo-500" />,
    },
    {
      id: 3,
      title: "Taille d'équipe",
      target: getNextRank()?.requiredTeamSize || 5,
      current: collector?.teamSize || 0,
      unit: "membres",
      type: "count",
      icon: <Users className="h-5 w-5 text-green-500" />,
    },
    {
      id: 4,
      title: "Jours consécutifs actifs",
      target: 30,
      current: collector?.consecutiveActiveDays || 0,
      unit: "jours",
      type: "count",
      icon: <Calendar className="h-5 w-5 text-amber-500" />,
    },
  ];

  // Calculate progress percentage for each goal
  const calculateProgress = (goal: GoalProgress) => {
    return Math.min(Math.round((goal.current / goal.target) * 100), 100);
  };

  // Get progress color based on percentage
  const getProgressColor = (percentage: number) => {
    if (percentage < 25) return "bg-red-500";
    if (percentage < 50) return "bg-amber-500";
    if (percentage < 75) return "bg-blue-500";
    return "bg-green-500";
  };

  if (isLoadingCollector) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!collector) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500">
            Aucune information de collecteur disponible
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Tableau de bord personnalisé
          </h2>
          <p className="text-muted-foreground">
            Bienvenue, {collector.user?.fullName}. Voici vos objectifs et progression.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {getCurrentRank() && (
            <div className="text-right">
              <div className="flex justify-end mb-1">
                <CollectorRankBadge rank={getCurrentRank()} />
              </div>
              <div className="text-sm text-muted-foreground">
                Depuis {formatDate(collector.rankUpdatedAt || collector.createdAt)}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total collecté
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(collector.totalCollected || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +{formatCurrency(collector.thisMonthCollected || 0)} ce mois-ci
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Solde du portefeuille
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(collector.walletBalance || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Commissions et bonus
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Taux de commission
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {parseFloat(collector.bonusMultiplier || "0.1") * 100}%
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Taux de base + bonus
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Évaluation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {collector.rating ? parseFloat(collector.rating).toFixed(1) : 'N/A'}/5
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Basé sur {collector.ratingCount || 0} évaluations
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="goals" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="goals">Objectifs</TabsTrigger>
          <TabsTrigger value="activities">Activités Récentes</TabsTrigger>
          <TabsTrigger value="team">Mon Équipe</TabsTrigger>
        </TabsList>
        
        <TabsContent value="goals">
          <div className="grid gap-4">
            {goals.map((goal) => {
              const progress = calculateProgress(goal);
              return (
                <Card key={goal.id}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-sm font-medium flex items-center">
                        {goal.icon}
                        <span className="ml-2">{goal.title}</span>
                      </CardTitle>
                      <Badge variant={progress >= 100 ? "default" : "outline"}>
                        {progress}% complété
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-1 flex justify-between text-sm">
                      <div>
                        <span className="font-medium">
                          {goal.type === "money" 
                            ? formatCurrency(goal.current) 
                            : goal.current}
                        </span>
                        <span className="text-muted-foreground ml-1">
                          / {goal.type === "money" 
                            ? formatCurrency(goal.target) 
                            : goal.target} {goal.unit}
                        </span>
                      </div>
                      {goal.dueDate && (
                        <div className="text-xs text-muted-foreground">
                          Échéance: {formatDate(goal.dueDate)}
                        </div>
                      )}
                    </div>
                    <Progress 
                      value={progress} 
                      className={getProgressColor(progress)}
                    />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
        
        <TabsContent value="activities">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {activities && activities.length > 0 ? (
                  activities.map((activity: any) => (
                    <div key={activity.id} className="flex items-start gap-4 pb-4 border-b">
                      <div className="bg-primary/10 p-2 rounded-full">
                        {activity.type === 'donation' && <CircleDollarSign className="h-5 w-5 text-primary" />}
                        {activity.type === 'rank_up' && <Award className="h-5 w-5 text-indigo-500" />}
                        {activity.type === 'training' && <Target className="h-5 w-5 text-amber-500" />}
                        {activity.type === 'team' && <Users className="h-5 w-5 text-green-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{activity.title}</p>
                        <p className="text-sm text-muted-foreground">{activity.description}</p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(activity.timestamp)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <Repeat className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p>Aucune activité récente trouvée</p>
                    <p className="text-sm mt-1">Les activités apparaîtront ici lorsque vous commencerez à collecter des dons</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle>Membres de mon équipe</CardTitle>
              <CardDescription>
                Collecteurs recrutés et supervisés par vous
              </CardDescription>
            </CardHeader>
            <CardContent>
              {collector.teamMembers && collector.teamMembers.length > 0 ? (
                <div className="space-y-4">
                  {collector.teamMembers.map((member: any) => (
                    <div key={member.id} className="flex items-center justify-between border-b pb-3">
                      <div className="flex items-center">
                        <img 
                          src={member.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.user?.fullName || 'User')}&background=random`}
                          alt={member.user?.fullName}
                          className="w-10 h-10 rounded-full mr-3"
                        />
                        <div>
                          <p className="font-medium">{member.user?.fullName}</p>
                          <p className="text-sm text-muted-foreground">{formatCurrency(member.totalCollected || 0)} collectés</p>
                        </div>
                      </div>
                      <div>
                        <Badge variant="outline">{member.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                  <p>Vous n'avez pas encore de membres dans votre équipe</p>
                  <p className="text-sm mt-1">Recrutez des collecteurs pour agrandir votre équipe</p>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">
                <Users className="mr-2 h-4 w-4" />
                Recruter un nouveau collecteur
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PersonalizedDashboard;