import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Activity, MessageSquare } from 'lucide-react';

export default function CollaborationPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Collaboration</h1>
          <p className="text-muted-foreground">
            Centre de collaboration et d'activité en temps réel
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Utilisateurs Actifs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-32 items-center justify-center rounded-md border border-dashed">
              <div className="text-center">
                <div className="text-muted-foreground">
                  <Users className="h-8 w-8 mx-auto mb-2" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Les utilisateurs connectés apparaîtront ici
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activité Récente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-32 items-center justify-center rounded-md border border-dashed">
              <div className="text-center">
                <div className="text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2" />
                </div>
                <p className="text-sm text-muted-foreground">
                  L'activité en temps réel sera affichée ici
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Messages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-32 items-center justify-center rounded-md border border-dashed">
              <div className="text-center">
                <div className="text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Les messages collaboratifs seront disponibles ici
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}