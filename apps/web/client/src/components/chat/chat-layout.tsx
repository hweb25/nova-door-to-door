import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useChat } from "@/hooks/use-chat";
import { ChatRoomList } from "./chat-room-list";
import { ChatMessages } from "./chat-messages";
import { ChatInput } from "./chat-input";
import { ChatRoomHeader } from "./chat-room-header";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export function ChatLayout() {
  const { t } = useTranslation();
  const { 
    activeRoomId, 
    setActiveRoom,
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
  } = useChat || (() => ({
    messages: [],
    currentRoom: null,
    rooms: [],
    isConnected: false,
    sendMessage: () => {},
    joinRoom: () => {},
    scrollToBottom: () => {},
    handleFileUpload: () => {},
    createChatRoom: () => {},
    addParticipants: () => {},
    leaveRoom: () => {},
    refreshRooms: () => {},
  }))();

  // Fetch all chat rooms
  const { 
    data: rooms = [],
    isLoading: isLoadingRooms,
    error: roomsError
  } = useQuery({
    queryKey: ["/api/chat/rooms"],
    queryFn: async () => {
      const res = await fetch("/api/chat/rooms");
      if (!res.ok) throw new Error("Failed to fetch rooms");
      return res.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch messages for active room
  const {
    data: roomData,
    isLoading: isLoadingMessages,
    error: messagesError
  } = useQuery({
    queryKey: ["/api/chat/rooms", activeRoomId?.toString()],
    queryFn: async () => {
      if (!activeRoomId) return null;
      const res = await fetch(`/api/chat/rooms/${activeRoomId}`);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
    enabled: !!activeRoomId,
    staleTime: 1000, // Consider data fresh for 1 second
  });

  // Scroll to bottom when messages change
  useEffect(() => {
    if (roomData?.messages?.length) {
      scrollToBottom();
    }
  }, [roomData?.messages, scrollToBottom]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-1 overflow-hidden">
        {/* Room List - Left Sidebar */}
        <div className="w-72 border-r bg-background">
          <div className="p-4 font-semibold text-lg">
            {t("Messages")}
          </div>
          <Separator />
          <div className="overflow-y-auto h-[calc(100%-3.5rem)]">
            {isLoadingRooms ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : roomsError ? (
              <div className="p-4 text-destructive text-sm">
                {t("Error loading conversations")}
              </div>
            ) : (
              <ChatRoomList 
                rooms={rooms} 
                activeRoomId={activeRoomId} 
                onSelectRoom={setActiveRoom}
                onCreateRoom={createChatRoom}
                refreshRooms={refreshRooms}
              />
            )}
          </div>
        </div>

        {/* Chat Area - Right Side */}
        <div className="flex-1 flex flex-col">
          {activeRoomId ? (
            <>
              {/* Room Header */}
              {roomData?.room && (
                <ChatRoomHeader 
                  room={roomData.room} 
                  onAddParticipants={(participants) => addParticipants(activeRoomId, participants)}
                  onLeaveRoom={() => leaveRoom(activeRoomId)}
                />
              )}
              <Separator />
              
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4" ref={messageListRef}>
                {isLoadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : messagesError ? (
                  <div className="p-4 text-destructive text-sm">
                    {t("Error loading messages")}
                  </div>
                ) : roomData?.messages?.length ? (
                  <ChatMessages 
                    messages={roomData.messages} 
                    participants={roomData.room.participants} 
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <p>{t("No messages yet")}</p>
                    <p className="text-sm">{t("Start the conversation by typing a message below")}</p>
                  </div>
                )}
              </div>
              
              {/* Input */}
              <div className="p-4 border-t">
                <ChatInput 
                  value={messageText}
                  onChange={setMessageText}
                  attachment={attachment}
                  onClearAttachment={() => setAttachment(null)}
                  onFileUpload={handleFileUpload}
                  onSend={sendChatMessage}
                  onKeyPress={handleKeyPress}
                />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <Card className="w-96">
                <CardContent className="py-6 text-center">
                  <h3 className="text-lg font-medium mb-2">{t("No conversation selected")}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t("Select a conversation from the sidebar or start a new one")}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}