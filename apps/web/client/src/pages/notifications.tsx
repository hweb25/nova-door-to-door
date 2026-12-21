import { NotificationCenter } from '@/components/notifications/notification-center';
import { SendNotificationDialog } from '@/components/notifications/send-notification-dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell } from 'lucide-react';
import { useState } from 'react';

export default function NotificationsPage() {
  // In a real application, we would get the user ID from authentication
  // For now, we'll use a hardcoded user ID for demo purposes
  const userId = 1;
  const [activeTab, setActiveTab] = useState("notifications");

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Centre de Notifications</h1>
          <p className="text-muted-foreground">
            Gérer et envoyer des notifications aux membres de l'équipe
          </p>
        </div>
        {/* <SendNotificationDialog /> */}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground">
          <TabsTrigger
            value="notifications"
            className="ring-offset-background focus-visible:ring-ring data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow"
          >
            Notifications
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="ring-offset-background focus-visible:ring-ring data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow"
          >
            Historique
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex h-60 items-center justify-center rounded-md border border-dashed">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="text-muted-foreground">
                    <Bell className="h-12 w-12" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Centre de notifications</h3>
                    <p className="text-sm text-muted-foreground">
                      Les notifications en temps réel seront disponibles ici.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex h-60 items-center justify-center rounded-md border border-dashed">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="text-muted-foreground">
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      width="60" 
                      height="60" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="1" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      className="mx-auto mb-4 text-[#6E6E6E]"
                    >
                      <path d="M12 8v4l3 3"/>
                      <circle cx="12" cy="12" r="10"/>
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold">Historique des notifications</h3>
                  <p className="text-sm text-muted-foreground w-2/3">
                    Consultez l'historique de toutes les notifications envoyées et reçues. Cette fonctionnalité sera bientôt disponible.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}