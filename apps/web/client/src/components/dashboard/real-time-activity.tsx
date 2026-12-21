import React, { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
// import { useWebSocket } from "@/hooks/use-websocket";
import { 
  Activity, 
  BarChart2, 
  Clock, 
  DollarSign, 
  Users, 
  ArrowRight, 
  Check, 
  X, 
  AlertCircle 
} from "lucide-react";
import { format } from "date-fns";

interface ActivityEvent {
  id: string;
  type: 'donation' | 'agent_login' | 'agent_logout' | 'donation_goal_reached' | 'agent_location';
  timestamp: Date;
  data: {
    amount?: number;
    agent?: {
      id: number;
      name: string;
      image?: string;
    };
    donor?: {
      name: string;
    };
    location?: {
      address: string;
      latitude: number;
      longitude: number;
    };
    status?: string;
  };
}

const RealTimeActivityMonitor: React.FC = () => {
  const { t } = useTranslation();
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([]);
  const [stats, setStats] = useState({
    donationsLastHour: 0,
    totalActiveAgents: 0,
    conversionRate: 0,
  });
  const activityRef = useRef<HTMLDivElement>(null);
  // const { clientId, isConnected, sendMessage, lastMessage } = useWebSocket();
  const clientId = 1;
  const isConnected = false;
  const sendMessage = () => {};
  const lastMessage = null;

  // Fetch initial data
  const { data: donationsData } = useQuery({
    queryKey: ["/api/donations?limit=5"],
  });

  // Initialize with recent donations from API
  useEffect(() => {
    if (donationsData && Array.isArray(donationsData)) {
      const events: ActivityEvent[] = donationsData.slice(0, 5).map((donation: any) => ({
        id: `donation-${donation.id}`,
        type: 'donation',
        timestamp: donation.createdAt ? new Date(donation.createdAt) : new Date(),
        data: {
          amount: parseFloat(donation.amount),
          agent: {
            id: donation.collector?.id,
            name: donation.collector?.user?.fullName || 'Unknown Agent',
            image: donation.collector?.user?.profileImage,
          },
          donor: {
            name: donation.donorName || 'Anonymous Donor',
          },
          status: donation.status,
        }
      }));

      setActivityEvents(events);
    }
  }, [donationsData]);

  // Subscribe to real-time events
  useEffect(() => {
    if (isConnected && clientId) {
      // Subscribe to donation updates
      sendMessage({
        type: 'subscribe',
        payload: {
          channel: 'donations',
          clientId
        }
      });

      // Subscribe to agent activity
      sendMessage({
        type: 'subscribe',
        payload: {
          channel: 'agents',
          clientId
        }
      });
    }

    return () => {
      if (clientId) {
        // Unsubscribe when component unmounts
        sendMessage({
          type: 'unsubscribe',
          payload: {
            channels: ['donations', 'agents'],
            clientId
          }
        });
      }
    };
  }, [isConnected, clientId, sendMessage]);

  // Handle incoming real-time updates
  useEffect(() => {
    if (lastMessage) {
      try {
        const message = typeof lastMessage === 'string' 
          ? JSON.parse(lastMessage) 
          : lastMessage;

        if (message.type === 'donation') {
          // Add new donation to activity feed
          const newEvent: ActivityEvent = {
            id: `donation-${Date.now()}`,
            type: 'donation',
            timestamp: new Date(),
            data: {
              amount: parseFloat(message.data.amount),
              agent: {
                id: message.data.collectorId,
                name: message.data.collectorName || 'Unknown Agent',
              },
              donor: {
                name: message.data.donorName || 'Anonymous Donor',
              },
              status: message.data.status,
            }
          };

          setActivityEvents(prev => [newEvent, ...prev].slice(0, 15));

          // Update stats
          setStats(prev => ({
            ...prev,
            donationsLastHour: prev.donationsLastHour + 1
          }));
        }

        else if (message.type === 'agent_status') {
          // Add agent login/logout to activity feed
          const newEvent: ActivityEvent = {
            id: `agent-${Date.now()}`,
            type: message.data.status === 'online' ? 'agent_login' : 'agent_logout',
            timestamp: new Date(),
            data: {
              agent: {
                id: message.data.agentId,
                name: message.data.agentName || 'Unknown Agent',
                image: message.data.agentImage,
              },
              status: message.data.status,
            }
          };

          setActivityEvents(prev => [newEvent, ...prev].slice(0, 15));

          // Update active agents count
          const change = message.data.status === 'online' ? 1 : -1;
          setStats(prev => ({
            ...prev,
            totalActiveAgents: Math.max(0, prev.totalActiveAgents + change)
          }));
        }

        else if (message.type === 'agent_location') {
          // Add agent location update to activity feed
          const newEvent: ActivityEvent = {
            id: `location-${Date.now()}`,
            type: 'agent_location',
            timestamp: new Date(),
            data: {
              agent: {
                id: message.data.agentId,
                name: message.data.agentName || 'Unknown Agent',
              },
              location: {
                address: message.data.address || 'Unknown Location',
                latitude: message.data.latitude,
                longitude: message.data.longitude,
              },
              status: message.data.status,
            }
          };

          setActivityEvents(prev => [newEvent, ...prev].slice(0, 15));
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    }
  }, [lastMessage]);

  // Auto-scroll to most recent event
  useEffect(() => {
    if (activityRef.current) {
      activityRef.current.scrollTop = 0;
    }
  }, [activityEvents]);

  // For demo purposes, simulate real-time updates if WebSocket is not connected
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (!isConnected) {
      // If WebSocket is not connected, simulate real-time updates for demo purposes
      interval = setInterval(() => {
        const eventTypes = ['donation', 'agent_login', 'agent_logout', 'agent_location'];
        const randomType = eventTypes[Math.floor(Math.random() * eventTypes.length)] as ActivityEvent['type'];

        const agents = [
          { id: 1, name: 'Jean Tremblay', image: '/uploads/profileImage-1746460069769-484299408.jpeg' },
          { id: 2, name: 'Marie Dubois', image: '/uploads/profileImage-1746457187323-368368215.jpeg' },
          { id: 3, name: 'Pierre Gagnon', image: '/uploads/profileImage-1746412596534-309083731.jpg' },
          { id: 4, name: 'Sophie Bernard', image: '/uploads/profileImage-1746458407482-248349147.png' },
        ];

        const randomAgent = agents[Math.floor(Math.random() * agents.length)];

        const newEvent: ActivityEvent = {
          id: `sim-${Date.now()}`,
          type: randomType,
          timestamp: new Date(),
          data: {
            amount: randomType === 'donation' ? Math.floor(Math.random() * 1000) + 50 : undefined,
            agent: {
              id: randomAgent.id,
              name: randomAgent.name,
              image: randomAgent.image,
            },
            donor: randomType === 'donation' ? {
              name: ['Pierre Lalonde', 'Marie Côté', 'Jean Paradis', 'Sophie Tremblay'][Math.floor(Math.random() * 4)],
            } : undefined,
            status: randomType === 'donation' 
              ? ['completed', 'pending'][Math.floor(Math.random() * 2)]
              : randomType === 'agent_login' ? 'online' : 'offline',
            location: randomType === 'agent_location' ? {
              address: ['123 Rue Saint-Catherine, Montréal', '456 Boulevard René-Lévesque, Québec', '789 Avenue du Mont-Royal, Laval'][Math.floor(Math.random() * 3)],
              latitude: 45.5 + (Math.random() * 0.5),
              longitude: -73.6 + (Math.random() * 0.5),
            } : undefined,
          }
        };

        setActivityEvents(prev => [newEvent, ...prev].slice(0, 15));

        // Update stats
        if (randomType === 'donation') {
          setStats(prev => ({
            ...prev,
            donationsLastHour: prev.donationsLastHour + 1
          }));
        } else if (randomType === 'agent_login') {
          setStats(prev => ({
            ...prev, 
            totalActiveAgents: prev.totalActiveAgents + 1
          }));
        } else if (randomType === 'agent_logout') {
          setStats(prev => ({
            ...prev,
            totalActiveAgents: Math.max(0, prev.totalActiveAgents - 1)
          }));
        }
      }, 8000); // Simulate an update every 8 seconds
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isConnected, sendMessage]);

  // Format timestamp to readable string
  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return `Il y a ${diffInSeconds}s`;
    } else if (diffInSeconds < 3600) {
      return `Il y a ${Math.floor(diffInSeconds / 60)}m`;
    } else if (diffInSeconds < 86400) {
      return `Il y a ${Math.floor(diffInSeconds / 3600)}h`;
    } else {
      return format(date, 'MMM d, h:mm a');
    }
  };

  // Render event based on type
  const renderEvent = (event: ActivityEvent) => {
    switch (event.type) {
      case 'donation':
        return (
          <div key={event.id} className="flex items-start space-x-3 p-3 bg-gradient-to-r from-white/80 to-white/30 dark:from-gray-800/80 dark:to-gray-800/30 rounded-lg border border-green-100 dark:border-green-900/20 hover:shadow-md transition-all duration-200">
            <div className="h-9 w-9 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-700 flex-shrink-0">
              <DollarSign className="h-5 w-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <p className="font-medium text-gray-900 dark:text-[#262626] truncate">
                  {event.data.donor?.name}
                </p>
                <Badge 
                  variant="outline" 
                  className={`ml-2 ${
                    event.data.status === 'completed' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-700 border-green-200 dark:border-green-800' 
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-700 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {event.data.status === 'completed' ? 'Complété' : 'En attente'}
                </Badge>
              </div>

              <div className="flex items-center text-sm">
                <span className="text-gray-500 dark:text-gray-400">Don de </span>
                <span className="font-semibold mx-1 text-gray-900 dark:text-[#262626]">${event.data.amount?.toLocaleString()}</span>
                <ArrowRight className="h-3 w-3 mx-1 text-gray-400" />
                <span className="text-primary truncate">{event.data.agent?.name}</span>
              </div>

              <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3 mr-1" />
                {formatTimestamp(event.timestamp)}
              </div>
            </div>
          </div>
        );

      case 'agent_login':
      case 'agent_logout':
        const isLogin = event.type === 'agent_login';
        return (
          <div key={event.id} className="flex items-start space-x-3 p-3 bg-gradient-to-r from-white/80 to-white/30 dark:from-gray-800/80 dark:to-gray-800/30 rounded-lg border border-gray-100 dark:border-gray-700/20 hover:shadow-md transition-all duration-200">
            <div className={`h-9 w-9 rounded-full ${isLogin ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-700' : 'bg-gray-100 dark:bg-white/70 text-gray-600 dark:text-gray-400'} flex items-center justify-center flex-shrink-0`}>
              <Users className="h-5 w-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <div className="flex items-center">
                  {event.data.agent?.image ? (
                    <img 
                      src={event.data.agent.image} 
                      alt={event.data.agent?.name} 
                      className="h-5 w-5 rounded-full mr-2"
                    />
                  ) : (
                    <div className="h-5 w-5 rounded-full bg-gray-200 dark:bg-gray-700 mr-2" />
                  )}
                  <p className="font-medium text-gray-900 dark:text-[#262626] truncate">
                    {event.data.agent?.name}
                  </p>
                </div>

                <Badge 
                  variant="outline" 
                  className={`ml-2 ${
                    isLogin 
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-700 border-blue-200 dark:border-blue-800' 
                      : 'bg-gray-100 text-gray-700 dark:bg-white/70 dark:text-[#6E6E6E] border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {isLogin ? 'En ligne' : 'Hors ligne'}
                </Badge>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {isLogin ? 'Connecté' : 'Déconnecté'}
              </p>

              <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3 mr-1" />
                {formatTimestamp(event.timestamp)}
              </div>
            </div>
          </div>
        );

      case 'agent_location':
        return (
          <div key={event.id} className="flex items-start space-x-3 p-3 bg-gradient-to-r from-white/80 to-white/30 dark:from-gray-800/80 dark:to-gray-800/30 rounded-lg border border-purple-100 dark:border-purple-900/20 hover:shadow-md transition-all duration-200">
            <div className="h-9 w-9 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-700 flex items-center justify-center flex-shrink-0">
              <Activity className="h-5 w-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <p className="font-medium text-gray-900 dark:text-[#262626] truncate">
                  {event.data.agent?.name}
                </p>

                <Badge 
                  variant="outline" 
                  className={`ml-2 ${
                    event.data.status === 'collected' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-700 border-green-200 dark:border-green-800' 
                      : event.data.status === 'refused'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-700 border-red-200 dark:border-red-800'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-700 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {event.data.status ? event.data.status.charAt(0).toUpperCase() + event.data.status.slice(1) : 'Updated'}
                </Badge>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                Localisation : {event.data.location?.address || 'Inconnue'}
              </p>

              <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3 mr-1" />
                {formatTimestamp(event.timestamp)}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Add this function to check for valid timestamp
  const formatTime = (timestamp: string) => {
    try {
      if (!timestamp) return '--:--';
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) {
        return '--:--';
      }
      return format(date, 'HH:mm:ss');
    } catch (error) {
      console.error('Error formatting time:', error);
      return '--:--';
    }
  };

  return (
    <Card className="glass-card overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300">
      <CardHeader className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-white/90 to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/90">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mr-3">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-[#262626]">Activité en Temps Réel</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {isConnected ? 
                  <span className="flex items-center">
                    <span className="h-2 w-2 rounded-full bg-green-500 mr-1 animate-pulse"></span>
                    Mises à jour en direct
                  </span> : 
                  <span className="flex items-center">
                    <span className="h-2 w-2 rounded-full bg-amber-500 mr-1"></span>
                    Mises à jour simulées (WebSocket déconnecté)
                  </span>
                }
              </p>
            </div>
          </div>

          <div className="flex space-x-2 sm:space-x-4">
            <div className="flex items-center rounded-full bg-white dark:bg-white/70 px-3 py-1.5 shadow-sm border border-gray-100 dark:border-gray-700">
              <DollarSign className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-xs font-semibold">{stats.donationsLastHour} dons</span>
            </div>

            <div className="flex items-center rounded-full bg-white dark:bg-white/70 px-3 py-1.5 shadow-sm border border-gray-100 dark:border-gray-700">
              <Users className="h-4 w-4 text-blue-500 mr-1" />
              <span className="text-xs font-semibold">{stats.totalActiveAgents} agents actifs</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="relative">
          {/* Status summary bar */}
          <div className="flex items-center justify-between px-5 py-3 bg-white/60 dark:bg-white/70 border-b border-gray-100 dark:border-gray-800 backdrop-blur-sm">
            <div className="flex items-center">
              <BarChart2 className="h-4 w-4 text-primary mr-2" />
              <span className="text-sm font-medium">Fil d'activité</span>
            </div>

            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs px-2 py-1 h-auto"
              onClick={() => {
                // Reset WebSocket connection
                if (clientId) {
                  sendMessage({
                    type: 'init',
                    payload: { clientId }
                  });
                }
              }}
            >
              Actualiser
            </Button>
          </div>

          {/* Activity feed */}
          <div 
            ref={activityRef}
            className="max-h-[400px] overflow-y-auto p-3 space-y-2 custom-scrollbar"
          >
            {activityEvents.length > 0 ? (
              activityEvents.map(event => renderEvent(event))
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-gray-500 dark:text-gray-400">
                <AlertCircle className="h-12 w-12 mb-2 text-[#6E6E6E] dark:text-gray-600" />
                <p className="text-sm">Aucune activité récente</p>
              </div>
            )}
          </div>

          {/* Connection status indicator */}
          <div className="border-t border-gray-100 dark:border-gray-800 bg-white/70 dark:bg-white/70 backdrop-blur-sm px-4 py-2.5 flex justify-between items-center">
            <div className="flex items-center">
              <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-amber-500'} mr-2 ${isConnected ? 'animate-pulse' : ''}`}></div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {isConnected ? 'Connecté au flux en temps réel' : 'Données en cache'}
              </span>
            </div>

            <Button 
              variant="link" 
              size="sm" 
              className="text-xs px-0 py-0 h-auto"
              onClick={() => {
                // Clear all events for a fresh start
                setActivityEvents([]);
                setStats({
                  donationsLastHour: 0,
                  totalActiveAgents: 0,
                  conversionRate: 0,
                });
              }}
            >
              Tout effacer
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RealTimeActivityMonitor;