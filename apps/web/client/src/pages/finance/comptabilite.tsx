import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import FinancialDashboard from "@/components/accountant/financial-dashboard";
import DonationManagement from "@/components/accountant/donation-management";
import GeneralLedger from "@/components/accountant/general-ledger";
import FinancialHealthDashboard from "@/components/accountant/financial-health-dashboard";
import ExpenseCategorization from "@/components/accountant/expense-categorization";
import { ChevronLeft, Home } from "lucide-react";
import { useLocation, Link } from "wouter";

export default function ComptabilitePage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [, navigate] = useLocation();

  return (
    <div className="container px-4 py-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {t("finance.accounting.title") || "Comptabilité"}
          </h1>
          <div className="flex items-center gap-1 mt-1 text-muted-foreground">
            <Link href="/dashboard" className="inline-flex items-center hover:text-primary transition-colors">
              <Home className="h-4 w-4 mr-1" />
              <span>Dashboard</span>
            </Link>
            <span>/</span>
            <Link href="/finance" className="inline-flex items-center hover:text-primary transition-colors">
              <span>{t("finance.title") || "Finance"}</span>
            </Link>
            <span>/</span>
            <span>{t("finance.accounting.title") || "Comptabilité"}</span>
          </div>
        </div>
        <button
          onClick={() => navigate("/finance")}
          className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-input bg-background hover:bg-accent transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("common.back") || "Retour"}
        </button>
      </div>

      <Separator />

      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t("finance.accounting.overview") || "Vue d'ensemble de comptabilité"}</CardTitle>
            <CardDescription>
              {t("finance.accounting.description") || 
                "Gérez les finances, les donations et la comptabilité de l'Association Khouna"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-5 mb-8">
                <TabsTrigger value="dashboard">{t("finance.accounting.financial_dashboard") || "Tableau de bord financier"}</TabsTrigger>
                <TabsTrigger value="health">{t("finance.health.title") || "Santé financière"}</TabsTrigger>
                <TabsTrigger value="donations">{t("finance.accounting.donation_management") || "Gestion des dons"}</TabsTrigger>
                <TabsTrigger value="ledger">{t("finance.accounting.general_ledger") || "Grand livre"}</TabsTrigger>
                <TabsTrigger value="expense-categorization">{t("finance.expenses.categorization.title") || "Catégorisation"}</TabsTrigger>
              </TabsList>
              <TabsContent value="dashboard" className="space-y-4">
                <FinancialDashboard />
              </TabsContent>
              <TabsContent value="health" className="space-y-4">
                <FinancialHealthDashboard />
              </TabsContent>
              <TabsContent value="donations" className="space-y-4">
                <DonationManagement />
              </TabsContent>
              <TabsContent value="ledger" className="space-y-4">
                <GeneralLedger />
              </TabsContent>
              <TabsContent value="expense-categorization" className="space-y-4">
                <ExpenseCategorization />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}