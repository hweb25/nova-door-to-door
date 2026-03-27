import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { MapPin, User, Users, Clock, Filter, RefreshCw, UserCheck, UserX } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toggle } from '@/components/ui/toggle';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import GoogleMapsComponent, { LocationMarker } from '@/components/maps/google-maps';

interface AgentMapProps {
  height?: string;
  showControls?: boolean;
}

// Region statistics for demo
const regionStats = [
  { id: 0, name: 'Montréal', percentage: 29, amount: 987250, collectors: 45, color: '#4338ca' },
  { id: 1, name: 'Québec', percentage: 21, amount: 714500, collectors: 32, color: '#10b981' },
  { id: 2, name: 'Sherbrooke', percentage: 19, amount: 646600, collectors: 28, color: '#f59e0b' },
  { id: 3, name: 'Trois-Rivières', percentage: 13, amount: 442000, collectors: 19, color: '#ef4444' },
  { id: 4, name: 'Gatineau', percentage: 10, amount: 340000, collectors: 15, color: '#8b5cf6' },
  { id: 5, name: 'Autres', percentage: 8, amount: 272000, collectors: 12, color: '#6b7280' },
];

const AgentMapWithData: React.FC<AgentMapProps> = ({
  height = '600px',
  showControls = true
}) => {
  const [selectedCollector, setSelectedCollector] = useState<any | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [statusFilters, setStatusFilters] = useState({ active: true, inactive: false, training: true });
  const [refreshInterval] = useState<number>(30);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const { toast } = useToast();

  // Fetch collector locations
  const { data: collectorLocations = [], isLoading: isLoadingLocations, refetch: refetchLocations } = useQuery({
    queryKey: ['/api/collector-locations'],
    refetchInterval: autoRefresh ? refreshInterval * 1000 : false,
  });

  // Fetch collectors
  const { data: collectors = [] } = useQuery({
    queryKey: ['/api/collectors'],
  });

  const getCollectorData = useCallback((collectorId: number) => {
    if (!collectors || !Array.isArray(collectors)) return null;
    return collectors.find((c: any) => c.id === collectorId || c.user_id === collectorId);
  }, [collectors]);

  const filteredLocations = useMemo(() => {
    if (!collectorLocations || !Array.isArray(collectorLocations)) return [];
    return collectorLocations.filter((location: any) => {
      if (activeFilter === "all") return true;
      const collector = getCollectorData(location.collector_id);
      if (!collector) return true;
      return collector.status === activeFilter;
    });
  }, [collectorLocations, getCollectorData, activeFilter]);

  const handleManualRefresh = () => {
    refetchLocations();
    toast({ title: "Carte mise à jour", description: "Les positions des collecteurs ont été mises à jour" });
  };

  const handleToggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
    toast({ description: !autoRefresh ? `Actualisation automatique activée (${refreshInterval}s)` : "Actualisation automatique désactivée" });
  };

  const getTimeSinceUpdate = (timestamp: string) => {
    const diffMinutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000);
    if (diffMinutes < 1) return "À l'instant";
    if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    return new Date(timestamp).toLocaleDateString('fr-FR');
  };

  if (isLoadingLocations) {
    return (
      <div className="flex justify-center items-center" style={{ height }}>
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Build markers for the map
  const markers: LocationMarker[] = filteredLocations.map((loc: any) => {
    const collector = getCollectorData(loc.collector_id);
    const name = collector?.full_name || collector?.username || loc.name || `Collecteur ${loc.collector_id}`;
    return {
      id: loc.id,
      latitude: parseFloat(loc.latitude) || 0,
      longitude: parseFloat(loc.longitude) || 0,
      status: (loc.status === 'active' || loc.is_online ? 'online' : 'offline') as any,
      title: name,
      collectorName: name,
      updated_at: loc.updated_at || loc.timestamp,
      collector_id: loc.collector_id,
    };
  });

  return (
    <div className="space-y-4">
      <Tabs defaultValue="map">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <TabsList>
            <TabsTrigger value="map">Carte</TabsTrigger>
            <TabsTrigger value="stats">Statistiques</TabsTrigger>
          </TabsList>

          {showControls && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleManualRefresh}>
                <RefreshCw className="h-4 w-4 mr-1" />Actualiser
              </Button>
              <Toggle pressed={autoRefresh} onPressedChange={handleToggleAutoRefresh} size="sm">
                <Clock className="h-4 w-4 mr-1" />Auto {refreshInterval}s
              </Toggle>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-1" />Filtres</Button>
                </PopoverTrigger>
                <PopoverContent className="w-56">
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm">Filtrer par statut</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Checkbox id="active" checked={statusFilters.active} onCheckedChange={(c) => setStatusFilters(p => ({ ...p, active: !!c }))} />
                        <Label htmlFor="active" className="text-sm flex items-center gap-1"><UserCheck className="h-3 w-3 text-green-500" />Actifs</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="inactive" checked={statusFilters.inactive} onCheckedChange={(c) => setStatusFilters(p => ({ ...p, inactive: !!c }))} />
                        <Label htmlFor="inactive" className="text-sm flex items-center gap-1"><UserX className="h-3 w-3 text-red-500" />Inactifs</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="training" checked={statusFilters.training} onCheckedChange={(c) => setStatusFilters(p => ({ ...p, training: !!c }))} />
                        <Label htmlFor="training" className="text-sm flex items-center gap-1"><User className="h-3 w-3 text-amber-500" />En formation</Label>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        <TabsContent value="map" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div style={{ height }} className="rounded-lg overflow-hidden">
                <GoogleMapsComponent
                  markers={markers}
                  center={{ lat: 45.5017, lng: -73.5673 }}
                  zoom={7}
                  onMarkerClick={(marker) => {
                    const loc = filteredLocations.find((l: any) => l.id === marker.id);
                    if (loc) {
                      const collector = getCollectorData(loc.collector_id);
                      setSelectedCollector({ ...loc, collector });
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Stats bar */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="p-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Total collecteurs</p>
                  <p className="text-lg font-bold">{filteredLocations.length}</p>
                </div>
              </div>
            </Card>
            <Card className="p-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-xs text-muted-foreground">En ligne</p>
                  <p className="text-lg font-bold">{filteredLocations.filter((l: any) => l.is_online || l.status === 'active').length}</p>
                </div>
              </div>
            </Card>
            <Card className="p-3">
              <div className="flex items-center gap-2">
                <UserX className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Hors ligne</p>
                  <p className="text-lg font-bold">{filteredLocations.filter((l: any) => !l.is_online && l.status !== 'active').length}</p>
                </div>
              </div>
            </Card>
            <Card className="p-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Régions actives</p>
                  <p className="text-lg font-bold">{regionStats.length}</p>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="stats" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {regionStats.map((region) => (
              <Card key={region.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-base">{region.name}</CardTitle>
                    <Badge style={{ backgroundColor: region.color, color: 'white' }}>{region.percentage}%</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Montant collecté</span>
                      <span className="font-medium">{region.amount.toLocaleString('fr-FR')} $</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Collecteurs</span>
                      <span className="font-medium">{region.collectors}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="h-2 rounded-full" style={{ width: `${region.percentage}%`, backgroundColor: region.color }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Selected collector detail */}
      {selectedCollector && (
        <Card className="border-primary/50">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{(selectedCollector.name || selectedCollector.collector?.full_name || 'C')[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-base">{selectedCollector.name || selectedCollector.collector?.full_name || `Collecteur ${selectedCollector.collector_id}`}</CardTitle>
                  <CardDescription>{getTimeSinceUpdate(selectedCollector.updated_at || selectedCollector.timestamp)}</CardDescription>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedCollector(null)}>✕</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-muted-foreground">Statut:</span> <Badge variant={selectedCollector.is_online ? 'default' : 'secondary'}>{selectedCollector.is_online ? 'En ligne' : 'Hors ligne'}</Badge></div>
              <div><span className="text-muted-foreground">Position:</span> {parseFloat(selectedCollector.latitude).toFixed(4)}, {parseFloat(selectedCollector.longitude).toFixed(4)}</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AgentMapWithData;
