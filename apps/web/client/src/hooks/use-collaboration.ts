import { useState, useEffect, useCallback, useRef } from 'react';
import { useWebSocket } from './use-websocket';
import { useNotifications } from './use-notifications';

// Types for collaboration features
export type UserStatus = 'online' | 'idle' | 'offline' | 'away';

export interface ActiveUser {
  id: number;
  name: string;
  avatar?: string;
  role?: string;
  status: UserStatus;
  currentPage?: string;
  lastActivity: string;
  location?: { 
    page: string; 
    section?: string; 
  };
}

export interface CollaborationActivity {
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

// Map action verbs to action types
function mapActionToType(action: string): CollaborationActivity['actionType'] {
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
}

export function useCollaboration(currentUserId?: number) {
  const { isConnected, lastMessage, sendMessage, clientId } = useWebSocket();
  const { sendRealtimeNotification } = useNotifications();
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [recentActivities, setRecentActivities] = useState<CollaborationActivity[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  // Use the clientId from WebSocket hook if available, otherwise use provided ID
  const userId = currentUserId || clientId;

  // Process incoming messages
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'collaboration') {
      const payload = lastMessage.payload;
      
      switch (payload.subtype) {
        case 'user_presence':
          // Update all active users
          if (Array.isArray(payload.users)) {
            setActiveUsers(payload.users);
          }
          break;
          
        case 'user_activity':
          // Add new activity to the list
          if (payload.userId && payload.action && payload.resourceType) {
            const newActivity: CollaborationActivity = {
              id: payload.id || `activity-${Date.now()}-${Math.random().toString(36).slice(2)}`,
              userId: payload.userId,
              userName: payload.userName || `User ${payload.userId}`,
              userAvatar: payload.userAvatar,
              action: payload.action,
              actionType: mapActionToType(payload.action),
              resourceType: payload.resourceType,
              resourceId: payload.resourceId,
              resourceName: payload.resourceName,
              timestamp: payload.timestamp || new Date().toISOString(),
              details: payload.details
            };
            
            setRecentActivities(prev => {
              // Add to beginning of array and keep only the last 50 activities
              const newActivities = [newActivity, ...prev];
              return newActivities.slice(0, 50);
            });
            
            // Show notification for other users' activities
            if (payload.userId !== userId) {
              sendRealtimeNotification({
                title: 'New Activity',
                message: `${payload.userName || 'Someone'} ${payload.action} ${payload.resourceType.toLowerCase()}${payload.resourceName ? ` "${payload.resourceName}"` : ''}`,
                type: 'info'
              });
            }
          }
          break;
          
        case 'user_joined':
          // Add new user to active users list
          if (payload.user && !activeUsers.some(u => u.id === payload.user.id)) {
            setActiveUsers(prev => [...prev, payload.user]);
          }
          break;
          
        case 'user_left':
          // Remove user from active users list
          if (payload.userId) {
            setActiveUsers(prev => prev.filter(user => user.id !== payload.userId));
          }
          break;
      }
    }
  }, [lastMessage, userId, sendRealtimeNotification]);

  // Join collaboration when connected
  useEffect(() => {
    if (isConnected && !isInitialized) {
      // Join the collaboration
      sendMessage({
        type: 'collaboration',
        payload: {
          subtype: 'join_collaboration',
          userId: userId,
          name: 'Current User', // In a real app, this would be fetched from auth context
          role: 'Admin', // This would come from user's role
          status: 'online',
          currentPage: window.location.pathname,
          timestamp: new Date().toISOString()
        }
      });
      
      setIsInitialized(true);
    }
  }, [isConnected, isInitialized, userId, sendMessage]);

  // Send presence updates on page navigation
  useEffect(() => {
    if (!isConnected || !isInitialized) return;
    
    // Update current page when the location changes
    const updatePresence = () => {
      sendPresenceUpdate();
    };
    
    // Listen for navigation events
    window.addEventListener('popstate', updatePresence);
    
    // Send initial presence update
    sendPresenceUpdate();
    
    // Set up interval for regular updates
    const interval = setInterval(() => {
      sendPresenceUpdate();
    }, 30000); // Update every 30 seconds
    
    return () => {
      window.removeEventListener('popstate', updatePresence);
      clearInterval(interval);
    };
  }, [isConnected, isInitialized]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (isConnected) {
        // Notify about leaving
        sendMessage({
          type: 'collaboration',
          payload: {
            subtype: 'user_left',
            userId: userId,
            timestamp: new Date().toISOString()
          }
        });
      }
    };
  }, [isConnected, userId, sendMessage]);

  // Send presence update
  const sendPresenceUpdate = useCallback(() => {
    if (!isConnected) return;
    
    sendMessage({
      type: 'collaboration',
      payload: {
        subtype: 'presence_update',
        userId: userId,
        status: 'online',
        currentPage: window.location.pathname,
        timestamp: new Date().toISOString()
      }
    });
  }, [isConnected, userId, sendMessage]);

  // Broadcast an activity
  const broadcastActivity = useCallback((
    action: string,
    resourceType: string,
    resourceId: number | string,
    resourceName?: string,
    details?: Record<string, any>
  ) => {
    if (!isConnected) return false;
    
    sendMessage({
      type: 'collaboration',
      payload: {
        subtype: 'user_activity',
        userId: userId,
        userName: 'Current User', // In a real app, this would be the actual user name
        action,
        resourceType,
        resourceId,
        resourceName,
        details,
        timestamp: new Date().toISOString()
      }
    });
    
    return true;
  }, [isConnected, userId, sendMessage]);

  return {
    isConnected,
    activeUsers,
    recentActivities,
    broadcastActivity,
    sendPresenceUpdate
  };
}