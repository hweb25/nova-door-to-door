import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, RefreshCw, FileText, CheckCircle, XCircle } from "lucide-react";

// Schéma pour la création de remboursement
const createRefundSchema = z.object({
  transactionId: z.coerce.number({
    required_error: "La transaction est requise",
  }),
  amount: z.coerce.number({
    required_error: "Le montant est requis",
  }).min(0.01, "Le montant doit être supérieur à 0"),
  reason: z.string({
    required_error: "La raison est requise",
  }).min(5, "La raison doit comporter au moins 5 caractères"),
  notes: z.string().optional(),
});

export default function RefundManagement() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRefundId, setSelectedRefundId] = useState<number | null>(null);
  const [isProcessDialogOpen, setIsProcessDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  
  // Mock user pour les permissions admin
  const currentUser = {
    id: 1,
    role: "admin"
  };
  
  const isAdmin = currentUser.role === "admin" || currentUser.role === "finance_manager";
  
  // Récupération des remboursements
  const {
    data: refundsData,
    isLoading: isLoadingRefunds,
    refetch: refetchRefunds,
  } = useQuery({
    queryKey: ["/api/refunds", page, limit, statusFilter],
    queryFn: async () => {
      let url = `/api/refunds?page=${page}&limit=${limit}`;
      
      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }
      
      const response = await apiRequest("GET", url);
      return response.json();
    },
  });

  // Récupération des transactions pour le formulaire de création
  const { data: transactionsData, isLoading: isLoadingTransactions } = useQuery({
    queryKey: ["/api/transactions-for-refund"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/transactions-for-refund");
      return response.json();
    },
  });

  // Création d'un remboursement
  const createRefundMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createRefundSchema>) => {
      const response = await apiRequest("POST", "/api/refunds", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/refunds"] });
      toast({
        title: t("common.success"),
        description: t("finance.refundCreated"),
      });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      console.error("Error creating refund:", error);
      toast({
        title: t("common.error"),
        description: t("finance.refundCreationError"),
        variant: "destructive",
      });
    },
  });

  // Traitement d'un remboursement
  const processRefundMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PATCH", `/api/refunds/${id}/process`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/refunds"] });
      toast({
        title: t("common.success"),
        description: t("finance.refundProcessed"),
      });
      setIsProcessDialogOpen(false);
      setSelectedRefundId(null);
    },
    onError: (error) => {
      console.error("Error processing refund:", error);
      toast({
        title: t("common.error"),
        description: t("finance.refundProcessingError"),
        variant: "destructive",
      });
    },
  });

  // Annulation d'un remboursement
  const cancelRefundMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const response = await apiRequest("PATCH", `/api/refunds/${id}/cancel`, { reason });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/refunds"] });
      toast({
        title: t("common.success"),
        description: t("finance.refundCancelled"),
      });
      setIsCancelDialogOpen(false);
      setSelectedRefundId(null);
      setCancellationReason("");
    },
    onError: (error) => {
      console.error("Error cancelling refund:", error);
      toast({
        title: t("common.error"),
        description: t("finance.refundCancellationError"),
        variant: "destructive",
      });
    },
  });

  // Formulaire de création de remboursement
  const form = useForm<z.infer<typeof createRefundSchema>>({
    resolver: zodResolver(createRefundSchema),
    defaultValues: {
      notes: "",
    },
  });

  // Détails de la transaction sélectionnée pour le remboursement
  const selectedTransaction = form.watch("transactionId") 
    ? transactionsData?.data?.find((t: any) => t.id === form.watch("transactionId"))
    : null;

  // Montant maximum pour le remboursement (ne peut pas dépasser le montant de la transaction)
  const maxRefundAmount = selectedTransaction ? parseFloat(selectedTransaction.amount) : 0;

  // Mise à jour de la validation du montant en fonction de la transaction sélectionnée  
  useEffect(() => {
    if (selectedTransaction) {
      form.clearErrors("amount");
      form.resetField("amount", { defaultValue: maxRefundAmount });
    }
  }, [selectedTransaction, form, maxRefundAmount]);

  // Soumission du formulaire
  const onSubmit = (data: z.infer<typeof createRefundSchema>) => {
    createRefundMutation.mutate(data);
  };

  // Badge du statut
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500">{t("finance.status.pending")}</Badge>;
      case "processing":
        return <Badge variant="secondary">{t("finance.status.processing")}</Badge>;
      case "completed":
        return <Badge className="bg-green-500">{t("finance.status.completed")}</Badge>;
      case "cancelled":
        return <Badge variant="destructive">{t("finance.status.cancelled")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t("finance.refunds")}</h2>
        <div className="flex space-x-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("finance.filterByStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("finance.status.all")}</SelectItem>
              <SelectItem value="pending">{t("finance.status.pending")}</SelectItem>
              <SelectItem value="processing">{t("finance.status.processing")}</SelectItem>
              <SelectItem value="completed">{t("finance.status.completed")}</SelectItem>
              <SelectItem value="cancelled">{t("finance.status.cancelled")}</SelectItem>
            </SelectContent>
          </Select>
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => refetchRefunds()}
            title={t("common.refresh")}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {t("finance.createRefund")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("finance.createRefund")}</DialogTitle>
                <DialogDescription>
                  {t("finance.createRefundDescription")}
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="transactionId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.transaction")}</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          defaultValue={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("finance.selectTransaction")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {transactionsData?.data?.map((transaction: any) => (
                              <SelectItem key={transaction.id} value={transaction.id.toString()}>
                                #{transaction.id} - {parseFloat(transaction.amount).toFixed(2)} {transaction.wallet?.currency || ''} - {transaction.wallet?.user?.username || transaction.wallet?.user?.email}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>{t("finance.selectTransactionDescription")}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {selectedTransaction && (
                    <div className="rounded-md border p-4 bg-secondary/20">
                      <p className="font-medium">{t("finance.transactionDetails")}</p>
                      <div className="text-sm mt-2 space-y-1">
                        <p><span className="font-medium">{t("finance.id")}:</span> #{selectedTransaction.id}</p>
                        <p><span className="font-medium">{t("finance.user")}:</span> {selectedTransaction.wallet?.user?.username || selectedTransaction.wallet?.user?.email}</p>
                        <p><span className="font-medium">{t("finance.amount")}:</span> {parseFloat(selectedTransaction.amount).toFixed(2)} {selectedTransaction.wallet?.currency || ''}</p>
                        <p><span className="font-medium">{t("finance.date")}:</span> {format(new Date(selectedTransaction.createdAt), "dd/MM/yyyy HH:mm")}</p>
                      </div>
                    </div>
                  )}
                  
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.refundAmount")}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            max={maxRefundAmount}
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value === "" ? "0" : e.target.value;
                              const numValue = parseFloat(value);
                              
                              // Valider que le montant n'est pas supérieur au montant de la transaction
                              if (numValue > maxRefundAmount) {
                                field.onChange(maxRefundAmount);
                              } else {
                                field.onChange(numValue);
                              }
                            }}
                            disabled={!selectedTransaction}
                          />
                        </FormControl>
                        <FormDescription>
                          {selectedTransaction 
                            ? `${t("finance.maxRefundAmount")}: ${maxRefundAmount} ${selectedTransaction.wallet?.currency || ''}`
                            : t("finance.selectTransactionFirst")}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.refundReason")}</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormDescription>{t("finance.refundReasonDescription")}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.notes")}</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormDescription>{t("finance.notesDescription")}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" type="button">{t("common.cancel")}</Button>
                    </DialogClose>
                    <Button
                      type="submit"
                      disabled={createRefundMutation.isPending || !selectedTransaction}
                    >
                      {createRefundMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t("common.creating")}
                        </>
                      ) : (
                        t("common.create")
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("finance.refunds")}</CardTitle>
          <CardDescription>
            {t("finance.refundsDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingRefunds ? (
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
                  <TableHead>{t("finance.originalTransaction")}</TableHead>
                  <TableHead>{t("finance.amount")}</TableHead>
                  <TableHead>{t("finance.reason")}</TableHead>
                  <TableHead>{t("finance.status")}</TableHead>
                  {isAdmin && <TableHead>{t("common.actions")}</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {refundsData?.data?.map((refund: any) => (
                  <TableRow key={refund.id}>
                    <TableCell className="font-medium">#{refund.id}</TableCell>
                    <TableCell>
                      {refund.createdAt
                        ? format(new Date(refund.createdAt), "dd/MM/yyyy HH:mm")
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {refund.transaction?.wallet?.user?.username || 
                       refund.transaction?.wallet?.user?.email || 
                       t("common.unknown")}
                    </TableCell>
                    <TableCell>
                      #{refund.transactionId}
                    </TableCell>
                    <TableCell className="font-medium">
                      {parseFloat(refund.amount).toFixed(2)} {refund.transaction?.wallet?.currency || ''}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {refund.reason || "-"}
                    </TableCell>
                    <TableCell>{getStatusBadge(refund.status)}</TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div className="flex space-x-2">
                          {refund.status === "pending" && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 border-green-600 hover:bg-green-100"
                                onClick={() => {
                                  setSelectedRefundId(refund.id);
                                  setIsProcessDialogOpen(true);
                                }}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                {t("finance.processRefund")}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-600 hover:bg-red-100"
                                onClick={() => {
                                  setSelectedRefundId(refund.id);
                                  setIsCancelDialogOpen(true);
                                }}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                {t("finance.cancelRefund")}
                              </Button>
                            </>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Afficher les détails du remboursement
                            }}
                          >
                            <FileText className="h-4 w-4 mr-1" />
                            {t("common.view")}
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {refundsData && refundsData.data && refundsData.data.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">{t("finance.noRefunds")}</p>
            </div>
          )}

          {refundsData && refundsData.meta && (
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-muted-foreground">
                {t("common.showing")} {(page - 1) * limit + 1}-
                {Math.min(page * limit, refundsData.meta.total)} {t("common.of")}{" "}
                {refundsData.meta.total} {t("common.results")}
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
                  disabled={page * limit >= refundsData.meta.total}
                  onClick={() => setPage(page + 1)}
                >
                  {t("common.next")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de confirmation de traitement */}
      <AlertDialog open={isProcessDialogOpen} onOpenChange={setIsProcessDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("finance.confirmProcess")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("finance.confirmProcessDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedRefundId) {
                  processRefundMutation.mutate(selectedRefundId);
                }
              }}
              disabled={processRefundMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {processRefundMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              {t("finance.processRefund")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog d'annulation avec raison */}
      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("finance.confirmCancel")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("finance.confirmCancelDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <FormLabel>{t("finance.cancellationReason")}</FormLabel>
            <Textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              className="mt-2"
              placeholder={t("finance.cancellationReasonPlaceholder")}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedRefundId) {
                  cancelRefundMutation.mutate({ id: selectedRefundId, reason: cancellationReason });
                }
              }}
              disabled={cancelRefundMutation.isPending || !cancellationReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {cancelRefundMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <XCircle className="h-4 w-4 mr-2" />
              )}
              {t("finance.cancelRefund")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}