import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

export default function ChatPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Communication Interne</h1>
          <p className="text-muted-foreground">
            Chat en temps réel entre les membres de l'équipe
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Centre de Communication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-96 items-center justify-center rounded-md border border-dashed">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="text-muted-foreground">
                <MessageSquare className="h-16 w-16" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-medium">Chat en Temps Réel</h3>
                <p className="text-sm text-muted-foreground">
                  La messagerie instantanée sera disponible ici pour faciliter la communication entre les collecteurs et l'administration.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}