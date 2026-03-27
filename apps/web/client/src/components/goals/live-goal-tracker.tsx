import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, AlertCircle, Target, TrendingUp, Users, Bell, Clock, ArrowUpRight, MessageSquare, Send } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface LiveGoalTrackerProps {
  goalId?: number;
  userId?: number;
  teamId?: number;
  isAdmin?: boolean;
}

const LiveGoalTracker: React.FC<LiveGoalTrackerProps> = ({
  goalId,
  userId,
  teamId,
  isAdmin = false
}) => {
  const [notificationMessage, setNotificationMessage] = useState('');
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState(true);
  const socketRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch goal data
  const { data: goal, isLoading: isLoadingGoal } = useQuery({
    queryKey: [`/api/goals/${goalId}`],
    enabled: !!goalId,
  });

  // Fetch team members
  const { data: teamMembers = [], isLoading: isLoadingTeamMembers } = useQuery({
    queryKey: [`/api/team-members/${teamId}`],
    enabled: !!teamId,
  });

  // Fetch notifications for this goal
  const { data: notifications = [], isLoading: isLoadingNotifications } = useQuery({
    queryKey: [`/api/goals/${goalId}/notifications`],
    enabled: !!goalId,
  });

  // WebSocket connection for real-time updates
  useEffect(() => {
    if (!goalId) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    socketRef.current = new WebSocket(wsUrl);
    
    socketRef.current.onopen = () => {
      console.log('WebSocket connection established');
      // Subscribe to specific goal channel
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({
          type: 'subscribe',
          channels: [`goal_${goalId}`, `team_${teamId}`, `user_${userId}`]
        }));
      }
    };
    
    socketRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'goal_update') {
          // Invalidate and refetch goal data
          queryClient.invalidateQueries({ queryKey: [`/api/goals/${goalId}`] });
          
          // Show toast notification
          toast({
            title: "Mise à jour d'objectif",
            description: data.message,
            variant: data.status === 'alert' ? 'destructive' : 'default',
          });
        } 
        else if (data.type === 'new_notification') {
          // Invalidate and refetch notifications
          queryClient.invalidateQueries({ queryKey: [`/api/goals/${goalId}/notifications`] });
          
          // Show toast for new notification
          toast({
            title: "Nouveau message",
            description: data.message,
          });
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    socketRef.current.onclose = () => {
      console.log('WebSocket connection closed');
    };
    
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [goalId, teamId, userId, queryClient, toast]);

  // Send notification mutation
  const sendNotificationMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await fetch(`/api/goals/${goalId}/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message,
          type: 'team_message',
          teamId
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send notification');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Message envoyé',
        description: 'Votre message a été envoyé à l\'équipe',
      });
      setNotificationMessage('');
      
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: [`/api/goals/${goalId}/notifications`] });
    },
    onError: (error) => {
      toast({
        title: 'Erreur',
        description: `Impossible d'envoyer le message: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Handle send notification
  const handleSendNotification = () => {
    if (!notificationMessage.trim()) return;
    sendNotificationMutation.mutate(notificationMessage);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate progress percentage
  const calculateProgress = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  // Get days remaining
  const getDaysRemaining = (endDateString: string) => {
    const endDate = new Date(endDateString);
    const today = new Date();
    
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
  };

  // Check if goal is at risk
  const isGoalAtRisk = () => {
    if (!goal) return false;
    
    const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
    const startDate = new Date(goal.startDate);
    const endDate = new Date(goal.endDate);
    const today = new Date();
    
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysPassed = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // If more than 50% of time has passed but progress is less than 40%, goal is at risk
    return (daysPassed / totalDays) > 0.5 && progress < 40;
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Format time
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-CA', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  if (isLoadingGoal) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!goal) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            Aucun objectif sélectionné ou données introuvables
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-t-4 border-t-primary">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center text-xl">
              <Target className="h-5 w-5 mr-2 text-primary" />
              {goal.title}
            </CardTitle>
            <CardDescription className="mt-1">
              {goal.description}
            </CardDescription>
          </div>
          <div className="flex items-center">
            <Badge 
              variant={
                goal.status === 'completed' ? 'default' : 
                goal.status === 'failed' ? 'destructive' : 
                isGoalAtRisk() ? 'outline' : 'secondary'
              }
              className={cn(
                isGoalAtRisk() && goal.status === 'active' && "bg-amber-100 text-amber-700 hover:bg-amber-100/80 border-amber-200"
              )}
            >
              {goal.status === 'completed' && <CheckCircle className="h-3 w-3 mr-1" />}
              {goal.status === 'failed' && <AlertCircle className="h-3 w-3 mr-1" />}
              {isGoalAtRisk() && goal.status === 'active' && <AlertCircle className="h-3 w-3 mr-1" />}
              
              {goal.status === 'completed' && "Complété"}
              {goal.status === 'failed' && "Échoué"}
              {goal.status === 'active' && isGoalAtRisk() ? "À risque" : "Actif"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-6">
        {/* Goal progress */}
        <div className="space-y-1">
          <div className="flex justify-between mb-1">
            <div className="font-medium">
              {calculateProgress(goal.currentAmount, goal.targetAmount)}% complété
            </div>
            <div className="text-sm text-muted-foreground">
              {getDaysRemaining(goal.endDate)} jours restants
            </div>
          </div>
          <Progress 
            value={calculateProgress(goal.currentAmount, goal.targetAmount)} 
            className={cn(
              "h-3",
              isGoalAtRisk() && "bg-amber-100",
              goal.status === 'completed' && "bg-green-100",
              goal.status === 'failed' && "bg-red-100"
            )}
            indicatorClassName={cn(
              isGoalAtRisk() && "bg-amber-500",
              goal.status === 'completed' && "bg-green-500",
              goal.status === 'failed' && "bg-red-500"
            )}
          />
        </div>
        
        {/* Progress metrics */}
        <div className="bg-muted rounded-lg p-4">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center">
              <div className="text-muted-foreground text-sm">Objectif</div>
              <div className="font-bold text-xl">
                {formatCurrency(goal.targetAmount)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-muted-foreground text-sm">Actuel</div>
              <div className="font-bold text-xl">
                {formatCurrency(goal.currentAmount)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-muted-foreground text-sm">Restant</div>
              <div className="font-bold text-xl">
                {formatCurrency(goal.targetAmount - goal.currentAmount)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-muted-foreground text-sm">Période</div>
              <div className="text-sm font-medium">
                {formatDate(goal.startDate)} - {formatDate(goal.endDate)}
              </div>
            </div>
          </div>
        </div>
        
        {/* Goal status alert */}
        {isGoalAtRisk() && goal.status === 'active' && (
          <Alert variant="destructive" className="border-amber-600 bg-amber-50 text-amber-800">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertTitle className="text-amber-800">Objectif à risque</AlertTitle>
            <AlertDescription className="text-amber-700">
              La progression est en retard par rapport à l'échéancier. Une action immédiate est requise.
            </AlertDescription>
          </Alert>
        )}
        
        {goal.status === 'completed' && (
          <Alert className="border-green-600 bg-green-50 text-green-800">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800">Objectif atteint!</AlertTitle>
            <AlertDescription className="text-green-700">
              Félicitations! L'objectif a été atteint avec succès le {formatDate(goal.completedDate || new Date().toISOString())}.
            </AlertDescription>
          </Alert>
        )}
        
        {/* Team contribution */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-medium">Contribution par membre d'équipe</h3>
            {isAdmin && (
              <Badge variant="outline" className="ml-auto">
                {teamMembers.length} membres
              </Badge>
            )}
          </div>
          
          <div className="space-y-3">
            {isLoadingTeamMembers ? (
              <div className="h-20 flex items-center justify-center">
                <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : teamMembers.length > 0 ? (
              teamMembers.slice(0, 5).map((member: any) => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback>
                        {member.name.split(' ').map((n: string) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-sm">{member.name}</div>
                      <div className="text-xs text-muted-foreground">{member.role}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="text-right mr-3">
                      <div className="font-medium text-sm">{formatCurrency(member.contribution)}</div>
                      <div className="text-xs text-muted-foreground">
                        {Math.round((member.contribution / goal.currentAmount) * 100)}% du total
                      </div>
                    </div>
                    <div className="w-16 bg-muted h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-primary h-full"
                        style={{ width: `${Math.round((member.contribution / goal.targetAmount) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">
                Aucune donnée de contribution disponible
              </div>
            )}
          </div>
        </div>
        
        {/* Team messaging */}
        {goal.status === 'active' && (
          <div className="pt-2 mt-2 border-t space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Envoyer un message à l'équipe</h3>
              <div className="flex items-center space-x-2">
                <Label htmlFor="auto-update" className="text-sm">Auto-refresh</Label>
                <Switch 
                  id="auto-update" 
                  checked={autoUpdateEnabled}
                  onCheckedChange={setAutoUpdateEnabled}
                />
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Textarea 
                placeholder="Écrivez un message pour encourager l'équipe..."
                value={notificationMessage}
                onChange={(e) => setNotificationMessage(e.target.value)}
                className="flex-1 min-h-[80px]"
              />
            </div>
            
            <div className="flex justify-end">
              <Button 
                onClick={handleSendNotification}
                disabled={!notificationMessage.trim() || sendNotificationMutation.isPending}
              >
                {sendNotificationMutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                    Envoi...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Envoyer le message
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
        
        {/* Notifications / Team messages */}
        <div>
          <h3 className="font-medium mb-2 flex items-center">
            <Bell className="h-4 w-4 mr-1" />
            Messages et notifications récentes
          </h3>
          
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-4">
              {isLoadingNotifications ? (
                <div className="h-20 flex items-center justify-center">
                  <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : notifications.length > 0 ? (
                notifications.map((notification: any) => (
                  <div key={notification.id} className="flex gap-3 pb-4 border-b last:border-none">
                    <div className={cn(
                      "flex-shrink-0 rounded-full flex items-center justify-center w-8 h-8",
                      notification.type === 'milestone' && "bg-blue-100 text-blue-600",
                      notification.type === 'alert' && "bg-amber-100 text-amber-600",
                      notification.type === 'completion' && "bg-green-100 text-green-600",
                      notification.type === 'reminder' && "bg-purple-100 text-purple-600",
                      notification.type === 'team_message' && "bg-indigo-100 text-indigo-600"
                    )}>
                      {notification.type === 'milestone' && <Target className="h-4 w-4" />}
                      {notification.type === 'alert' && <AlertCircle className="h-4 w-4" />}
                      {notification.type === 'completion' && <CheckCircle className="h-4 w-4" />}
                      {notification.type === 'reminder' && <Clock className="h-4 w-4" />}
                      {notification.type === 'team_message' && <MessageSquare className="h-4 w-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div className="font-medium">
                          {notification.senderName || 'Système'}
                          {notification.type === 'team_message' && (
                            <Badge variant="outline" className="ml-2 text-[10px]">
                              Message
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(notification.sentAt)}
                        </span>
                      </div>
                      <p className="text-sm mt-1">{notification.message}</p>
                      {notification.relatedAmount && (
                        <div className="text-xs mt-1 font-medium">
                          {notification.type === 'milestone' && `${formatCurrency(notification.relatedAmount)} atteint!`}
                          {notification.type === 'alert' && `${calculateProgress(notification.relatedAmount, goal.targetAmount)}% de l'objectif`}
                        </div>
                      )}
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(notification.sentAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Bell className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>Aucun message pour cet objectif</p>
                  <p className="text-sm mt-1">Les notifications et messages apparaîtront ici</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
      <CardFooter className="border-t pt-4 flex justify-between">
        <div className="text-xs text-muted-foreground">
          <Clock className="inline h-3 w-3 mr-1" />
          Dernière mise à jour: {formatDate(goal.lastUpdated)} {formatTime(goal.lastUpdated)}
        </div>
        
        {goal.status === 'active' && isAdmin && (
          <Button variant="default" size="sm">
            <TrendingUp className="h-4 w-4 mr-1" />
            Mettre à jour le progrès
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default LiveGoalTracker;