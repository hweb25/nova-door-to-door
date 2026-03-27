import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Page } from "@/components/layout/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Users, ArrowLeft } from "lucide-react";
import { 
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import FinancialDashboard from "@/components/accountant/financial-dashboard";
import DonationManagement from "@/components/accountant/donation-management";
import GeneralLedger from "@/components/accountant/general-ledger";

export default function FinancialManagementPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <Page title={t("finance.title")}>
      <div className="mb-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">{t("nav.home")}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t("finance.title")}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-4 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("finance.title")}</h1>
            <p className="text-muted-foreground">
              {t("finance.subtitle")}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/accountant">
                <Users className="h-4 w-4 mr-2" />
                {t("finance.to_collector_management")}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <Tabs
        defaultValue="dashboard"
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dashboard">{t("finance.tabs.dashboard")}</TabsTrigger>
          <TabsTrigger value="donations">{t("finance.tabs.donations")}</TabsTrigger>
          <TabsTrigger value="ledger">{t("finance.tabs.ledger")}</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <FinancialDashboard />
        </TabsContent>
        
        <TabsContent value="donations">
          <DonationManagement />
        </TabsContent>
        
        <TabsContent value="ledger">
          <GeneralLedger />
        </TabsContent>
      </Tabs>
    </Page>
  );
}