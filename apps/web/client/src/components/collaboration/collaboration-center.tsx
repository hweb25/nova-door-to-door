import { useState, useEffect } from 'react';
import { useWebSocket } from '@/hooks/use-websocket';
import { useNotifications } from '@/hooks/use-notifications';
import { Bell, Users, Activity, Zap, UserPlus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ActiveUser {
  id: number;
  name: string;
  avatar?: string;
  lastActivity: string;
  status: 'online' | 'idle' | 'offline';
  currentPage?: string;
  action?: string;
}

interface CollaborationActivity {
  id: string;
  userId: number;
  userName: string;
  userAvatar?: string;
  action: string;
  resource: string;
  resourceId: string | number;
  resourceName?: string;
  timestamp: string;
}

export function CollaborationCenter() {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { sendRealtimeNotification } = useNotifications();
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [recentActivities, setRecentActivities] = useState<CollaborationActivity[]>([]);
  const [expandedActivities, setExpandedActivities] = useState(false);
  const [expandedUsers, setExpandedUsers] = useState(false);

  // Mock user ID for demonstration
  const currentUserId = 2001;

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'collaboration') {
      handleCollaborationMessage(lastMessage.payload);
    }
  }, [lastMessage]);

  // Send heartbeat/presence update every 30 seconds
  useEffect(() => {
    if (!isConnected) return;

    // Send initial presence
    sendPresenceUpdate();

    const interval = setInterval(() => {
      sendPresenceUpdate();
    }, 30000);

    return () => clearInterval(interval);
  }, [isConnected]);

  // Handle collaboration messages
  const handleCollaborationMessage = (payload: any) => {
    switch (payload.subtype) {
      case 'user_presence':
        updateUserPresence(payload.users);
        break;
      case 'user_activity':
        addUserActivity(payload);
        break;
      case 'user_joined':
        addUserToActiveList(payload.user);
        break;
      case 'user_left':
        removeUserFromActiveList(payload.userId);
        break;
    }
  };

  const updateUserPresence = (users: ActiveUser[]) => {
    setActiveUsers(users);
  };

  const addUserActivity = (activity: CollaborationActivity) => {
    setRecentActivities(prev => {
      // Add to beginning of array and keep only the last 50 activities
      const newActivities = [activity, ...prev];
      return newActivities.slice(0, 50);
    });

    // If this is another user's activity, show a notification
    if (activity.userId !== currentUserId) {
      sendRealtimeNotification({
        title: 'New Activity',
        message: `${activity.userName} ${activity.action} ${activity.resource} "${activity.resourceName}"`,
        type: 'info',
        actionLink: `/resource/${activity.resource}/${activity.resourceId}`,
        actionText: 'View'
      });
    }
  };

  const addUserToActiveList = (user: ActiveUser) => {
    setActiveUsers(prev => {
      if (!prev.find(u => u.id === user.id)) {
        return [...prev, user];
      }
      return prev;
    });
  };

  const removeUserFromActiveList = (userId: number) => {
    setActiveUsers(prev => prev.filter(user => user.id !== userId));
  };

  // Send a presence update to the server
  const sendPresenceUpdate = () => {
    // Get current page from window location
    const currentPage = window.location.pathname;
    sendMessage({
      type: 'collaboration',
      payload: {
        subtype: 'presence_update',
        userId: currentUserId,
        status: 'online',
        currentPage,
        timestamp: new Date().toISOString()
      }
    });
  };

  // Send an activity notification
  const broadcastActivity = (action: string, resource: string, resourceId: string | number, resourceName?: string) => {
    sendMessage({
      type: 'collaboration',
      payload: {
        subtype: 'user_activity',
        userId: currentUserId,
        userName: 'Current User', // In a real app, this would be the actual user name
        action,
        resource,
        resourceId,
        resourceName,
        timestamp: new Date().toISOString()
      }
    });
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <div className="h-2 w-2 rounded-full bg-green-500" />;
      case 'idle':
        return <div className="h-2 w-2 rounded-full bg-yellow-500" />;
      case 'offline':
        return <div className="h-2 w-2 rounded-full bg-gray-300" />;
      default:
        return <div className="h-2 w-2 rounded-full bg-gray-300" />;
    }
  };

  // Format timestamp to relative time
  const formatRelativeTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.round(diffMs / 1000);
    const diffMin = Math.round(diffSec / 60);
    const diffHr = Math.round(diffMin / 60);

    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="collaboration-center space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Team Collaboration</CardTitle>
            <Badge variant={isConnected ? "outline" : "destructive"} className="px-2 py-1">
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </div>
          <CardDescription>
            Real-time updates on team activities and presence
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Active users section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-md font-medium flex items-center">
                  <Users className="h-4 w-4 mr-2" />
                  Active Team Members ({activeUsers.length})
                </h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setExpandedUsers(!expandedUsers)}
                >
                  {expandedUsers ? "Collapse" : "Expand"}
                </Button>
              </div>
              <div className="active-users flex flex-wrap gap-2 mb-4">
                {activeUsers.length === 0 ? (
                  <p className="text-sm text-gray-500">No team members are currently active</p>
                ) : (
                  expandedUsers ? (
                    <div className="w-full space-y-2">
                      {activeUsers.map(user => (
                        <div key={user.id} className="flex items-center justify-between bg-gray-50 dark:bg-white/70 p-2 rounded-md">
                          <div className="flex items-center space-x-2">
                            <div className="relative">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={user.avatar} alt={user.name} />
                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="absolute bottom-0 right-0">
                                {getStatusIcon(user.status)}
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium">{user.name}</p>
                              <p className="text-xs text-gray-500">{user.currentPage}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {formatRelativeTime(user.lastActivity)}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    activeUsers.slice(0, 5).map(user => (
                      <TooltipProvider key={user.id}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="relative">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={user.avatar} alt={user.name} />
                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="absolute bottom-0 right-0">
                                {getStatusIcon(user.status)}
                              </div>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs">{user.currentPage}</p>
                            <p className="text-xs text-gray-500">Last activity: {formatRelativeTime(user.lastActivity)}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))
                  )
                )}
                {!expandedUsers && activeUsers.length > 5 && (
                  <Badge 
                    variant="outline" 
                    className="cursor-pointer" 
                    onClick={() => setExpandedUsers(true)}
                  >
                    +{activeUsers.length - 5} more
                  </Badge>
                )}
              </div>
            </div>

            {/* Recent activities section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-md font-medium flex items-center">
                  <Activity className="h-4 w-4 mr-2" />
                  Recent Team Activities
                </h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setExpandedActivities(!expandedActivities)}
                >
                  {expandedActivities ? "Collapse" : "Expand"}
                </Button>
              </div>
              <div className="recent-activities space-y-2">
                {recentActivities.length === 0 ? (
                  <p className="text-sm text-gray-500">No recent activities</p>
                ) : (
                  (expandedActivities ? recentActivities : recentActivities.slice(0, 3)).map(activity => (
                    <div 
                      key={activity.id} 
                      className="bg-gray-50 dark:bg-white/70 p-2 rounded-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={activity.userAvatar} alt={activity.userName} />
                            <AvatarFallback>{activity.userName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm">
                            <span className="font-medium">{activity.userName}</span>
                            {' '}{activity.action}{' '}
                            <span className="italic">{activity.resource}</span>
                            {activity.resourceName && ` "${activity.resourceName}"`}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {formatRelativeTime(activity.timestamp)}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
                {!expandedActivities && recentActivities.length > 3 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full text-center" 
                    onClick={() => setExpandedActivities(true)}
                  >
                    View {recentActivities.length - 3} more activities
                  </Button>
                )}
              </div>
            </div>

            {/* Demo actions buttons for testing */}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-medium mb-2">Demo Actions</h3>
              <div className="flex flex-wrap gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => broadcastActivity("created", "donor", 1, "John Doe")}
                >
                  <UserPlus className="h-4 w-4 mr-1" />
                  Add Donor
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => broadcastActivity("updated", "donation", 2, "CAD 500 from Smith Corp")}
                >
                  <Zap className="h-4 w-4 mr-1" />
                  Process Donation
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => broadcastActivity("scheduled", "meeting", 3, "Weekly Review")}
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Schedule Meeting
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}