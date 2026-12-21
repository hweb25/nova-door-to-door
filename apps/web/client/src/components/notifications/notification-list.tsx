import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Bell, 
  Clock, 
  CheckCheck, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  XCircle, 
  Users, 
  Send,
  Megaphone
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Mock for current user ID - in a real app, this would come from auth context
const CURRENT_USER_ID = 1;

const NotificationList: React.FC = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  
  // New notification form state
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [notificationType, setNotificationType] = useState<string>("info");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: [`/api/users/${CURRENT_USER_ID}/notifications`],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/users"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      return apiRequest("PATCH", `/api/notifications/${notificationId}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${CURRENT_USER_ID}/notifications`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${CURRENT_USER_ID}/notifications/unread-count`] });
    },
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async ({ userIds, title, message, type }: any) => {
      return apiRequest("POST", "/api/notifications/bulk", {
        userIds,
        title,
        message,
        type,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${CURRENT_USER_ID}/notifications`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${CURRENT_USER_ID}/notifications/unread-count`] });
      handleCloseCreateDialog();
    },
  });

  const handleMarkAsRead = (notificationId: number) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleCloseCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setTitle("");
    setMessage("");
    setNotificationType("info");
    setSelectedUsers([]);
  };

  const handleSendNotification = () => {
    if (!title || !message || selectedUsers.length === 0) return;
    
    sendNotificationMutation.mutate({
      userIds: selectedUsers,
      title,
      message,
      type: notificationType,
    });
  };

  const handleSelectAllUsers = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(users?.map((user: any) => user.id) || []);
    } else {
      setSelectedUsers([]);
    }
  };

  const toggleUserSelection = (userId: number) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const filteredNotifications = filter === "unread" 
    ? notifications?.filter((n: any) => !n.read)
    : notifications;

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />;
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-amber-500" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <>
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-xl font-semibold">Notification Center</CardTitle>
              <CardDescription>Manage and send notifications to team members</CardDescription>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Megaphone className="h-4 w-4 mr-2" />
              Send Notification
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="notifications" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            
            <TabsContent value="notifications">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium flex items-center">
                  <Bell className="h-4 w-4 mr-2" />
                  Notifications
                </h3>
                <Select value={filter} onValueChange={(value) => setFilter(value as "all" | "unread")}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="unread">Unread</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                {isLoading ? (
                  <div className="text-center py-8 text-gray-500">Loading notifications...</div>
                ) : filteredNotifications?.length > 0 ? (
                  filteredNotifications.map((notification: any) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 rounded-lg border ${notification.read ? 'bg-gray-50' : 'bg-white border-gray-200'}`}
                    >
                      <div className="flex items-start">
                        <div className="mr-3 mt-0.5">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <h4 className="font-medium">{notification.title}</h4>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-500 flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatDate(notification.createdAt)}
                              </span>
                              <Badge className="capitalize">{notification.type}</Badge>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                          {!notification.read && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="mt-2 h-8" 
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              <CheckCheck className="h-4 w-4 mr-1" />
                              Mark as read
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Bell className="h-12 w-12 mx-auto mb-3 text-[#6E6E6E]" />
                    <p className="text-lg font-medium">No notifications</p>
                    <p className="text-sm">{filter === "unread" ? "You've read all notifications" : "You don't have any notifications yet"}</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="history">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Notification History
                </h3>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-lg text-center">
                <p className="text-gray-500">Notification history and analytics will be available soon.</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Create Notification Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Send Notification</DialogTitle>
            <DialogDescription>
              Create and send a notification to selected collectors and team members
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="notification-title">Title</Label>
              <Input
                id="notification-title"
                placeholder="Notification title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notification-message">Message</Label>
              <Textarea
                id="notification-message"
                placeholder="Notification message"
                className="min-h-[100px]"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notification-type">Type</Label>
              <Select value={notificationType} onValueChange={setNotificationType}>
                <SelectTrigger id="notification-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">Information</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Recipients</Label>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="select-all"
                    checked={users?.length === selectedUsers.length}
                    onCheckedChange={handleSelectAllUsers}
                  />
                  <Label htmlFor="select-all" className="text-xs">Select All</Label>
                </div>
              </div>
              
              <div className="border rounded-md p-3 max-h-[200px] overflow-y-auto">
                {users?.length > 0 ? (
                  <div className="space-y-3">
                    {users.map((user: any) => (
                      <div key={user.id} className="flex items-center">
                        <Checkbox 
                          id={`user-${user.id}`}
                          checked={selectedUsers.includes(user.id)}
                          onCheckedChange={() => toggleUserSelection(user.id)}
                        />
                        <Label htmlFor={`user-${user.id}`} className="ml-2 flex items-center cursor-pointer">
                          <img 
                            src={user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'User')}&background=random`} 
                            alt={user.fullName} 
                            className="w-6 h-6 rounded-full mr-2"
                          />
                          <span>{user.fullName}</span>
                          <Badge className="ml-2 capitalize">{user.role}</Badge>
                        </Label>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    <Users className="h-8 w-8 mx-auto mb-2 text-[#6E6E6E]" />
                    <p>No users available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseCreateDialog}>Cancel</Button>
            <Button 
              onClick={handleSendNotification}
              disabled={!title || !message || selectedUsers.length === 0 || sendNotificationMutation.isPending}
              className="gap-1"
            >
              <Send className="h-4 w-4" />
              {sendNotificationMutation.isPending ? "Sending..." : "Send Notification"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NotificationList;
