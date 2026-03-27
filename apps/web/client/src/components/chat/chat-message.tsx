import { useAuth } from "@/hooks/use-auth";
import { ChatMessage as ChatMessageType } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Paperclip, FileIcon, ImageIcon } from "lucide-react";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const { user } = useAuth();
  const isCurrentUser = message.senderId === user?.id;
  
  // Format timestamp to human-readable time
  const formattedTime = new Date(message.createdAt).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  
  // Get user initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };
  
  // Render attachment based on type
  const renderAttachment = () => {
    if (!message.attachmentUrl) return null;
    
    if (message.attachmentType?.startsWith('image/')) {
      return (
        <div className="mt-2 max-w-[300px]">
          <img 
            src={message.attachmentUrl} 
            alt="Image attachment" 
            className="rounded-md border max-h-[200px] object-cover"
          />
        </div>
      );
    }
    
    return (
      <div className="mt-2 flex items-center gap-2 p-2 bg-muted rounded-md text-sm">
        <FileIcon className="h-4 w-4" />
        <span className="truncate">Attachment</span>
      </div>
    );
  };
  
  // For system messages (e.g. "User joined the chat")
  if (message.type === 'system') {
    return (
      <div className="py-2">
        <div className="text-xs text-center text-muted-foreground bg-muted rounded-full px-3 py-1 inline-block">
          {message.content}
        </div>
      </div>
    );
  }
  
  return (
    <div className={cn(
      "flex items-start gap-2 py-2",
      isCurrentUser && "flex-row-reverse"
    )}>
      <Avatar className="h-8 w-8">
        <AvatarImage src={message.sender?.avatar} alt={message.sender?.name || "User"} />
        <AvatarFallback>
          {message.sender?.name ? getInitials(message.sender.name) : "U"}
        </AvatarFallback>
      </Avatar>
      
      <div className={cn(
        "max-w-[70%] flex flex-col",
        isCurrentUser && "items-end"
      )}>
        <div className="flex items-baseline gap-2">
          {!isCurrentUser && (
            <span className="font-medium text-sm">{message.sender?.name || "User"}</span>
          )}
          <span className="text-xs text-muted-foreground">{formattedTime}</span>
        </div>
        
        <div className={cn(
          "mt-1 p-3 rounded-lg",
          isCurrentUser 
            ? "bg-primary text-primary-foreground rounded-tr-none" 
            : "bg-muted rounded-tl-none"
        )}>
          {message.content}
          {renderAttachment()}
        </div>
        
        {message.isEdited && (
          <span className="text-xs text-muted-foreground mt-1">Modifié</span>
        )}
      </div>
    </div>
  );
}