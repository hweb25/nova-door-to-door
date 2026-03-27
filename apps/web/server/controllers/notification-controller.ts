import { Request, Response } from 'express';
import { storage } from '../storage';
import * as schema from '@shared/schema';
import { z } from 'zod';

// Type for the WebSocket handler
type MobileWsHandler = {
  sendToCollector: (collectorId: number, message: any) => boolean;
  broadcastToAdmins: (message: any) => void;
  broadcastToAllCollectors: (message: any) => void;
  getConnectedCollectorIds: () => number[];
};

// Global reference to the WebSocket handler
let mobileWsHandler: MobileWsHandler | null = null;

// Set the WebSocket handler
export function setMobileWsHandler(handler: MobileWsHandler) {
  mobileWsHandler = handler;
}

// Notification schema for validation
const createNotificationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  message: z.string().min(1, 'Message is required').max(500),
  type: z.enum(['info', 'success', 'warning', 'error', 'assignment', 'message', 'system', 'update']),
  recipientIds: z.array(z.number()).optional(),
  recipientType: z.enum(['individual', 'all', 'active']).default('individual'),
  actionLink: z.string().optional(),
  actionText: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

/**
 * Controller for handling notifications
 */
export const notificationController = {
  /**
   * Send a notification to specified recipients
   */
  async sendNotification(req: Request, res: Response) {
    try {
      // Validate request body
      const validatedData = createNotificationSchema.parse(req.body);
      
      // Check if WebSocket handler is available
      if (!mobileWsHandler) {
        return res.status(503).json({ error: 'Notification service unavailable' });
      }
      
      const { title, message, type, recipientIds, recipientType, actionLink, actionText, metadata } = validatedData;
      
      // Determine recipients based on recipientType
      let recipients: number[] = [];
      
      if (recipientType === 'all') {
        // All collectors
        const collectors = await storage.getAllCollectors();
        recipients = collectors.map(c => c.id);
      } 
      else if (recipientType === 'active') {
        // Only active/online collectors
        recipients = mobileWsHandler.getConnectedCollectorIds();
      }
      else if (recipientType === 'individual' && recipientIds?.length) {
        // Specific collectors
        recipients = recipientIds;
      }
      
      if (recipients.length === 0) {
        return res.status(400).json({ error: 'No recipients specified' });
      }
      
      // Create the notification in the database for each recipient
      const createdNotifications = [];
      
      for (const recipientId of recipients) {
        const notification = await storage.createNotification({
          userId: recipientId,
          title,
          message,
          type,
          createdAt: new Date(),
          read: false,
          actionLink,
          actionText,
          metadata: metadata ? JSON.stringify(metadata) : null,
        });
        
        createdNotifications.push(notification);
        
        // Send notification via WebSocket if collector is online
        mobileWsHandler.sendToCollector(recipientId, {
          type: 'notification',
          payload: {
            id: notification.id,
            serverId: notification.id,
            title: notification.title,
            message: notification.message,
            type: notification.type,
            createdAt: notification.createdAt.toISOString(),
            isRead: false,
            actionLink: notification.actionLink,
            actionText: notification.actionText,
            metadata: metadata,
          }
        });
      }
      
      return res.status(201).json({
        message: `Sent ${createdNotifications.length} notifications`,
        notifications: createdNotifications,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      
      console.error('Error sending notifications:', error);
      return res.status(500).json({ error: 'Failed to send notifications' });
    }
  },
  
  /**
   * Get notifications for a user
   */
  async getUserNotifications(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }
      
      const notifications = await storage.getUserNotifications(userId);
      
      return res.json(notifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  },
  
  /**
   * Mark a notification as read
   */
  async markNotificationAsRead(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid notification ID' });
      }
      
      await storage.markNotificationAsRead(id);
      
      return res.json({ success: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  },
  
  /**
   * Broadcast a notification to all connected collectors
   */
  async broadcastNotification(req: Request, res: Response) {
    try {
      // Validate request body
      const { title, message, type } = createNotificationSchema.omit({
        recipientIds: true,
        recipientType: true,
      }).parse(req.body);
      
      // Check if WebSocket handler is available
      if (!mobileWsHandler) {
        return res.status(503).json({ error: 'Notification service unavailable' });
      }
      
      // Get all collectors
      const collectors = await storage.getAllCollectors();
      const createdNotifications = [];
      
      // Create notifications in database
      for (const collector of collectors) {
        const notification = await storage.createNotification({
          userId: collector.id,
          title,
          message,
          type,
          createdAt: new Date(),
          read: false,
        });
        
        createdNotifications.push(notification);
      }
      
      // Broadcast to all collectors
      mobileWsHandler.broadcastToAllCollectors({
        type: 'notification',
        payload: {
          id: `broadcast-${Date.now()}`,
          title,
          message,
          type,
          createdAt: new Date().toISOString(),
          isRead: false,
        }
      });
      
      return res.status(201).json({
        message: `Broadcast notification to ${collectors.length} collectors`,
        created: createdNotifications.length,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      
      console.error('Error broadcasting notification:', error);
      return res.status(500).json({ error: 'Failed to broadcast notification' });
    }
  },
  
  /**
   * Delete a notification
   */
  async deleteNotification(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid notification ID' });
      }
      
      await storage.deleteNotification(id);
      
      return res.json({ success: true });
    } catch (error) {
      console.error('Error deleting notification:', error);
      return res.status(500).json({ error: 'Failed to delete notification' });
    }
  },
};