import React from "react";
import { CollectorRank } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CollectorRankBadge } from "./collector-rank-badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface CollectorRanksListProps {
  ranks: CollectorRank[];
  className?: string;
}

export function CollectorRanksList({ ranks, className }: CollectorRanksListProps) {
  // Trier les rangs par ordre
  const sortedRanks = [...ranks].sort((a, b) => a.order - b.order);

  return (
    <Card className={cn("shadow-sm", className)}>
      <CardHeader>
        <CardTitle>Agent Classement</CardTitle>
        <CardDescription>
          Progression de carrière des agents Association Khouna
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedRanks.map((rank, index) => (
            <div key={rank.id}>
              {index > 0 && <Separator className="mb-4" />}
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <CollectorRankBadge rank={rank} showTooltip={false} />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-medium">{rank.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{rank.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    {rank.requiredCommission && rank.requiredCommission !== "0" && (
                      <div>
                        <span className="font-medium mr-2">Commission requise:</span>
                        <span>{parseFloat(rank.requiredCommission).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })} 
                          {rank.requiredWeeks && rank.requiredWeeks > 0 && (
                            <span className="text-muted-foreground"> (sur {rank.requiredWeeks} semaines)</span>
                          )}
                        </span>
                      </div>
                    )}
                    {rank.requiredSavings && rank.requiredSavings !== "0" && (
                      <div>
                        <span className="font-medium mr-2">Épargne accumulée:</span>
                        <span>{parseFloat(rank.requiredSavings).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}</span>
                      </div>
                    )}
                    {rank.requiredFirstGenLeaders && rank.requiredFirstGenLeaders > 0 && (
                      <div>
                        <span className="font-medium mr-2">Leaders formés:</span>
                        <span>{rank.requiredFirstGenLeaders} Leaders de première génération</span>
                      </div>
                    )}
                    {rank.requiredTeamSize && rank.requiredTeamSize > 0 && (
                      <div>
                        <span className="font-medium mr-2">Taille de l'équipe:</span>
                        <span>≥ {rank.requiredTeamSize} personnes</span>
                      </div>
                    )}
                    {rank.requiredTeamRevenue && rank.requiredTeamRevenue !== "0" && (
                      <div>
                        <span className="font-medium mr-2">Chiffre d'affaires:</span>
                        <span>{parseFloat(rank.requiredTeamRevenue).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                          {rank.requiredWeeks && rank.requiredWeeks > 0 && (
                            <span className="text-muted-foreground"> (sur {rank.requiredWeeks} semaines)</span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}