import { useState, useEffect, useRef, useCallback } from 'react';

export type WebSocketMessage = {
  type: string;
  payload: any;
};

// Generate a unique client ID to prevent conflicts between different instances
function generateClientId(): number {
  // Generate a random number between 10000-99999 to ensure it's unique and different from default 1
  return Math.floor(Math.random() * 90000) + 10000;
}

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const clientIdRef = useRef<number>(generateClientId());
  const maxReconnectAttempts = 5;
  const baseReconnectDelay = 1500; // Increased base delay
  const maxReconnectDelay = 10000; // Maximum reconnect delay

  // Expose client ID for components to use
  const [clientId, setClientId] = useState<number>(clientIdRef.current);

  // Calculate exponential backoff delay
  const getReconnectDelay = useCallback(() => {
    const attempt = Math.min(reconnectAttemptsRef.current, 10); // Cap at 10
    const delay = Math.min(
      maxReconnectDelay,
      baseReconnectDelay * Math.pow(1.3, attempt) // Reduced exponent
    );
    return delay;
  }, []);

  // Connect to WebSocket
  const connect = useCallback(() => {
    try {
      // Clean up any existing connection
      if (socketRef.current) {
        socketRef.current.close();
      }

      // Clear any pending reconnect timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      // Determine the WebSocket URL based on the current protocol
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      const socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        reconnectAttemptsRef.current = 0; // Reset reconnect attempts on successful connection

        // Send client ID initialization message with a small delay
        setTimeout(() => {
          if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            try {
              socketRef.current.send(JSON.stringify({
                type: 'init',
                payload: {
                  clientId: clientIdRef.current
                }
              }));
              console.log(`Initialized WebSocket with client ID: ${clientIdRef.current}`);
            } catch (error) {
              console.error('Failed to send initialization message:', error);
            }
          }
        }, 100); // 100ms delay
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as WebSocketMessage;
          setLastMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      socket.onclose = (event) => {
        console.log('WebSocket disconnected', event.code, event.reason);
        setIsConnected(false);

        // Attempt to reconnect only if it wasn't a clean close
        if (event.code !== 1000) {
          if (reconnectAttemptsRef.current < maxReconnectAttempts) {
            reconnectAttemptsRef.current += 1;
            const delay = getReconnectDelay();
            console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})...`);

            reconnectTimeoutRef.current = setTimeout(() => {
              connect();
            }, delay);
          } else {
            console.error('Max reconnection attempts reached');
          }
        }
      };

      socketRef.current = socket;
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      setIsConnected(false);
    }
  }, [getReconnectDelay]);

  // Send a message through the WebSocket
  const sendMessage = useCallback((message: WebSocketMessage): boolean => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      try {
        // If the message is related to collaboration, inject the unique client ID
        if (message.type === 'collaboration' && 
            message.payload && 
            message.payload.userId === 1) {
          // Replace the default ID with our generated unique ID
          message.payload.userId = clientIdRef.current;
        }

        socketRef.current.send(JSON.stringify(message));
        return true;
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
        return false;
      }
    }
    return false;
  }, []);

  // Connect on component mount
  useEffect(() => {
    const connectWebSocket = async () => {
      try {
        connect();
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
      }
    };

    connectWebSocket();

    // Clean up on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.close(1000, 'Component unmounting'); // Clean close
        socketRef.current = null;
      }

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [connect]);

  // Reconnect when the window regains focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !isConnected) {
        connect();
      }
    };

    // Reconnect when online again
    const handleOnline = () => {
      if (!isConnected) {
        connect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, [connect, isConnected]);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    clientId: clientIdRef.current,
  };
}