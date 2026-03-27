import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';
import {
  Map, Lock, Unlock, Check, Crown, Users, Tag, CalendarDays,
  MapPin, PlusCircle, CheckCircle, AlertCircle, Sparkles, Info,
  Target, Crosshair, ArrowRight, Flag, Compass
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import { useUser } from '@/hooks/use-user';
import GoogleMapsComponent from '@/components/maps/google-maps';
import { cn } from '@/lib/utils';

interface MapZonesProps {
  collectorId?: number;
}

interface MapZone {
  id: number;
  name: string;
  description: string;
  status: 'locked' | 'unlocking' | 'unlocked' | 'exclusive';
  unlockedAt?: string;
  exclusivityEndDate?: string;
  progressPercent?: number;
  unlockRequirement: string;
  requiredLevel?: number;
  requiredXP?: number;
  requiredQuest?: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'exclusive';
  exclusivityOwnerId?: number;
  exclusivityOwnerName?: string;
  center: { lat: number; lng: number };
  points: { lat: number; lng: number }[];
  bonuses: Array<{ type: string; description: string }>;
  collectorIds?: number[];
}

export function MapZones({ collectorId }: MapZonesProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedZone, setSelectedZone] = useState<MapZone | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [mapCenter, setMapCenter] = useState({ lat: 45.5017, lng: -73.5673 });
  const [mapZoom, setMapZoom] = useState(11);

  const { data: zones, isLoading } = useQuery({
    queryKey: ['/api/gamification/zones', collectorId],
    enabled: !!collectorId,
  });

  const mockZones: MapZone[] = [
    {
      id: 1, name: 'Centre-ville',
      description: 'Le cœur économique de Montréal avec une forte densité de bureaux et commerces.',
      status: 'unlocked', unlockedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      unlockRequirement: 'Zone de départ', difficulty: 'easy',
      center: { lat: 45.5017, lng: -73.5673 },
      points: [{ lat: 45.4967, lng: -73.5773 }, { lat: 45.5067, lng: -73.5773 }, { lat: 45.5067, lng: -73.5573 }, { lat: 45.4967, lng: -73.5573 }],
      bonuses: [{ type: 'xp', description: '+10% XP pour chaque collecte dans cette zone' }],
    },
    {
      id: 2, name: 'Le Plateau',
      description: 'Quartier dynamique et branché, prisé pour ses cafés et boutiques indépendantes.',
      status: 'unlocked', unlockedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      unlockRequirement: 'Atteindre le niveau 5', requiredLevel: 5, difficulty: 'medium',
      center: { lat: 45.5229, lng: -73.5817 },
      points: [{ lat: 45.5179, lng: -73.5917 }, { lat: 45.5279, lng: -73.5917 }, { lat: 45.5279, lng: -73.5717 }, { lat: 45.5179, lng: -73.5717 }],
      bonuses: [{ type: 'donations', description: '+15% de chances d\'obtenir des donations plus importantes' }],
    },
    {
      id: 3, name: 'Vieux-Montréal',
      description: 'Quartier historique avec architecture coloniale et nombreuses attractions touristiques.',
      status: 'exclusive', unlockedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      exclusivityEndDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      unlockRequirement: 'Compléter la quête "Collecteur d\'élite"', requiredQuest: 'Collecteur d\'élite',
      difficulty: 'exclusive', exclusivityOwnerId: 1, exclusivityOwnerName: 'Jean Dupont',
      center: { lat: 45.5075, lng: -73.5526 },
      points: [{ lat: 45.5025, lng: -73.5626 }, { lat: 45.5125, lng: -73.5626 }, { lat: 45.5125, lng: -73.5426 }, { lat: 45.5025, lng: -73.5426 }],
      bonuses: [
        { type: 'exclusive', description: 'Exclusivité totale sur les donations dans cette zone' },
        { type: 'items', description: 'Chance de trouver des objets rares lors des collectes' },
      ],
    },
    {
      id: 4, name: 'Westmount',
      description: 'Quartier huppé avec de belles demeures et un cadre verdoyant.',
      status: 'locked', unlockRequirement: 'Atteindre le niveau 10', requiredLevel: 10, difficulty: 'hard',
      center: { lat: 45.4847, lng: -73.5995 },
      points: [{ lat: 45.4797, lng: -73.6095 }, { lat: 45.4897, lng: -73.6095 }, { lat: 45.4897, lng: -73.5895 }, { lat: 45.4797, lng: -73.5895 }],
      bonuses: [
        { type: 'donations', description: '+25% sur le montant moyen des donations' },
        { type: 'network', description: '+10% de vitesse de recrutement dans cette zone' },
      ],
    },
    {
      id: 5, name: 'Outremont',
      description: 'Quartier résidentiel élégant avec de nombreux parcs et espaces verts.',
      status: 'unlocking', progressPercent: 65,
      unlockRequirement: 'Collecter 30 donations dans la zone "Le Plateau"', difficulty: 'medium',
      center: { lat: 45.5186, lng: -73.6013 },
      points: [{ lat: 45.5136, lng: -73.6113 }, { lat: 45.5236, lng: -73.6113 }, { lat: 45.5236, lng: -73.5913 }, { lat: 45.5136, lng: -73.5913 }],
      bonuses: [{ type: 'streak', description: '+1 jour de streak pour chaque 5 collectes consécutives' }],
    },
    {
      id: 6, name: 'Mile End',
      description: 'Quartier artistique et multiculturel connu pour sa scène créative.',
      status: 'locked', unlockRequirement: 'Compléter la quête "Exploration urbaine"', requiredQuest: 'Exploration urbaine', difficulty: 'medium',
      center: { lat: 45.5272, lng: -73.5968 },
      points: [{ lat: 45.5222, lng: -73.6068 }, { lat: 45.5322, lng: -73.6068 }, { lat: 45.5322, lng: -73.5868 }, { lat: 45.5222, lng: -73.5868 }],
      bonuses: [{ type: 'items', description: '15% de chances d\'obtenir des objets artistiques uniques' }],
    },
  ];

  const zoneData = (zones as any)?.items || mockZones;

  const filterZones = (status: string) => {
    if (status === 'all') return zoneData;
    if (status === 'available') return zoneData.filter((z: MapZone) => z.status === 'unlocked');
    if (status === 'locked') return zoneData.filter((z: MapZone) => z.status === 'locked' || z.status === 'unlocking');
    if (status === 'exclusive') return zoneData.filter((z: MapZone) => z.status === 'exclusive');
    return zoneData;
  };

  const filteredZones = filterZones(activeTab);

  const getZoneColor = (status: string) => {
    switch (status) {
      case 'unlocked': return { fillColor: '#1B7A3F', strokeColor: '#156232' };
      case 'unlocking': return { fillColor: '#F59E0B', strokeColor: '#D97706' };
      case 'locked': return { fillColor: '#6B7280', strokeColor: '#4B5563' };
      case 'exclusive': return { fillColor: '#7C3AED', strokeColor: '#6D28D9' };
      default: return { fillColor: '#6B7280', strokeColor: '#4B5563' };
    }
  };

  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return { bgColor: 'bg-green-100', textColor: 'text-green-700', border: 'border-green-200' };
      case 'medium': return { bgColor: 'bg-blue-100', textColor: 'text-blue-700', border: 'border-blue-200' };
      case 'hard': return { bgColor: 'bg-amber-100', textColor: 'text-amber-700', border: 'border-amber-200' };
      case 'exclusive': return { bgColor: 'bg-purple-100', textColor: 'text-purple-700', border: 'border-purple-200' };
      default: return { bgColor: 'bg-slate-100', textColor: 'text-slate-700', border: 'border-slate-200' };
    }
  };

  const getBonusIcon = (type: string) => {
    switch (type) {
      case 'xp': return <Sparkles className="h-4 w-4 text-blue-500" />;
      case 'donations': return <PlusCircle className="h-4 w-4 text-green-500" />;
      case 'network': return <Users className="h-4 w-4 text-purple-500" />;
      case 'streak': return <CalendarDays className="h-4 w-4 text-amber-500" />;
      case 'items': return <Tag className="h-4 w-4 text-indigo-500" />;
      case 'exclusive': return <Crown className="h-4 w-4 text-fuchsia-500" />;
      case 'event': return <Flag className="h-4 w-4 text-cyan-500" />;
      default: return <Target className="h-4 w-4 text-slate-500" />;
    }
  };

  const getStatusDescription = (zone: MapZone) => {
    switch (zone.status) {
      case 'unlocked':
        return t('Zone débloquée') + (zone.unlockedAt ? ` le ${formatDate(zone.unlockedAt)}` : '');
      case 'unlocking':
        return t('Progression: {{percent}}%', { percent: zone.progressPercent });
      case 'exclusive':
        return t('Zone exclusive à {{name}} jusqu\'au {{date}}', {
          name: zone.exclusivityOwnerName,
          date: zone.exclusivityEndDate ? formatDate(zone.exclusivityEndDate) : ''
        });
      case 'locked':
        return t('Zone verrouillée');
      default:
        return '';
    }
  };

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('fr-FR');

  const handleZoneClick = (zone: MapZone) => {
    setSelectedZone(zone);
    setMapCenter(zone.center);
    setMapZoom(14);
  };

  const focusZoneOnMap = (zone: MapZone) => {
    setMapCenter(zone.center);
    setMapZoom(14);
  };

  const resetMapView = () => {
    setMapCenter({ lat: 45.5017, lng: -73.5673 });
    setMapZoom(11);
  };

  // Build polygons for the map
  const mapPolygons = zoneData.map((zone: MapZone) => {
    const zoneColor = getZoneColor(zone.status);
    return {
      paths: zone.points,
      options: {
        fillColor: zoneColor.fillColor,
        strokeColor: zoneColor.strokeColor,
        fillOpacity: 0.4,
        strokeOpacity: 0.8,
        strokeWeight: 2,
      },
      onClick: () => handleZoneClick(zone),
    };
  });

  // Build markers for zone centers
  const zoneMarkers = zoneData.map((zone: MapZone) => ({
    id: zone.id,
    latitude: zone.center.lat,
    longitude: zone.center.lng,
    status: zone.status === 'unlocked' ? 'active' as const : zone.status === 'exclusive' ? 'collected' as const : 'pending' as const,
    title: zone.name,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">{t('Zones de Collecte')}</h2>
          <p className="text-muted-foreground">{t('Explorez et débloquez de nouvelles zones pour votre collecte')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="all"><Map className="h-4 w-4 mr-1" /><span className="hidden sm:inline">{t('Toutes')}</span></TabsTrigger>
              <TabsTrigger value="available"><Unlock className="h-4 w-4 mr-1" /><span className="hidden sm:inline">{t('Actives')}</span></TabsTrigger>
              <TabsTrigger value="locked"><Lock className="h-4 w-4 mr-1" /><span className="hidden sm:inline">{t('À débloquer')}</span></TabsTrigger>
              <TabsTrigger value="exclusive"><Crown className="h-4 w-4 mr-1" /><span className="hidden sm:inline">{t('Exclusives')}</span></TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-3 overflow-auto max-h-[calc(100vh-400px)]">
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <Card key={i} className="border shadow-sm animate-pulse">
                  <CardHeader className="pb-2"><div className="h-5 bg-muted rounded w-3/4"></div></CardHeader>
                  <CardContent className="pb-4 pt-2"><div className="h-4 bg-muted rounded w-full mb-2"></div></CardContent>
                </Card>
              ))
            ) : filteredZones.length === 0 ? (
              <div className="text-center py-12">
                <Map className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">{t('Aucune zone trouvée')}</h3>
              </div>
            ) : (
              filteredZones.map((zone: MapZone) => {
                const difficultyStyle = getDifficultyStyle(zone.difficulty);
                return (
                  <Card key={zone.id} className={cn("overflow-hidden cursor-pointer transition-shadow hover:shadow-md", zone.status === 'locked' && "opacity-70")} onClick={() => handleZoneClick(zone)}>
                    <CardHeader className={`pb-2 ${difficultyStyle.bgColor} ${difficultyStyle.border} border-b`}>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{zone.name}</CardTitle>
                        <Badge variant={zone.status === 'locked' ? 'outline' : 'default'}>
                          {zone.status === 'unlocked' ? <><Check className="h-3 w-3 mr-1" />{t('Débloquée')}</> :
                           zone.status === 'unlocking' ? <><ArrowRight className="h-3 w-3 mr-1" />{t('En cours')}</> :
                           zone.status === 'exclusive' ? <><Crown className="h-3 w-3 mr-1" />{t('Exclusive')}</> :
                           <><Lock className="h-3 w-3 mr-1" />{t('Verrouillée')}</>}
                        </Badge>
                      </div>
                      <CardDescription>
                        {zone.difficulty === 'easy' ? t('Facile') : zone.difficulty === 'medium' ? t('Moyenne') : zone.difficulty === 'hard' ? t('Difficile') : t('Exclusive')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-3 pb-3">
                      <p className="text-sm line-clamp-2 mb-2">{zone.description}</p>
                      {zone.status === 'unlocking' && typeof zone.progressPercent === 'number' && (
                        <div className="space-y-1 mb-2">
                          <div className="flex justify-between text-xs"><span>{t('Progression')}</span><span>{zone.progressPercent}%</span></div>
                          <Progress value={zone.progressPercent} className="h-1" />
                        </div>
                      )}
                      <div className="text-xs flex items-center gap-1 text-muted-foreground">
                        <Info className="h-3.5 w-3.5" /><span>{zone.unlockRequirement}</span>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); focusZoneOnMap(zone); }}>
                        <Crosshair className="h-4 w-4 mr-2" />{t('Localiser')}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-2 h-[500px] border rounded-lg overflow-hidden relative">
          <GoogleMapsComponent
            center={mapCenter}
            zoom={mapZoom}
            markers={zoneMarkers}
            polygons={mapPolygons}
            onMarkerClick={(marker) => {
              const zone = zoneData.find((z: MapZone) => z.id === marker.id);
              if (zone) handleZoneClick(zone);
            }}
          />

          <div className="absolute bottom-4 left-4 z-[1000]">
            <Button variant="secondary" size="sm" className="shadow-md" onClick={resetMapView}>
              <Compass className="h-4 w-4 mr-2" />{t('Réinitialiser la vue')}
            </Button>
          </div>

          <div className="absolute top-4 right-4 z-[1000] bg-white dark:bg-gray-800 p-2 rounded-md shadow-md">
            <div className="text-xs font-medium mb-1">{t('Légende')}</div>
            <div className="space-y-1">
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#1B7A3F] rounded-sm"></div><span className="text-xs">{t('Débloquée')}</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#F59E0B] rounded-sm"></div><span className="text-xs">{t('En cours')}</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#6B7280] rounded-sm"></div><span className="text-xs">{t('Verrouillée')}</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#7C3AED] rounded-sm"></div><span className="text-xs">{t('Exclusive')}</span></div>
            </div>
          </div>
        </div>
      </div>

      {selectedZone && (
        <Dialog open={!!selectedZone} onOpenChange={(open) => !open && setSelectedZone(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedZone.name}
                <Badge variant={selectedZone.status === 'locked' ? 'outline' : 'default'} className="ml-2">
                  {selectedZone.status === 'unlocked' ? t('Débloquée') : selectedZone.status === 'unlocking' ? t('En cours') : selectedZone.status === 'exclusive' ? t('Exclusive') : t('Verrouillée')}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {t('Zone de difficulté')}: {selectedZone.difficulty === 'easy' ? t('Facile') : selectedZone.difficulty === 'medium' ? t('Moyenne') : selectedZone.difficulty === 'hard' ? t('Difficile') : t('Exclusive')}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <p>{selectedZone.description}</p>
              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2"><MapPin className="h-4 w-4" /><span>{t('Statut')}</span></h4>
                <div className={`p-3 rounded-md ${selectedZone.status === 'unlocked' ? 'bg-green-50 border border-green-200' : selectedZone.status === 'unlocking' ? 'bg-amber-50 border border-amber-200' : selectedZone.status === 'exclusive' ? 'bg-purple-50 border border-purple-200' : 'bg-slate-50 border border-slate-200'}`}>
                  <div className="flex items-center gap-2">
                    {selectedZone.status === 'unlocked' ? <CheckCircle className="h-5 w-5 text-green-600" /> : selectedZone.status === 'unlocking' ? <ArrowRight className="h-5 w-5 text-amber-600" /> : selectedZone.status === 'exclusive' ? <Crown className="h-5 w-5 text-purple-600" /> : <Lock className="h-5 w-5 text-slate-600" />}
                    <div>
                      <p className="font-medium">{getStatusDescription(selectedZone)}</p>
                      {selectedZone.status === 'unlocking' && typeof selectedZone.progressPercent === 'number' && (
                        <div className="space-y-1 mt-2">
                          <Progress value={selectedZone.progressPercent} />
                          <p className="text-xs">{t('Continuez à travailler pour débloquer cette zone')}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium text-sm">{t('Prérequis de déverrouillage')}</h4>
                <div className="bg-muted p-3 rounded-md">
                  <p>{selectedZone.unlockRequirement}</p>
                  {selectedZone.requiredLevel && (
                    <div className="flex items-center gap-2 mt-1 text-sm">
                      <Sparkles className="h-4 w-4 text-blue-500" />
                      <span>{t('Niveau minimum requis')}: {selectedZone.requiredLevel}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-sm">{t('Bonus de zone')}</h4>
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-md">
                  {selectedZone.bonuses.length > 0 ? (
                    <div className="space-y-2">
                      {selectedZone.bonuses.map((bonus, index) => (
                        <div key={index} className="flex items-center gap-2">
                          {getBonusIcon(bonus.type)}
                          <span className="text-sm">{bonus.description}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">{t('Aucun bonus disponible pour cette zone')}</p>
                  )}
                </div>
              </div>

              {selectedZone.status === 'locked' && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-md flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                  <p className="text-sm text-amber-700">{t('Cette zone est actuellement verrouillée. Remplissez les prérequis pour la débloquer.')}</p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedZone(null)}>{t('Fermer')}</Button>
              <Button onClick={() => focusZoneOnMap(selectedZone)}>
                <Crosshair className="h-4 w-4 mr-2" />{t('Localiser sur la carte')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
