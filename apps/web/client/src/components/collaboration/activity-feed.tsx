import { useState, useEffect } from 'react';
import { useWebSocket } from '@/hooks/use-websocket';
import { 
  Activity, Edit, FileText, MessageSquare, UserPlus, Trash2,
  Save, Clock, DollarSign, MapPin, CheckCircle2
} from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';

interface ActivityItem {
  id: string;
  userId: number;
  userName: string;
  userAvatar?: string;
  action: string;
  actionType: 'create' | 'update' | 'delete' | 'assign' | 'complete' | 'comment' | 'other';
  resourceType: string;
  resourceId: number | string;
  resourceName?: string;
  timestamp: string;
  details?: Record<string, any>;
}

export function ActivityFeed({ maxItems = 10, height = '400px', title = 'Activity Feed', showHeader = true }) {
  const { lastMessage } = useWebSocket();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'collaboration' && 
        lastMessage.payload && lastMessage.payload.subtype === 'user_activity') {
      
      // Map the incoming message to our ActivityItem format
      const activity: ActivityItem = {
        id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: lastMessage.payload.userId,
        userName: lastMessage.payload.userName,
        userAvatar: lastMessage.payload.userAvatar,
        action: lastMessage.payload.action,
        actionType: mapActionToType(lastMessage.payload.action),
        resourceType: lastMessage.payload.resource,
        resourceId: lastMessage.payload.resourceId,
        resourceName: lastMessage.payload.resourceName,
        timestamp: lastMessage.payload.timestamp,
        details: lastMessage.payload.details || {}
      };
      
      addActivity(activity);
    }
  }, [lastMessage]);

  const addActivity = (activity: ActivityItem) => {
    setActivities(prev => {
      const newActivities = [activity, ...prev];
      // Limit to maxItems
      return newActivities.slice(0, maxItems);
    });
  };

  const mapActionToType = (action: string): ActivityItem['actionType'] => {
    if (['created', 'added', 'registered', 'inserted'].some(a => action.includes(a))) {
      return 'create';
    }
    if (['updated', 'edited', 'modified', 'changed'].some(a => action.includes(a))) {
      return 'update';
    }
    if (['deleted', 'removed', 'archived'].some(a => action.includes(a))) {
      return 'delete';
    }
    if (['assigned', 'allocated', 'designated'].some(a => action.includes(a))) {
      return 'assign';
    }
    if (['completed', 'finished', 'done'].some(a => action.includes(a))) {
      return 'complete';
    }
    if (['commented', 'replied', 'responded'].some(a => action.includes(a))) {
      return 'comment';
    }
    return 'other';
  };

  const getActionIcon = (actionType: ActivityItem['actionType']) => {
    switch (actionType) {
      case 'create':
        return <UserPlus className="h-4 w-4" />;
      case 'update':
        return <Edit className="h-4 w-4" />;
      case 'delete':
        return <Trash2 className="h-4 w-4" />;
      case 'assign':
        return <MapPin className="h-4 w-4" />;
      case 'complete':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getResourceIcon = (resourceType: string) => {
    switch (resourceType.toLowerCase()) {
      case 'donor':
      case 'collector':
      case 'user':
      case 'applicant':
        return <UserPlus className="h-4 w-4" />;
      case 'donation':
        return <DollarSign className="h-4 w-4" />;
      case 'meeting':
      case 'event':
        return <Clock className="h-4 w-4" />;
      case 'document':
      case 'report':
        return <FileText className="h-4 w-4" />;
      case 'address':
      case 'location':
        return <MapPin className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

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

  // Filter activities if a filter is set
  const filteredActivities = filter
    ? activities.filter(activity => 
        activity.resourceType.toLowerCase() === filter.toLowerCase() ||
        activity.actionType === filter)
    : activities;

  return (
    <Card className="w-full">
      {showHeader && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            <div className="flex items-center space-x-2">
              <Badge 
                variant={filter ? "default" : "outline"} 
                className="cursor-pointer"
                onClick={() => setFilter(null)}
              >
                All
              </Badge>
              <Badge 
                variant={filter === 'create' ? "default" : "outline"} 
                className="cursor-pointer"
                onClick={() => setFilter('create')}
              >
                Created
              </Badge>
              <Badge 
                variant={filter === 'update' ? "default" : "outline"} 
                className="cursor-pointer"
                onClick={() => setFilter('update')}
              >
                Updated
              </Badge>
            </div>
          </div>
          <CardDescription>
            Real-time team activity updates
          </CardDescription>
        </CardHeader>
      )}
      <CardContent>
        <ScrollArea className={`h-[${height}]`}>
          <div className="space-y-4">
            {filteredActivities.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Activity className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>No activities recorded yet</p>
                <p className="text-sm">Activities will appear here as team members work</p>
              </div>
            ) : (
              filteredActivities.map(activity => (
                <div 
                  key={activity.id} 
                  className="flex items-start space-x-3 border-b border-gray-100 dark:border-gray-800 pb-3"
                >
                  <div className="flex-shrink-0 mt-1">
                    <div className={`p-2 rounded-full bg-gray-100 dark:bg-gray-800 
                      ${activity.actionType === 'create' ? 'text-green-500' : ''}
                      ${activity.actionType === 'update' ? 'text-blue-500' : ''}
                      ${activity.actionType === 'delete' ? 'text-red-500' : ''}
                      ${activity.actionType === 'assign' ? 'text-purple-500' : ''}
                      ${activity.actionType === 'complete' ? 'text-green-500' : ''}
                      ${activity.actionType === 'comment' ? 'text-amber-500' : ''}
                    `}>
                      {getActionIcon(activity.actionType)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={activity.userAvatar} alt={activity.userName} />
                          <AvatarFallback>{activity.userName?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{activity.userName}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {formatRelativeTime(activity.timestamp)}
                      </Badge>
                    </div>
                    <p className="text-sm mt-1">
                      <span>{activity.action}</span>
                      {' '}
                      <Badge variant="outline" className="font-normal">
                        <span className="mr-1">{getResourceIcon(activity.resourceType)}</span>
                        {activity.resourceType}
                      </Badge>
                      {activity.resourceName && (
                        <span className="font-medium"> "{activity.resourceName}"</span>
                      )}
                    </p>
                    {activity.details && Object.keys(activity.details).length > 0 && (
                      <div className="mt-1 text-xs p-1 bg-gray-50 dark:bg-gray-800 rounded">
                        {Object.entries(activity.details).map(([key, value]) => (
                          <div key={key} className="grid grid-cols-2 gap-1">
                            <span className="text-gray-500">{key}:</span>
                            <span>{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}