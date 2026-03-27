import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { DailyReconciliation } from "@shared/schema";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, 
  PlusCircle, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  FileCheck, 
  CheckSquare, 
  Lock, 
  RefreshCw 
} from "lucide-react";
import { Page } from "@/components/layout/page";
import AgentDonationFormDialog from "@/components/accountant/agent-donation-form-dialog";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function ReconciliationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const locale = i18n.language === "fr" ? fr : enUS;

  const { data: reconciliation, isLoading, error, refetch } = useQuery<DailyReconciliation>({
    queryKey: [`/api/accounting/reconciliations/${id}`],
    enabled: !!id,
  });

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "CAD",
    }).format(parseFloat(amount));
  };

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
      case "pending":
        return <Badge variant="outline">{t("accountant.status.pending")}</Badge>;
      case "reconciled":
        return <Badge variant="success">{t("accountant.status.reconciled")}</Badge>;
      case "disputed":
        return <Badge variant="destructive">{t("accountant.status.disputed")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleFormSubmit = async () => {
    await refetch();
    setIsFormOpen(false);
    toast({
      title: t("accountant.agent_donation.created"),
      description: t("accountant.agent_donation.created_description"),
    });
  };

  const handleApproveReconciliation = () => {
    toast({
      title: t("accountant.reconciliation.approved"),
      description: t("accountant.reconciliation.approved_description"),
    });
  };

  const handleCloseReconciliation = () => {
    toast({
      title: t("accountant.reconciliation.closed"),
      description: t("accountant.reconciliation.closed_description"),
    });
  };

  if (isLoading) {
    return (
      <Page title={t("accountant.loading")}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </Page>
    );
  }

  if (error || !reconciliation) {
    return (
      <Page title={t("error.title")}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-destructive">{t("error.title")}</CardTitle>
            <CardDescription>{t("error.description")}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" onClick={() => refetch()}>
              {t("action.retry")}
            </Button>
            <Button variant="outline" onClick={() => navigate("/accountant")} className="ml-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("action.back")}
            </Button>
          </CardFooter>
        </Card>
      </Page>
    );
  }

  const isReconciliationClosed = reconciliation.status === "closed";
  const isReconciliationBalanced = reconciliation.status === "balanced";
  const hasDiscrepancy = parseFloat(reconciliation.discrepancyAmount) !== 0;

  return (
    <Page title={`${t("accountant.reconciliation_details")} - ${format(new Date(reconciliation.date), "PPP", { locale })}`}>
      <div className="flex items-center mb-4">
        <Button variant="outline" onClick={() => navigate("/accountant")} className="mr-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("action.back")}
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">
          {t("accountant.reconciliation_for", { date: format(new Date(reconciliation.date), "PPP", { locale }) })}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">{t("accountant.status.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 text-lg">
              {reconciliation.status === "balanced" ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : reconciliation.status === "unbalanced" ? (
                <XCircle className="h-5 w-5 text-red-500" />
              ) : reconciliation.status === "closed" ? (
                <Lock className="h-5 w-5 text-gray-500" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
              )}
              <span>{getStatusBadge(reconciliation.status)}</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">{t("accountant.table.discrepancy")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-lg font-semibold ${hasDiscrepancy ? 'text-red-500' : 'text-green-500'}`}>
              {formatCurrency(reconciliation.discrepancyAmount)}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">{t("accountant.agent_count")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {reconciliation.agentDonations?.length || 0} {t("accountant.agents")}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 mb-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{t("accountant.summary")}</CardTitle>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => refetch()}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t("action.refresh")}
                </Button>
                {!isReconciliationClosed && (
                  <>
                    <Button 
                      onClick={() => setIsFormOpen(true)} 
                      disabled={isReconciliationClosed}
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      {t("accountant.agent_donation.add")}
                    </Button>
                    
                    {isReconciliationBalanced && (
                      <Button 
                        variant="outline" 
                        onClick={handleApproveReconciliation}
                        disabled={isReconciliationClosed}
                      >
                        <CheckSquare className="h-4 w-4 mr-2" />
                        {t("accountant.reconciliation.approve")}
                      </Button>
                    )}
                    
                    <Button 
                      variant="default" 
                      onClick={handleCloseReconciliation}
                      disabled={isReconciliationClosed}
                    >
                      <FileCheck className="h-4 w-4 mr-2" />
                      {t("accountant.reconciliation.close")}
                    </Button>
                  </>
                )}
              </div>
            </div>
            <CardDescription>
              {t("accountant.reconciliation_summary_description")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="summary">
              <TabsList className="mb-4">
                <TabsTrigger value="summary">{t("accountant.tabs.summary")}</TabsTrigger>
                <TabsTrigger value="cash">{t("accountant.tabs.cash")}</TabsTrigger>
                <TabsTrigger value="other">{t("accountant.tabs.other_payments")}</TabsTrigger>
              </TabsList>
              
              <TabsContent value="summary" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-card border rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      {t("accountant.total_expected")}
                    </h3>
                    <p className="text-2xl font-bold">
                      {formatCurrency(
                        (
                          parseFloat(reconciliation.totalCashExpected) +
                          parseFloat(reconciliation.totalCardExpected) +
                          parseFloat(reconciliation.totalCheckExpected) +
                          parseFloat(reconciliation.totalTransferExpected)
                        ).toFixed(2)
                      )}
                    </p>
                  </div>
                  
                  <div className="bg-card border rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      {t("accountant.total_received")}
                    </h3>
                    <p className="text-2xl font-bold">
                      {formatCurrency(
                        (
                          parseFloat(reconciliation.totalCashReceived) +
                          parseFloat(reconciliation.totalCardExpected) +
                          parseFloat(reconciliation.totalCheckReceived) +
                          parseFloat(reconciliation.totalTransferExpected)
                        ).toFixed(2)
                      )}
                    </p>
                  </div>
                  
                  <div className="bg-card border rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      {t("accountant.total_discrepancy")}
                    </h3>
                    <p className={`text-2xl font-bold ${hasDiscrepancy ? 'text-red-500' : 'text-green-500'}`}>
                      {formatCurrency(reconciliation.discrepancyAmount)}
                    </p>
                  </div>
                </div>
                
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-3">{t("accountant.agent_donations")}</h3>
                  {reconciliation.agentDonations && reconciliation.agentDonations.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("accountant.table.agent")}</TableHead>
                          <TableHead>{t("accountant.table.status")}</TableHead>
                          <TableHead className="text-right">{t("accountant.table.expected_cash")}</TableHead>
                          <TableHead className="text-right">{t("accountant.table.received_cash")}</TableHead>
                          <TableHead className="text-right">{t("accountant.table.difference")}</TableHead>
                          <TableHead className="text-right">{t("accountant.table.actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reconciliation.agentDonations.map((donation) => (
                          <TableRow key={donation.id}>
                            <TableCell>
                              {donation.agent?.user?.name || `Agent #${donation.agentId}`}
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(donation.status)}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(donation.expectedCashAmount)}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(donation.receivedCashAmount)}
                            </TableCell>
                            <TableCell className="text-right">
                              <span className={
                                parseFloat(donation.expectedCashAmount) === parseFloat(donation.receivedCashAmount)
                                  ? "text-green-500"
                                  : "text-red-500 font-medium"
                              }>
                                {formatCurrency(
                                  (parseFloat(donation.receivedCashAmount) - parseFloat(donation.expectedCashAmount)).toFixed(2)
                                )}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                disabled={isReconciliationClosed}>
                                {t("action.edit")}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center p-8 border rounded-lg bg-muted/10">
                      <p className="text-muted-foreground">
                        {t("accountant.no_agent_donations")}
                      </p>
                      <Button 
                        onClick={() => setIsFormOpen(true)} 
                        className="mt-4"
                        disabled={isReconciliationClosed}>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        {t("accountant.agent_donation.add_first")}
                      </Button>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="cash">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>{t("accountant.cash_summary")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <dl className="space-y-4">
                        <div className="flex justify-between">
                          <dt className="font-medium">{t("accountant.expected_cash")}</dt>
                          <dd>{formatCurrency(reconciliation.totalCashExpected)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium">{t("accountant.received_cash")}</dt>
                          <dd>{formatCurrency(reconciliation.totalCashReceived)}</dd>
                        </div>
                        <div className="flex justify-between border-t pt-4">
                          <dt className="font-bold">{t("accountant.cash_difference")}</dt>
                          <dd className={
                            parseFloat(reconciliation.totalCashExpected) === parseFloat(reconciliation.totalCashReceived)
                              ? "text-green-500 font-bold"
                              : "text-red-500 font-bold"
                          }>
                            {formatCurrency(
                              (parseFloat(reconciliation.totalCashReceived) - parseFloat(reconciliation.totalCashExpected)).toFixed(2)
                            )}
                          </dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>{t("accountant.check_summary")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <dl className="space-y-4">
                        <div className="flex justify-between">
                          <dt className="font-medium">{t("accountant.expected_checks")}</dt>
                          <dd>{formatCurrency(reconciliation.totalCheckExpected)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium">{t("accountant.received_checks")}</dt>
                          <dd>{formatCurrency(reconciliation.totalCheckReceived)}</dd>
                        </div>
                        <div className="flex justify-between border-t pt-4">
                          <dt className="font-bold">{t("accountant.check_difference")}</dt>
                          <dd className={
                            parseFloat(reconciliation.totalCheckExpected) === parseFloat(reconciliation.totalCheckReceived)
                              ? "text-green-500 font-bold"
                              : "text-red-500 font-bold"
                          }>
                            {formatCurrency(
                              (parseFloat(reconciliation.totalCheckReceived) - parseFloat(reconciliation.totalCheckExpected)).toFixed(2)
                            )}
                          </dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="other">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>{t("accountant.card_summary")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <dl className="space-y-4">
                        <div className="flex justify-between">
                          <dt className="font-medium">{t("accountant.expected_card")}</dt>
                          <dd>{formatCurrency(reconciliation.totalCardExpected)}</dd>
                        </div>
                        <div className="flex justify-between border-t pt-4">
                          <dt className="font-bold">{t("accountant.card_total")}</dt>
                          <dd className="font-bold">
                            {formatCurrency(reconciliation.totalCardExpected)}
                          </dd>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {t("accountant.card_note")}
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>{t("accountant.transfer_summary")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <dl className="space-y-4">
                        <div className="flex justify-between">
                          <dt className="font-medium">{t("accountant.expected_transfer")}</dt>
                          <dd>{formatCurrency(reconciliation.totalTransferExpected)}</dd>
                        </div>
                        <div className="flex justify-between border-t pt-4">
                          <dt className="font-bold">{t("accountant.transfer_total")}</dt>
                          <dd className="font-bold">
                            {formatCurrency(reconciliation.totalTransferExpected)}
                          </dd>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {t("accountant.transfer_note")}
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          {reconciliation.notes && (
            <CardFooter className="border-t pt-4">
              <div>
                <h4 className="font-medium mb-1">{t("accountant.notes")}</h4>
                <p className="text-muted-foreground">{reconciliation.notes}</p>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>

      {reconciliation && (
        <AgentDonationFormDialog
          open={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleFormSubmit}
          reconciliationId={reconciliation.id}
        />
      )}
    </Page>
  );
}