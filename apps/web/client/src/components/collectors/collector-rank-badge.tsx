import React from "react";
import { Badge } from "@/components/ui/badge";
import { CollectorRank } from "@shared/schema";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CollectorRankBadgeProps {
  rank?: CollectorRank | null;
  showTooltip?: boolean;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  className?: string;
}

export function CollectorRankBadge({
  rank,
  showTooltip = true,
  size = "md",
  showName = true,
  className,
}: CollectorRankBadgeProps) {
  if (!rank) return null;

  const sizeClasses = {
    sm: "h-6 text-xs",
    md: "h-8 text-sm",
    lg: "h-10 text-base",
  };

  const badge = (
    <Badge
      style={{
        backgroundColor: rank.color,
        borderColor: rank.color,
      }}
      className={cn(
        "font-medium border flex items-center gap-1.5",
        sizeClasses[size],
        className
      )}
    >
      {rank.badgeUrl && (
        <span
          className="inline-block rounded-full border border-white"
          style={{
            width: size === "sm" ? "14px" : size === "md" ? "18px" : "22px",
            height: size === "sm" ? "14px" : size === "md" ? "18px" : "22px",
            backgroundColor: "rgba(255, 255, 255, 0.2)",
          }}
        />
      )}
      {showName && <span>{rank.name}</span>}
    </Badge>
  );

  if (showTooltip && rank.description) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>{badge}</TooltipTrigger>
          <TooltipContent>
            <div className="max-w-xs">
              <p className="font-semibold mb-1">{rank.name}</p>
              <p className="text-sm opacity-90">{rank.description}</p>
              {rank.requiredCommission && rank.requiredCommission !== "0" && (
                <p className="text-xs mt-1">
                  <span className="font-medium">Commission requise :</span> {parseFloat(rank.requiredCommission).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                </p>
              )}
              {rank.requiredSavings && rank.requiredSavings !== "0" && (
                <p className="text-xs">
                  <span className="font-medium">Épargne requise :</span> {parseFloat(rank.requiredSavings).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                </p>
              )}
              {rank.requiredFirstGenLeaders && rank.requiredFirstGenLeaders > 0 && (
                <p className="text-xs">
                  <span className="font-medium">Leaders première génération :</span> {rank.requiredFirstGenLeaders}
                </p>
              )}
              {rank.requiredTeamSize && rank.requiredTeamSize > 0 && (
                <p className="text-xs">
                  <span className="font-medium">Taille d'équipe requise :</span> {rank.requiredTeamSize} personnes
                </p>
              )}
              {rank.requiredTeamRevenue && rank.requiredTeamRevenue !== "0" && (
                <p className="text-xs">
                  <span className="font-medium">Chiffre d'affaires d'équipe :</span> {parseFloat(rank.requiredTeamRevenue).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                </p>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return badge;
}