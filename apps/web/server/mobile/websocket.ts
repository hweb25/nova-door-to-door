import WebSocket from 'ws';
import { db } from '../../db';
import { collectorLocations, collectors } from '../../shared/schema';
import { eq } from 'drizzle-orm';

/**
 * WebSocket handler for mobile app real-time features
 * This provides real-time communication between the mobile app and the server
 */
export function setupMobileWebsockets(wss: WebSocket.Server) {
  // Store connected clients by collector ID
  const connectedCollectors = new Map<number, WebSocket[]>();
  
  // Track admin connections for broadcasting
  const adminConnections: WebSocket[] = [];
  
  wss.on('connection', (ws) => {
    let collectorId: number | null = null;
    let isAdmin = false;
    
    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Handle authentication
        if (data.type === 'auth') {
          if (data.role === 'collector' && data.collectorId) {
            collectorId = parseInt(data.collectorId);
            
            // Add this connection to the collector's connections
            if (!connectedCollectors.has(collectorId)) {
              connectedCollectors.set(collectorId, []);
            }
            connectedCollectors.get(collectorId)?.push(ws);
            
            // Confirm authentication
            ws.send(JSON.stringify({
              type: 'auth',
              status: 'authenticated',
              role: 'collector',
              collectorId
            }));
            
            // Notify admins that collector is online
            broadcastToAdmins({
              type: 'collector_status',
              status: 'online',
              collectorId,
              timestamp: new Date().toISOString()
            });
          } 
          else if (data.role === 'admin') {
            isAdmin = true;
            adminConnections.push(ws);
            
            // Confirm authentication
            ws.send(JSON.stringify({
              type: 'auth',
              status: 'authenticated',
              role: 'admin'
            }));
          }
        }
        
        // Handle location updates from collectors
        else if (data.type === 'location' && collectorId) {
          const latitude = parseFloat(data.latitude);
          const longitude = parseFloat(data.longitude);
          const accuracy = data.accuracy ? parseFloat(data.accuracy) : null;
          
          if (isNaN(latitude) || isNaN(longitude)) {
            ws.send(JSON.stringify({
              type: 'error',
              context: 'location',
              message: 'Invalid location data'
            }));
            return;
          }
          
          try {
            // Update collector location in database
            await db.insert(collectorLocations).values({
              collectorId,
              latitude: latitude.toString(),
              longitude: longitude.toString(),
              accuracy: accuracy ? accuracy.toString() : null,
              timestamp: new Date()
            });
            
            // Also update the collector's last known location
            await db.update(collectors)
              .set({
                lastLatitude: latitude.toString(),
                lastLongitude: longitude.toString(),
                lastSeen: new Date()
              })
              .where(eq(collectors.id, collectorId));
            
            // Confirm location update to collector
            ws.send(JSON.stringify({
              type: 'location',
              status: 'updated',
              timestamp: new Date().toISOString()
            }));
            
            // Broadcast location update to admins
            broadcastToAdmins({
              type: 'collector_location',
              collectorId,
              latitude,
              longitude,
              accuracy,
              timestamp: new Date().toISOString()
            });
          } catch (error) {
            console.error('WebSocket location update error:', error);
            ws.send(JSON.stringify({
              type: 'error',
              context: 'location',
              message: 'Failed to update location'
            }));
          }
        }
        
        // Handle donation notifications from collectors
        else if (data.type === 'donation_notification' && collectorId) {
          // Broadcast to admin users
          broadcastToAdmins({
            type: 'donation_notification',
            collectorId,
            donorName: data.donorName,
            amount: data.amount,
            paymentMethod: data.paymentMethod,
            timestamp: new Date().toISOString()
          });
          
          // Confirm receipt to collector
          ws.send(JSON.stringify({
            type: 'donation_notification',
            status: 'received',
            timestamp: new Date().toISOString()
          }));
        }
        
        // Handle proximity alerts (when collector is near a donor)
        else if (data.type === 'proximity_alert' && collectorId) {
          // The mobile app sends this when the collector is within 5 meters of a donor location
          console.log(`Collector ${collectorId} is near donor at ${data.latitude}, ${data.longitude}`);
          
          // Acknowledge the alert
          ws.send(JSON.stringify({
            type: 'proximity_alert',
            status: 'received',
            action: 'start_recording', // Tell the app to start recording the conversation
            timestamp: new Date().toISOString()
          }));
          
          // Notify admins
          broadcastToAdmins({
            type: 'collector_proximity',
            collectorId,
            donorId: data.donorId,
            donorName: data.donorName,
            distance: data.distance,
            timestamp: new Date().toISOString()
          });
        }
        
        // Handle commands from admin to collectors
        else if (data.type === 'admin_command' && isAdmin) {
          const targetCollectorId = data.collectorId;
          if (!targetCollectorId) {
            ws.send(JSON.stringify({
              type: 'error',
              context: 'admin_command',
              message: 'Missing collector ID'
            }));
            return;
          }
          
          // Forward the command to the specified collector
          sendToCollector(targetCollectorId, {
            type: 'admin_command',
            command: data.command,
            params: data.params,
            timestamp: new Date().toISOString()
          });
          
          // Acknowledge the command
          ws.send(JSON.stringify({
            type: 'admin_command',
            status: 'sent',
            collectorId: targetCollectorId,
            timestamp: new Date().toISOString()
          }));
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format',
          timestamp: new Date().toISOString()
        }));
      }
    });
    
    // Handle disconnection
    ws.on('close', () => {
      if (collectorId) {
        const connections = connectedCollectors.get(collectorId) || [];
        const index = connections.indexOf(ws);
        if (index !== -1) {
          connections.splice(index, 1);
        }
        
        if (connections.length === 0) {
          connectedCollectors.delete(collectorId);
          
          // Notify admins that collector is offline
          broadcastToAdmins({
            type: 'collector_status',
            status: 'offline',
            collectorId,
            timestamp: new Date().toISOString()
          });
        }
      }
      
      if (isAdmin) {
        const index = adminConnections.indexOf(ws);
        if (index !== -1) {
          adminConnections.splice(index, 1);
        }
      }
    });
  });
  
  // Utility function to send a message to a specific collector
  function sendToCollector(collectorId: number, message: any) {
    const connections = connectedCollectors.get(collectorId) || [];
    let delivered = false;
    
    connections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
        delivered = true;
      }
    });
    
    return delivered;
  }
  
  // Utility function to broadcast to all admin connections
  function broadcastToAdmins(message: any) {
    adminConnections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    });
  }
  
  // Utility function to broadcast to all collectors
  function broadcastToAllCollectors(message: any) {
    connectedCollectors.forEach((connections) => {
      connections.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(message));
        }
      });
    });
  }
  
  // Return the utility functions for use elsewhere in the application
  return {
    sendToCollector,
    broadcastToAdmins,
    broadcastToAllCollectors,
    getConnectedCollectorIds: () => Array.from(connectedCollectors.keys())
  };
}