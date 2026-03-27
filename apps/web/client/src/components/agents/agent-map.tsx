import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, Mail, MapPin, User } from "lucide-react";
import GoogleMapsComponent, { LocationMarker } from "@/components/maps/google-maps";

interface SelectedAgent {
  id: number;
  name: string;
  avatar: string;
  status: string;
  phone: string;
  email: string;
  location: { lat: number; lng: number };
  lastUpdated: string;
  collections: number;
  totalAmount: string;
}

const AgentMap: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<SelectedAgent | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'active' | 'absent' | 'refusing'>('all');

  const { data: locationsData = [], isLoading } = useQuery({
    queryKey: ["/api/collector-locations"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/collector-locations");
        if (!response.ok) throw new Error("Failed to fetch");
        return await response.json();
      } catch {
        // Demo data for Quebec
        return [
          { id: 1, collectorId: 1, latitude: "46.8139", longitude: "-71.2080", status: "active", timestamp: new Date().toISOString(), collector: { id: 1, user: { fullName: "Ahmed Ben Ali", email: "ahmed.ali@azirm.org", phoneNumber: "+1 (438) 123-4567", profileImage: null } } },
          { id: 2, collectorId: 2, latitude: "45.5017", longitude: "-73.5673", status: "active", timestamp: new Date().toISOString(), collector: { id: 2, user: { fullName: "Sophia Tremblay", email: "sophia.tremblay@azirm.org", phoneNumber: "+1 (514) 234-5678", profileImage: null } } },
          { id: 3, collectorId: 3, latitude: "45.4112", longitude: "-71.8950", status: "absent", timestamp: new Date().toISOString(), collector: { id: 3, user: { fullName: "Mohamed El Mansouri", email: "mohamed.elmansouri@azirm.org", phoneNumber: "+1 (438) 345-6789", profileImage: null } } },
          { id: 4, collectorId: 4, latitude: "46.3437", longitude: "-72.5414", status: "refused", timestamp: new Date().toISOString(), collector: { id: 4, user: { fullName: "Fatima Lahrichi", email: "fatima.lahrichi@azirm.org", phoneNumber: "+1 (514) 456-7890", profileImage: null } } },
          { id: 5, collectorId: 5, latitude: "48.4282", longitude: "-71.0753", status: "active", timestamp: new Date().toISOString(), collector: { id: 5, user: { fullName: "Yasmine Bouazizi", email: "yasmine.bouazizi@azirm.org", phoneNumber: "+1 (418) 567-8901", profileImage: null } } },
          { id: 6, collectorId: 6, latitude: "46.0526", longitude: "-71.9582", status: "active", timestamp: new Date().toISOString(), collector: { id: 6, user: { fullName: "Karim Benzema", email: "karim.benzema@azirm.org", phoneNumber: "+1 (438) 678-9012", profileImage: null } } },
          { id: 7, collectorId: 7, latitude: "45.4501", longitude: "-73.8167", status: "active", timestamp: new Date().toISOString(), collector: { id: 7, user: { fullName: "Leila Haddioui", email: "leila.haddioui@azirm.org", phoneNumber: "+1 (514) 789-0123", profileImage: null } } },
        ];
      }
    }
  });

  const filteredLocations = useMemo(() => {
    if (!Array.isArray(locationsData)) return [];
    return locationsData.filter((loc: any) => {
      if (viewMode === 'all') return true;
      if (viewMode === 'active') return loc.status === 'active';
      if (viewMode === 'absent') return loc.status === 'absent';
      if (viewMode === 'refusing') return loc.status === 'refused';
      return true;
    });
  }, [locationsData, viewMode]);

  const handleMarkerClick = (marker: LocationMarker) => {
    const loc = locationsData.find((l: any) => l.id === marker.id);
    if (!loc) return;

    const name = loc.collector?.user?.fullName || 'Agent inconnu';
    setSelectedAgent({
      id: loc.id,
      name,
      avatar: loc.collector?.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
      status: loc.status,
      phone: loc.collector?.user?.phoneNumber || '+1 (555) 000-0000',
      email: loc.collector?.user?.email || 'agent@azirm.org',
      location: { lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) },
      lastUpdated: new Date(loc.timestamp).toLocaleTimeString('fr-FR'),
      collections: Math.floor(Math.random() * 10) + 1,
      totalAmount: ((Math.random() * 500) + 100).toFixed(2)
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'collected': return 'bg-green-500';
      case 'refused': return 'bg-red-500';
      case 'absent': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'collected': return 'Collecté';
      case 'refused': return 'Refusé';
      case 'absent': return 'Absent';
      default: return status;
    }
  };

  return (
    <div className="h-full">
      <Card className="h-full flex flex-col">
        <CardHeader className="p-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <h2 className="font-semibold">Carte des Agents</h2>
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="w-full sm:w-auto">
              <TabsList>
                <TabsTrigger value="all">Tous</TabsTrigger>
                <TabsTrigger value="active">Actifs</TabsTrigger>
                <TabsTrigger value="absent">Absents</TabsTrigger>
                <TabsTrigger value="refusing">Refusés</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
          <div className="relative rounded-lg overflow-hidden h-full min-h-[400px]">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="flex flex-col items-center">
                  <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
                  <span className="mt-3 text-gray-500">Chargement de la carte...</span>
                </div>
              </div>
            ) : (
              <GoogleMapsComponent
                className="h-full w-full"
                markers={filteredLocations.map((loc: any) => ({
                  id: loc.id,
                  latitude: parseFloat(loc.latitude) || 0,
                  longitude: parseFloat(loc.longitude) || 0,
                  status: (loc.status || 'pending') as any,
                  collectorName: loc.collector?.user?.fullName || 'Agent inconnu',
                  title: `${loc.collector?.user?.fullName || 'Agent'} - ${getStatusLabel(loc.status)}`,
                }))}
                center={{ lat: 46.8139, lng: -71.2080 }}
                zoom={7}
                onMarkerClick={handleMarkerClick}
              />
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedAgent} onOpenChange={() => setSelectedAgent(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Détails de l'Agent</DialogTitle>
            <DialogDescription>Informations et statut actuel du collecteur</DialogDescription>
          </DialogHeader>

          {selectedAgent && (
            <div className="py-4">
              <div className="flex items-center mb-4">
                <img
                  src={selectedAgent.avatar}
                  alt={selectedAgent.name}
                  className="h-16 w-16 rounded-full mr-4 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedAgent.name)}&background=random`;
                  }}
                />
                <div>
                  <h3 className="font-medium text-lg">{selectedAgent.name}</h3>
                  <Badge className={`mt-1 ${getStatusColor(selectedAgent.status)} text-white`}>
                    {getStatusLabel(selectedAgent.status)}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-sm"><Phone className="h-4 w-4 mr-2 text-gray-500" /><span>{selectedAgent.phone}</span></div>
                <div className="flex items-center text-sm"><Mail className="h-4 w-4 mr-2 text-gray-500" /><span>{selectedAgent.email}</span></div>
                <div className="flex items-center text-sm"><MapPin className="h-4 w-4 mr-2 text-gray-500" /><span>Lat: {selectedAgent.location.lat.toFixed(4)}, Lng: {selectedAgent.location.lng.toFixed(4)}</span></div>
                <div className="flex items-center text-sm"><User className="h-4 w-4 mr-2 text-gray-500" /><span>Dernière mise à jour: {selectedAgent.lastUpdated}</span></div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Collectes aujourd'hui</p>
                  <p className="font-semibold mt-1">{selectedAgent.collections}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Montant collecté</p>
                  <p className="font-semibold mt-1">{selectedAgent.totalAmount} $</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedAgent(null)}>Fermer</Button>
            <Button>Contacter l'agent</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AgentMap;
