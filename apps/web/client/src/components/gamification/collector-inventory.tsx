import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Shield, Wand2, TShirt, Crown, Sparkles, Package, Search, Info } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { VirtualItem, CollectorInventory } from '@shared/schema';

interface CollectorInventoryProps {
  collectorId?: number;
}

export function CollectorInventory({ collectorId }: CollectorInventoryProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [filterCategory, setFilterCategory] = useState('all');

  const { data: inventory, isLoading } = useQuery({
    queryKey: ['/api/gamification/inventory', collectorId],
    enabled: !!collectorId,
  });

  // Exemple d'objets à afficher avant que l'API ne soit implémentée
  const mockItems = [
    {
      id: 1,
      name: 'Trophée de bronze',
      description: 'Récompense pour avoir atteint 100 donations dans le mois.',
      imageUrl: null,
      itemType: 'trophy',
      rarity: 'common',
      effectType: null,
      effectValue: null,
      isEquipped: false,
      quantity: 1,
      acquiredAt: new Date().toISOString(),
      source: 'achievement',
    },
    {
      id: 2,
      name: 'Baguette de boost',
      description: 'Augmente de 15% les dons pendant 3 jours.',
      imageUrl: null,
      itemType: 'magic_object',
      rarity: 'rare',
      effectType: 'boost_donation',
      effectValue: 15,
      isEquipped: false,
      quantity: 2,
      acquiredAt: new Date().toISOString(),
      source: 'quest',
      expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      name: 'Titre: Philanthrope',
      description: 'Un titre prestigieux montrant votre dévouement aux causes caritatives.',
      imageUrl: null,
      itemType: 'title',
      rarity: 'epic',
      effectType: null,
      effectValue: null,
      isEquipped: true,
      quantity: 1,
      acquiredAt: new Date().toISOString(),
      source: 'achievement',
    },
    {
      id: 4,
      name: 'Aura de prestige',
      description: 'Une aura visible sur votre profil montrant votre statut.',
      imageUrl: null,
      itemType: 'effect',
      rarity: 'legendary',
      effectType: null,
      effectValue: null,
      isEquipped: false,
      quantity: 1,
      acquiredAt: new Date().toISOString(),
      source: 'gift',
    },
    {
      id: 5,
      name: 'Skin collecteur royal',
      description: 'Change l\'apparence de votre avatar en thème royal.',
      imageUrl: null,
      itemType: 'skin',
      rarity: 'epic',
      effectType: null,
      effectValue: null,
      isEquipped: false,
      quantity: 1,
      acquiredAt: new Date().toISOString(),
      source: 'purchase',
    },
  ];

  // Utilisez les données de l'API quand elles sont disponibles, sinon utilisez les données maquées
  const items = inventory?.items || mockItems;

  // Filtrer les objets par catégorie et recherche
  const filteredItems = items.filter(item => {
    const matchesCategory = filterCategory === 'all' || item.itemType === filterCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Générer un icône en fonction du type d'objet
  const getItemIcon = (itemType: string) => {
    switch (itemType) {
      case 'trophy':
        return <Shield className="h-6 w-6 text-amber-500" />;
      case 'magic_object':
        return <Wand2 className="h-6 w-6 text-indigo-500" />;
      case 'skin':
        return <TShirt className="h-6 w-6 text-emerald-500" />;
      case 'title':
        return <Crown className="h-6 w-6 text-purple-500" />;
      case 'effect':
        return <Sparkles className="h-6 w-6 text-cyan-500" />;
      default:
        return <Package className="h-6 w-6 text-gray-500" />;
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

  // Fonction pour générer un texte d'état pour l'objet
  const getItemStatusText = (item: any) => {
    if (item.isEquipped) return t('Équipé');
    if (item.expiresAt) {
      const expiresDate = new Date(item.expiresAt);
      const now = new Date();
      const daysLeft = Math.ceil((expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return t('Expire dans') + ' ' + daysLeft + ' ' + t('jours');
    }
    return t('Disponible');
  };

  // Fonction pour générer la description du type d'item
  const getItemTypeLabel = (itemType: string) => {
    switch (itemType) {
      case 'trophy':
        return t('Trophée');
      case 'magic_object':
        return t('Objet Magique');
      case 'skin':
        return t('Skin');
      case 'title':
        return t('Titre');
      case 'effect':
        return t('Effet');
      default:
        return t('Objet');
    }
  };

  // Fonction pour obtenir la couleur de badge pour l'état
  const getStatusBadgeVariant = (item: any) => {
    if (item.isEquipped) return 'default';
    if (item.expiresAt) {
      const expiresDate = new Date(item.expiresAt);
      const now = new Date();
      const daysLeft = Math.ceil((expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 3) return 'destructive';
      if (daysLeft <= 7) return 'warning';
    }
    return 'secondary';
  };

  // Fonction pour obtenir le format de date locale
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t('Inventaire')}</h2>
          <p className="text-muted-foreground">{t('Vos objets et récompenses collectés')}</p>
        </div>
        
        <div className="flex gap-2 items-center w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('Rechercher un objet...')}
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Tabs defaultValue="all" onValueChange={setFilterCategory}>
        <TabsList className="grid grid-cols-3 md:grid-cols-6">
          <TabsTrigger value="all">{t('Tous')}</TabsTrigger>
          <TabsTrigger value="trophy">{t('Trophées')}</TabsTrigger>
          <TabsTrigger value="magic_object">{t('Objets')}</TabsTrigger>
          <TabsTrigger value="skin">{t('Skins')}</TabsTrigger>
          <TabsTrigger value="title">{t('Titres')}</TabsTrigger>
          <TabsTrigger value="effect">{t('Effets')}</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Skeleton className="h-12 w-12 rounded" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Skeleton className="h-9 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-12 text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">{t('Aucun objet trouvé')}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {filterCategory !== 'all' 
              ? t("Vous n'avez pas d'objets dans cette catégorie.")
              : searchQuery 
                ? t("Aucun objet ne correspond à votre recherche.")
                : t("Vous n'avez pas encore d'objets dans votre inventaire.")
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
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <CardHeader className={`pb-2 border-b ${getRarityColor(item.rarity)}`}>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-base">{item.name}</CardTitle>
                  <Badge variant={getStatusBadgeVariant(item)}>
                    {getItemStatusText(item)}
                  </Badge>
                </div>
                <CardDescription>
                  {getItemTypeLabel(item.itemType)} • {t(item.rarity.charAt(0).toUpperCase() + item.rarity.slice(1))}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-md flex items-center justify-center ${getRarityColor(item.rarity)}`}>
                    {getItemIcon(item.itemType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm line-clamp-2">{item.description}</p>
                    {item.effectType && (
                      <p className="text-sm font-medium mt-1 text-blue-600">
                        {item.effectType === 'boost_donation' ? t('Boost de donations') : t('Effet spécial')}: +{item.effectValue}%
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{t('Qté')} : {item.quantity}</span>
                      {item.source && (
                        <span className="text-xs text-muted-foreground">
                          • {t('Source')} : {
                            item.source === 'achievement' ? t('Accomplissement') :
                            item.source === 'quest' ? t('Quête') :
                            item.source === 'gift' ? t('Cadeau') :
                            item.source === 'purchase' ? t('Achat') : item.source
                          }
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  disabled={item.isEquipped}
                >
                  {item.isEquipped ? t('Équipé') : t('Utiliser')}
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="w-9 p-0"
                      onClick={() => setSelectedItem(item)}
                    >
                      <Info className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{item.name}</DialogTitle>
                      <DialogDescription>
                        {getItemTypeLabel(item.itemType)} • {t(item.rarity.charAt(0).toUpperCase() + item.rarity.slice(1))}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-16 h-16 rounded-md flex items-center justify-center ${getRarityColor(item.rarity)}`}>
                          {getItemIcon(item.itemType)}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm">{item.description}</p>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">{t('Détails')}</h4>
                        <Table>
                          <TableBody>
                            <TableRow>
                              <TableCell className="font-medium">{t('Statut')}</TableCell>
                              <TableCell>
                                <Badge variant={getStatusBadgeVariant(item)}>
                                  {getItemStatusText(item)}
                                </Badge>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium">{t('Obtenu le')}</TableCell>
                              <TableCell>{formatDate(item.acquiredAt)}</TableCell>
                            </TableRow>
                            {item.expiresAt && (
                              <TableRow>
                                <TableCell className="font-medium">{t('Expire le')}</TableCell>
                                <TableCell>{formatDate(item.expiresAt)}</TableCell>
                              </TableRow>
                            )}
                            <TableRow>
                              <TableCell className="font-medium">{t('Source')}</TableCell>
                              <TableCell>
                                {item.source === 'achievement' ? t('Accomplissement') :
                                item.source === 'quest' ? t('Quête') :
                                item.source === 'gift' ? t('Cadeau') :
                                item.source === 'purchase' ? t('Achat') : item.source}
                              </TableCell>
                            </TableRow>
                            {item.effectType && (
                              <TableRow>
                                <TableCell className="font-medium">{t('Effet')}</TableCell>
                                <TableCell className="text-blue-600">
                                  {item.effectType === 'boost_donation' ? t('Boost de donations') : t('Effet spécial')}: +{item.effectValue}%
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      {item.itemType === 'magic_object' && (
                        <Alert>
                          <AlertDescription>
                            {t('Les objets magiques seront perdus après utilisation ou expiration. Utilisez-les au moment opportun.')}
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className="flex gap-2 justify-end">
                        {!item.isEquipped && (
                          <Button variant="default">
                            {t('Utiliser maintenant')}
                          </Button>
                        )}
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}