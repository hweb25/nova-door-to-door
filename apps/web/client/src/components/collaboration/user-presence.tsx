import { useState, useEffect } from 'react';
import { useWebSocket } from '@/hooks/use-websocket';
import { Users, User, MapPin, Clock } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';

interface UserPresence {
  id: number;
  name: string;
  avatar?: string;
  role?: string;
  status: 'online' | 'idle' | 'offline' | 'away';
  currentPage?: string;
  lastActivity: string;
  location?: { page: string; section?: string; };
}

interface UserPresenceProps {
  compact?: boolean;
  maxDisplayUsers?: number;
  showHeader?: boolean;
  title?: string;
  height?: string;
}

export function UserPresence({ 
  compact = false,
  maxDisplayUsers = 10,
  showHeader = true,
  title = 'Team Members Online',
  height = 'auto'
}: UserPresenceProps) {
  const { lastMessage, sendMessage, isConnected, clientId } = useWebSocket();
  const [userPresences, setUserPresences] = useState<UserPresence[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'collaboration') {
      const payload = lastMessage.payload;

      if (payload.subtype === 'user_presence') {
        // Update for all users
        setUserPresences(payload.users);
      } else if (payload.subtype === 'presence_update') {
        // Single user update
        updateUserPresence(payload);
      } else if (payload.subtype === 'user_joined') {
        // New user joined
        addUserPresence(payload.user);
      } else if (payload.subtype === 'user_left') {
        // User left
        removeUserPresence(payload.userId);
      }
    }
  }, [lastMessage]);

  // Send own presence update on component mount and at intervals
  useEffect(() => {
    if (isConnected) {
      // Simulate initial users for demonstration - utilisons des IDs très élevés pour éviter les conflits
      setUserPresences([
        {
          id: 5001,
          name: "Mounir Boualam",
          role: "Admin",
          status: "online",
          currentPage: "/dashboard",
          lastActivity: new Date().toISOString(),
          location: { page: "Dashboard", section: "Overview" }
        },
        {
          id: 5002,
          name: "James Wilson",
          role: "Supervisor",
          status: "online",
          currentPage: "/collectors",
          lastActivity: new Date().toISOString(),
          location: { page: "Collectors", section: "List" }
        },
        {
          id: 5003,
          name: "Emily Rodriguez",
          role: "Recruiter",
          status: "idle",
          currentPage: "/recruitment",
          lastActivity: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
          location: { page: "Recruitment", section: "Applicants" }
        }
      ]);
    }
  }, [isConnected]);

  const updateUserPresence = (update: any) => {
    setUserPresences(prev => {
      const index = prev.findIndex(u => u.id === update.userId);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          status: update.status,
          currentPage: update.currentPage,
          lastActivity: update.timestamp,
          location: update.location
        };
        return updated;
      }
      return prev;
    });
  };

  const addUserPresence = (user: UserPresence) => {
    setUserPresences(prev => {
      // Don't add if already in the list
      if (prev.some(u => u.id === user.id)) {
        return prev;
      }
      return [...prev, user];
    });
  };

  const removeUserPresence = (userId: number) => {
    setUserPresences(prev => prev.filter(u => u.id !== userId));
  };

  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'online':
        return <div className="h-2.5 w-2.5 rounded-full bg-green-500"></div>;
      case 'idle':
        return <div className="h-2.5 w-2.5 rounded-full bg-yellow-500"></div>;
      case 'away':
        return <div className="h-2.5 w-2.5 rounded-full bg-orange-500"></div>;
      case 'offline':
      default:
        return <div className="h-2.5 w-2.5 rounded-full bg-gray-300"></div>;
    }
  };

  const formatRelativeTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.round(diffMs / 1000);
    
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  const getRoleBadgeVariant = (role: string = '') => {
    const roleMap: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
      'Admin': 'destructive',
      'Administrator': 'destructive',
      'Supervisor': 'secondary',
      'Manager': 'secondary',
      'Recruiter': 'secondary',
      'Collector': 'outline',
      'Agent': 'outline',
      'Accountant': 'default',
    };
    
    return roleMap[role] || 'default';
  };

  // Display users, either all or limited based on compact mode
  const displayUsers = expanded ? userPresences : userPresences.slice(0, maxDisplayUsers);

  // Compact view rendering
  if (compact) {
    return (
      <div className="user-presence-compact flex flex-wrap items-center gap-1">
        {displayUsers.map(user => (
          <TooltipProvider key={user.id}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative inline-block">
                  <Avatar className="h-8 w-8 border-2 border-white dark:border-gray-800">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="absolute -bottom-0.5 -right-0.5">
                    {getStatusIndicator(user.status)}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="space-y-1">
                  <p className="font-medium">{user.name}</p>
                  {user.role && <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>}
                  <p className="text-xs flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {user.location?.page || user.currentPage || 'Unknown location'}
                  </p>
                  <p className="text-xs flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Active {formatRelativeTime(user.lastActivity)}
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
        
        {userPresences.length > maxDisplayUsers && !expanded && (
          <Badge 
            variant="outline" 
            className="cursor-pointer h-8 w-8 rounded-full flex items-center justify-center"
            onClick={() => setExpanded(true)}
          >
            +{userPresences.length - maxDisplayUsers}
          </Badge>
        )}
      </div>
    );
  }

  // Full card view rendering
  return (
    <Card className="w-full">
      {showHeader && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center">
              <Users className="h-5 w-5 mr-2" />
              {title} ({userPresences.length})
            </CardTitle>
            {userPresences.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Collapse" : "Expand"}
              </Button>
            )}
          </div>
          <CardDescription>
            See who's currently working on the platform
          </CardDescription>
        </CardHeader>
      )}
      <CardContent>
        <ScrollArea className={height !== 'auto' ? `h-[${height}]` : undefined}>
          <div className="space-y-3">
            {userPresences.length === 0 ? (
              <div className="text-center text-gray-500 py-6">
                <User className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>No team members online</p>
              </div>
            ) : (
              displayUsers.map(user => (
                <div 
                  key={user.id} 
                  className="flex items-center justify-between rounded-md bg-gray-50 dark:bg-gray-800 p-2"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar>
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="absolute bottom-0 right-0">
                        {getStatusIndicator(user.status)}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium">{user.name}</h3>
                        {user.role && (
                          <Badge variant={getRoleBadgeVariant(user.role)}>
                            {user.role}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs flex items-center space-x-3 text-gray-500">
                        <p className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {user.location?.page || user.currentPage || 'Unknown'}
                          {user.location?.section && ` > ${user.location.section}`}
                        </p>
                        <p className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatRelativeTime(user.lastActivity)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Badge variant={
                    user.status === 'online' ? 'default' : 
                    user.status === 'idle' ? 'secondary' : 
                    'outline'
                  }>
                    {user.status}
                  </Badge>
                </div>
              ))
            )}
            
            {!expanded && userPresences.length > maxDisplayUsers && (
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => setExpanded(true)}
              >
                Show {userPresences.length - maxDisplayUsers} more team members
              </Button>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}