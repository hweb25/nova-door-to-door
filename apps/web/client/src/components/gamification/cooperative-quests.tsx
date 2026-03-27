import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';
import { 
  ShieldCheck, Users, ArrowRight, Calendar, Award, Sparkles, Gift, 
  Clock, CheckCircle, Info, PlayCircle, BarChart3, Filter, UserPlus,
  CalendarClock, CalendarDays, PiggyBank, Target, Trophy
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle 
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

interface CooperativeQuestsProps {
  collectorId?: number;
}

export function CooperativeQuests({ collectorId }: CooperativeQuestsProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedQuest, setSelectedQuest] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('available');

  const { data: quests, isLoading } = useQuery({
    queryKey: ['/api/gamification/quests', collectorId],
    enabled: !!collectorId,
  });

  const joinQuestMutation = useMutation({
    mutationFn: async (questId: number) => {
      return await fetch(`/api/gamification/quests/${questId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectorId }),
      }).then(res => {
        if (!res.ok) throw new Error('Erreur lors de la participation à la quête');
        return res.json();
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['/api/gamification/quests', collectorId]});
      toast({
        title: t('Participation confirmée'),
        description: t('Vous participez maintenant à cette quête collective'),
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

  // Exemple de quêtes coopératives à afficher avant que l'API ne soit implémentée
  const mockQuests = [
    {
      id: 1,
      name: 'Grande collecte mensuelle',
      description: 'Participez à l\'effort collectif pour atteindre notre objectif de collecte mensuel.',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      goalType: 'amount',
      goalValue: 10000,
      currentValue: 4320,
      minParticipants: 5,
      maxParticipants: 20,
      currentParticipants: 8,
      isParticipating: true,
      participants: [
        { id: 1, name: 'Jean Dupont', avatar: null, contribution: 750 },
        { id: 2, name: 'Marie Martin', avatar: null, contribution: 1250 },
        { id: 3, name: 'Pierre Dubois', avatar: null, contribution: 620 },
        { id: 4, name: 'Sophie Lambert', avatar: null, contribution: 800 },
        { id: 5, name: 'Paul Bernard', avatar: null, contribution: 900 },
        { id: 6, name: 'Lucie Thomas', avatar: null, contribution: 0 },
        { id: 7, name: 'Marc Petit', avatar: null, contribution: 0 },
        { id: 8, name: 'Émilie Robert', avatar: null, contribution: 0 },
      ],
      creatorId: 1,
      rewards: [
        { type: 'xp', value: 200 },
        { type: 'badge', name: 'Esprit d\'équipe' },
      ],
      personalContribution: 750,
    },
    {
      id: 2,
      name: 'Recrutement collectif',
      description: 'Unissez vos forces pour recruter 15 nouveaux collecteurs ce mois-ci.',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      goalType: 'recruitment',
      goalValue: 15,
      currentValue: 8,
      minParticipants: 3,
      maxParticipants: 10,
      currentParticipants: 5,
      isParticipating: false,
      participants: [
        { id: 11, name: 'Thomas Martin', avatar: null, contribution: 3 },
        { id: 12, name: 'Julie Dupont', avatar: null, contribution: 2 },
        { id: 13, name: 'Nicolas Durand', avatar: null, contribution: 2 },
        { id: 14, name: 'Camille Leroy', avatar: null, contribution: 1 },
        { id: 15, name: 'Antoine Moreau', avatar: null, contribution: 0 },
      ],
      creatorId: 11,
      rewards: [
        { type: 'xp', value: 150 },
        { type: 'item', name: 'Coffre de recrutement' },
      ],
      personalContribution: 0,
    },
    {
      id: 3,
      name: 'Déblocage de zone',
      description: 'Travaillez ensemble pour débloquer la nouvelle zone "Quartier Saint-Michel".',
      startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      goalType: 'collection',
      goalValue: 50,
      currentValue: 28,
      minParticipants: 5,
      maxParticipants: 15,
      currentParticipants: 7,
      isParticipating: true,
      participants: [
        { id: 21, name: 'François Dubois', avatar: null, contribution: 6 },
        { id: 22, name: 'Isabelle Rousseau', avatar: null, contribution: 5 },
        { id: 23, name: 'Laurent Martin', avatar: null, contribution: 4 },
        { id: 1, name: 'Jean Dupont', avatar: null, contribution: 4 },
        { id: 24, name: 'Christine Lefebvre', avatar: null, contribution: 3 },
        { id: 25, name: 'Philippe Mercier', avatar: null, contribution: 4 },
        { id: 26, name: 'Nathalie Fournier', avatar: null, contribution: 2 },
      ],
      creatorId: 21,
      rewards: [
        { type: 'xp', value: 120 },
        { type: 'zone', name: 'Quartier Saint-Michel' },
      ],
      personalContribution: 4,
    },
    {
      id: 4,
      name: 'Défi du printemps',
      description: 'Complétons ensemble 100 donations pour célébrer l\'arrivée du printemps.',
      startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      goalType: 'collection',
      goalValue: 100,
      currentValue: 95,
      minParticipants: 8,
      maxParticipants: 25,
      currentParticipants: 12,
      isParticipating: false,
      participants: Array(12).fill(0).map((_, i) => ({
        id: 30 + i,
        name: `Collecteur ${i+1}`,
        avatar: null,
        contribution: Math.floor(Math.random() * 15) + 1,
      })),
      creatorId: 30,
      rewards: [
        { type: 'xp', value: 100 },
        { type: 'mixed', items: ['Potion d\'XP', 'Badge Printemps'] },
      ],
      personalContribution: 0,
    },
    {
      id: 5,
      name: 'Mission accomplie : Février solidaire',
      description: 'Félicitations pour avoir atteint l\'objectif de 75 donations en février !',
      startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      goalType: 'collection',
      goalValue: 75,
      currentValue: 82,
      minParticipants: 5,
      maxParticipants: 15,
      currentParticipants: 9,
      isParticipating: true,
      participants: Array(9).fill(0).map((_, i) => ({
        id: 50 + i,
        name: `Collecteur ${i+1}`,
        avatar: null,
        contribution: Math.floor(Math.random() * 15) + 5,
      })),
      creatorId: 50,
      rewards: [
        { type: 'xp', value: 130 },
        { type: 'badge', name: 'Solidarité hivernale' },
      ],
      personalContribution: 11,
      completedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  // Utilisez les données de l'API quand elles sont disponibles, sinon utilisez les données mock
  const questData = quests?.items || mockQuests;

  // Filtrer les quêtes par statut
  const activeQuests = questData.filter(q => q.status === 'active');
  const completedQuests = questData.filter(q => q.status === 'completed');
  const myQuests = questData.filter(q => q.isParticipating && q.status === 'active');
  
  const filteredQuests = activeTab === 'available' 
    ? activeQuests.filter(q => !q.isParticipating) 
    : activeTab === 'my_quests' 
      ? myQuests 
      : completedQuests;

  // Générer une icône en fonction du type d'objectif
  const getQuestIcon = (goalType: string) => {
    switch (goalType) {
      case 'amount':
        return <PiggyBank className="h-5 w-5 text-green-600" />;
      case 'recruitment':
        return <UserPlus className="h-5 w-5 text-blue-600" />;
      case 'collection':
        return <Target className="h-5 w-5 text-purple-600" />;
      default:
        return <Trophy className="h-5 w-5 text-amber-600" />;
    }
  };

  // Fonction pour formater la période de la quête
  const formatQuestPeriod = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const startFormat = start.toLocaleDateString();
    const endFormat = end.toLocaleDateString();
    
    const now = new Date();
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft <= 0) return t('Terminé');
    if (daysLeft === 1) return t('Dernier jour !');
    return t('{{days}} jours restants', { days: daysLeft });
  };

  // Fonction pour formater l'objectif de la quête
  const formatQuestGoal = (quest: any) => {
    switch (quest.goalType) {
      case 'amount':
        return t('{{current}}$ / {{goal}}$', { current: quest.currentValue, goal: quest.goalValue });
      case 'recruitment':
        return t('{{current}} / {{goal}} recrutements', { current: quest.currentValue, goal: quest.goalValue });
      case 'collection':
        return t('{{current}} / {{goal}} collectes', { current: quest.currentValue, goal: quest.goalValue });
      default:
        return t('{{current}} / {{goal}}', { current: quest.currentValue, goal: quest.goalValue });
    }
  };

  // Fonction pour formater les récompenses
  const formatRewards = (rewards: any[]) => {
    return rewards.map(reward => {
      if (reward.type === 'xp') {
        return (
          <div key={`xp-${reward.value}`} className="flex items-center gap-1">
            <Sparkles className="h-4 w-4 text-blue-500" />
            <span>{reward.value} XP</span>
          </div>
        );
      }
      if (reward.type === 'badge') {
        return (
          <div key={`badge-${reward.name}`} className="flex items-center gap-1">
            <Award className="h-4 w-4 text-amber-500" />
            <span>{t('Badge')}: {reward.name}</span>
          </div>
        );
      }
      if (reward.type === 'item') {
        return (
          <div key={`item-${reward.name}`} className="flex items-center gap-1">
            <Gift className="h-4 w-4 text-purple-500" />
            <span>{t('Objet')}: {reward.name}</span>
          </div>
        );
      }
      if (reward.type === 'zone') {
        return (
          <div key={`zone-${reward.name}`} className="flex items-center gap-1">
            <Map className="h-4 w-4 text-green-500" />
            <span>{t('Zone')}: {reward.name}</span>
          </div>
        );
      }
      if (reward.type === 'mixed') {
        return (
          <div key="mixed" className="flex items-center gap-1">
            <Gift className="h-4 w-4 text-indigo-500" />
            <span>{t('Récompenses multiples')}</span>
          </div>
        );
      }
      return null;
    });
  };

  // Fonction pour formater une date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Fonction pour rejoindre une quête
  const handleJoinQuest = (questId: number) => {
    joinQuestMutation.mutate(questId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t('Quêtes Coopératives')}</h2>
          <p className="text-muted-foreground">{t('Collaborez avec d\'autres collecteurs pour atteindre des objectifs communs')}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <Filter className="h-4 w-4 mr-2" />
                {t('Filtrer')}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setActiveTab('available')}>
                {t('Quêtes disponibles')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab('my_quests')}>
                {t('Mes quêtes')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab('completed')}>
                {t('Quêtes complétées')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 w-full md:w-[400px]">
          <TabsTrigger value="available">
            <PlayCircle className="h-4 w-4 mr-2" />
            {t('Disponibles')}
          </TabsTrigger>
          <TabsTrigger value="my_quests">
            <Clock className="h-4 w-4 mr-2" />
            {t('Mes quêtes')}
          </TabsTrigger>
          <TabsTrigger value="completed">
            <CheckCircle className="h-4 w-4 mr-2" />
            {t('Complétées')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="pt-4 space-y-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('Chargement des quêtes...')}</p>
            </div>
          ) : filteredQuests.length === 0 ? (
            <div className="text-center py-12">
              <ShieldCheck className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">
                {activeTab === 'available' && t('Aucune quête disponible')}
                {activeTab === 'my_quests' && t('Vous ne participez à aucune quête')}
                {activeTab === 'completed' && t('Aucune quête complétée')}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {activeTab === 'available' && t('Revenez plus tard pour découvrir de nouvelles quêtes coopératives.')}
                {activeTab === 'my_quests' && t('Rejoignez une quête coopérative pour travailler en équipe sur des objectifs communs.')}
                {activeTab === 'completed' && t('Les quêtes complétées apparaîtront ici une fois terminées.')}
              </p>
              {activeTab === 'my_quests' && (
                <Button 
                  variant="outline" 
                  className="mt-4" 
                  onClick={() => setActiveTab('available')}
                >
                  {t('Voir les quêtes disponibles')}
                </Button>
              )}
            </div>
          ) : (
            <>
              {filteredQuests.map((quest) => (
                <Card key={quest.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle>{quest.name}</CardTitle>
                      <Badge variant={quest.status === 'completed' ? 'outline' : 'default'}>
                        {quest.status === 'completed' ? t('Complétée') : t('En cours')}
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{formatQuestPeriod(quest.startDate, quest.endDate)}</span>
                      <Users className="h-4 w-4 ml-2" />
                      <span>{quest.currentParticipants} / {quest.maxParticipants}</span>
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="pt-4">
                    <p className="text-sm mb-4">{quest.description}</p>
                    
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-1">
                          {getQuestIcon(quest.goalType)}
                          <span className="font-medium">{formatQuestGoal(quest)}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {Math.round((quest.currentValue / quest.goalValue) * 100)}%
                        </span>
                      </div>
                      <Progress value={(quest.currentValue / quest.goalValue) * 100} className="h-2" />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium mb-2">{t('Récompenses')}</h4>
                        <div className="space-y-1">
                          {formatRewards(quest.rewards)}
                        </div>
                      </div>
                      
                      {quest.isParticipating && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">{t('Votre contribution')}</h4>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-primary" 
                                style={{ 
                                  width: `${Math.min(100, (quest.personalContribution / (quest.goalValue / quest.currentParticipants)) * 100)}%` 
                                }}
                              ></div>
                            </div>
                            <span className="text-sm">
                              {quest.goalType === 'amount' 
                                ? `${quest.personalContribution}$` 
                                : quest.personalContribution}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedQuest(quest)}
                    >
                      <Info className="h-4 w-4 mr-2" />
                      {t('Détails')}
                    </Button>
                    
                    {activeTab === 'available' && (
                      <Button 
                        size="sm"
                        onClick={() => handleJoinQuest(quest.id)}
                        disabled={joinQuestMutation.isPending}
                      >
                        <Users className="h-4 w-4 mr-2" />
                        {t('Rejoindre')}
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </>
          )}
        </TabsContent>
      </Tabs>

      {selectedQuest && (
        <Dialog open={!!selectedQuest} onOpenChange={(open) => !open && setSelectedQuest(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedQuest.name}
                <Badge variant={selectedQuest.status === 'completed' ? 'outline' : 'default'} className="ml-2">
                  {selectedQuest.status === 'completed' ? t('Complétée') : t('En cours')}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {t('Quête coopérative')} • {formatDate(selectedQuest.startDate)} - {formatDate(selectedQuest.endDate)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <p>{selectedQuest.description}</p>

              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  {getQuestIcon(selectedQuest.goalType)}
                  <span>{t('Objectif de la quête')}</span>
                </h4>
                <div className="bg-muted p-3 rounded-md">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">{formatQuestGoal(selectedQuest)}</span>
                    <span className="text-sm text-muted-foreground">
                      {Math.round((selectedQuest.currentValue / selectedQuest.goalValue) * 100)}%
                    </span>
                  </div>
                  <Progress value={(selectedQuest.currentValue / selectedQuest.goalValue) * 100} />
                </div>

                {selectedQuest.status === 'completed' && (
                  <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-md flex items-center gap-2 mt-2">
                    <CheckCircle className="h-5 w-5" />
                    <div>
                      <p className="font-medium">{t('Quête complétée')}</p>
                      <p className="text-xs">{t('Terminée le')} {formatDate(selectedQuest.completedAt!)}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">{t('Période')}</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    <span>{t('Début')}: {formatDate(selectedQuest.startDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CalendarClock className="h-4 w-4 text-muted-foreground" />
                    <span>{t('Fin')}: {formatDate(selectedQuest.endDate)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">{t('Participants')}</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedQuest.currentParticipants} / {selectedQuest.maxParticipants} {t('participants')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    <span>{t('Minimum requis')}: {selectedQuest.minParticipants}</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium text-sm">{t('Récompenses')}</h4>
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-md">
                  <div className="space-y-2">
                    {formatRewards(selectedQuest.rewards)}
                  </div>
                </div>
              </div>
              
              {selectedQuest.isParticipating && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    <span>{t('Votre contribution')}</span>
                  </h4>
                  <div className="bg-muted p-3 rounded-md">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium">
                        {selectedQuest.goalType === 'amount' 
                          ? `${selectedQuest.personalContribution}$` 
                          : selectedQuest.personalContribution}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {selectedQuest.status === 'completed' 
                          ? t('Contribution finale') 
                          : t('Contribution actuelle')}
                      </span>
                    </div>
                    <Progress 
                      value={Math.min(100, (selectedQuest.personalContribution / (selectedQuest.goalValue / selectedQuest.currentParticipants)) * 100)} 
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedQuest.status === 'completed' 
                        ? t('Vous avez contribué à hauteur de {{percent}}% de l\'objectif individuel', 
                            { percent: Math.round((selectedQuest.personalContribution / (selectedQuest.goalValue / selectedQuest.currentParticipants)) * 100) }) 
                        : t('Objectif individuel estimé: {{target}}', 
                            { target: selectedQuest.goalType === 'amount' 
                                ? `${Math.round(selectedQuest.goalValue / selectedQuest.currentParticipants)}$` 
                                : Math.round(selectedQuest.goalValue / selectedQuest.currentParticipants) })}
                    </p>
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium text-sm">{t('Participants')}</h4>
                <ScrollArea className="h-48 w-full rounded-md border p-2">
                  <div className="space-y-2">
                    {selectedQuest.participants.map((participant: any) => (
                      <div key={participant.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={participant.avatar} />
                            <AvatarFallback className="text-xs">
                              {participant.name.split(' ').map((n: string) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{participant.name}</span>
                          {participant.id === selectedQuest.creatorId && (
                            <Badge variant="outline" className="text-xs py-0 h-5">
                              {t('Créateur')}
                            </Badge>
                          )}
                          {participant.id === collectorId && (
                            <Badge variant="secondary" className="text-xs py-0 h-5">
                              {t('Vous')}
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm">
                          {selectedQuest.goalType === 'amount' 
                            ? `${participant.contribution}$` 
                            : participant.contribution}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedQuest(null)}>
                {t('Fermer')}
              </Button>
              {!selectedQuest.isParticipating && selectedQuest.status !== 'completed' && (
                <Button 
                  onClick={() => {
                    handleJoinQuest(selectedQuest.id);
                    setSelectedQuest(null);
                  }}
                  disabled={joinQuestMutation.isPending}
                >
                  <Users className="h-4 w-4 mr-2" />
                  {t('Rejoindre')}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}