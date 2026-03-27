import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Map, Users, Zap, Brain, 
  ArrowRight, CheckCircle, XCircle, Clock 
} from "lucide-react";

interface AiInsight {
  id: number;
  type?: string;
  content?: string;
  status?: "pending" | "applied" | "ignored";
  createdAt?: string;
  confidence?: number;
}

interface AiInsightsListProps {
  insights: AiInsight[];
  limit?: number;
}

const AiInsightsList: React.FC<AiInsightsListProps> = ({ insights = [], limit }) => {
  const displayInsights = limit ? insights.slice(0, limit) : insights;
  
  if (!displayInsights || displayInsights.length === 0) {
    return (
      <div className="text-center py-8 bg-muted/30 rounded-md">
        <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-muted-foreground">Aucun insight disponible</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {displayInsights.map((insight) => (
        <div key={insight.id} className="border rounded-md p-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center">
              {insight.type === "hotspot_prediction" && <Map className="h-4 w-4 mr-2 text-blue-500" />}
              {insight.type === "performance_drop" && <Users className="h-4 w-4 mr-2 text-red-500" />}
              {insight.type === "campaign_suggestion" && <Zap className="h-4 w-4 mr-2 text-yellow-500" />}
              {!insight.type && <Brain className="h-4 w-4 mr-2 text-purple-500" />}
              
              <h3 className="font-medium">
                {insight.type === "hotspot_prediction" && "Zone à fort potentiel"}
                {insight.type === "performance_drop" && "Alerte de performance"}
                {insight.type === "campaign_suggestion" && "Suggestion de campagne"}
                {!insight.type && "Insight IA"}
              </h3>
            </div>
            <Badge variant={
              insight.status === "pending" ? "outline" :
              insight.status === "applied" ? "default" :
              "secondary"
            }>
              {insight.status === "pending" && (
                <><Clock className="h-3 w-3 mr-1" />En attente</>
              )}
              {insight.status === "applied" && (
                <><CheckCircle className="h-3 w-3 mr-1" />Appliqué</>
              )}
              {insight.status === "ignored" && (
                <><XCircle className="h-3 w-3 mr-1" />Ignoré</>
              )}
              {!insight.status && "Non traité"}
            </Badge>
          </div>
          
          <p className="mt-2 text-sm">{insight.content || "Aucun détail disponible"}</p>
          
          <div className="flex items-center justify-between mt-3">
            <div className="text-xs text-muted-foreground">
              {insight.createdAt && (
                <span>{new Date(insight.createdAt).toLocaleString()}</span>
              )}
              
              {insight.confidence !== undefined && (
                <span className="ml-2">
                  Confiance: {Math.round(insight.confidence * 100)}%
                </span>
              )}
            </div>
            
            {insight.status === "pending" && (
              <div className="flex space-x-2">
                <Button size="sm" variant="outline">Ignorer</Button>
                <Button size="sm">
                  <ArrowRight className="h-3 w-3 mr-1" />
                  Détails
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AiInsightsList;