import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { Plus, MapPin, Target, Trophy, Users, Filter, Flag } from 'lucide-react';
import LiveGoalTracker from '@/components/goals/live-goal-tracker';
import AgentMapWithData from '@/components/maps/agent-map-with-data';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import CollectorProfileBadge from '@/components/collectors/collector-profile-badge';
import Layout from '@/components/layout';

// Quebec regions with statistics
const regionalStats = [
  { id: 1, name: 'Montréal', percentage: 29, amount: 987250, collectors: 45, color: '#4338ca' },
  { id: 2, name: 'Québec', percentage: 21, amount: 714500, collectors: 32, color: '#10b981' },
  { id: 3, name: 'Sherbrooke', percentage: 19, amount: 646600, collectors: 28, color: '#f59e0b' },
  { id: 4, name: 'Trois-Rivières', percentage: 13, amount: 442000, collectors: 19, color: '#ef4444' },
  { id: 5, name: 'Gatineau', percentage: 10, amount: 340000, collectors: 15, color: '#8b5cf6' },
  { id: 6, name: 'Autres', percentage: 8, amount: 272000, collectors: 12, color: '#6b7280' },
];

const GoalsAndMapPage: React.FC = () => {
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(1); // Default to first team
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch goals
  const { data: goals = [], isLoading: isLoadingGoals } = useQuery({
    queryKey: ['/api/goals'],
  });

  // Fetch teams
  const { data: teams = [], isLoading: isLoadingTeams } = useQuery({
    queryKey: ['/api/teams'],
  });

  // Fetch collectors
  const { data: collectors = [], isLoading: isLoadingCollectors } = useQuery({
    queryKey: ['/api/collectors'],
  });

  // Format currency
  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Calculate progress percentage
  const calculateProgress = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  // Get days remaining
  const getDaysRemaining = (endDateString: string) => {
    const endDate = new Date(endDateString);
    const today = new Date();
    
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
  };

  // Check if goal is at risk
  const isGoalAtRisk = (goal: any) => {
    if (!goal) return false;
    
    const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
    const startDate = new Date(goal.startDate);
    const endDate = new Date(goal.endDate);
    const today = new Date();
    
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysPassed = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // If more than 50% of time has passed but progress is less than 40%, goal is at risk
    return (daysPassed / totalDays) > 0.5 && progress < 40;
  };

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get active goal
  const getActiveGoal = () => {
    if (!goals || !Array.isArray(goals)) return null;
    return goals.find(goal => goal.id === selectedGoalId);
  };

  // Handle goal selection
  const handleGoalSelect = (goalId: number) => {
    setSelectedGoalId(goalId);
    
    toast({
      title: "Objectif sélectionné",
      description: "Vous suivez maintenant cet objectif en temps réel",
    });
  };

  // Handle team selection
  const handleTeamChange = (teamId: string) => {
    setSelectedTeamId(parseInt(teamId));
  };

  // Handle region selection
  const handleRegionSelect = (region: string) => {
    setSelectedRegion(region === selectedRegion ? null : region);
  };

  // Get team members
  const getTeamMembers = () => {
    if (!collectors || !Array.isArray(collectors) || !selectedTeamId) return [];
    return collectors.filter(collector => collector.teamId === selectedTeamId);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Suivi d'objectifs</h1>
            <p className="text-muted-foreground">
              Suivez vos objectifs d'équipe en temps réel
            </p>
          </div>
          <div className="flex space-x-2">
            <Select
            value={selectedTeamId?.toString() || ""}
            onValueChange={handleTeamChange}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sélectionner l'équipe" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((team: any) => (
                <SelectItem key={team.id} value={team.id.toString()}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nouvel objectif
          </Button>
        </div>
      </div>

      <div className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Objectifs actifs</h2>
                <Badge variant="outline">
                  {goals.filter((goal: any) => goal.status === 'active').length} actifs
                </Badge>
              </div>
              
              <div className="space-y-3">
                {isLoadingGoals ? (
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex justify-center items-center h-32">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                      </div>
                    </CardContent>
                  </Card>
                ) : goals.length > 0 ? (
                  goals.map((goal: any) => (
                    <Card 
                      key={goal.id}
                      className={`cursor-pointer transition-all ${
                        selectedGoalId === goal.id 
                          ? 'ring-2 ring-primary ring-offset-2' 
                          : 'hover:border-primary/50'
                      } ${
                        goal.status === 'completed' ? 'bg-green-50 border-green-200' :
                        goal.status === 'failed' ? 'bg-rose-50 border-rose-200' :
                        isGoalAtRisk(goal) ? 'bg-amber-50 border-amber-200' : ''
                      }`}
                      onClick={() => handleGoalSelect(goal.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-base flex items-center">
                            <Target className="h-4 w-4 mr-1.5 text-primary" />
                            {goal.title}
                          </h3>
                          <Badge 
                            variant={
                              goal.status === 'completed' ? 'default' : 
                              goal.status === 'failed' ? 'destructive' : 
                              isGoalAtRisk(goal) ? 'outline' : 'secondary'
                            }
                          >
                            {goal.status === 'completed' && "Complété"}
                            {goal.status === 'failed' && "Échoué"}
                            {goal.status === 'active' && isGoalAtRisk(goal) ? "À risque" : "Actif"}
                          </Badge>
                        </div>
                        

                        
                        <div className="text-sm mb-1 flex justify-between">
                          <span className="font-medium">
                            {calculateProgress(goal.currentAmount, goal.targetAmount)}%
                          </span>
                          <span className="text-muted-foreground">
                            {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                          </span>
                        </div>
                        
                        <div className="w-full bg-muted h-2 rounded-full overflow-hidden mb-3">
                          <div
                            className={`h-full ${
                              goal.status === 'completed' ? 'bg-green-500' :
                              goal.status === 'failed' ? 'bg-red-500' :
                              isGoalAtRisk(goal) ? 'bg-amber-500' : 'bg-primary'
                            }`}
                            style={{ width: `${calculateProgress(goal.currentAmount, goal.targetAmount)}%` }}
                          />
                        </div>
                        
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Échéance: {formatDate(goal.endDate)}</span>
                          <span>{getDaysRemaining(goal.endDate)} jours restants</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center text-muted-foreground py-8">
                        <Target className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>Aucun objectif défini</p>
                        <p className="text-sm mt-1">Créez votre premier objectif pour commencer</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              
              <div className="pt-4 border-t">
                <h3 className="font-medium mb-3">Membres de l'équipe</h3>
                
                <div className="flex flex-wrap gap-2">
                  {getTeamMembers().map((collector: any) => (
                    <CollectorProfileBadge 
                      key={collector.id}
                      imageUrl={collector.user?.profileImage || ''}
                      name={collector.user?.fullName || 'Collecteur'}
                      rank={collector.currentRankName || 'Distributeur'}
                      status={collector.status || 'active'}
                      size="sm"
                    />
                  ))}
                  
                  {getTeamMembers().length === 0 && (
                    <div className="text-center text-muted-foreground w-full py-3">
                      <Users className="h-8 w-8 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">Aucun membre dans cette équipe</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2">
              {selectedGoalId ? (
                <LiveGoalTracker 
                  goalId={selectedGoalId}
                  teamId={selectedTeamId}
                  userId={1} // Current user ID
                  isAdmin={true}
                />
              ) : (
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center text-muted-foreground py-12">
                      <Target className="h-16 w-16 mx-auto mb-4 opacity-20" />
                      <h3 className="text-lg font-medium mb-2">Aucun objectif sélectionné</h3>
                      <p className="max-w-md mx-auto">
                        Sélectionnez un objectif dans la liste pour voir les détails et suivre les progrès en temps réel
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GoalsAndMapPage;