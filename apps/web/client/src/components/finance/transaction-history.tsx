import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw } from "lucide-react";

export default function TransactionHistory() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [walletIdFilter, setWalletIdFilter] = useState<string | undefined>(undefined);
  
  // Récupération des transactions
  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    refetch: refetchTransactions,
  } = useQuery({
    queryKey: ["/api/transactions", page, limit, typeFilter, statusFilter, walletIdFilter],
    queryFn: async () => {
      let url = `/api/transactions?page=${page}&limit=${limit}`;
      
      if (typeFilter !== "all") {
        url += `&type=${typeFilter}`;
      }
      
      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }
      
      if (walletIdFilter) {
        url += `&walletId=${walletIdFilter}`;
      }
      
      const response = await apiRequest("GET", url);
      return response.json();
    },
  });

  // Récupération des wallets pour le filtre
  const { data: walletsData, isLoading: isLoadingWallets } = useQuery({
    queryKey: ["/api/wallets"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/wallets");
      return response.json();
    },
  });

  // Format du montant avec devise
  const formatAmount = (amount: string, currency: string) => {
    const numAmount = parseFloat(amount);
    return `${numAmount >= 0 ? '+' : ''}${numAmount.toFixed(2)} ${currency}`;
  };

  // Badge du type de transaction
  const getTypeBadge = (type: string) => {
    switch (type) {
      case "deposit":
        return <Badge className="bg-green-500">{t("finance.transactionType.deposit")}</Badge>;
      case "withdrawal":
        return <Badge variant="destructive">{t("finance.transactionType.withdrawal")}</Badge>;
      case "transfer":
        return <Badge variant="outline" className="border-blue-500 text-blue-500">{t("finance.transactionType.transfer")}</Badge>;
      case "refund":
        return <Badge variant="outline" className="border-orange-500 text-orange-500">{t("finance.transactionType.refund")}</Badge>;
      case "payment":
        return <Badge variant="secondary">{t("finance.transactionType.payment")}</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  // Badge du statut de la transaction
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500">{t("finance.status.completed")}</Badge>;
      case "pending":
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500">{t("finance.status.pending")}</Badge>;
      case "failed":
        return <Badge variant="destructive">{t("finance.status.failed")}</Badge>;
      case "processing":
        return <Badge variant="secondary">{t("finance.status.processing")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t("finance.transactionHistory")}</h2>
        <div className="flex space-x-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("finance.filterByType")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("finance.transactionType.all")}</SelectItem>
              <SelectItem value="deposit">{t("finance.transactionType.deposit")}</SelectItem>
              <SelectItem value="withdrawal">{t("finance.transactionType.withdrawal")}</SelectItem>
              <SelectItem value="transfer">{t("finance.transactionType.transfer")}</SelectItem>
              <SelectItem value="refund">{t("finance.transactionType.refund")}</SelectItem>
              <SelectItem value="payment">{t("finance.transactionType.payment")}</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("finance.filterByStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("finance.status.all")}</SelectItem>
              <SelectItem value="completed">{t("finance.status.completed")}</SelectItem>
              <SelectItem value="pending">{t("finance.status.pending")}</SelectItem>
              <SelectItem value="failed">{t("finance.status.failed")}</SelectItem>
              <SelectItem value="processing">{t("finance.status.processing")}</SelectItem>
            </SelectContent>
          </Select>
          
          <Select 
            value={walletIdFilter || "all"} 
            onValueChange={(value) => setWalletIdFilter(value === "all" ? undefined : value)}
          >
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder={t("finance.filterByWallet")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("finance.allWallets")}</SelectItem>
              {walletsData?.data?.map((wallet: any) => (
                <SelectItem key={wallet.id} value={wallet.id.toString()}>
                  {wallet.user?.username || wallet.user?.email || wallet.id} - {wallet.currency}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => refetchTransactions()}
            title={t("common.refresh")}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("finance.transactions")}</CardTitle>
          <CardDescription>
            {t("finance.transactionsDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingTransactions ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("finance.id")}</TableHead>
                  <TableHead>{t("finance.date")}</TableHead>
                  <TableHead>{t("finance.user")}</TableHead>
                  <TableHead>{t("finance.type")}</TableHead>
                  <TableHead>{t("finance.amount")}</TableHead>
                  <TableHead>{t("finance.description")}</TableHead>
                  <TableHead>{t("finance.status")}</TableHead>
                  <TableHead>{t("finance.relatedUser")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactionsData?.data?.map((transaction: any) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">#{transaction.id}</TableCell>
                    <TableCell>
                      {transaction.createdAt
                        ? format(new Date(transaction.createdAt), "dd/MM/yyyy HH:mm")
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {transaction.wallet?.user?.username || 
                       transaction.wallet?.user?.email || 
                       t("common.unknown")}
                    </TableCell>
                    <TableCell>{getTypeBadge(transaction.type)}</TableCell>
                    <TableCell className={`font-medium ${parseFloat(transaction.amount) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatAmount(transaction.amount, transaction.wallet?.currency || 'USD')}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {transaction.description || "-"}
                    </TableCell>
                    <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                    <TableCell>
                      {transaction.relatedUser?.username || 
                       transaction.relatedUser?.email || 
                       "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {transactionsData && transactionsData.data && transactionsData.data.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">{t("finance.noTransactions")}</p>
            </div>
          )}

          {transactionsData && transactionsData.meta && (
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-muted-foreground">
                {t("common.showing")} {(page - 1) * limit + 1}-
                {Math.min(page * limit, transactionsData.meta.total)} {t("common.of")}{" "}
                {transactionsData.meta.total} {t("common.results")}
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  {t("common.previous")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page * limit >= transactionsData.meta.total}
                  onClick={() => setPage(page + 1)}
                >
                  {t("common.next")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}