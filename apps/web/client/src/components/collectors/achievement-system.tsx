import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Progress } from '@/components/ui/progress';
import { Trophy, Star, Award, Gift, Calendar, Target, Clock, ArrowUpRight, Zap, Flag } from 'lucide-react';
import { CollectorRankBadge } from '@/components/collectors/collector-rank-badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface AchievementSystemProps {
  collectorId?: number;
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  category: 'donation' | 'performance' | 'training' | 'team' | 'special';
  iconUrl?: string;
  icon?: React.ReactNode;
  color: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
  isUnlocked: boolean;
  level?: number;
  maxLevel?: number;
  xpReward?: number;
  isNew?: boolean;
  tooltipText?: string;
}

interface TopCollector {
  id: number;
  user: {
    fullName: string;
    profileImage: string;
  };
  currentRankId: number;
  totalCollected: string;
  rank: number;
  walletBalance: string;
  bonusMultiplier: string;
  teamSize: number;
  activeDays: number;
  streak: number;
  rating: string;
  badges: number[];
  performanceScore: number;
  change: 'up' | 'down' | 'same';
  changeAmount: number;
}

const AchievementSystem: React.FC<AchievementSystemProps> = ({ collectorId }) => {
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [timeFrame, setTimeFrame] = useState<'week' | 'month' | 'year' | 'all'>('month');
  
  // Fetch collector data
  const { data: collector, isLoading: isLoadingCollector } = useQuery({
    queryKey: [`/api/collectors/${collectorId}`],
    enabled: !!collectorId,
  });

  // Fetch achievements
  const { data: achievements = [], isLoading: isLoadingAchievements } = useQuery({
    queryKey: [`/api/collectors/${collectorId}/achievements`],
    enabled: !!collectorId,
  });

  // Fetch top collectors
  const { data: topCollectors = [], isLoading: isLoadingTopCollectors } = useQuery({
    queryKey: [`/api/collectors/leaderboard/${timeFrame}`],
  });

  // Fetch collector ranks
  const { data: collectorRanks = [] } = useQuery({
    queryKey: ["/api/agent-ranks"],
  });

  // Handle achievement click
  const handleAchievementClick = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setOpenDialog(true);
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  // Format currency values
  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Get achievement icon
  const getAchievementIcon = (achievement: Achievement) => {
    if (achievement.icon) return achievement.icon;
    
    switch (achievement.category) {
      case 'donation':
        return <Trophy className="h-4 w-4" />;
      case 'performance':
        return <Star className="h-4 w-4" />;
      case 'training':
        return <Target className="h-4 w-4" />;
      case 'team':
        return <Users className="h-4 w-4" />;
      case 'special':
        return <Award className="h-4 w-4" />;
      default:
        return <Award className="h-4 w-4" />;
    }
  };

  // Get rank data for a collector
  const getCollectorRank = (collector: TopCollector) => {
    if (!collector.currentRankId || !collectorRanks || !Array.isArray(collectorRanks)) return null;
    return collectorRanks.find((rank: any) => rank.id === collector.currentRankId);
  };

  // Get achievement progress text
  const getProgressText = (achievement: Achievement) => {
    if (achievement.isUnlocked) return 'Débloqué';
    if (achievement.progress === undefined || achievement.target === undefined) return '';
    return `${achievement.progress} / ${achievement.target}`;
  };

  if (isLoadingCollector || isLoadingAchievements) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Système de récompenses
          </h2>
          <p className="text-muted-foreground">
            Suivez vos accomplissements et votre classement parmi les collecteurs
          </p>
        </div>
      </div>

      <Tabs defaultValue="top" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="top">Meilleurs collecteurs</TabsTrigger>
          <TabsTrigger value="achievements">Badges et accomplissements</TabsTrigger>
          <TabsTrigger value="rewards">Récompenses</TabsTrigger>
        </TabsList>
        
        <TabsContent value="top">
          <div className="mb-4 flex justify-between items-center">
            <h3 className="text-lg font-semibold">Classement des collecteurs</h3>
            <div className="flex bg-muted rounded-md overflow-hidden">
              <Button 
                variant={timeFrame === 'week' ? 'default' : 'ghost'} 
                size="sm" 
                onClick={() => setTimeFrame('week')}
                className="rounded-none"
              >
                Semaine
              </Button>
              <Button 
                variant={timeFrame === 'month' ? 'default' : 'ghost'} 
                size="sm" 
                onClick={() => setTimeFrame('month')}
                className="rounded-none"
              >
                Mois
              </Button>
              <Button 
                variant={timeFrame === 'year' ? 'default' : 'ghost'} 
                size="sm" 
                onClick={() => setTimeFrame('year')}
                className="rounded-none"
              >
                Année
              </Button>
              <Button 
                variant={timeFrame === 'all' ? 'default' : 'ghost'} 
                size="sm" 
                onClick={() => setTimeFrame('all')}
                className="rounded-none"
              >
                Tous
              </Button>
            </div>
          </div>

          {isLoadingTopCollectors ? (
            <div className="flex justify-center items-center h-64">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {topCollectors.slice(0, 3).map((collector: TopCollector, index: number) => (
                  <Card key={collector.id} className={cn(
                    "overflow-hidden",
                    index === 0 && "border-primary shadow-[0_0_0_1px_rgba(198,120,182,0.6)]",
                    index === 1 && "border-gray-400 shadow-[0_0_0_1px_rgba(161,161,170,0.6)]",
                    index === 2 && "border-amber-700 shadow-[0_0_0_1px_rgba(180,83,9,0.6)]"
                  )}>
                    <div className={cn(
                      "h-2",
                      index === 0 && "bg-yellow-400",
                      index === 1 && "bg-gray-400",
                      index === 2 && "bg-amber-700"
                    )} />
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="relative">
                          <Avatar className="h-20 w-20 mb-3">
                            <AvatarImage 
                              src={collector.user.profileImage || ''}
                              alt={collector.user.fullName} 
                            />
                            <AvatarFallback className="text-lg">
                              {collector.user.fullName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="absolute -top-3 -right-3">
                            <div className={cn(
                              "flex items-center justify-center w-8 h-8 rounded-full text-white font-bold",
                              index === 0 && "bg-yellow-400",
                              index === 1 && "bg-gray-400",
                              index === 2 && "bg-amber-700"
                            )}>
                              {index + 1}
                            </div>
                          </div>
                          {collector.currentRankId && (
                            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                              <CollectorRankBadge 
                                rank={getCollectorRank(collector)}
                                size="sm"
                                showName={false}
                              />
                            </div>
                          )}
                        </div>
                        <h3 className="font-bold text-lg mt-3">{collector.user.fullName}</h3>
                        <div className="flex justify-center space-x-1 mt-1">
                          {collector.badges && collector.badges.map(badgeId => (
                            <div 
                              key={badgeId}
                              className="w-5 h-5 bg-primary/20 rounded-full"
                              title="Badge d'accomplissement"
                            />
                          ))}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {getCollectorRank(collector)?.name}
                        </div>
                        <div className="font-semibold text-xl mt-3">
                          {formatCurrency(collector.totalCollected)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Total collecté
                        </div>
                        
                        <div className="flex justify-between w-full mt-4 text-sm text-muted-foreground">
                          <div className="text-center">
                            <div className="font-medium">{collector.teamSize}</div>
                            <div>Équipe</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium">{(parseFloat(collector.bonusMultiplier) * 100).toFixed(0)}%</div>
                            <div>Bonus</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium">{collector.streak} jours</div>
                            <div>Séquence</div>
                          </div>
                        </div>
                        
                        <div className={cn(
                          "flex items-center mt-3 text-sm",
                          collector.change === 'up' && "text-green-600",
                          collector.change === 'down' && "text-red-600",
                          collector.change === 'same' && "text-muted-foreground"
                        )}>
                          {collector.change === 'up' && <ArrowUpRight className="h-3 w-3 mr-1" />}
                          {collector.change === 'down' && <ArrowUpRight className="h-3 w-3 mr-1 transform rotate-180" />}
                          {collector.change === 'up' && `+${collector.changeAmount} depuis la dernière période`}
                          {collector.change === 'down' && `-${collector.changeAmount} depuis la dernière période`}
                          {collector.change === 'same' && `Inchangé depuis la dernière période`}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold">Tableau de classement</CardTitle>
                  <CardDescription>
                    Classement basé sur le montant total collecté {timeFrame === 'week' ? 'cette semaine' : timeFrame === 'month' ? 'ce mois' : timeFrame === 'year' ? 'cette année' : 'de tous les temps'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px] rounded-md">
                    <div className="space-y-4">
                      {topCollectors.map((collector: TopCollector, index: number) => (
                        <div key={collector.id} className="flex items-center p-2 rounded-lg hover:bg-muted">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4",
                            index < 3 ? "text-white" : "bg-muted text-foreground",
                            index === 0 && "bg-yellow-400",
                            index === 1 && "bg-gray-400",
                            index === 2 && "bg-amber-700"
                          )}>
                            {index + 1}
                          </div>
                          
                          <div className="flex items-center flex-1">
                            <Avatar className="h-10 w-10 mr-3">
                              <AvatarImage 
                                src={collector.user.profileImage || ''}
                                alt={collector.user.fullName} 
                              />
                              <AvatarFallback>
                                {collector.user.fullName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1">
                              <div className="flex items-center">
                                <span className="font-medium">{collector.user.fullName}</span>
                                {collector.currentRankId && (
                                  <div className="ml-2">
                                    <CollectorRankBadge 
                                      rank={getCollectorRank(collector)}
                                      size="sm"
                                    />
                                  </div>
                                )}
                              </div>
                              <div className="flex space-x-1 mt-1">
                                {collector.badges && collector.badges.slice(0, 3).map(badgeId => (
                                  <div 
                                    key={badgeId}
                                    className="w-3 h-3 bg-primary/20 rounded-full"
                                  />
                                ))}
                                {collector.badges && collector.badges.length > 3 && (
                                  <div className="text-xs text-muted-foreground">
                                    +{collector.badges.length - 3}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="font-semibold">
                              {formatCurrency(collector.totalCollected)}
                            </div>
                            
                            <div className="ml-4 text-sm">
                              {collector.teamSize > 0 && (
                                <div className="text-muted-foreground">
                                  Équipe: {collector.teamSize}
                                </div>
                              )}
                              <div className={cn(
                                "flex items-center",
                                collector.change === 'up' && "text-green-600",
                                collector.change === 'down' && "text-red-600"
                              )}>
                                {collector.change === 'up' && <ArrowUpRight className="h-3 w-3 mr-1" />}
                                {collector.change === 'down' && <ArrowUpRight className="h-3 w-3 mr-1 transform rotate-180" />}
                                {collector.change === 'up' && `+${collector.changeAmount}`}
                                {collector.change === 'down' && `-${collector.changeAmount}`}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="achievements">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement: Achievement) => (
              <Card 
                key={achievement.id}
                className={cn(
                  "overflow-hidden cursor-pointer transition-all hover:shadow-md",
                  achievement.isUnlocked && "border-l-4",
                  achievement.isUnlocked && achievement.category === 'donation' && "border-l-green-500",
                  achievement.isUnlocked && achievement.category === 'performance' && "border-l-blue-500",
                  achievement.isUnlocked && achievement.category === 'training' && "border-l-amber-500",
                  achievement.isUnlocked && achievement.category === 'team' && "border-l-purple-500",
                  achievement.isUnlocked && achievement.category === 'special' && "border-l-indigo-500",
                  achievement.isNew && "border-r-4 border-r-primary"
                )}
                onClick={() => handleAchievementClick(achievement)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start">
                    <div 
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center mr-3",
                        achievement.isUnlocked ? achievement.color : "bg-gray-200"
                      )}
                    >
                      {getAchievementIcon(achievement)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className={cn(
                          "font-semibold",
                          !achievement.isUnlocked && "text-muted-foreground"
                        )}>
                          {achievement.title}
                        </h3>
                        {achievement.isNew && (
                          <Badge className="ml-2">Nouveau</Badge>
                        )}
                        {achievement.level && achievement.maxLevel && (
                          <Badge variant="outline" className="ml-2">
                            Niveau {achievement.level}/{achievement.maxLevel}
                          </Badge>
                        )}
                      </div>
                      
                      <p className={cn(
                        "text-sm",
                        !achievement.isUnlocked && "text-muted-foreground"
                      )}>
                        {achievement.description}
                      </p>
                      
                      {(achievement.progress !== undefined && achievement.target !== undefined) && (
                        <div className="mt-2">
                          <div className="flex justify-between text-xs mb-1">
                            <span className={achievement.isUnlocked ? "text-foreground" : "text-muted-foreground"}>
                              {getProgressText(achievement)}
                            </span>
                            {achievement.xpReward && (
                              <span className="text-amber-600">
                                +{achievement.xpReward} XP
                              </span>
                            )}
                          </div>
                          <Progress 
                            value={(achievement.progress / achievement.target) * 100}
                            className={cn(
                              achievement.isUnlocked ? achievement.color : "bg-gray-200",
                              "h-2"
                            )}
                          />
                        </div>
                      )}
                      
                      {achievement.isUnlocked && achievement.unlockedAt && (
                        <div className="text-xs text-muted-foreground mt-2 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          Débloqué le {formatDate(achievement.unlockedAt)}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center">
                  {selectedAchievement && (
                    <div 
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center mr-2",
                        selectedAchievement.isUnlocked ? selectedAchievement.color : "bg-gray-200"
                      )}
                    >
                      {selectedAchievement && getAchievementIcon(selectedAchievement)}
                    </div>
                  )}
                  {selectedAchievement?.title}
                </DialogTitle>
                <DialogDescription>
                  Détails de l'accomplissement
                </DialogDescription>
              </DialogHeader>
              
              {selectedAchievement && (
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <div 
                      className={cn(
                        "w-24 h-24 rounded-full flex items-center justify-center",
                        selectedAchievement.isUnlocked ? selectedAchievement.color : "bg-gray-200"
                      )}
                    >
                      {selectedAchievement.iconUrl ? (
                        <img 
                          src={selectedAchievement.iconUrl} 
                          alt={selectedAchievement.title}
                          className="w-12 h-12"
                        />
                      ) : (
                        <div className="text-white text-2xl">
                          {getAchievementIcon(selectedAchievement)}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <h3 className="font-bold text-lg">{selectedAchievement.title}</h3>
                    {selectedAchievement.level && selectedAchievement.maxLevel && (
                      <Badge variant="outline" className="mt-1">
                        Niveau {selectedAchievement.level}/{selectedAchievement.maxLevel}
                      </Badge>
                    )}
                    <p className="mt-2 text-muted-foreground">
                      {selectedAchievement.description}
                    </p>
                    {selectedAchievement.tooltipText && (
                      <p className="mt-2 text-sm italic">
                        "{selectedAchievement.tooltipText}"
                      </p>
                    )}
                  </div>
                  
                  {(selectedAchievement.progress !== undefined && selectedAchievement.target !== undefined) && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progression</span>
                        <span className={selectedAchievement.isUnlocked ? "font-medium" : ""}>
                          {selectedAchievement.progress} / {selectedAchievement.target}
                        </span>
                      </div>
                      <Progress 
                        value={(selectedAchievement.progress / selectedAchievement.target) * 100}
                        className={cn(
                          selectedAchievement.isUnlocked ? selectedAchievement.color : "bg-gray-200",
                          "h-2"
                        )}
                      />
                    </div>
                  )}
                  
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Récompenses</h4>
                    <div className="flex items-center text-sm">
                      <Award className="h-4 w-4 mr-2" />
                      <span>Badge {selectedAchievement.title}</span>
                    </div>
                    {selectedAchievement.xpReward && (
                      <div className="flex items-center text-sm mt-1 text-amber-600">
                        <Zap className="h-4 w-4 mr-2" />
                        <span>+{selectedAchievement.xpReward} XP</span>
                      </div>
                    )}
                  </div>
                  
                  {selectedAchievement.isUnlocked ? (
                    <div className="text-sm text-center text-green-600 flex items-center justify-center">
                      <Check className="h-4 w-4 mr-1" />
                      Débloqué le {formatDate(selectedAchievement.unlockedAt || '')}
                    </div>
                  ) : (
                    <div className="text-sm text-center text-muted-foreground">
                      Continuez à travailler pour débloquer cet accomplissement!
                    </div>
                  )}
                  
                  <div className="flex justify-end">
                    <Button onClick={() => setOpenDialog(false)}>
                      Fermer
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>
        
        <TabsContent value="rewards">
          <Card>
            <CardHeader>
              <CardTitle>Récompenses disponibles</CardTitle>
              <CardDescription>
                Gagnez des récompenses en accomplissant des badges et en progressant dans votre rang
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="rounded-lg border overflow-hidden">
                  <div className="bg-muted p-3 font-medium">
                    Récompenses mensuelles
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center">
                        <div className="bg-green-100 p-2 rounded-full mr-3">
                          <Trophy className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Top 3 Collecteurs</h4>
                          <p className="text-sm text-muted-foreground">Récompense pour les 3 meilleurs collecteurs du mois</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">500 XP</div>
                        <div className="text-sm">+ Bonus spécial</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center">
                        <div className="bg-blue-100 p-2 rounded-full mr-3">
                          <Calendar className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Séquence parfaite</h4>
                          <p className="text-sm text-muted-foreground">30 jours consécutifs actifs</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-blue-600">250 XP</div>
                        <div className="text-sm">+ Badge spécial</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center">
                        <div className="bg-amber-100 p-2 rounded-full mr-3">
                          <Target className="h-6 w-6 text-amber-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Objectif atteint</h4>
                          <p className="text-sm text-muted-foreground">Atteindre l'objectif mensuel de collecte</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-amber-600">200 XP</div>
                        <div className="text-sm">+ Commission bonus</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="rounded-lg border overflow-hidden">
                  <div className="bg-muted p-3 font-medium">
                    Récompenses de progression
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center">
                        <div className="bg-purple-100 p-2 rounded-full mr-3">
                          <Users className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Croissance d'équipe</h4>
                          <p className="text-sm text-muted-foreground">Recrutement et formation de nouveaux collecteurs</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-purple-600">300 XP par recrue</div>
                        <div className="text-sm">+ Commission sur leurs dons</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center">
                        <div className="bg-indigo-100 p-2 rounded-full mr-3">
                          <Award className="h-6 w-6 text-indigo-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Promotion de rang</h4>
                          <p className="text-sm text-muted-foreground">Passage au rang supérieur</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-indigo-600">500 XP</div>
                        <div className="text-sm">+ Augmentation de commission</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center">
                        <div className="bg-teal-100 p-2 rounded-full mr-3">
                          <Flag className="h-6 w-6 text-teal-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">Développement de territoire</h4>
                          <p className="text-sm text-muted-foreground">Expansion dans de nouvelles zones géographiques</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-teal-600">150 XP par zone</div>
                        <div className="text-sm">+ Bonus territorial</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <Button className="w-full md:w-auto">
                    <Gift className="mr-2 h-4 w-4" />
                    Voir toutes les récompenses disponibles
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Add missing icons
const Users = (props: any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export default AchievementSystem;