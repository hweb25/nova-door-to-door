import React, { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import GoogleMapsComponent from "@/components/maps/google-maps";

// Demo agent locations across Quebec for map visualization
const demoAgentLocations = [
  {
    id: 101,
    collector_locations: {
      id: 101,
      latitude: "46.8139", // Quebec City
      longitude: "-71.2080",
      status: "collected"
    },
    collector: {
      id: 1,
      user: {
        fullName: "Jean Tremblay"
      }
    }
  },
  {
    id: 102,
    collector_locations: {
      id: 102,
      latitude: "45.5017", // Montreal
      longitude: "-73.5673",
      status: "active"
    },
    collector: {
      id: 2,
      user: {
        fullName: "Marie Dubois"
      }
    }
  },
  {
    id: 103,
    collector_locations: {
      id: 103,
      latitude: "46.2430", // Trois-Rivières
      longitude: "-72.3702",
      status: "absent"
    },
    collector: {
      id: 3,
      user: {
        fullName: "Pierre Gagnon"
      }
    }
  },
  {
    id: 104,
    collector_locations: {
      id: 104,
      latitude: "46.0834", // Drummondville
      longitude: "-72.4874",
      status: "refused"
    },
    collector: {
      id: 4,
      user: {
        fullName: "Sophie Bernard"
      }
    }
  },
  {
    id: 105,
    collector_locations: {
      id: 105,
      latitude: "48.4237", // Saguenay
      longitude: "-71.0582",
      status: "collected"
    },
    collector: {
      id: 5,
      user: {
        fullName: "Marc Lavoie"
      }
    }
  },
  {
    id: 106,
    collector_locations: {
      id: 106,
      latitude: "45.4042", // Sherbrooke
      longitude: "-71.8929",
      status: "active"
    },
    collector: {
      id: 6,
      user: {
        fullName: "Julie Bergeron"
      }
    }
  },
  {
    id: 107,
    collector_locations: {
      id: 107,
      latitude: "47.8227", // Rimouski
      longitude: "-68.5488",
      status: "collected"
    },
    collector: {
      id: 7,
      user: {
        fullName: "Paul Simard"
      }
    }
  },
  {
    id: 108,
    collector_locations: {
      id: 108,
      latitude: "45.3102", // Granby
      longitude: "-72.7288",
      status: "refused"
    },
    collector: {
      id: 8,
      user: {
        fullName: "Isabelle Roy"
      }
    }
  },
];

const MapPreview: React.FC = () => {
  const { data: locationsData = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/collector-locations?recent=true"],
  });

  // Use memoized locations to avoid recalculations, fall back to demo data if empty
  const locations = useMemo(() => {
    const dbLocations = Array.isArray(locationsData) ? locationsData : [];
    return dbLocations.length > 0 ? dbLocations : demoAgentLocations;
  }, [locationsData]);

  const [statusCounts, setStatusCounts] = useState({
    collected: 0,
    refused: 0,
    absent: 0,
  });

  useEffect(() => {
    if (locations && locations.length > 0) {
      const counts = {
        collected: 0,
        refused: 0,
        absent: 0,
      };

      locations.forEach((location: any) => {
        if (location.collector_locations?.status === "collected") counts.collected++;
        if (location.collector_locations?.status === "refused") counts.refused++;
        if (location.collector_locations?.status === "absent") counts.absent++;
      });

      setStatusCounts(counts);
    }
  }, [locations]);

  return (
    <Card className="glass-card overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md hover:shadow-lg transition-all duration-300 mx-auto rounded-xl max-w-[1600px]">
      <CardHeader className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-white/90 to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/90">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Positions des Agents en Direct</h2>
          <Link
            href="/map"
            className="text-sm text-primary hover:text-primary/80 hover:bg-primary/5 px-3 py-1.5 rounded-full transition-all duration-200 flex items-center group"
          >
            Voir la Carte
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4 ml-1 group-hover:translate-x-0.5 transition-transform duration-200" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="h-[450px] relative rounded-2xl overflow-hidden shadow-md border border-gray-100 dark:border-gray-800">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-800/50">
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="animate-spin h-10 w-10 border-4 border-indigo-100 dark:border-indigo-900/40 border-t-indigo-600 dark:border-t-indigo-500 rounded-full"></div>
                <p className="text-gray-500 dark:text-gray-400">Chargement de la carte...</p>
              </div>
            </div>
          ) : (
            <div className="relative h-full w-full group">
              <div className="absolute top-3 right-3 z-10 bg-white/90 dark:bg-gray-800/90 rounded-lg shadow-md px-3 py-2 backdrop-blur-sm border border-gray-100 dark:border-gray-700 opacity-90 group-hover:opacity-100 transition-opacity duration-200">
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{locations.length} agents affichés</p>
              </div>
              
              <GoogleMapsComponent 
                className="h-full w-full shadow-inner"
                markers={locations.slice(0, 8).map((location: any) => ({
                  id: location.collector_locations?.id || Math.random(),
                  latitude: parseFloat(location.collector_locations?.latitude || 0),
                  longitude: parseFloat(location.collector_locations?.longitude || 0),
                  status: (location.collector_locations?.status || 'active') as any,
                  collectorName: location.collector?.user?.fullName || 'Unknown',
                }))}
                center={{ 
                  lat: 46.8139, // Quebec City
                  lng: -71.2080
                }}
                zoom={6}
              />
            </div>
          )}
        </div>
        
        <div className="mt-4 p-3 bg-white/50 dark:bg-gray-800/30 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-wrap justify-around gap-2">
          <div className="flex items-center px-3 py-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700">
            <span className="h-4 w-4 bg-gradient-to-br from-green-400 to-green-600 rounded-full shadow-inner flex-shrink-0"></span>
            <span className="ml-2 text-sm font-medium">Collecté <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-md ml-1 text-xs">{statusCounts.collected}</span></span>
          </div>
          <div className="flex items-center px-3 py-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700">
            <span className="h-4 w-4 bg-gradient-to-br from-red-400 to-red-600 rounded-full shadow-inner flex-shrink-0"></span>
            <span className="ml-2 text-sm font-medium">Refusé <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-md ml-1 text-xs">{statusCounts.refused}</span></span>
          </div>
          <div className="flex items-center px-3 py-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700">
            <span className="h-4 w-4 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full shadow-inner flex-shrink-0"></span>
            <span className="ml-2 text-sm font-medium">Absent <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-md ml-1 text-xs">{statusCounts.absent}</span></span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MapPreview;
