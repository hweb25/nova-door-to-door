import { useRef, useEffect } from "react";
import { ChatMessage } from "./chat-message";
import { ChatMessage as ChatMessageType, ChatParticipant } from "@/hooks/use-chat";
import { useTranslation } from "react-i18next";

interface ChatMessagesProps {
  messages: ChatMessageType[];
  participants: ChatParticipant[];
}

export function ChatMessages({ messages, participants }: ChatMessagesProps) {
  const { t } = useTranslation();
  const endRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (!messages.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <p>{t("No messages yet")}</p>
        <p className="text-sm">{t("Start the conversation by typing a message below")}</p>
      </div>
    );
  }

  // Group messages by date
  const messagesByDate = messages.reduce<Record<string, ChatMessageType[]>>((acc, message) => {
    const date = new Date(message.createdAt).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(message);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {Object.entries(messagesByDate).map(([date, dateMessages]) => (
        <div key={date}>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-2 text-xs text-muted-foreground">
                {date === new Date().toLocaleDateString() ? t("Today") : date}
              </span>
            </div>
          </div>
          
          <div className="space-y-2">
            {dateMessages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}