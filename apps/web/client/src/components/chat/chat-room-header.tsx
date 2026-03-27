import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ChatRoom } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronDown,
  MoreVertical,
  UserPlus,
  LogOut,
  Info,
  Users,
  User,
  MessageSquare,
  Megaphone,
  Building2,
} from "lucide-react";

interface ChatRoomHeaderProps {
  room: ChatRoom;
  onAddParticipants: (participants: number[]) => Promise<any>;
  onLeaveRoom: () => Promise<any>;
}

export function ChatRoomHeader({ room, onAddParticipants, onLeaveRoom }: ChatRoomHeaderProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [showParticipants, setShowParticipants] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showAddParticipants, setShowAddParticipants] = useState(false);
  
  // Get all users for participant selection
  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
  });
  
  const [selectedParticipants, setSelectedParticipants] = useState<number[]>([]);
  
  // Get room type icon
  const getRoomTypeIcon = () => {
    switch (room.type) {
      case "direct":
        return <MessageSquare className="h-4 w-4" />;
      case "group":
        return <Users className="h-4 w-4" />;
      case "announcement":
        return <Megaphone className="h-4 w-4" />;
      case "team":
        return <Building2 className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };
  
  // Get room name or participant name for direct messages
  const getRoomDisplayName = () => {
    if (room.type === "direct") {
      // For direct messages, show the other person's name
      const otherParticipant = room.participants?.find(p => p.id !== user?.id);
      return otherParticipant?.fullName || otherParticipant?.username || room.name;
    }
    return room.name;
  };
  
  // Get avatar for room or participant
  const getRoomAvatar = () => {
    if (room.type === "direct") {
      const otherParticipant = room.participants?.find(p => p.id !== user?.id);
      return otherParticipant?.profileImage || null;
    }
    return null;
  };
  
  // Get online participants count
  const getOnlineCount = () => {
    return room.participants?.filter(p => p.online).length || 0;
  };
  
  // Handle adding new participants
  const handleAddParticipants = async () => {
    if (selectedParticipants.length === 0) return;
    
    try {
      await onAddParticipants(selectedParticipants);
      setSelectedParticipants([]);
      setShowAddParticipants(false);
    } catch (error) {
      console.error("Failed to add participants:", error);
    }
  };
  
  // Check if user can add participants
  const canAddParticipants = () => {
    return room.userRole === "admin" && room.type !== "direct";
  };
  
  return (
    <div className="flex items-center justify-between p-3 border-b">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={getRoomAvatar()} alt={getRoomDisplayName()} />
          <AvatarFallback>
            {getRoomTypeIcon()}
          </AvatarFallback>
        </Avatar>
        
        <div>
          <div className="font-medium">{getRoomDisplayName()}</div>
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            {room.type !== "direct" && (
              <>
                <Badge variant="outline" className="text-xs px-1 py-0 rounded-sm">
                  {room.type}
                </Badge>
                <span className="mx-1">•</span>
              </>
            )}
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs text-muted-foreground"
              onClick={() => setShowParticipants(true)}
            >
              {room.participants?.length} {t("participants")}
            </Button>
          </div>
        </div>
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowInfo(true)}>
            <Info className="mr-2 h-4 w-4" />
            {t("Room Info")}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => setShowParticipants(true)}>
            <Users className="mr-2 h-4 w-4" />
            {t("Participants")}
          </DropdownMenuItem>
          
          {canAddParticipants() && (
            <DropdownMenuItem onClick={() => setShowAddParticipants(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              {t("Add Participants")}
            </DropdownMenuItem>
          )}
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem 
            className="text-destructive focus:text-destructive"
            onClick={onLeaveRoom}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t("Leave Room")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      
      {/* Room Info Dialog */}
      <Dialog open={showInfo} onOpenChange={setShowInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{getRoomDisplayName()}</DialogTitle>
            <DialogDescription>
              {room.description || t("No description")}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <div className="text-sm font-medium">{t("Room Type")}</div>
              <div className="text-sm flex items-center gap-1">
                {getRoomTypeIcon()}
                <span className="capitalize">{room.type}</span>
              </div>
            </div>
            
            <div>
              <div className="text-sm font-medium">{t("Created By")}</div>
              <div className="text-sm">
                {room.creator?.fullName || room.creator?.username || t("Unknown")}
              </div>
            </div>
            
            <div>
              <div className="text-sm font-medium">{t("Created At")}</div>
              <div className="text-sm">
                {new Date(room.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Participants Dialog */}
      <Dialog open={showParticipants} onOpenChange={setShowParticipants}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Participants")}</DialogTitle>
            <DialogDescription>
              {t("People in this conversation")}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {room.participants?.map((participant) => (
              <div 
                key={participant.id}
                className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={participant.profileImage} alt={participant.fullName || participant.username} />
                  <AvatarFallback>
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="font-medium">{participant.fullName || participant.username}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Badge variant="outline" className="text-xs px-1 py-0 rounded-sm">
                      {participant.role}
                    </Badge>
                    {participant.id === user?.id && (
                      <Badge variant="outline" className="text-xs px-1 py-0 rounded-sm ml-1">
                        {t("You")}
                      </Badge>
                    )}
                  </div>
                </div>
                
                {participant.online && (
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Add Participants Dialog */}
      <Dialog open={showAddParticipants} onOpenChange={setShowAddParticipants}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Add Participants")}</DialogTitle>
            <DialogDescription>
              {t("Add people to this conversation")}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {users
                .filter(user => !room.participants?.some(p => p.id === user.id))
                .map((user) => (
                  <div 
                    key={user.id}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer",
                      selectedParticipants.includes(user.id) && "bg-accent"
                    )}
                    onClick={() => {
                      if (selectedParticipants.includes(user.id)) {
                        setSelectedParticipants(selectedParticipants.filter(id => id !== user.id));
                      } else {
                        setSelectedParticipants([...selectedParticipants, user.id]);
                      }
                    }}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.profileImage} alt={user.fullName || user.username} />
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="font-medium">{user.fullName || user.username}</div>
                      <div className="text-xs text-muted-foreground">
                        {user.role}
                      </div>
                    </div>
                    
                    <div className={cn(
                      "h-4 w-4 rounded-full border",
                      selectedParticipants.includes(user.id) && "bg-primary border-primary"
                    )} />
                  </div>
                ))}
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              onClick={handleAddParticipants}
              disabled={selectedParticipants.length === 0}
            >
              {t("Add")} ({selectedParticipants.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}