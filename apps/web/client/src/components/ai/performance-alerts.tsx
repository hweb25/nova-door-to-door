import React from "react";
import { 
  Card, CardContent, CardHeader 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, X, AlertTriangle, TrendingDown, User } from "lucide-react";

interface PerformanceAlert {
  id: number;
  collectorId: number;
  collectorName?: string;
  collectorAvatar?: string | null;
  performanceDropPercentage?: number;
  dropPercentage?: number;
  timeframe?: string;
  severity: "high" | "medium" | "low";
  issue?: string;
  analysis?: string;
  actions?: string[];
  recommendations?: string[];
  createdAt?: string;
}

interface PerformanceAlertsProps {
  alerts: PerformanceAlert[];
}

const PerformanceAlerts: React.FC<PerformanceAlertsProps> = ({ alerts = [] }) => {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="text-center py-12 bg-muted/30 rounded-md">
        <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium">Aucune alerte de performance</h3>
        <p className="text-muted-foreground mt-1">Tous les collecteurs performent normalement</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {alerts.map((alert) => (
        <Card key={alert.id}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div className="flex items-center">
                <Avatar className="h-10 w-10 mr-3">
                  {alert.collectorAvatar ? (
                    <AvatarImage src={alert.collectorAvatar} alt={alert.collectorName || ""} />
                  ) : (
                    <AvatarFallback>
                      {alert.collectorName?.charAt(0) || <User className="h-5 w-5" />}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <h3 className="font-medium">{alert.collectorName || `Collecteur #${alert.collectorId}`}</h3>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <TrendingDown className="h-3.5 w-3.5 mr-1 text-red-500" />
                    <span>
                      Baisse de {alert.performanceDropPercentage || alert.dropPercentage || 0}% 
                      {alert.timeframe && ` sur ${alert.timeframe}`}
                    </span>
                  </div>
                </div>
              </div>
              <Badge variant="outline" className={
                alert.severity === "high" ? "bg-red-50 text-red-600 border-red-200" :
                alert.severity === "medium" ? "bg-amber-50 text-amber-600 border-amber-200" :
                "bg-blue-50 text-blue-600 border-blue-200"
              }>
                {alert.severity === "high" ? "Critique" : 
                 alert.severity === "medium" ? "Modéré" : "Faible"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-3">
              <h4 className="text-sm font-medium mb-1">Problème détecté</h4>
              <p className="text-sm text-muted-foreground">{alert.issue || alert.analysis || "Baisse significative des performances de collecte"}</p>
            </div>
            
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-1">Actions recommandées</h4>
              <ul className="space-y-1">
                {(alert.actions || alert.recommendations || ["Aucune recommandation disponible"]).map((action, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start">
                    <span className="inline-block h-4 w-4 mt-0.5 mr-2 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">
                      {i + 1}
                    </span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button size="sm" variant="outline">
                <X className="h-4 w-4 mr-1" />
                Ignorer
              </Button>
              <Button size="sm">
                <Check className="h-4 w-4 mr-1" />
                Appliquer
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default PerformanceAlerts;