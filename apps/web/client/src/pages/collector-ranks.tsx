import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CollectorRanksList } from "@/components/collectors/collector-ranks-list";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui/skeleton";

export default function CollectorRanksPage() {
  const { t } = useTranslation();
  
  const { data: ranks, isLoading, error } = useQuery({
    queryKey: ["/api/agent-ranks"],
  });

  return (
    <div className="container py-8">
      <PageHeader
        title={t("Agent Classement")}
        description={t("Progression de carrière des agents Association Khouna et exigences pour chaque niveau")}
      />
      
      <div className="grid grid-cols-1 gap-6 mt-6">
        {isLoading ? (
          <Card>
            <CardContent className="py-6">
              <Skeleton className="h-8 w-1/4 mb-4" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <div className="space-y-4 mt-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i}>
                    <Skeleton className="h-6 w-1/3 mb-2" />
                    <div className="grid grid-cols-2 gap-4">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{t("Erreur")}</AlertTitle>
            <AlertDescription>
              {t("Impossible de charger les niveaux des agents. Veuillez réessayer plus tard.")}
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <Alert>
              <InfoIcon className="h-4 w-4" />
              <AlertTitle>{t("Système de Progression")}</AlertTitle>
              <AlertDescription>
                {t("Association Khouna encourage la progression professionnelle des agents à travers un système de rangs clairement défini. Chaque niveau apporte plus de responsabilités et d'avantages.")}
              </AlertDescription>
            </Alert>
            
            <CollectorRanksList ranks={ranks || []} />
          </>
        )}
      </div>
    </div>
  );
}