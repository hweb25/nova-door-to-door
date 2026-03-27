import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Paperclip, 
  Send, 
  X, 
  Image as ImageIcon,
  File,
  Smile,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  attachment: { url: string; type: string } | null;
  onClearAttachment: () => void;
  onFileUpload: (file: File) => void;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
}

export function ChatInput({
  value,
  onChange,
  attachment,
  onClearAttachment,
  onFileUpload,
  onSend,
  onKeyPress,
}: ChatInputProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  
  // Get attachment icon based on mime type
  const getAttachmentIcon = () => {
    if (attachment?.type.startsWith("image/")) {
      return <ImageIcon className="h-4 w-4" />;
    }
    return <File className="h-4 w-4" />;
  };
  
  // Get attachment name
  const getAttachmentName = () => {
    // Extract filename from URL if possible
    const url = attachment?.url || "";
    const parts = url.split("/");
    const filename = parts[parts.length - 1];
    
    if (filename && !filename.startsWith("blob:")) {
      return filename;
    }
    
    return attachment?.type.startsWith("image/") 
      ? t("Image attachment") 
      : t("File attachment");
  };
  
  return (
    <div className="space-y-2">
      {/* Attachment preview */}
      {attachment && (
        <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
          {getAttachmentIcon()}
          <span className="text-sm truncate flex-1">{getAttachmentName()}</span>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6" 
            onClick={onClearAttachment}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      
      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("Type a message...")}
            className="min-h-[60px] resize-none pr-10"
            onKeyDown={onKeyPress}
          />
          
          {/* Emoji button - placeholder for future emoji picker */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute right-2 bottom-2 h-6 w-6 text-muted-foreground hover:text-foreground"
          >
            <Smile className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex flex-col gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="shrink-0"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="h-4 w-4" />
                  <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left">
                {t("Attach file")}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="default" 
                  size="icon" 
                  className="shrink-0"
                  onClick={onSend}
                  disabled={!value.trim() && !attachment}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left">
                {t("Send message")}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
      
      <div className="text-xs text-muted-foreground">
        {t("Press Enter to send, Shift+Enter for new line")}
      </div>
    </div>
  );
}