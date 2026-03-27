import { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './use-websocket';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { toast } from './use-toast';

export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'assignment' | 'message' | 'system' | 'update';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string; // ISO timestamp
  read: boolean;
  actionLink?: string;
  actionText?: string;
  metadata?: Record<string, any>;
}

export function useNotifications(userId?: number) {
  const queryClient = useQueryClient();
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const [realtimeNotifications, setRealtimeNotifications] = useState<Notification[]>([]);

  // Get stored notifications
  const { 
    data: storedNotifications = [], 
    isLoading, 
    isError 
  } = useQuery<Notification[]>({
    queryKey: userId ? ['/api/notifications/user', userId] : [],
    queryFn: async () => {
      if (!userId) return [];
      const response = await apiRequest('GET', `/api/notifications/user/${userId}`);
      return await response.json();
    },
    enabled: !!userId,
  });

  // Get unread notifications count
  const { 
    data: unreadCount = 0
  } = useQuery<number>({
    queryKey: userId ? ['/api/users', userId, 'notifications/unread-count'] : [],
    queryFn: async () => {
      if (!userId) return 0;
      const response = await apiRequest('GET', `/api/users/${userId}/notifications/unread-count`);
      const data = await response.json();
      return data?.count || 0;
    },
    enabled: !!userId,
  });

  // Handle real-time notifications
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'notification') {
      const notification = lastMessage.payload;
      
      // Add to real-time notifications state
      setRealtimeNotifications(prev => {
        // Check if notification already exists
        const exists = prev.some(n => 
          // Check by server ID if available, otherwise by client-generated ID
          (notification.serverId && n.id === notification.serverId) || 
          (n.id === notification.id)
        );
        
        if (exists) return prev;
        
        // Create new notification object with correct structure
        const newNotification: Notification = {
          id: notification.serverId || notification.id,
          title: notification.title,
          message: notification.message,
          type: notification.type as NotificationType,
          createdAt: notification.createdAt,
          read: notification.isRead || false,
          actionLink: notification.actionLink,
          actionText: notification.actionText,
          metadata: notification.metadata
        };
        
        // Show toast for the new notification
        toast({
          title: newNotification.title,
          description: newNotification.message,
          variant: newNotification.type === 'error' ? 'destructive' : 'default'
        });
        
        // Add to state
        return [newNotification, ...prev];
      });
      
      // Invalidate queries to refresh stored notifications
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ['/api/notifications/user', userId] });
        queryClient.invalidateQueries({ queryKey: ['/api/users', userId, 'notifications/unread-count'] });
      }
    }
  }, [lastMessage, userId, queryClient]);

  // All notifications (both stored and real-time)
  const allNotifications = [
    ...realtimeNotifications,
    ...storedNotifications.filter(stored => 
      !realtimeNotifications.some(realtime => realtime.id === stored.id)
    )
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Mark a notification as read
  const markAsRead = useCallback(async (id: number) => {
    if (!userId) return;
    
    try {
      await apiRequest('PUT', `/api/notifications/${id}/read`);
      
      // Update local state
      setRealtimeNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/user', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', userId, 'notifications/unread-count'] });
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toast({
        title: "Error",
        description: "Failed to mark notification as read",
        variant: "destructive"
      });
    }
  }, [userId, queryClient]);

  // Delete a notification
  const deleteNotification = useCallback(async (id: number) => {
    if (!userId) return;
    
    try {
      await apiRequest('DELETE', `/api/notifications/${id}`);
      
      // Update local state
      setRealtimeNotifications(prev => prev.filter(n => n.id !== id));
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/user', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', userId, 'notifications/unread-count'] });
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast({
        title: "Error",
        description: "Failed to delete notification",
        variant: "destructive"
      });
    }
  }, [userId, queryClient]);

  // Send a notification to specific recipients
  const sendNotification = useCallback(async ({
    title,
    message,
    type = 'info',
    recipientIds,
    recipientType = 'individual',
    actionLink,
    actionText,
    metadata
  }: {
    title: string;
    message: string;
    type?: NotificationType;
    recipientIds?: number[];
    recipientType?: 'individual' | 'all' | 'active';
    actionLink?: string;
    actionText?: string;
    metadata?: Record<string, any>;
  }) => {
    try {
      const response = await apiRequest('POST', '/api/notifications', {
        title,
        message,
        type,
        recipientIds,
        recipientType,
        actionLink,
        actionText,
        metadata
      });
      
      return response;
    } catch (error) {
      console.error('Failed to send notification:', error);
      toast({
        title: "Error",
        description: "Failed to send notification",
        variant: "destructive"
      });
      throw error;
    }
  }, []);

  // Broadcast a notification to all collectors
  const broadcastNotification = useCallback(async ({
    title,
    message,
    type = 'info'
  }: {
    title: string;
    message: string;
    type?: NotificationType;
  }) => {
    try {
      const response = await apiRequest('POST', '/api/notifications/broadcast', {
        title,
        message,
        type
      });
      
      return response;
    } catch (error) {
      console.error('Failed to broadcast notification:', error);
      toast({
        title: "Error",
        description: "Failed to broadcast notification",
        variant: "destructive"
      });
      throw error;
    }
  }, []);

  // Send real-time notification via WebSocket (doesn't persist to DB)
  const sendRealtimeNotification = useCallback((notification: {
    title: string;
    message: string;
    type?: NotificationType;
    recipientId?: number;
    actionLink?: string;
    actionText?: string;
    metadata?: Record<string, any>;
  }) => {
    if (!isConnected) {
      console.error('WebSocket not connected, cannot send real-time notification');
      return false;
    }
    
    const wsMessage = {
      type: 'notification',
      payload: {
        id: `realtime-${Date.now()}`,
        title: notification.title,
        message: notification.message,
        type: notification.type || 'info',
        createdAt: new Date().toISOString(),
        isRead: false,
        recipientId: notification.recipientId,
        actionLink: notification.actionLink,
        actionText: notification.actionText,
        metadata: notification.metadata
      }
    };
    
    return sendMessage(wsMessage);
  }, [isConnected, sendMessage]);

  return {
    notifications: allNotifications,
    unreadCount,
    isLoading,
    isError,
    isConnected,
    markAsRead,
    deleteNotification,
    sendNotification,
    broadcastNotification,
    sendRealtimeNotification
  };
}