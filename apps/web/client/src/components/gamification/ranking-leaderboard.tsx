import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { 
  Trophy, Medal, Users, User, ChevronsUp, BarChart3, BarChart2, 
  Calendar, Calendar1, Crown, Award, Sparkles, Target
} from 'lucide-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useUser } from '@/hooks/use-user';

interface RankingLeaderboardProps {
  preview?: boolean;
}

export function RankingLeaderboard({ preview = false }: RankingLeaderboardProps) {
  const { t } = useTranslation();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('level');

  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: ['/api/gamification/leaderboard'],
    enabled: !preview,
  });

  // Simuler le classement avec des données de test
  const mockLeaderboard = {
    level: [
      { id: 1, name: 'Jean Dupont', level: 15, xp: 15420, avatar: null, isCurrentUser: false, position: 1 },
      { id: 2, name: 'Marie Martin', level: 14, xp: 14150, avatar: null, isCurrentUser: false, position: 2 },
      { id: 3, name: 'Thomas Bernard', level: 13, xp: 13050, avatar: null, isCurrentUser: false, position: 3 },
      { id: 4, name: 'Sophie Petit', level: 13, xp: 12780, avatar: null, isCurrentUser: true, position: 4 },
      { id: 5, name: 'Pierre Durand', level: 12, xp: 11950, avatar: null, isCurrentUser: false, position: 5 },
    ],
    donations: [
      { id: 6, name: 'Robert Lefebvre', donationCount: 156, donationAmount: 15640, avatar: null, isCurrentUser: false, position: 1 },
      { id: 7, name: 'Julie Moreau', donationCount: 142, donationAmount: 14320, avatar: null, isCurrentUser: false, position: 2 },
      { id: 4, name: 'Sophie Petit', donationCount: 127, donationAmount: 12740, avatar: null, isCurrentUser: true, position: 3 },
      { id: 8, name: 'François Lambert', donationCount: 118, donationAmount: 11890, avatar: null, isCurrentUser: false, position: 4 },
      { id: 9, name: 'Isabelle Girard', donationCount: 105, donationAmount: 10520, avatar: null, isCurrentUser: false, position: 5 },
    ],
    network: [
      { id: 10, name: 'Michel Dubois', teamSize: 18, activeMembers: 16, avatar: null, isCurrentUser: false, position: 1 },
      { id: 11, name: 'Christine Leblanc', teamSize: 16, activeMembers: 14, avatar: null, isCurrentUser: false, position: 2 },
      { id: 12, name: 'Antoine Roy', teamSize: 15, activeMembers: 12, avatar: null, isCurrentUser: false, position: 3 },
      { id: 4, name: 'Sophie Petit', teamSize: 12, activeMembers: 9, avatar: null, isCurrentUser: true, position: 4 },
      { id: 13, name: 'Nathalie Gagnon', teamSize: 10, activeMembers: 8, avatar: null, isCurrentUser: false, position: 5 },
    ],
    weekly: [
      { id: 14, name: 'Paul Martin', weeklyXp: 1240, weeklyDonations: 24, avatar: null, isCurrentUser: false, position: 1 },
      { id: 4, name: 'Sophie Petit', weeklyXp: 980, weeklyDonations: 18, avatar: null, isCurrentUser: true, position: 2 },
      { id: 15, name: 'Emma Tremblay', weeklyXp: 860, weeklyDonations: 15, avatar: null, isCurrentUser: false, position: 3 },
      { id: 16, name: 'Lucas Bergeron', weeklyXp: 740, weeklyDonations: 14, avatar: null, isCurrentUser: false, position: 4 },
      { id: 17, name: 'Olivia Côté', weeklyXp: 620, weeklyDonations: 12, avatar: null, isCurrentUser: false, position: 5 },
    ]
  };

  // Utilisez les données de l'API quand elles sont disponibles, sinon utilisez les données mock
  const leaderboard = leaderboardData || mockLeaderboard;

  // Détermine le type de tableau à afficher en fonction de l'onglet actif
  const renderRankTable = () => {
    if (activeTab === 'level') {
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">{t('Rang')}</TableHead>
              <TableHead>{t('Collecteur')}</TableHead>
              <TableHead className="text-right">{t('Niveau')}</TableHead>
              <TableHead className="text-right">{t('XP')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.level.map((collector) => (
              <TableRow 
                key={collector.id}
                className={cn(collector.isCurrentUser && "bg-primary/5")}
              >
                <TableCell className="font-medium">
                  {collector.position <= 3 ? (
                    <div className="flex items-center justify-center w-7 h-7 rounded-full">
                      {collector.position === 1 ? (
                        <Trophy className="h-5 w-5 text-yellow-500" />
                      ) : collector.position === 2 ? (
                        <Medal className="h-5 w-5 text-slate-400" />
                      ) : (
                        <Award className="h-5 w-5 text-amber-700" />
                      )}
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {collector.position}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={collector.avatar} />
                      <AvatarFallback className="text-xs">
                        {collector.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{collector.name}</div>
                      {collector.isCurrentUser && (
                        <Badge variant="secondary" className="text-xs py-0 h-5">
                          {t('Vous')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <ChevronsUp className="h-4 w-4 text-primary" />
                    <span className="font-medium">{collector.level}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">{collector.xp.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    } else if (activeTab === 'donations') {
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">{t('Rang')}</TableHead>
              <TableHead>{t('Collecteur')}</TableHead>
              <TableHead className="text-right">{t('Collectes')}</TableHead>
              <TableHead className="text-right">{t('Montant')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.donations.map((collector) => (
              <TableRow 
                key={collector.id}
                className={cn(collector.isCurrentUser && "bg-primary/5")}
              >
                <TableCell className="font-medium">
                  {collector.position <= 3 ? (
                    <div className="flex items-center justify-center w-7 h-7 rounded-full">
                      {collector.position === 1 ? (
                        <Trophy className="h-5 w-5 text-yellow-500" />
                      ) : collector.position === 2 ? (
                        <Medal className="h-5 w-5 text-slate-400" />
                      ) : (
                        <Award className="h-5 w-5 text-amber-700" />
                      )}
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {collector.position}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={collector.avatar} />
                      <AvatarFallback className="text-xs">
                        {collector.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{collector.name}</div>
                      {collector.isCurrentUser && (
                        <Badge variant="secondary" className="text-xs py-0 h-5">
                          {t('Vous')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Target className="h-4 w-4 text-primary" />
                    <span className="font-medium">{collector.donationCount}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">${collector.donationAmount.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    } else if (activeTab === 'network') {
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">{t('Rang')}</TableHead>
              <TableHead>{t('Collecteur')}</TableHead>
              <TableHead className="text-right">{t('Équipe')}</TableHead>
              <TableHead className="text-right">{t('Actifs')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.network.map((collector) => (
              <TableRow 
                key={collector.id}
                className={cn(collector.isCurrentUser && "bg-primary/5")}
              >
                <TableCell className="font-medium">
                  {collector.position <= 3 ? (
                    <div className="flex items-center justify-center w-7 h-7 rounded-full">
                      {collector.position === 1 ? (
                        <Trophy className="h-5 w-5 text-yellow-500" />
                      ) : collector.position === 2 ? (
                        <Medal className="h-5 w-5 text-slate-400" />
                      ) : (
                        <Award className="h-5 w-5 text-amber-700" />
                      )}
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {collector.position}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={collector.avatar} />
                      <AvatarFallback className="text-xs">
                        {collector.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{collector.name}</div>
                      {collector.isCurrentUser && (
                        <Badge variant="secondary" className="text-xs py-0 h-5">
                          {t('Vous')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="font-medium">{collector.teamSize}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span>{collector.activeMembers}</span>
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary" 
                        style={{ width: `${(collector.activeMembers / collector.teamSize) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    } else {
      // Weekly tab
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">{t('Rang')}</TableHead>
              <TableHead>{t('Collecteur')}</TableHead>
              <TableHead className="text-right">{t('XP hebdo')}</TableHead>
              <TableHead className="text-right">{t('Collectes')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboard.weekly.map((collector) => (
              <TableRow 
                key={collector.id}
                className={cn(collector.isCurrentUser && "bg-primary/5")}
              >
                <TableCell className="font-medium">
                  {collector.position <= 3 ? (
                    <div className="flex items-center justify-center w-7 h-7 rounded-full">
                      {collector.position === 1 ? (
                        <Trophy className="h-5 w-5 text-yellow-500" />
                      ) : collector.position === 2 ? (
                        <Medal className="h-5 w-5 text-slate-400" />
                      ) : (
                        <Award className="h-5 w-5 text-amber-700" />
                      )}
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {collector.position}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={collector.avatar} />
                      <AvatarFallback className="text-xs">
                        {collector.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{collector.name}</div>
                      {collector.isCurrentUser && (
                        <Badge variant="secondary" className="text-xs py-0 h-5">
                          {t('Vous')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="font-medium">{collector.weeklyXp}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">{collector.weeklyDonations}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    }
  };

  // Version simplifiée pour l'aperçu
  if (preview) {
    return (
      <div className="space-y-2">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="flex justify-between items-center py-1">
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-4 w-12" />
            </div>
          ))
        ) : (
          <>
            {leaderboard.level.slice(0, 3).map((collector, idx) => (
              <div key={collector.id} className="flex justify-between items-center py-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    {idx === 0 ? (
                      <Trophy className="h-5 w-5 text-yellow-500" />
                    ) : idx === 1 ? (
                      <Medal className="h-5 w-5 text-slate-400" />
                    ) : (
                      <Award className="h-5 w-5 text-amber-700" />
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={collector.avatar} />
                      <AvatarFallback className="text-xs">
                        {collector.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{collector.name}</span>
                    {collector.isCurrentUser && (
                      <Badge variant="secondary" className="text-xs py-0 h-4 ml-1">
                        {t('Vous')}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-sm font-medium">Niv. {collector.level}</span>
                </div>
              </div>
            ))}
            <div className="text-center mt-2">
              <Button variant="ghost" size="sm" className="text-xs h-6 px-2">
                {t('Voir le classement complet')}
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t('Classement')}</h2>
          <p className="text-muted-foreground">{t('Comparez vos performances avec les autres collecteurs')}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">{t('Votre position')}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-2 w-full" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <ChevronsUp className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">{t('Niveau global')}</span>
                    <div className="text-2xl font-bold">{t('{{position}} / {{total}}', { 
                      position: leaderboard.level.find(c => c.isCurrentUser)?.position || '-',
                      total: leaderboard.level.length
                    })}</div>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1">
                    <BarChart3 className="h-4 w-4" />
                    <span>{t('Statistiques')}</span>
                  </Button>
                </div>
                <div className="mt-1">
                  <Progress 
                    value={100 - ((leaderboard.level.find(c => c.isCurrentUser)?.position || 0) / leaderboard.level.length * 100)} 
                    className="h-2"
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="level" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="level">
            <ChevronsUp className="h-4 w-4 mr-2" />
            {t('Niveau')}
          </TabsTrigger>
          <TabsTrigger value="donations">
            <BarChart2 className="h-4 w-4 mr-2" />
            {t('Donations')}
          </TabsTrigger>
          <TabsTrigger value="network">
            <Users className="h-4 w-4 mr-2" />
            {t('Réseau')}
          </TabsTrigger>
          <TabsTrigger value="weekly">
            <Calendar className="h-4 w-4 mr-2" />
            {t('Hebdo')}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab} className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between items-center">
                <span>
                  {activeTab === 'level' && t('Classement par niveau')}
                  {activeTab === 'donations' && t('Classement par donations')}
                  {activeTab === 'network' && t('Classement par réseau')}
                  {activeTab === 'weekly' && t('Classement hebdomadaire')}
                </span>
                <Badge variant="outline" className="ml-auto">
                  {activeTab === 'weekly' 
                    ? t('Cette semaine') 
                    : t('Total')}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-32 flex-1" />
                      <Skeleton className="h-4 w-12" />
                      <Skeleton className="h-4 w-12" />
                    </div>
                  ))}
                </div>
              ) : (
                renderRankTable()
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}