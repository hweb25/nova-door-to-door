import React from "react";
import { Collector, CollectorRank } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { CollectorRankBadge } from "./collector-rank-badge";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";
import { ChevronRight } from "lucide-react";

interface CollectorRankProgressProps {
  collector: Collector;
  ranks: CollectorRank[];
  className?: string;
}

export function CollectorRankProgress({ 
  collector, 
  ranks,
  className 
}: CollectorRankProgressProps) {
  // Triez les rangs par ordre
  const sortedRanks = [...ranks].sort((a, b) => a.order - b.order);
  
  // Trouvez le rang actuel du collecteur
  const currentRank = sortedRanks.find(rank => rank.id === collector.currentRankId) || sortedRanks[0];
  
  // Trouvez le rang suivant
  const currentRankIndex = sortedRanks.findIndex(rank => rank.id === currentRank.id);
  const nextRank = currentRankIndex < sortedRanks.length - 1 
    ? sortedRanks[currentRankIndex + 1] 
    : null;

  // Calculer la progression vers le prochain rang
  const calculateProgress = () => {
    if (!nextRank) return 100; // Déjà au rang maximum
    
    let progress = 0;
    
    // Vérifier les exigences de commission
    if (nextRank.requiredCommission && parseFloat(nextRank.requiredCommission) > 0) {
      const currentCommission = parseFloat(collector.walletBalance.toString());
      const requiredCommission = parseFloat(nextRank.requiredCommission);
      const commissionProgress = Math.min(100, (currentCommission / requiredCommission) * 100);
      progress += commissionProgress;
    }
    
    // Vérifier les exigences d'épargne
    if (nextRank.requiredSavings && parseFloat(nextRank.requiredSavings) > 0) {
      const currentSavings = parseFloat(collector.totalSavings?.toString() || "0");
      const requiredSavings = parseFloat(nextRank.requiredSavings);
      const savingsProgress = Math.min(100, (currentSavings / requiredSavings) * 100);
      progress += savingsProgress;
    }
    
    // Vérifier les exigences de leaders de première génération
    if (nextRank.requiredFirstGenLeaders && nextRank.requiredFirstGenLeaders > 0) {
      const currentLeaders = collector.firstGenLeadersCount || 0;
      const requiredLeaders = nextRank.requiredFirstGenLeaders;
      const leadersProgress = Math.min(100, (currentLeaders / requiredLeaders) * 100);
      progress += leadersProgress;
    }
    
    // Vérifier les exigences de taille d'équipe
    if (nextRank.requiredTeamSize && nextRank.requiredTeamSize > 0) {
      // Cette donnée n'est pas disponible directement, il faudrait l'ajouter au backend
      // Pour le moment, on l'estime à 50%
      progress += 50;
    }
    
    // Vérifier les exigences de chiffre d'affaires d'équipe
    if (nextRank.requiredTeamRevenue && parseFloat(nextRank.requiredTeamRevenue) > 0) {
      const currentRevenue = parseFloat(collector.totalTeamRevenue?.toString() || "0");
      const requiredRevenue = parseFloat(nextRank.requiredTeamRevenue);
      const revenueProgress = Math.min(100, (currentRevenue / requiredRevenue) * 100);
      progress += revenueProgress;
    }
    
    // Calculer la moyenne de progression, en tenant compte uniquement des exigences actives
    let activeRequirements = 0;
    if (nextRank.requiredCommission && parseFloat(nextRank.requiredCommission) > 0) activeRequirements++;
    if (nextRank.requiredSavings && parseFloat(nextRank.requiredSavings) > 0) activeRequirements++;
    if (nextRank.requiredFirstGenLeaders > 0) activeRequirements++;
    if (nextRank.requiredTeamSize > 0) activeRequirements++;
    if (nextRank.requiredTeamRevenue && parseFloat(nextRank.requiredTeamRevenue) > 0) activeRequirements++;
    
    return activeRequirements ? Math.round(progress / activeRequirements) : 100;
  };

  const progressValue = calculateProgress();

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          <CollectorRankBadge rank={currentRank} size="md" />
          {nextRank && (
            <>
              <ChevronRight className="mx-2 text-gray-400" size={16} />
              <CollectorRankBadge rank={nextRank} size="md" />
            </>
          )}
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-sm font-medium">{progressValue}%</span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">Progression vers le prochain rang</p>
              <p className="text-xs opacity-80">Basée sur les commissions, l'épargne, les leaders formés et le chiffre d'affaires de l'équipe</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <Progress value={progressValue} className="h-2" 
        style={{ 
          "--progress-background": currentRank.color,
          background: nextRank ? nextRank.color : undefined,
          opacity: nextRank ? 0.3 : 1
        } as React.CSSProperties} 
      />
    </div>
  );
}