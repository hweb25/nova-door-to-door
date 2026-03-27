import React, { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import GoogleMapsComponent, { type LocationMarker } from "@/components/maps/google-maps";
import {
  MapPin, Users, Clock, RefreshCw, Filter, Eye, Navigation,
  Activity, Wifi, WifiOff, Smartphone, Signal, Locate
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CollectorLocation {
  id: number;
  collector_id: number;
  name: string;
  latitude: number;
  longitude: number;
  status: string;
  online_status: string;
  is_online: boolean;
  last_seen: string;
  updated_at: string;
}

// Demo collectors for fallback
const demoCollectors: CollectorLocation[] = [
  { id: 1, collector_id: 1, name: "Ahmed Ben Ali", latitude: 45.5088, longitude: -73.5878, status: "tracking", online_status: "online", is_online: true, last_seen: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 2, collector_id: 2, name: "Sophia Tremblay", latitude: 45.5235, longitude: -73.5822, status: "active", online_status: "online", is_online: true, last_seen: new Date(Date.now() - 120000).toISOString(), updated_at: new Date(Date.now() - 120000).toISOString() },
  { id: 3, collector_id: 3, name: "Mohamed El Mansouri", latitude: 45.4950, longitude: -73.5700, status: "active", online_status: "online", is_online: true, last_seen: new Date(Date.now() - 300000).toISOString(), updated_at: new Date(Date.now() - 300000).toISOString() },
  { id: 4, collector_id: 4, name: "Fatima Lahrichi", latitude: 45.5400, longitude: -73.6200, status: "tracking", online_status: "online", is_online: true, last_seen: new Date(Date.now() - 60000).toISOString(), updated_at: new Date(Date.now() - 60000).toISOString() },
  { id: 5, collector_id: 5, name: "Yasmine Bouazizi", latitude: 45.4700, longitude: -73.5500, status: "active", online_status: "offline", is_online: false, last_seen: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 6, collector_id: 6, name: "Karim Benzema", latitude: 45.5300, longitude: -73.5600, status: "active", online_status: "online", is_online: true, last_seen: new Date(Date.now() - 180000).toISOString(), updated_at: new Date(Date.now() - 180000).toISOString() },
  { id: 7, collector_id: 7, name: "Leila Haddioui", latitude: 45.5100, longitude: -73.6100, status: "tracking", online_status: "online", is_online: true, last_seen: new Date(Date.now() - 45000).toISOString(), updated_at: new Date(Date.now() - 45000).toISOString() },
  { id: 8, collector_id: 8, name: "Omar Tazi", latitude: 45.4850, longitude: -73.5950, status: "active", online_status: "offline", is_online: false, last_seen: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 7200000).toISOString() },
];

const CollectorTracking: React.FC = () => {
  const [selectedCollector, setSelectedCollector] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [mapCenter, setMapCenter] = useState({ lat: 45.5088, lng: -73.5878 });
  const [mapZoom, setMapZoom] = useState(12);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Fetch real-time collector locations
  const { data: rawLocations, isLoading, refetch } = useQuery<CollectorLocation[]>({
    queryKey: ['/api/collector-locations'],
    refetchInterval: autoRefresh ? 5000 : false, // 5 second refresh for real-time feel
  });

  // Use demo data as fallback
  const collectorLocations = useMemo(() => {
    const data = Array.isArray(rawLocations) && rawLocations.length > 0 ? rawLocations : demoCollectors;
    return data;
  }, [rawLocations]);

  // Update last refresh time
  useEffect(() => {
    setLastRefresh(new Date());
  }, [collectorLocations]);

  // Filter collectors
  const filteredCollectors = useMemo(() => {
    if (!Array.isArray(collectorLocations)) return [];
    if (statusFilter === 'all') return collectorLocations;
    if (statusFilter === 'online') return collectorLocations.filter(c => c.is_online);
    if (statusFilter === 'offline') return collectorLocations.filter(c => !c.is_online);
    if (statusFilter === 'tracking') return collectorLocations.filter(c => c.status === 'tracking');
    return collectorLocations;
  }, [collectorLocations, statusFilter]);

  // Map markers
  const mapMarkers = useMemo(() => {
    return filteredCollectors.map((collector) => ({
      id: collector.id,
      latitude: collector.latitude,
      longitude: collector.longitude,
      title: collector.name,
      status: (collector.status === 'tracking' ? 'active' : collector.is_online ? 'online' : 'offline') as any,
      collector_id: collector.collector_id,
      name: collector.name,
      tracking_status: collector.status,
      updated_at: collector.updated_at,
    }));
  }, [filteredCollectors]);

  // Center map on selected collector
  const handleSelectCollector = (collectorId: number) => {
    if (selectedCollector === collectorId) {
      setSelectedCollector(null);
      setMapCenter({ lat: 45.5088, lng: -73.5878 });
      setMapZoom(12);
    } else {
      setSelectedCollector(collectorId);
      const collector = collectorLocations.find(c => c.collector_id === collectorId);
      if (collector) {
        setMapCenter({ lat: collector.latitude, lng: collector.longitude });
        setMapZoom(16);
      }
    }
  };

  const getTimeSince = (timestamp: string) => {
    const diffMs = Date.now() - new Date(timestamp).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "À l'instant";
    if (diffMin < 60) return `${diffMin}m`;
    const hours = Math.floor(diffMin / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}j`;
  };

  const getStatusColor = (collector: CollectorLocation) => {
    if (!collector.is_online) return 'bg-gray-400';
    if (collector.status === 'tracking') return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStatusText = (collector: CollectorLocation) => {
    if (!collector.is_online) return 'Hors ligne';
    if (collector.status === 'tracking') return 'En mission';
    return 'En ligne';
  };

  const onlineCount = collectorLocations.filter(c => c.is_online).length;
  const trackingCount = collectorLocations.filter(c => c.status === 'tracking').length;
  const offlineCount = collectorLocations.filter(c => !c.is_online).length;

  return (
    <Layout>
      <div className="w-full p-2 sm:p-4 space-y-3">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Signal className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              Suivi en Temps Réel
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Positions GPS des collecteurs utilisant l'application mobile
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50 dark:bg-green-900/20">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse" />
              {onlineCount} en ligne
            </Badge>
            <Badge variant="outline" className="text-blue-600 border-blue-300 bg-blue-50 dark:bg-blue-900/20">
              <Navigation className="h-3 w-3 mr-1" />
              {trackingCount} en mission
            </Badge>
            <Badge variant="outline" className="text-gray-500 border-gray-300">
              <WifiOff className="h-3 w-3 mr-1" />
              {offlineCount} hors ligne
            </Badge>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-muted/50 rounded-lg p-1">
            {[
              { key: 'all', label: 'Tous', count: collectorLocations.length },
              { key: 'online', label: 'En ligne', count: onlineCount },
              { key: 'tracking', label: 'En mission', count: trackingCount },
              { key: 'offline', label: 'Hors ligne', count: offlineCount },
            ].map((f) => (
              <Button
                key={f.key}
                variant={statusFilter === f.key ? "default" : "ghost"}
                size="sm"
                onClick={() => setStatusFilter(f.key)}
                className="text-xs h-7 px-2"
              >
                {f.label} ({f.count})
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Dernière mise à jour: {lastRefresh.toLocaleTimeString('fr-FR')}
            </span>
            <Button
              variant={autoRefresh ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className="text-xs h-7"
            >
              <Activity className={`h-3 w-3 mr-1 ${autoRefresh ? 'animate-pulse' : ''}`} />
              {autoRefresh ? '5s' : 'Pause'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs h-7">
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3" style={{ height: 'calc(100vh - 220px)' }}>
          {/* Map - Takes more space */}
          <div className="lg:col-span-3">
            <Card className="h-full overflow-hidden">
              <CardContent className="p-0 h-full relative">
                <GoogleMapsComponent
                  markers={mapMarkers}
                  center={mapCenter}
                  zoom={mapZoom}
                  onMarkerClick={(marker) => {
                    if (marker.collector_id) {
                      handleSelectCollector(marker.collector_id);
                    }
                  }}
                />

                {/* Live indicator */}
                <div className="absolute top-3 left-3 z-[1000] bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-lg shadow-lg px-3 py-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-xs font-medium">EN DIRECT</span>
                  <span className="text-xs text-muted-foreground">• {filteredCollectors.length} collecteurs</span>
                </div>

                {/* Selected collector info */}
                {selectedCollector && (
                  <div className="absolute bottom-3 left-3 right-3 z-[1000]">
                    {(() => {
                      const collector = collectorLocations.find(c => c.collector_id === selectedCollector);
                      if (!collector) return null;
                      return (
                        <motion.div
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-lg shadow-lg p-3 max-w-md"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                  {collector.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{collector.name}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Badge variant="outline" className="text-xs h-4 px-1">
                                    {getStatusText(collector)}
                                  </Badge>
                                  <span>• {getTimeSince(collector.last_seen)}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {collector.latitude.toFixed(4)}, {collector.longitude.toFixed(4)}
                              </div>
                              <div className="flex items-center gap-1 mt-0.5">
                                <Smartphone className="h-3 w-3" />
                                Application mobile
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Collector List */}
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col">
              <CardHeader className="p-3 pb-2 flex-shrink-0 border-b">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-primary" />
                  Appareils Connectés
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-y-auto">
                {isLoading ? (
                  <div className="p-3 space-y-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="animate-pulse flex items-center gap-2 py-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full" />
                        <div className="flex-1 space-y-1">
                          <div className="h-3 bg-gray-200 rounded w-24" />
                          <div className="h-2 bg-gray-200 rounded w-16" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <AnimatePresence>
                    {filteredCollectors.map((collector, index) => (
                      <motion.div
                        key={collector.id}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className={`px-3 py-2 border-b border-gray-100 dark:border-gray-800 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                          selectedCollector === collector.collector_id
                            ? 'bg-primary/5 border-l-2 border-l-primary'
                            : ''
                        }`}
                        onClick={() => handleSelectCollector(collector.collector_id)}
                      >
                        <div className="flex items-center gap-2">
                          <div className="relative flex-shrink-0">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                {collector.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'C'}
                              </AvatarFallback>
                            </Avatar>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900 ${getStatusColor(collector)}`}>
                              {collector.is_online && (
                                <div className={`w-full h-full rounded-full ${getStatusColor(collector)} animate-ping opacity-50`} />
                              )}
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{collector.name}</p>
                            <div className="flex items-center justify-between">
                              <span className={`text-xs ${collector.is_online ? 'text-green-600' : 'text-gray-400'}`}>
                                {getStatusText(collector)}
                              </span>
                              <span className="text-xs text-muted-foreground">{getTimeSince(collector.last_seen)}</span>
                            </div>
                          </div>

                          {selectedCollector === collector.collector_id && (
                            <Locate className="h-4 w-4 text-primary flex-shrink-0" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}

                {filteredCollectors.length === 0 && !isLoading && (
                  <div className="p-6 text-center">
                    <Eye className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">Aucun collecteur trouvé</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">Modifiez les filtres</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CollectorTracking;
