import { useState, useRef, useCallback, useEffect } from "react";
import { useWebSocket } from "./use-websocket";
import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";
import { queryClient } from "@/lib/queryClient";

export interface ChatParticipant {
  id: number;
  username: string;
  fullName?: string;
  profileImage?: string;
  role: string;
  online?: boolean;
}

export interface ChatMessage {
  id: number;
  roomId: number;
  senderId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  isEdited?: boolean;
  type?: string;
  attachmentUrl?: string;
  attachmentType?: string;
  sender?: {
    id: number;
    name: string;
    avatar?: string;
  };
}

export interface ChatRoom {
  id: number;
  name: string;
  description?: string;
  type: string;
  createdAt: string;
  updatedAt: string;
  creatorId: number;
  lastMessageAt?: string;
  participants: ChatParticipant[];
  unreadCount?: number;
  userRole?: string;
  lastMessage?: ChatMessage;
  creator?: {
    id: number;
    fullName?: string;
    username: string;
  };
}

export function useChat() {
  const { socket, connected, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeRoomId, setActiveRoomId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState<{ url: string; type: string } | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  // Mark messages as read when active room changes
  useEffect(() => {
    if (activeRoomId && connected) {
      sendMessage({
        type: "chat",
        action: "markAsRead",
        roomId: activeRoomId,
      });
      
      // Invalidate room queries to update unread count
      queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
    }
  }, [activeRoomId, connected, sendMessage]);

  // Handle received messages from WebSocket
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (event: MessageEvent) => {
      const data = JSON.parse(event.data);
      
      if (data.type === "chat") {
        if (data.action === "newMessage" && data.roomId === activeRoomId) {
          // Update the room's messages
          queryClient.invalidateQueries({ 
            queryKey: ["/api/chat/rooms", activeRoomId?.toString()]
          });
          
          // If not our message, mark as read
          if (data.senderId !== user?.id) {
            sendMessage({
              type: "chat",
              action: "markAsRead",
              roomId: activeRoomId,
            });
          }
        } else if (data.action === "newMessage") {
          // Message in a different room, update rooms list
          queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
          
          // Show notification
          if (data.senderId !== user?.id) {
            toast({
              title: `New message from ${data.senderName}`,
              description: data.preview,
              variant: "default",
              action: {
                label: "View",
                onClick: () => setActiveRoomId(data.roomId)
              }
            });
          }
        } else if (
          data.action === "roomUpdated" || 
          data.action === "participantAdded" ||
          data.action === "participantLeft"
        ) {
          // Room updated, refresh rooms list and room data
          queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
          
          if (activeRoomId === data.roomId) {
            queryClient.invalidateQueries({ 
              queryKey: ["/api/chat/rooms", activeRoomId?.toString()]
            });
          }
        }
      }
    };

    socket.addEventListener("message", handleMessage);

    return () => {
      socket.removeEventListener("message", handleMessage);
    };
  }, [socket, activeRoomId, user?.id, toast, sendMessage]);

  // Scroll to bottom of message list
  const scrollToBottom = useCallback(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, []);

  // Handle sending chat message
  const sendChatMessage = useCallback(() => {
    if (!activeRoomId || (!messageText.trim() && !attachment)) return;

    sendMessage({
      type: "chat",
      action: "sendMessage",
      roomId: activeRoomId,
      content: messageText.trim(),
      attachmentUrl: attachment?.url,
      attachmentType: attachment?.type,
    });

    setMessageText("");
    setAttachment(null);
    
    // No need to manually update queries here as the WebSocket handler will do it
  }, [activeRoomId, messageText, attachment, sendMessage]);

  // Handle key press (enter to send, shift+enter for new line)
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    },
    [sendChatMessage]
  );

  // Handle file upload
  const handleFileUpload = useCallback(
    async (file: File) => {
      try {
        // Create form data
        const formData = new FormData();
        formData.append("file", file);

        // Upload file
        const response = await fetch("/api/chat/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Failed to upload file");
        }

        const data = await response.json();
        setAttachment({
          url: data.url,
          type: file.type,
        });
      } catch (error) {
        console.error("Error uploading file:", error);
        toast({
          title: "Upload Failed",
          description: "Could not upload the file. Please try again.",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  // Create a new chat room
  const createChatRoom = useCallback(
    async (name: string, type: string, participantIds: number[]) => {
      try {
        const response = await fetch("/api/chat/rooms", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            type,
            participantIds,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create room");
        }

        const newRoom = await response.json();
        queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
        setActiveRoomId(newRoom.id);
        
        return newRoom;
      } catch (error) {
        console.error("Error creating room:", error);
        toast({
          title: "Creation Failed",
          description: "Could not create the room. Please try again.",
          variant: "destructive",
        });
        throw error;
      }
    },
    [toast]
  );

  // Add participants to room
  const addParticipants = useCallback(
    async (roomId: number, participantIds: number[]) => {
      try {
        const response = await fetch(`/api/chat/rooms/${roomId}/participants`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            participantIds,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to add participants");
        }

        queryClient.invalidateQueries({ 
          queryKey: ["/api/chat/rooms", roomId.toString()]
        });
        
        return await response.json();
      } catch (error) {
        console.error("Error adding participants:", error);
        toast({
          title: "Failed to Add Participants",
          description: "Could not add the selected participants. Please try again.",
          variant: "destructive",
        });
        throw error;
      }
    },
    [toast]
  );

  // Leave room
  const leaveRoom = useCallback(
    async (roomId: number) => {
      try {
        const response = await fetch(`/api/chat/rooms/${roomId}/leave`, {
          method: "POST",
        });

        if (!response.ok) {
          throw new Error("Failed to leave room");
        }

        queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
        
        if (activeRoomId === roomId) {
          setActiveRoomId(null);
        }
        
        return await response.json();
      } catch (error) {
        console.error("Error leaving room:", error);
        toast({
          title: "Failed to Leave Room",
          description: "Could not leave the room. Please try again.",
          variant: "destructive",
        });
        throw error;
      }
    },
    [activeRoomId, toast]
  );

  // Refresh rooms (for use with event handlers)
  const refreshRooms = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
  }, []);

  return {
    activeRoomId,
    setActiveRoom: setActiveRoomId,
    messageText,
    setMessageText,
    attachment,
    setAttachment,
    messageListRef,
    sendChatMessage,
    handleKeyPress,
    scrollToBottom,
    handleFileUpload,
    createChatRoom,
    addParticipants,
    leaveRoom,
    refreshRooms,
  };
}