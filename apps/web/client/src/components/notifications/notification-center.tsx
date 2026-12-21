import { useState } from 'react';
import { useNotifications, NotificationType } from '@/hooks/use-notifications';
import { Check, Filter, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface NotificationCenterProps {
  userId: number;
}

export function NotificationCenter({ userId }: NotificationCenterProps) {
  const { 
    notifications, 
    unreadCount, 
    isLoading,
    markAsRead, 
    deleteNotification 
  } = useNotifications(userId);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<NotificationType[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    // Filter by search term
    const matchesSearch = searchTerm === '' || 
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filter by type
    const matchesType = selectedTypes.length === 0 || 
      selectedTypes.includes(notification.type as NotificationType);
    
    // Filter by read status
    const matchesReadStatus = activeTab === 'all' || 
      (activeTab === 'unread' && !notification.read);
    
    return matchesSearch && matchesType && matchesReadStatus;
  });

  // Format notification creation date
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'PPpp'); // e.g., "Mar 24, 2023, 2:15 PM"
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };

  // Get badge color based on notification type
  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'success':
        return 'success';
      case 'warning':
        return 'warning';
      case 'error':
        return 'destructive';
      case 'info':
        return 'default';
      case 'system':
        return 'secondary';
      case 'update':
        return 'outline';
      case 'assignment':
        return 'secondary'; 
      case 'message':
        return 'default';
      default:
        return 'default';
    }
  };

  // Mark all visible notifications as read
  const markAllAsRead = () => {
    filteredNotifications
      .filter(notification => !notification.read)
      .forEach(notification => markAsRead(notification.id));
  };

  // Delete all visible notifications
  const deleteAllVisible = () => {
    if (confirm('Are you sure you want to delete all visible notifications?')) {
      filteredNotifications.forEach(notification => deleteNotification(notification.id));
    }
  };

  // Toggle notification type filter
  const toggleTypeFilter = (type: NotificationType) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedTypes([]);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between">
          <Skeleton className="h-10 w-[200px]" />
          <div className="flex space-x-2">
            <Skeleton className="h-10 w-[100px]" />
            <Skeleton className="h-10 w-[100px]" />
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  const allNotificationTypes: NotificationType[] = [
    'info', 'success', 'warning', 'error', 'system', 'update', 'assignment', 'message'
  ];

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>Notifications</CardTitle>
          <div className="flex items-center gap-2">
            {filteredNotifications.some(n => !n.read) && (
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
              >
                <Check className="mr-2 h-4 w-4" />
                Mark all as read
              </Button>
            )}
            {filteredNotifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={deleteAllVisible}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete all
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="all"
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as 'all' | 'unread')}
          className="w-full"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">
                Unread
                {(unreadCount as number) > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1"
                  >
                    {unreadCount as number}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search notifications..."
                className="max-w-[300px]"
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Filter by type</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {allNotificationTypes.map((type) => (
                    <DropdownMenuCheckboxItem
                      key={type}
                      checked={selectedTypes.includes(type)}
                      onCheckedChange={() => toggleTypeFilter(type)}
                    >
                      <Badge
                        variant={getBadgeVariant(type) as any}
                        className="mr-2 px-1 text-[10px]"
                      >
                        {type}
                      </Badge>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </DropdownMenuCheckboxItem>
                  ))}
                  <DropdownMenuSeparator />
                  <div className="flex justify-end px-2 py-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="h-8 px-2 text-xs"
                    >
                      <X className="mr-1 h-3 w-3" />
                      Clear filters
                    </Button>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          <TabsContent value="all" className="mt-4">
            <NotificationsList 
              notifications={filteredNotifications} 
              markAsRead={markAsRead} 
              deleteNotification={deleteNotification} 
              formatDate={formatDate}
              getBadgeVariant={getBadgeVariant}
            />
          </TabsContent>
          
          <TabsContent value="unread" className="mt-4">
            <NotificationsList 
              notifications={filteredNotifications} 
              markAsRead={markAsRead} 
              deleteNotification={deleteNotification} 
              formatDate={formatDate}
              getBadgeVariant={getBadgeVariant}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// Helper component to render the notifications list
function NotificationsList({ 
  notifications, 
  markAsRead, 
  deleteNotification,
  formatDate,
  getBadgeVariant
}: { 
  notifications: any[]; 
  markAsRead: (id: number) => void; 
  deleteNotification: (id: number) => void;
  formatDate: (date: string) => string;
  getBadgeVariant: (type: string) => string;
}) {
  if (notifications.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-md border border-dashed">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="text-7xl text-muted-foreground">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="80" 
              height="80" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="mx-auto mb-4 text-[#6E6E6E]"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold">No notifications</h3>
          <p className="text-sm text-muted-foreground">You don't have any notifications yet</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[500px]">
      <div className="grid gap-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={cn(
              "flex flex-col rounded-md border p-4 transition-colors",
              !notification.read && "bg-muted/40"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center">
                  <Badge
                    variant={getBadgeVariant(notification.type) as any}
                    className="mr-2 px-2 py-0.5"
                  >
                    {notification.type}
                  </Badge>
                  <h4 className="font-semibold">{notification.title}</h4>
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatDate(notification.createdAt)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!notification.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markAsRead(notification.id)}
                  >
                    <Check className="mr-1 h-4 w-4" />
                    Mark as read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteNotification(notification.id)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-1 h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>
            <div className="mt-2 text-sm">
              {notification.message}
            </div>
            {notification.actionLink && notification.actionText && (
              <Button
                variant="link"
                size="sm"
                className="mt-2 w-fit p-0 text-sm"
                asChild
              >
                <a 
                  href={notification.actionLink} 
                  onClick={() => markAsRead(notification.id)}
                >
                  {notification.actionText}
                </a>
              </Button>
            )}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}