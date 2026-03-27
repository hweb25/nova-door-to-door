import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";

interface OnlineCollector {
  id: number;
  collector_id: number;
  name: string;
  latitude: number;
  longitude: number;
  status: string;
  last_seen: string;
}

const OnlineCollectors: React.FC = () => {
  const { data: rawData, isLoading } = useQuery<OnlineCollector[] | null>({
    queryKey: ['/api/collector-locations'],
    refetchInterval: 15000,
  });
  const onlineCollectors = rawData ?? [];

  // Calculate time since last seen
  const getTimeSince = (timestamp: string) => {
    const now = new Date();
    const lastSeen = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - lastSeen.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "À l'instant";
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes}m`;
    const hours = Math.floor(diffInMinutes / 60);
    return `Il y a ${hours}h`;
  };

  // Get status badge variant
  const getStatusVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'tracking':
      case 'en ligne':
        return 'default'; // Green
      case 'inactive':
      case 'hors ligne':
        return 'secondary'; // Gray
      case 'break':
      case 'pause':
        return 'outline'; // Yellow-ish
      default:
        return 'secondary';
    }
  };

  // Get status color for pulse animation
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'tracking':
      case 'en ligne':
        return 'bg-green-500';
      case 'inactive':
      case 'hors ligne':
        return 'bg-gray-500';
      case 'break':
      case 'pause':
        return 'bg-yellow-500';
      default:
        return 'bg-blue-500';
    }
  };

  if (isLoading) {
    return (
      <Card className="glass-card border border-gray-100 dark:border-gray-800">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Users className="h-4 w-4" />
            Collecteurs en Ligne
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-800 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700" />
                <div className="flex-1 space-y-1">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24" />
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-gray-100">
          <div className="bg-green-100 dark:bg-green-900/30 p-1.5 rounded-full">
            <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
          </div>
          Collecteurs en Ligne
          <Badge variant="outline" className="ml-auto text-xs">
            {onlineCollectors.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {onlineCollectors.length === 0 ? (
          <div className="text-center py-6 text-gray-500 dark:text-gray-400">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucun collecteur en ligne</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {onlineCollectors.map((collector, index) => (
              <motion.div
                key={collector.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 p-2.5 rounded-lg bg-white/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-200"
              >
                <div className="relative">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                      {collector.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  {/* Online status indicator with pulse */}
                  <div className="absolute -bottom-0.5 -right-0.5">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(collector.status)} border-2 border-white dark:border-gray-800`}>
                      <div className={`w-full h-full rounded-full ${getStatusColor(collector.status)} animate-ping`} />
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                      {collector.name || `Collecteur ${collector.collector_id}`}
                    </p>
                    <Badge 
                      variant={getStatusVariant(collector.status)} 
                      className="text-xs ml-2 flex-shrink-0"
                    >
                      {collector.status === 'tracking' ? 'En mission' : collector.status || 'Actif'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>GPS actif</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{getTimeSince(collector.last_seen)}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        
        {onlineCollectors.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Mise à jour automatique
              </span>
              <span>Dernière: {new Date().toLocaleTimeString('fr-CA', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OnlineCollectors;