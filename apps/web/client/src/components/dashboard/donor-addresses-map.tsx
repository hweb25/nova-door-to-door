import React, { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import GoogleMapsComponent from "@/components/maps/google-maps";
import { MapPin, Home, Phone, User, Filter } from "lucide-react";
import { AddDonorAddressDialog } from "@/components/donor-addresses/add-donor-address-dialog";

const DonorAddressesMap: React.FC = () => {
  const { data: donorAddresses = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/donor-addresses'],
  });

  // Fetch real-time collector locations
  const { data: collectorLocations = [], refetch: refetchCollectors, isLoading: isCollectorLoading } = useQuery<any[]>({
    queryKey: ['/api/collector-locations'],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
  });

  // Debug collector locations data
  useEffect(() => {
    console.log('Collector locations data:', collectorLocations);
    console.log('Collector markers count:', collectorLocations?.length || 0);
  }, [collectorLocations]);

  // Status filter state
  const [selectedStatus, setSelectedStatus] = useState<string>('tous');

  // Transform donor addresses for map display
  const addressMarkers = useMemo(() => {
    if (!Array.isArray(donorAddresses)) return [];
    
    const filteredAddresses = selectedStatus === 'tous' 
      ? donorAddresses 
      : donorAddresses.filter(address => address.status === selectedStatus);
    
    return filteredAddresses
      .filter(address => address.location_lat && address.location_lng)
      .map((address: any) => {
        let status = address.status || 'non visité';
        
        // Normalize English status to French
        if (status === 'not visited') {
          status = 'non visité';
        }
        
        return {
          id: address.id,
          latitude: parseFloat(address.location_lat),
          longitude: parseFloat(address.location_lng),
          status: status,
          title: address.collector_name || `Collecteur ${address.collector_id}`,
          address: address.address,
          ville: address.ville,
          code_postal: address.code_postal,
          collector_id: address.collector_id,
          collector_name: address.collector_name,
          location_lat: address.location_lat,
          location_lng: address.location_lng,
          updated_at: address.updated_at,
          fullAddress: `${address.address}, ${address.ville || ''}, ${address.code_postal || ''}`.replace(/, ,/g, ',').replace(/,$/, '')
        };
      });
  }, [donorAddresses, selectedStatus]);

  // Transform collector locations for real-time display
  const collectorMarkers = useMemo(() => {
    if (!Array.isArray(collectorLocations)) return [];
    
    return collectorLocations
      .filter(collector => collector.latitude && collector.longitude)
      .map((collector: any) => ({
        id: `collector-${collector.id}`,
        latitude: collector.latitude,
        longitude: collector.longitude,
        title: collector.name,
        type: 'collector',
        status: collector.status,
        last_seen: collector.last_seen,
        collector_id: collector.collector_id,
        name: collector.name
      }));
  }, [collectorLocations]);

  // Combine address and collector markers
  const allMarkers = useMemo(() => {
    return [...addressMarkers, ...collectorMarkers];
  }, [addressMarkers, collectorMarkers]);

  const [statusCounts, setStatusCounts] = useState({
    'non visité': 0,
    'visité et accepté': 0,
    'visité et refusé': 0,
    'absent': 0,
  });

  useEffect(() => {
    if (donorAddresses && donorAddresses.length > 0) {
      const counts = {
        'non visité': 0,
        'visité et accepté': 0,
        'visité et refusé': 0,
        'absent': 0,
      };

      donorAddresses.forEach((address: any) => {
        let status = address.status || 'non visité';
        
        // Normalize English status to French
        if (status === 'not visited') {
          status = 'non visité';
        }
        
        if (counts.hasOwnProperty(status)) {
          counts[status as keyof typeof counts]++;
        }
      });

      setStatusCounts(counts);
    }
  }, [donorAddresses]);



  console.log('Donor addresses data:', donorAddresses);
  console.log('Address markers:', addressMarkers);

  return (
    <Card className="glass-card overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md hover:shadow-lg transition-all duration-300 mx-auto rounded-xl max-w-[1600px]">
      <CardHeader className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-white/90 to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/90">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-1.5 rounded">
              <Home className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-100">Adresses des Donateurs</h2>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <AddDonorAddressDialog />
            <Link 
              href="/donor-addresses" 
              className="text-xs sm:text-sm text-primary hover:text-primary/80 hover:bg-primary/5 px-2 sm:px-3 py-1.5 rounded-full transition-all duration-200 flex items-center group"
            >
              <span className="hidden xs:inline">Voir Toutes les </span>Adresses
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-3 w-3 sm:h-4 sm:w-4 ml-1 group-hover:translate-x-0.5 transition-transform duration-200" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
        
        {/* Status Filters */}
        <div className="mt-3 sm:mt-4 flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-2">
          <div className="flex items-center gap-1">
            <User className="h-3 w-3 text-green-600" />
            <span className="text-xs text-green-600 font-medium">
              {collectorMarkers.length} Collecteurs en temps réel
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Filter className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500 dark:text-gray-400" />
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Filtrer:</span>
          </div>
          <div className="flex gap-1 sm:gap-2 flex-wrap">
            <Button
              variant={selectedStatus === 'tous' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('tous')}
              className="text-xs h-7 px-2 sm:px-3"
            >
              <span className="hidden xs:inline">Tous </span>({donorAddresses.length})
            </Button>
            <Button
              variant={selectedStatus === 'non visité' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('non visité')}
              className="text-xs h-7 px-2 sm:px-3 bg-red-50 hover:bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
            >
              <span className="hidden sm:inline">Non visité </span><span className="sm:hidden">Non </span>({statusCounts['non visité']})
            </Button>
            <Button
              variant={selectedStatus === 'visité et accepté' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('visité et accepté')}
              className="text-xs h-7 px-2 sm:px-3 bg-green-50 hover:bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
            >
              <span className="hidden sm:inline">Accepté </span><span className="sm:hidden">✓ </span>({statusCounts['visité et accepté']})
            </Button>
            <Button
              variant={selectedStatus === 'visité et refusé' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('visité et refusé')}
              className="text-xs h-7 px-2 sm:px-3 bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800"
            >
              <span className="hidden sm:inline">Refusé </span><span className="sm:hidden">✗ </span>({statusCounts['visité et refusé']})
            </Button>
            <Button
              variant={selectedStatus === 'absent' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedStatus('absent')}
              className="text-xs h-7 px-2 sm:px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-700"
            >
              <span className="hidden sm:inline">Absent </span><span className="sm:hidden">- </span>({statusCounts['absent']})
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-3 sm:p-6">
        <div className="h-[300px] sm:h-[450px] relative rounded-2xl overflow-hidden shadow-md border border-gray-100 dark:border-gray-800">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-800/50">
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="animate-spin h-10 w-10 border-4 border-indigo-100 dark:border-indigo-900/40 border-t-indigo-600 dark:border-t-indigo-500 rounded-full"></div>
                <p className="text-gray-500 dark:text-gray-400">Chargement des adresses...</p>
              </div>
            </div>
          ) : addressMarkers.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-800/50">
              <div className="flex flex-col items-center justify-center space-y-3">
                <Home className="h-12 w-12 text-gray-400" />
                <p className="text-gray-500 dark:text-gray-400">Aucune adresse de donateur trouvée</p>
                <p className="text-sm text-gray-400">Les adresses avec coordonnées GPS apparaîtront ici</p>
              </div>
            </div>
          ) : (
            <div className="relative h-full w-full group">
              <div className="absolute top-3 right-3 z-10 bg-white/90 dark:bg-gray-800/90 rounded-lg shadow-md px-3 py-2 backdrop-blur-sm border border-gray-100 dark:border-gray-700 opacity-90 group-hover:opacity-100 transition-opacity duration-200">
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {addressMarkers.length} adresses • {collectorMarkers.length} collecteurs
                </p>
              </div>
              
              <GoogleMapsComponent 
                className="h-full w-full shadow-inner"
                markers={allMarkers.map((marker: any) => ({
                  id: marker.id,
                  latitude: marker.latitude,
                  longitude: marker.longitude,
                  status: marker.status,
                  collectorName: marker.type === 'collector' ? marker.name : marker.title,
                  address: marker.type === 'collector' ? `Collecteur: ${marker.name}` : marker.address,
                  phone: marker.phone,
                  email: marker.email,
                  notes: marker.notes,
                  type: marker.type,
                  collector_id: marker.collector_id
                }))}
                center={{ 
                  lat: 45.5088, // Montréal center
                  lng: -73.5878
                }}
                zoom={12}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DonorAddressesMap;