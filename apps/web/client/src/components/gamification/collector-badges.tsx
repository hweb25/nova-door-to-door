import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { 
  Award, Search, Zap, Crown, Medal, Star, Rocket, HeartHandshake, 
  ShieldCheck, Gem, Lock, Trophy, LucideIcon 
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle 
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CollectorBadgesProps {
  collectorId?: number;
}

export function CollectorBadges({ collectorId }: CollectorBadgesProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterObtained, setFilterObtained] = useState('all');

  const { data: badges, isLoading } = useQuery({
    queryKey: ['/api/gamification/badges', collectorId],
    enabled: !!collectorId,
  });

  // Exemple de badges à afficher avant que l'API ne soit implémentée
  const mockBadges = [
    {
      id: 1,
      name: 'Premier pas',
      description: 'Complétez votre première collecte de dons.',
      imageUrl: null,
      category: 'achievement',
      rarity: 'common',
      isObtained: true,
      obtainedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      progress: 100,
      requirement: 'Effectuer 1 collecte',
    },
    {
      id: 2,
      name: 'Recruteur',
      description: 'Recrutez votre premier collecteur dans votre réseau.',
      imageUrl: null,
      category: 'network',
      rarity: 'uncommon',
      isObtained: true,
      obtainedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      progress: 100,
      requirement: 'Recruter 1 collecteur',
    },
    {
      id: 3,
      name: 'Collecteur d\'élite',
      description: 'Atteignez 100 collectes au total.',
      imageUrl: null,
      category: 'achievement',
      rarity: 'rare',
      isObtained: false,
      progress: 45,
      requirement: 'Atteindre 100 collectes',
    },
    {
      id: 4,
      name: 'Ambassadeur',
      description: 'Construisez un réseau de 10 collecteurs actifs.',
      imageUrl: null,
      category: 'network',
      rarity: 'epic',
      isObtained: false,
      progress: 20,
      requirement: 'Avoir 10 collecteurs actifs',
    },
    {
      id: 5,
      name: 'Maître du temps',
      description: 'Maintenez un streak de 30 jours consécutifs.',
      imageUrl: null,
      category: 'streak',
      rarity: 'legendary',
      isObtained: false,
      progress: 5,
      requirement: '30 jours de streak',
    },
    {
      id: 6,
      name: 'Champion de la donation',
      description: 'Collectez un total de 10 000$ en dons.',
      imageUrl: null,
      category: 'milestone',
      rarity: 'rare',
      isObtained: false,
      progress: 32,
      requirement: 'Collecter 10 000$',
    },
    {
      id: 7,
      name: 'Explorateur',
      description: 'Débloquez 3 zones de collecte.',
      imageUrl: null,
      category: 'special',
      rarity: 'uncommon',
      isObtained: false,
      progress: 33,
      requirement: 'Débloquer 3 zones',
    },
  ];

  // Utilisez les données de l'API quand elles sont disponibles, sinon utilisez les données mock
  const badgeData = badges?.items || mockBadges;

  // Filtrer les badges par catégorie, statut et recherche
  const filteredBadges = badgeData.filter(badge => {
    const matchesCategory = filterCategory === 'all' || badge.category === filterCategory;
    const matchesObtained = filterObtained === 'all' || 
                          (filterObtained === 'obtained' && badge.isObtained) ||
                          (filterObtained === 'not_obtained' && !badge.isObtained);
    const matchesSearch = badge.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          badge.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesObtained && matchesSearch;
  });

  // Générer une icône en fonction de la catégorie du badge
  const getBadgeIcon = (category: string): LucideIcon => {
    switch (category) {
      case 'achievement':
        return Trophy;
      case 'milestone':
        return Star;
      case 'streak':
        return Zap;
      case 'network':
        return HeartHandshake;
      case 'special':
        return Crown;
      default:
        return Award;
    }
  };

  // Obtenir la classe de couleur pour la rareté
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'uncommon':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'rare':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'epic':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'legendary':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Fonction pour traduire le nom de la catégorie
  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'achievement':
        return t('Accomplissement');
      case 'milestone':
        return t('Jalon');
      case 'streak':
        return t('Streak');
      case 'network':
        return t('Réseau');
      case 'special':
        return t('Spécial');
      default:
        return category;
    }
  };

  // Fonction pour traduire le nom de la rareté
  const getRarityLabel = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return t('Commun');
      case 'uncommon':
        return t('Peu commun');
      case 'rare':
        return t('Rare');
      case 'epic':
        return t('Épique');
      case 'legendary':
        return t('Légendaire');
      default:
        return rarity;
    }
  };

  // Fonction pour obtenir un style de rareté pour l'affichage
  const getRarityStyle = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return { textColor: 'text-slate-600', bgColor: 'bg-slate-100', borderColor: 'border-slate-200' };
      case 'uncommon':
        return { textColor: 'text-green-600', bgColor: 'bg-green-100', borderColor: 'border-green-200' };
      case 'rare':
        return { textColor: 'text-blue-600', bgColor: 'bg-blue-100', borderColor: 'border-blue-200' };
      case 'epic':
        return { textColor: 'text-purple-600', bgColor: 'bg-purple-100', borderColor: 'border-purple-200' };
      case 'legendary':
        return { textColor: 'text-orange-600', bgColor: 'bg-orange-100', borderColor: 'border-orange-200' };
      default:
        return { textColor: 'text-slate-600', bgColor: 'bg-slate-100', borderColor: 'border-slate-200' };
    }
  };

  // Fonction pour formater la date au format local
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Compte des badges par catégorie
  const badgeCounts = {
    all: badgeData.length,
    obtained: badgeData.filter(b => b.isObtained).length,
    achievement: badgeData.filter(b => b.category === 'achievement').length,
    milestone: badgeData.filter(b => b.category === 'milestone').length,
    streak: badgeData.filter(b => b.category === 'streak').length,
    network: badgeData.filter(b => b.category === 'network').length,
    special: badgeData.filter(b => b.category === 'special').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t('Badges')}</h2>
          <p className="text-muted-foreground">{t('Vos réalisations et accomplissements')}</p>
        </div>
        
        <div className="flex gap-3 items-center w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('Rechercher un badge...')}
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium">{t('Collection de badges')}</h3>
            <p className="text-sm text-muted-foreground">
              {t('Vous avez débloqué')} {badgeCounts.obtained} {t('sur')} {badgeCounts.all} {t('badges')}
            </p>
          </div>
          <div className="w-full md:w-48">
            <Progress value={(badgeCounts.obtained / badgeCounts.all) * 100} className="h-2" />
            <p className="text-xs text-right mt-1 text-muted-foreground">
              {Math.round((badgeCounts.obtained / badgeCounts.all) * 100)}% {t('complété')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Tabs defaultValue="all" onValueChange={setFilterCategory}>
          <TabsList className="grid grid-cols-3 md:grid-cols-6">
            <TabsTrigger value="all">{t('Tous')}</TabsTrigger>
            <TabsTrigger value="achievement">{t('Accomplissements')}</TabsTrigger>
            <TabsTrigger value="milestone">{t('Jalons')}</TabsTrigger>
            <TabsTrigger value="streak">{t('Streaks')}</TabsTrigger>
            <TabsTrigger value="network">{t('Réseau')}</TabsTrigger>
            <TabsTrigger value="special">{t('Spéciaux')}</TabsTrigger>
          </TabsList>
        </Tabs>

        <Tabs defaultValue="all" onValueChange={setFilterObtained}>
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="all">{t('Tous')}</TabsTrigger>
            <TabsTrigger value="obtained">{t('Obtenus')}</TabsTrigger>
            <TabsTrigger value="not_obtained">{t('À débloquer')}</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <Card key={i} className="border shadow-sm">
              <CardHeader className="pb-2 animate-pulse">
                <div className="h-5 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent className="pb-4 pt-4 animate-pulse">
                <div className="flex gap-4">
                  <div className="h-12 w-12 bg-muted rounded"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-muted rounded w-full"></div>
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded w-full mt-4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredBadges.length === 0 ? (
        <div className="py-12 text-center">
          <Award className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">{t('Aucun badge trouvé')}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {filterCategory !== 'all' 
              ? t("Vous n'avez pas de badges dans cette catégorie.")
              : searchQuery 
                ? t("Aucun badge ne correspond à votre recherche.")
                : t("Vous n'avez pas encore de badges.")
            }
          </p>
          {searchQuery && (
            <Button variant="outline" className="mt-4" onClick={() => setSearchQuery('')}>
              {t('Effacer la recherche')}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const BadgeIcon = getBadgeIcon(badge.category);
            const rarityStyle = getRarityStyle(badge.rarity);
            
            return (
              <Card 
                key={badge.id} 
                className={`overflow-hidden border cursor-pointer transition-shadow hover:shadow-md ${!badge.isObtained ? 'opacity-70' : ''}`}
                onClick={() => setSelectedBadge(badge)}
              >
                <CardHeader className={`pb-2 border-b ${rarityStyle.bgColor} ${rarityStyle.borderColor}`}>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">{badge.name}</CardTitle>
                    <Badge variant={badge.isObtained ? "default" : "outline"}>
                      {badge.isObtained ? t('Obtenu') : t('À débloquer')}
                    </Badge>
                  </div>
                  <CardDescription>
                    {getCategoryLabel(badge.category)} • {getRarityLabel(badge.rarity)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex gap-4">
                    <div className={`w-12 h-12 rounded-md flex items-center justify-center ${rarityStyle.bgColor} ${rarityStyle.borderColor} border`}>
                      {badge.isObtained ? (
                        <BadgeIcon className={`h-6 w-6 ${rarityStyle.textColor}`} />
                      ) : (
                        <Lock className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm line-clamp-2">{badge.description}</p>
                      {!badge.isObtained && badge.progress < 100 && (
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>{badge.requirement}</span>
                            <span>{badge.progress}%</span>
                          </div>
                          <Progress value={badge.progress} className="h-1" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {selectedBadge && (
        <Dialog open={!!selectedBadge} onOpenChange={(open) => !open && setSelectedBadge(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedBadge.name}</DialogTitle>
              <DialogDescription>
                {getCategoryLabel(selectedBadge.category)} • {getRarityLabel(selectedBadge.rarity)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className={`w-16 h-16 rounded-md flex items-center justify-center ${getRarityStyle(selectedBadge.rarity).bgColor} ${getRarityStyle(selectedBadge.rarity).borderColor} border`}>
                  {selectedBadge.isObtained ? (
                    getBadgeIcon(selectedBadge.category)({ className: `h-8 w-8 ${getRarityStyle(selectedBadge.rarity).textColor}` })
                  ) : (
                    <Lock className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p>{selectedBadge.description}</p>
                  {selectedBadge.isObtained && selectedBadge.obtainedAt && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {t('Obtenu le')}: {formatDate(selectedBadge.obtainedAt)}
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              {!selectedBadge.isObtained && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">{t('Comment l\'obtenir')}</h4>
                  <div className="bg-muted p-3 rounded-md">
                    <p>{selectedBadge.requirement}</p>
                  </div>
                  
                  <div className="space-y-1 mt-3">
                    <div className="flex justify-between text-xs">
                      <span>{t('Progression')}</span>
                      <span>{selectedBadge.progress}%</span>
                    </div>
                    <Progress value={selectedBadge.progress} />
                  </div>
                </div>
              )}

              {selectedBadge.isObtained && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-md flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  <div>
                    <p className="font-medium">{t('Badge débloqué')}</p>
                    <p className="text-xs">{t('Ce badge est affiché sur votre profil')}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="font-medium text-sm">{t('Rareté')}</h4>
                <div className={`p-2 rounded-md ${getRarityStyle(selectedBadge.rarity).bgColor} ${getRarityStyle(selectedBadge.rarity).borderColor} border`}>
                  <div className="flex items-center gap-2">
                    <Gem className={`h-5 w-5 ${getRarityStyle(selectedBadge.rarity).textColor}`} />
                    <p className="font-medium">{getRarityLabel(selectedBadge.rarity)}</p>
                  </div>
                  <p className="text-xs ml-7">
                    {selectedBadge.rarity === 'common' && t('Les badges communs sont faciles à obtenir.')}
                    {selectedBadge.rarity === 'uncommon' && t('Les badges peu communs demandent un peu d\'effort.')}
                    {selectedBadge.rarity === 'rare' && t('Les badges rares exigent de la persévérance.')}
                    {selectedBadge.rarity === 'epic' && t('Les badges épiques sont difficiles à obtenir.')}
                    {selectedBadge.rarity === 'legendary' && t('Les badges légendaires sont extrêmement rares.')}
                  </p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}