import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { Badge, ChevronsUp, Gift, Map, Award, Crown, Users, Swords, BookOpen, ShieldCheck } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CollectorInventory } from '@/components/gamification/collector-inventory';
import { MissionBoard } from '@/components/gamification/mission-board';
import { CollectorBadges } from '@/components/gamification/collector-badges';
import { CooperativeQuests } from '@/components/gamification/cooperative-quests';
import { MapZones } from '@/components/gamification/map-zones';
import { RankingLeaderboard } from '@/components/gamification/ranking-leaderboard';
import { useUser } from '@/hooks/use-user';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { CollectorLevel } from '@/components/gamification/collector-level';
import { NetworkLevel } from '@/components/gamification/network-level';

export default function GamificationPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: collectorScore, isLoading: isLoadingScore } = useQuery({
    queryKey: ['/api/gamification/collector-score', user?.id],
    enabled: !!user?.id,
  });

  const { data: collector, isLoading: isLoadingCollector } = useQuery({
    queryKey: ['/api/collectors/user', user?.id],
    enabled: !!user?.id,
  });

  const { data: mlmStructure, isLoading: isLoadingMLM } = useQuery({
    queryKey: ['/api/gamification/mlm-structure', collector?.id],
    enabled: !!collector?.id,
  });

  const isLoading = isLoadingScore || isLoadingCollector || isLoadingMLM;

  // Calculate streak message and color
  const getStreakMessage = (streakDays: number) => {
    if (streakDays === 0) return { message: t('Commencez votre aventure !'), color: 'text-gray-500' };
    if (streakDays < 3) return { message: t('Début prometteur !'), color: 'text-blue-500' };
    if (streakDays < 7) return { message: t('Bonne constance !'), color: 'text-green-500' };
    if (streakDays < 14) return { message: t('Impressionnant !'), color: 'text-yellow-500' };
    if (streakDays < 30) return { message: t('Exceptionnel !'), color: 'text-orange-500' };
    return { message: t('Légendaire !'), color: 'text-purple-500' };
  };

  const streakInfo = collectorScore?.streakDays 
    ? getStreakMessage(collectorScore.streakDays)
    : { message: 'Commencez votre aventure !', color: 'text-gray-500' };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('Système de Gamification')}</h1>
          <p className="text-muted-foreground">{t('Progressez, collectez, et gagnez des récompenses')}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {Array(3).fill(0).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Niveau personnel */}
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <Badge variant="secondary" className="text-xs">
                <ChevronsUp className="h-3 w-3 mr-1" />
                {t('Niveau')}
              </Badge>
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">{t('Niveau Personnel')}</CardTitle>
              <CardDescription>{t('Votre progression personnelle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <CollectorLevel 
                level={collectorScore?.level || 1} 
                xp={collectorScore?.xpPoints || 0} 
                nextLevelXp={collectorScore?.nextLevelXp || 100} 
              />
            </CardContent>
          </Card>

          {/* Niveau réseau */}
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <Badge variant="secondary" className="text-xs">
                <Users className="h-3 w-3 mr-1" />
                {t('Réseau')}
              </Badge>
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">{t('Niveau Réseau')}</CardTitle>
              <CardDescription>{t('La force de votre équipe')}</CardDescription>
            </CardHeader>
            <CardContent>
              <NetworkLevel 
                level={mlmStructure?.networkLevel || 1}
                teamMembers={mlmStructure?.totalTeamMembers || 0}
                activeMembers={mlmStructure?.activeTeamMembers || 0}
              />
            </CardContent>
          </Card>

          {/* Streak actuel */}
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <Badge variant="secondary" className="text-xs">
                <Award className="h-3 w-3 mr-1" />
                {t('Streak')}
              </Badge>
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">{t('Streak Actuel')}</CardTitle>
              <CardDescription>{t('Jours consécutifs de collecte')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="text-4xl font-bold">{collectorScore?.streakDays || 0}</div>
                <div className={`text-sm font-medium ${streakInfo.color}`}>
                  {streakInfo.message}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t('Record')} : {collectorScore?.maxStreak || 0} {t('jours')}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 md:grid-cols-6 mb-6">
          <TabsTrigger value="overview">
            <BookOpen className="h-4 w-4 mr-2" />
            {t('Aperçu')}
          </TabsTrigger>
          <TabsTrigger value="inventory">
            <Gift className="h-4 w-4 mr-2" />
            {t('Inventaire')}
          </TabsTrigger>
          <TabsTrigger value="missions">
            <Swords className="h-4 w-4 mr-2" />
            {t('Missions')}
          </TabsTrigger>
          <TabsTrigger value="badges">
            <Award className="h-4 w-4 mr-2" />
            {t('Badges')}
          </TabsTrigger>
          <TabsTrigger value="quests">
            <ShieldCheck className="h-4 w-4 mr-2" />
            {t('Quêtes')}
          </TabsTrigger>
          <TabsTrigger value="map">
            <Map className="h-4 w-4 mr-2" />
            {t('Carte')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('Progression Personnelle')}</CardTitle>
                <CardDescription>{t('Votre parcours de collecteur')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{t('Niveau')}</span>
                    <span>{collectorScore?.level || 1}</span>
                  </div>
                  <Progress value={(collectorScore?.xpPoints / collectorScore?.nextLevelXp) * 100 || 0} />
                  <div className="text-xs text-right text-muted-foreground">
                    {collectorScore?.xpPoints || 0} / {collectorScore?.nextLevelXp || 100} XP
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{t('Badges Collectés')}</span>
                    <span>{isLoading ? '-' : '0/24'}</span>
                  </div>
                  <Progress value={0} />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{t('Zones Débloquées')}</span>
                    <span>{isLoading ? '-' : '0/8'}</span>
                  </div>
                  <Progress value={0} />
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" onClick={() => setActiveTab('badges')}>
                  {t('Voir mes badges')}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('Quêtes Actives')}</CardTitle>
                <CardDescription>{t('Vos défis en cours')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground italic">
                    {t('Aucune quête active. Commencez une nouvelle aventure !')}
                  </p>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium">{t('Quêtes disponibles')}</h4>
                      <p className="text-sm text-muted-foreground">{t('3 nouvelles quêtes vous attendent')}</p>
                    </div>
                    <Button size="sm" onClick={() => setActiveTab('quests')}>
                      {t('Explorer')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>{t('Objets Récents')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic">
                  {t('Aucun objet récent. Partez à l\'aventure pour en trouver !')}
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" size="sm" className="w-full" onClick={() => setActiveTab('inventory')}>
                  {t('Voir mon inventaire')}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle>{t('Badges Récents')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic">
                  {t('Aucun badge récent. Relevez des défis pour en gagner !')}
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" size="sm" className="w-full" onClick={() => setActiveTab('badges')}>
                  {t('Voir mes badges')}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle>{t('Classement')}</CardTitle>
              </CardHeader>
              <CardContent>
                <RankingLeaderboard preview />
              </CardContent>
              <CardFooter>
                <Button variant="ghost" size="sm" className="w-full">
                  {t('Voir le classement complet')}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inventory">
          <CollectorInventory collectorId={collector?.id} />
        </TabsContent>

        <TabsContent value="missions">
          <MissionBoard collectorId={collector?.id} />
        </TabsContent>

        <TabsContent value="badges">
          <CollectorBadges collectorId={collector?.id} />
        </TabsContent>

        <TabsContent value="quests">
          <CooperativeQuests collectorId={collector?.id} />
        </TabsContent>

        <TabsContent value="map">
          <MapZones collectorId={collector?.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}