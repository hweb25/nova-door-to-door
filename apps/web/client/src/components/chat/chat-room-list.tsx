import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { ChatRoom } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { 
  Plus, 
  Users, 
  MessageSquare, 
  Megaphone, 
  Building2,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

interface ChatRoomListProps {
  rooms: ChatRoom[];
  activeRoomId: number | null;
  onSelectRoom: (roomId: number) => void;
  onCreateRoom: (name: string, type: string, participants: number[]) => Promise<any>;
  refreshRooms: () => void;
}

const formSchema = z.object({
  name: z.string().min(1, { message: "Le nom est requis" }),
  type: z.string(),
  participants: z.array(z.number()),
});

export function ChatRoomList({ 
  rooms, 
  activeRoomId, 
  onSelectRoom,
  onCreateRoom,
  refreshRooms
}: ChatRoomListProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Get all users for participant selection
  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "direct",
      participants: [],
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await onCreateRoom(data.name, data.type, data.participants);
      refreshRooms();
      setOpen(false);
      form.reset();
    } catch (error) {
      console.error("Failed to create room:", error);
    }
  };

  const getRoomTypeIcon = (type: string) => {
    switch (type) {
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
  const getRoomDisplayName = (room: ChatRoom) => {
    if (room.type === "direct") {
      // For direct messages, show the other person's name
      const otherParticipant = room.participants?.find(p => p.id !== user?.id);
      return otherParticipant?.fullName || otherParticipant?.username || room.name;
    }
    return room.name;
  };

  // Get avatar for room or participant
  const getRoomAvatar = (room: ChatRoom) => {
    if (room.type === "direct") {
      const otherParticipant = room.participants?.find(p => p.id !== user?.id);
      return otherParticipant?.profileImage || null;
    }
    return null;
  };

  // Filter rooms by search query
  const filteredRooms = rooms.filter(room => {
    if (!searchQuery) return true;
    
    // Search in room name
    if (getRoomDisplayName(room).toLowerCase().includes(searchQuery.toLowerCase())) {
      return true;
    }
    
    // Search in participants
    return room.participants.some(p => 
      p.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="h-full flex flex-col">
      <div className="p-2">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("Search conversations...")}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      <div className="p-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full justify-start">
              <Plus className="mr-2 h-4 w-4" />
              {t("New Conversation")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("Create New Conversation")}</DialogTitle>
              <DialogDescription>
                {t("Start a new conversation with other users.")}
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("Conversation Type")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("Select a type")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="direct">{t("Direct Message")}</SelectItem>
                          <SelectItem value="group">{t("Group Chat")}</SelectItem>
                          <SelectItem value="team">{t("Team Channel")}</SelectItem>
                          <SelectItem value="announcement">{t("Announcement")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("Name")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("Conversation name")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="participants"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("Participants")}</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={(value) => {
                            // For direct messages, only allow one participant
                            const participantId = parseInt(value);
                            if (form.getValues("type") === "direct") {
                              field.onChange([participantId]);
                            } else {
                              field.onChange([...field.value, participantId]);
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={t("Select participants")} />
                          </SelectTrigger>
                          <SelectContent>
                            {users
                              .filter(u => u.id !== user?.id)
                              .map((u) => (
                                <SelectItem key={u.id} value={u.id.toString()}>
                                  {u.fullName || u.username}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      {field.value.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {field.value.map(id => {
                            const selectedUser = users.find(u => u.id === id);
                            return (
                              <Badge key={id} variant="secondary" className="flex items-center gap-1">
                                {selectedUser?.fullName || selectedUser?.username}
                                <button
                                  type="button"
                                  onClick={() => {
                                    field.onChange(field.value.filter(v => v !== id));
                                  }}
                                  className="ml-1 text-xs"
                                >
                                  ×
                                </button>
                              </Badge>
                            );
                          })}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button type="submit">{t("Create")}</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-1 p-2">
        {filteredRooms.length === 0 ? (
          <div className="text-sm text-muted-foreground p-2 text-center">
            {searchQuery ? t("No conversations match your search") : t("No conversations yet")}
          </div>
        ) : (
          filteredRooms.map((room) => (
            <button
              key={room.id}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-md hover:bg-accent text-left transition-colors",
                activeRoomId === room.id && "bg-accent"
              )}
              onClick={() => onSelectRoom(room.id)}
            >
              <Avatar className="h-9 w-9 flex-shrink-0">
                <AvatarImage src={getRoomAvatar(room)} alt={getRoomDisplayName(room)} />
                <AvatarFallback>
                  {getRoomTypeIcon(room.type)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <div className="font-medium truncate">{getRoomDisplayName(room)}</div>
                  {room.lastMessage && (
                    <div className="text-xs text-muted-foreground">
                      {new Date(room.lastMessage.createdAt).toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  )}
                </div>
                
                <div className="text-sm truncate text-muted-foreground">
                  {room.lastMessage ? (
                    room.lastMessage.type === 'system' ? (
                      <span className="italic">{room.lastMessage.content}</span>
                    ) : (
                      <>
                        <span className="font-medium mr-1">
                          {room.lastMessage.sender?.name === user?.fullName ? t("You") : room.lastMessage.sender?.name}:
                        </span>
                        {room.lastMessage.content}
                      </>
                    )
                  ) : (
                    t("Start a conversation")
                  )}
                </div>
              </div>
              
              {room.unreadCount > 0 && (
                <Badge variant="default" className="ml-auto">
                  {room.unreadCount}
                </Badge>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}