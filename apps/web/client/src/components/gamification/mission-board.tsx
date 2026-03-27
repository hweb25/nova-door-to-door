import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';
import { 
  Swords, CheckCircle, Clock, Calendar, BarChart3, Flame, Target, Award, Trophy, 
  Gift, GemIcon, CalendarDays, Plus, Sparkles, ArrowUpRight, PlayCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog';
import { MissionFormDialog } from './mission-form-dialog';

interface MissionBoardProps {
  collectorId?: number;
}

export function MissionBoard({ collectorId }: MissionBoardProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [showMissionForm, setShowMissionForm] = useState(false);

  const { data: missions, isLoading } = useQuery({
    queryKey: ['/api/gamification/missions', collectorId],
    enabled: !!collectorId,
  });

  const acceptMissionMutation = useMutation({
    mutationFn: async (missionId: number) => {
      return await fetch(`/api/gamification/missions/${missionId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectorId }),
      }).then(res => {
        if (!res.ok) throw new Error('Erreur lors de l\'acceptation de la mission');
        return res.json();
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['/api/gamification/missions', collectorId]});
      toast({
        title: t('Mission acceptée'),
        description: t('Vous pouvez maintenant commencer cette mission'),
      });
    },
    onError: (error) => {
      toast({
        title: t('Erreur'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Exemple de données de mission (à remplacer par les données d'API quand disponibles)
  const mockMissions = [
    {
      id: 1,
      name: 'Première collecte du jour',
      description: 'Complétez votre première collecte de dons de la journée.',
      criteria: { type: 'daily_donation', value: 1 },
      rewardType: 'xp',
      rewardValue: { xp: 50 },
      status: 'in_progress',
      progress: 0,
      startedAt: new Date().toISOString(),
      category: 'daily',
      difficulty: 'easy',
      type: 'individual',
      duration: '1d',
    },
    {
      id: 2,
      name: 'Objectif hebdomadaire',
      description: 'Collectez au moins 500$ en donations cette semaine.',
      criteria: { type: 'weekly_amount', target: 500 },
      rewardType: 'mixed',
      rewardValue: { xp: 200, item: { id: 5, name: 'Boost temporaire', type: 'magic_object' } },
      status: 'in_progress',
      progress: 35,
      startedAt: new Date().toISOString(),
      category: 'weekly',
      difficulty: 'medium',
      type: 'individual',
      duration: '7d',
    },
    {
      id: 3,
      name: 'Champion du réseau',
      description: 'Recrutez 2 nouveaux collecteurs dans votre réseau MLM.',
      criteria: { type: 'recruit', count: 2 },
      rewardType: 'badge',
      rewardValue: { badgeId: 12, name: 'Badge de Recruteur' },
      status: 'not_started',
      progress: 0,
      category: 'network',
      difficulty: 'hard',
      type: 'individual',
      duration: '30d',
    },
    {
      id: 4,
      name: 'Streak de 5 jours',
      description: 'Maintenez un streak de collecte pendant 5 jours consécutifs.',
      criteria: { type: 'streak', days: 5 },
      rewardType: 'item',
      rewardValue: { itemId: 8, name: 'Coffre mystérieux' },
      status: 'in_progress',
      progress: 40,
      startedAt: new Date().toISOString(),
      category: 'streak',
      difficulty: 'medium',
      type: 'individual',
      duration: '5d',
    },
    {
      id: 5,
      name: 'Donateur régulier',
      description: 'Collectez des dons auprès d\'un même donateur 3 fois.',
      criteria: { type: 'repeat_donor', count: 3 },
      rewardType: 'xp',
      rewardValue: { xp: 150 },
      status: 'completed',
      progress: 100,
      startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'special',
      difficulty: 'medium',
      type: 'individual',
      duration: '14d',
    }
  ];

  // Utilisez les données de l'API quand elles sont disponibles, sinon utilisez les données mock
  const missionData = missions?.items || mockMissions;

  // Filtrer les missions par statut
  const activeMissions = missionData.filter(m => m.status === 'in_progress');
  const availableMissions = missionData.filter(m => m.status === 'not_started');
  const completedMissions = missionData.filter(m => m.status === 'completed');

  // Générer un icône de difficulté
  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return <Flame className="h-4 w-4 text-green-500" />;
      case 'medium':
        return <Flame className="h-4 w-4 text-amber-500" />;
      case 'hard':
        return <Flame className="h-4 w-4 text-red-500" />;
      case 'epic':
        return <Flame className="h-4 w-4 text-purple-500" />;
      default:
        return <Flame className="h-4 w-4 text-gray-500" />;
    }
  };

  // Générer une couleur basée sur la difficulté
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'border-green-200 bg-green-50 text-green-700';
      case 'medium':
        return 'border-amber-200 bg-amber-50 text-amber-700';
      case 'hard':
        return 'border-red-200 bg-red-50 text-red-700';
      case 'epic':
        return 'border-purple-200 bg-purple-50 text-purple-700';
      default:
        return 'border-gray-200 bg-gray-50 text-gray-700';
    }
  };

  // Fonction pour formater les récompenses
  const formatReward = (rewardType: string, rewardValue: any) => {
    if (rewardType === 'xp') {
      return (
        <div className="flex items-center gap-1 text-blue-600">
          <Sparkles className="h-4 w-4" />
          <span>{rewardValue.xp} XP</span>
        </div>
      );
    } else if (rewardType === 'item') {
      return (
        <div className="flex items-center gap-1 text-purple-600">
          <Gift className="h-4 w-4" />
          <span>{rewardValue.name}</span>
        </div>
      );
    } else if (rewardType === 'badge') {
      return (
        <div className="flex items-center gap-1 text-amber-600">
          <Award className="h-4 w-4" />
          <span>{rewardValue.name}</span>
        </div>
      );
    } else if (rewardType === 'mixed') {
      return (
        <div className="flex items-center gap-1 text-indigo-600">
          <GemIcon className="h-4 w-4" />
          <span>{t('Récompenses multiples')}</span>
        </div>
      );
    }
    return <span>{t('Récompense')}</span>;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'daily':
        return <Calendar className="h-4 w-4" />;
      case 'weekly':
        return <CalendarDays className="h-4 w-4" />;
      case 'streak':
        return <Flame className="h-4 w-4" />;
      case 'network':
        return <Target className="h-4 w-4" />;
      case 'special':
        return <Trophy className="h-4 w-4" />;
      default:
        return <Swords className="h-4 w-4" />;
    }
  };

  const formatDuration = (duration: string) => {
    if (duration.endsWith('d')) {
      const days = parseInt(duration.slice(0, -1));
      return days === 1 ? t('1 jour') : t('{{days}} jours', { days });
    } else if (duration.endsWith('h')) {
      const hours = parseInt(duration.slice(0, -1));
      return hours === 1 ? t('1 heure') : t('{{hours}} heures', { hours });
    }
    return duration;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleAcceptMission = (missionId: number) => {
    acceptMissionMutation.mutate(missionId);
  };

  const MissionCard = ({ mission }: { mission: any }) => {
    const isActive = mission.status === 'in_progress';
    const isCompleted = mission.status === 'completed';
    
    return (
      <Card className={`overflow-hidden ${isCompleted ? 'opacity-75' : ''}`}>
        <CardHeader className={`pb-2 border-b ${isCompleted ? 'bg-gray-50' : getDifficultyColor(mission.difficulty)}`}>
          <div className="flex justify-between items-start">
            <CardTitle className="text-base">{mission.name}</CardTitle>
            <Badge variant={isCompleted ? 'outline' : isActive ? 'default' : 'secondary'}>
              {isCompleted ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : isActive ? (
                <Clock className="h-3 w-3 mr-1" />
              ) : (
                <PlayCircle className="h-3 w-3 mr-1" />
              )}
              {isCompleted ? t('Complété') : isActive ? t('En cours') : t('Disponible')}
            </Badge>
          </div>
          <CardDescription className="flex items-center gap-1">
            {getCategoryIcon(mission.category)}
            <span>
              {mission.category === 'daily' ? t('Quotidienne') : 
               mission.category === 'weekly' ? t('Hebdomadaire') :
               mission.category === 'streak' ? t('Streak') :
               mission.category === 'network' ? t('Réseau') :
               mission.category === 'special' ? t('Spéciale') : mission.category}
            </span>
            {mission.type === 'individual' && (
              <>
                <span className="mx-1">•</span>
                <span>{t('Individuelle')}</span>
              </>
            )}
            {mission.duration && (
              <>
                <span className="mx-1">•</span>
                <span>{formatDuration(mission.duration)}</span>
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="text-sm line-clamp-2 mb-3">{mission.description}</p>
          
          {isActive && (
            <div className="space-y-1 mb-3">
              <div className="flex justify-between text-xs">
                <span>{t('Progression')}</span>
                <span>{mission.progress}%</span>
              </div>
              <Progress value={mission.progress} />
            </div>
          )}
          
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-1">
              {getDifficultyIcon(mission.difficulty)}
              <span>
                {mission.difficulty === 'easy' ? t('Facile') :
                 mission.difficulty === 'medium' ? t('Moyen') :
                 mission.difficulty === 'hard' ? t('Difficile') :
                 mission.difficulty === 'epic' ? t('Épique') : mission.difficulty}
              </span>
            </div>
            {formatReward(mission.rewardType, mission.rewardValue)}
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            variant={isCompleted ? "outline" : "default"} 
            className="w-full"
            disabled={isCompleted || isActive}
            onClick={() => isCompleted || isActive ? setSelectedMission(mission) : handleAcceptMission(mission.id)}
          >
            {isCompleted ? t('Voir détails') : isActive ? t('En cours...') : t('Accepter')}
          </Button>
        </CardFooter>
      </Card>
    );
  };

  const MissionDetails = ({ mission }: { mission: any }) => {
    const isCompleted = mission.status === 'completed';
    
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-md flex items-center justify-center ${getDifficultyColor(mission.difficulty)}`}>
            {getCategoryIcon(mission.category)}
          </div>
          <div className="flex-1">
            <h3 className="font-medium">{mission.name}</h3>
            <p className="text-sm text-muted-foreground">{mission.description}</p>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <h4 className="font-medium text-sm">{t('Objectif')}</h4>
          <div className="bg-muted p-3 rounded-md">
            {mission.criteria.type === 'daily_donation' && (
              <p>{t('Complétez {{count}} collecte(s) aujourd\'hui', { count: mission.criteria.value })}</p>
            )}
            {mission.criteria.type === 'weekly_amount' && (
              <p>{t('Collectez {{amount}}$ cette semaine', { amount: mission.criteria.target })}</p>
            )}
            {mission.criteria.type === 'recruit' && (
              <p>{t('Recrutez {{count}} nouveau(x) collecteur(s)', { count: mission.criteria.count })}</p>
            )}
            {mission.criteria.type === 'streak' && (
              <p>{t('Maintenez un streak de {{days}} jours', { days: mission.criteria.days })}</p>
            )}
            {mission.criteria.type === 'repeat_donor' && (
              <p>{t('Collectez des dons auprès d\'un même donateur {{count}} fois', { count: mission.criteria.count })}</p>
            )}
          </div>
        </div>

        {mission.status === 'in_progress' && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm">{t('Progression')}</h4>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{mission.progress}% {t('complété')}</span>
                <span>{mission.startedAt ? t('Commencé le') + ' ' + formatDate(mission.startedAt) : ''}</span>
              </div>
              <Progress value={mission.progress} />
            </div>
          </div>
        )}

        {mission.status === 'completed' && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm">{t('Complété')}</h4>
            <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-md flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              <div>
                <p className="font-medium">{t('Mission accomplie')}</p>
                <p className="text-xs">{t('Complété le')} {formatDate(mission.completedAt!)}</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="font-medium text-sm">{t('Récompense')}</h4>
          <div className="bg-blue-50 border border-blue-200 text-blue-700 p-3 rounded-md">
            {mission.rewardType === 'xp' && (
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                <div>
                  <p className="font-medium">{mission.rewardValue.xp} XP</p>
                  <p className="text-xs">{t('Points d\'expérience pour monter de niveau')}</p>
                </div>
              </div>
            )}
            
            {mission.rewardType === 'item' && (
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5" />
                <div>
                  <p className="font-medium">{mission.rewardValue.name}</p>
                  <p className="text-xs">{t('Objet à utiliser ou équiper')}</p>
                </div>
              </div>
            )}
            
            {mission.rewardType === 'badge' && (
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                <div>
                  <p className="font-medium">{mission.rewardValue.name}</p>
                  <p className="text-xs">{t('Badge à afficher sur votre profil')}</p>
                </div>
              </div>
            )}
            
            {mission.rewardType === 'mixed' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  <div>
                    <p className="font-medium">{mission.rewardValue.xp} XP</p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  <div>
                    <p className="font-medium">{mission.rewardValue.item.name}</p>
                    <p className="text-xs">{t('Objet magique')}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t('Missions')}</h2>
          <p className="text-muted-foreground">{t('Relevez des défis pour gagner des récompenses')}</p>
        </div>
        
        <Dialog open={showMissionForm} onOpenChange={setShowMissionForm}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t('Créer une mission')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('Créer une nouvelle mission')}</DialogTitle>
              <DialogDescription>
                {t('Définissez une mission pour vos collecteurs')}
              </DialogDescription>
            </DialogHeader>
            <MissionFormDialog 
              onSubmit={() => {
                setShowMissionForm(false);
                toast({
                  title: t('Mission créée'),
                  description: t('La mission a été créée avec succès')
                });
                queryClient.invalidateQueries({queryKey: ['/api/gamification/missions', collectorId]});
              }}
              onCancel={() => setShowMissionForm(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="grid grid-cols-3 w-full md:w-[400px]">
          <TabsTrigger value="active">
            <Clock className="h-4 w-4 mr-2" />
            {t('En cours')} {activeMissions.length > 0 && <Badge variant="outline" className="ml-2">{activeMissions.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="available">
            <BarChart3 className="h-4 w-4 mr-2" />
            {t('Disponibles')} {availableMissions.length > 0 && <Badge variant="outline" className="ml-2">{availableMissions.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="completed">
            <CheckCircle className="h-4 w-4 mr-2" />
            {t('Complétées')} {completedMissions.length > 0 && <Badge variant="outline" className="ml-2">{completedMissions.length}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="pt-4 space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('Chargement des missions...')}</p>
            </div>
          ) : activeMissions.length === 0 ? (
            <div className="text-center py-12">
              <Swords className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">{t('Aucune mission en cours')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('Acceptez de nouvelles missions pour commencer à gagner des récompenses')}
              </p>
              <Button variant="outline" className="mt-4" onClick={() => document.querySelector('[data-value="available"]')?.click()}>
                {t('Voir les missions disponibles')}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeMissions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="available" className="pt-4 space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('Chargement des missions...')}</p>
            </div>
          ) : availableMissions.length === 0 ? (
            <div className="text-center py-12">
              <Swords className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">{t('Aucune mission disponible')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('Revenez plus tard pour découvrir de nouvelles missions')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableMissions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="pt-4 space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('Chargement des missions...')}</p>
            </div>
          ) : completedMissions.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">{t('Aucune mission complétée')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('Complétez des missions pour les voir apparaître ici')}
              </p>
              <Button variant="outline" className="mt-4" onClick={() => document.querySelector('[data-value="active"]')?.click()}>
                {t('Voir les missions en cours')}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedMissions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {selectedMission && (
        <Dialog open={!!selectedMission} onOpenChange={() => setSelectedMission(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedMission.name}
                <Badge variant={selectedMission.status === 'completed' ? 'outline' : 'default'} className="ml-2">
                  {selectedMission.status === 'completed' ? t('Complété') : t('En cours')}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {selectedMission.category === 'daily' ? t('Mission quotidienne') : 
                selectedMission.category === 'weekly' ? t('Mission hebdomadaire') :
                selectedMission.category === 'streak' ? t('Mission de streak') :
                selectedMission.category === 'network' ? t('Mission de réseau') :
                selectedMission.category === 'special' ? t('Mission spéciale') : t('Mission')}
                {' • '}
                {selectedMission.difficulty === 'easy' ? t('Facile') :
                selectedMission.difficulty === 'medium' ? t('Moyenne') :
                selectedMission.difficulty === 'hard' ? t('Difficile') :
                selectedMission.difficulty === 'epic' ? t('Épique') : selectedMission.difficulty}
              </DialogDescription>
            </DialogHeader>

            <MissionDetails mission={selectedMission} />

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedMission(null)}>
                {t('Fermer')}
              </Button>
              {selectedMission.status === 'in_progress' && (
                <Button variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                  {t('Abandonner')}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}