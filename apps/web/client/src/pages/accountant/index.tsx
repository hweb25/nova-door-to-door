import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { DailyReconciliation } from "@shared/schema";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { Info, PlusCircle, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { Page } from "@/components/layout/page";
import ReconciliationFormDialog from "@/components/accountant/reconciliation-form-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function AccountantPage() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const locale = i18n.language === "fr" ? fr : enUS;

  const { data: reconciliations, isLoading, error, refetch } = useQuery<DailyReconciliation[]>({
    queryKey: ["/api/accounting/reconciliations"],
    enabled: true,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge variant="outline">{t("accountant.status.open")}</Badge>;
      case "balanced":
        return <Badge variant="success">{t("accountant.status.balanced")}</Badge>;
      case "unbalanced":
        return <Badge variant="destructive">{t("accountant.status.unbalanced")}</Badge>;
      case "approved":
        return <Badge variant="default">{t("accountant.status.approved")}</Badge>;
      case "closed":
        return <Badge variant="secondary">{t("accountant.status.closed")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "balanced":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "unbalanced":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "approved":
        return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case "closed":
        return <Info className="h-5 w-5 text-gray-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "CAD",
    }).format(parseFloat(amount));
  };

  const handleFormSubmit = async () => {
    await refetch();
    setIsFormOpen(false);
    toast({
      title: t("accountant.reconciliation.created"),
      description: t("accountant.reconciliation.created_description"),
    });
  };

  return (
    <Page title={t("accountant.title")}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("accountant.daily_reconciliation")}</h1>
          <p className="text-muted-foreground">
            {t("accountant.daily_reconciliation_description")}
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="h-4 w-4 mr-2" />
          {t("accountant.reconciliation.new")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : error ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-destructive">{t("error.title")}</CardTitle>
            <CardDescription>{t("error.description")}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" onClick={() => refetch()}>
              {t("action.retry")}
            </Button>
          </CardFooter>
        </Card>
      ) : !reconciliations || reconciliations.length === 0 ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t("accountant.no_reconciliations")}</CardTitle>
            <CardDescription>{t("accountant.no_reconciliations_description")}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => setIsFormOpen(true)}>
              <PlusCircle className="h-4 w-4 mr-2" />
              {t("accountant.reconciliation.create_first")}
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("accountant.reconciliations")}</CardTitle>
            <CardDescription>{t("accountant.reconciliations_description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("accountant.table.date")}</TableHead>
                  <TableHead>{t("accountant.table.status")}</TableHead>
                  <TableHead className="text-right">{t("accountant.table.expected_cash")}</TableHead>
                  <TableHead className="text-right">{t("accountant.table.received_cash")}</TableHead>
                  <TableHead className="text-right">{t("accountant.table.discrepancy")}</TableHead>
                  <TableHead className="text-right">{t("accountant.table.agent_count")}</TableHead>
                  <TableHead className="text-right">{t("accountant.table.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reconciliations.map((reconciliation) => (
                  <TableRow key={reconciliation.id}>
                    <TableCell>
                      {format(new Date(reconciliation.date), "PPP", { locale })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(reconciliation.status)}
                        <span>{getStatusBadge(reconciliation.status)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(reconciliation.totalCashExpected)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(reconciliation.totalCashReceived)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={parseFloat(reconciliation.discrepancyAmount) === 0 
                        ? "text-green-500" 
                        : "text-red-500 font-medium"}>
                        {formatCurrency(reconciliation.discrepancyAmount)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {reconciliation.agentDonations?.length || 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" asChild>
                        <Link to={`/accountant/reconciliations/${reconciliation.id}`}>
                          {t("action.details")}
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <ReconciliationFormDialog
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </Page>
  );
}