import React from "react";
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Target, Users, Plus, X, Lightbulb } from "lucide-react";

interface CampaignSuggestion {
  id: number;
  name?: string;
  title?: string;
  description?: string;
  bonusType: "percentage" | "fixed";
  bonusValue: number;
  targetType: "all" | "zone" | "collectors";
  startDate?: string;
  endDate?: string;
  estimatedImpact?: string;
  expectedIncrease?: string;
  confidence?: number;
}

interface CampaignSuggestionsProps {
  suggestions: CampaignSuggestion[];
}

const CampaignSuggestions: React.FC<CampaignSuggestionsProps> = ({ suggestions = [] }) => {
  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="text-center py-12 bg-muted/30 rounded-md">
        <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium">Aucune suggestion de campagne</h3>
        <p className="text-muted-foreground mt-1">L'IA n'a pas encore généré de suggestions</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      {suggestions.map((suggestion) => (
        <Card key={suggestion.id}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardTitle className="text-base">
                {suggestion.name || suggestion.title || "Suggestion de campagne"}
              </CardTitle>
              <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200">
                {Math.round((suggestion.confidence || 0.75) * 100)}% de confiance
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {suggestion.description || "Aucune description disponible"}
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <h4 className="text-xs font-medium uppercase text-muted-foreground mb-1">Type de bonus</h4>
                <Badge variant="outline" className={
                  suggestion.bonusType === "percentage" ? "bg-green-50 text-green-600 border-green-200" :
                  "bg-blue-50 text-blue-600 border-blue-200"
                }>
                  {suggestion.bonusType === "percentage" ? 
                    `${suggestion.bonusValue}%` : 
                    `$${suggestion.bonusValue}`
                  }
                </Badge>
              </div>
              
              <div>
                <h4 className="text-xs font-medium uppercase text-muted-foreground mb-1">Cible</h4>
                <div className="flex items-center">
                  <Target className="h-4 w-4 mr-1 text-muted-foreground" />
                  <span className="text-sm">
                    {suggestion.targetType === "all" ? "Tous les collecteurs" : 
                     suggestion.targetType === "zone" ? "Zone spécifique" : 
                     "Collecteurs spécifiques"}
                  </span>
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-medium uppercase text-muted-foreground mb-1">Période suggérée</h4>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                  <span className="text-sm">
                    {suggestion.startDate ? 
                      `${new Date(suggestion.startDate).toLocaleDateString()} - ${new Date(suggestion.endDate || Date.now() + 7*24*60*60*1000).toLocaleDateString()}` :
                      "Non spécifiée"
                    }
                  </span>
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-medium uppercase text-muted-foreground mb-1">Impact estimé</h4>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                  <span className="text-sm">
                    {suggestion.estimatedImpact || suggestion.expectedIncrease || "Non estimé"}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button size="sm" variant="outline">
                <X className="h-4 w-4 mr-1" />
                Ignorer
              </Button>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Créer la campagne
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CampaignSuggestions;