import { useState } from "react";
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

// Schéma pour la création de demande de paiement
const createPayoutRequestSchema = z.object({
  walletId: z.coerce.number({
    required_error: "Le portefeuille est requis",
  }),
  amount: z.coerce.number({
    required_error: "Le montant est requis",
  }).min(0.01, "Le montant doit être supérieur à 0"),
  paymentMethod: z.string({
    required_error: "La méthode de paiement est requise",
  }),
  notes: z.string().optional(),
});

export default function PayoutRequests() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  
  // Mock user pour les permissions admin
  const currentUser = {
    id: 1,
    role: "admin"
  };
  
  const isAdmin = currentUser.role === "admin" || currentUser.role === "finance_manager";
  
  // Récupération des demandes de paiement
  const {
    data: payoutRequestsData,
    isLoading: isLoadingPayoutRequests,
    refetch: refetchPayoutRequests,
  } = useQuery({
    queryKey: ["/api/payout-requests", page, limit, statusFilter],
    queryFn: async () => {
      let url = `/api/payout-requests?page=${page}&limit=${limit}`;
      
      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }
      
      const response = await apiRequest("GET", url);
      return response.json();
    },
  });

  // Récupération des wallets pour le formulaire de création
  const { data: walletsData, isLoading: isLoadingWallets } = useQuery({
    queryKey: ["/api/wallets"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/wallets?status=active");
      return response.json();
    },
  });

  // Création d'une demande de paiement
  const createPayoutRequestMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createPayoutRequestSchema>) => {
      const response = await apiRequest("POST", "/api/payout-requests", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payout-requests"] });
      toast({
        title: t("common.success"),
        description: t("finance.payoutRequestCreated"),
      });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      console.error("Error creating payout request:", error);
      toast({
        title: t("common.error"),
        description: t("finance.payoutRequestCreationError"),
        variant: "destructive",
      });
    },
  });

  // Approbation d'une demande de paiement
  const approvePayoutRequestMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PATCH", `/api/payout-requests/${id}/approve`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payout-requests"] });
      toast({
        title: t("common.success"),
        description: t("finance.payoutRequestApproved"),
      });
      setIsApproveDialogOpen(false);
      setSelectedRequestId(null);
    },
    onError: (error) => {
      console.error("Error approving payout request:", error);
      toast({
        title: t("common.error"),
        description: t("finance.payoutRequestApprovalError"),
        variant: "destructive",
      });
    },
  });

  // Rejet d'une demande de paiement
  const rejectPayoutRequestMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const response = await apiRequest("PATCH", `/api/payout-requests/${id}/reject`, { reason });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payout-requests"] });
      toast({
        title: t("common.success"),
        description: t("finance.payoutRequestRejected"),
      });
      setIsRejectDialogOpen(false);
      setSelectedRequestId(null);
      setRejectionReason("");
    },
    onError: (error) => {
      console.error("Error rejecting payout request:", error);
      toast({
        title: t("common.error"),
        description: t("finance.payoutRequestRejectionError"),
        variant: "destructive",
      });
    },
  });

  // Formulaire de création de demande de paiement
  const form = useForm<z.infer<typeof createPayoutRequestSchema>>({
    resolver: zodResolver(createPayoutRequestSchema),
    defaultValues: {
      notes: "",
    },
  });

  // Soumission du formulaire
  const onSubmit = (data: z.infer<typeof createPayoutRequestSchema>) => {
    createPayoutRequestMutation.mutate(data);
  };

  // Badge du statut
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500">{t("finance.status.pending")}</Badge>;
      case "approved":
        return <Badge className="bg-green-500">{t("finance.status.approved")}</Badge>;
      case "rejected":
        return <Badge variant="destructive">{t("finance.status.rejected")}</Badge>;
      case "processing":
        return <Badge variant="secondary">{t("finance.status.processing")}</Badge>;
      case "completed":
        return <Badge className="bg-green-500">{t("finance.status.completed")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t("finance.payoutRequests")}</h2>
        <div className="flex space-x-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("finance.filterByStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("finance.status.all")}</SelectItem>
              <SelectItem value="pending">{t("finance.status.pending")}</SelectItem>
              <SelectItem value="approved">{t("finance.status.approved")}</SelectItem>
              <SelectItem value="rejected">{t("finance.status.rejected")}</SelectItem>
              <SelectItem value="processing">{t("finance.status.processing")}</SelectItem>
              <SelectItem value="completed">{t("finance.status.completed")}</SelectItem>
            </SelectContent>
          </Select>
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => refetchPayoutRequests()}
            title={t("common.refresh")}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {t("finance.createPayoutRequest")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("finance.createPayoutRequest")}</DialogTitle>
                <DialogDescription>
                  {t("finance.createPayoutRequestDescription")}
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="walletId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.wallet")}</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          defaultValue={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("finance.selectWallet")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {walletsData?.data?.map((wallet: any) => (
                              <SelectItem key={wallet.id} value={wallet.id.toString()}>
                                {wallet.user?.username || wallet.user?.email || wallet.id} - {parseFloat(wallet.balance).toFixed(2)} {wallet.currency}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.amount")}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value === "" ? "0" : e.target.value;
                              field.onChange(parseFloat(value));
                            }}
                          />
                        </FormControl>
                        <FormDescription>{t("finance.amountToWithdraw")}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("finance.paymentMethod")}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("finance.selectPaymentMethod")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                            <SelectItem value="check">Check</SelectItem>
                            <SelectItem value="paypal">PayPal</SelectItem>
                            <SelectItem value="cash">Cash</SelectItem>
                          </SelectContent>
                        </Select>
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
                        <FormDescription>{t("finance.payoutRequestNotesDescription")}</FormDescription>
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
                      disabled={createPayoutRequestMutation.isPending}
                    >
                      {createPayoutRequestMutation.isPending ? (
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
          <CardTitle>{t("finance.payoutRequests")}</CardTitle>
          <CardDescription>
            {t("finance.payoutRequestsDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingPayoutRequests ? (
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
                  <TableHead>{t("finance.amount")}</TableHead>
                  <TableHead>{t("finance.paymentMethod")}</TableHead>
                  <TableHead>{t("finance.status")}</TableHead>
                  <TableHead>{t("finance.notes")}</TableHead>
                  {isAdmin && <TableHead>{t("common.actions")}</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {payoutRequestsData?.data?.map((request: any) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">#{request.id}</TableCell>
                    <TableCell>
                      {request.createdAt
                        ? format(new Date(request.createdAt), "dd/MM/yyyy HH:mm")
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {request.wallet?.user?.username || 
                       request.wallet?.user?.email || 
                       t("common.unknown")}
                    </TableCell>
                    <TableCell className="font-medium">
                      {parseFloat(request.amount).toFixed(2)} {request.wallet?.currency || ""}
                    </TableCell>
                    <TableCell>
                      {request.paymentMethod === "bank_transfer" ? "Bank Transfer" :
                       request.paymentMethod === "check" ? "Check" :
                       request.paymentMethod === "paypal" ? "PayPal" :
                       request.paymentMethod === "cash" ? "Cash" :
                       request.paymentMethod}
                    </TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {request.notes || "-"}
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div className="flex space-x-2">
                          {request.status === "pending" && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 border-green-600 hover:bg-green-100"
                                onClick={() => {
                                  setSelectedRequestId(request.id);
                                  setIsApproveDialogOpen(true);
                                }}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                {t("finance.approveRequest")}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-600 hover:bg-red-100"
                                onClick={() => {
                                  setSelectedRequestId(request.id);
                                  setIsRejectDialogOpen(true);
                                }}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                {t("finance.rejectRequest")}
                              </Button>
                            </>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Afficher les détails de la demande de paiement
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

          {payoutRequestsData && payoutRequestsData.data && payoutRequestsData.data.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">{t("finance.noPayoutRequests")}</p>
            </div>
          )}

          {payoutRequestsData && payoutRequestsData.meta && (
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-muted-foreground">
                {t("common.showing")} {(page - 1) * limit + 1}-
                {Math.min(page * limit, payoutRequestsData.meta.total)} {t("common.of")}{" "}
                {payoutRequestsData.meta.total} {t("common.results")}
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
                  disabled={page * limit >= payoutRequestsData.meta.total}
                  onClick={() => setPage(page + 1)}
                >
                  {t("common.next")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de confirmation d'approbation */}
      <AlertDialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("finance.confirmApproval")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("finance.confirmApprovalDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedRequestId) {
                  approvePayoutRequestMutation.mutate(selectedRequestId);
                }
              }}
              disabled={approvePayoutRequestMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {approvePayoutRequestMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              {t("finance.approveRequest")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog de rejet avec raison */}
      <AlertDialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("finance.confirmRejection")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("finance.confirmRejectionDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <FormLabel>{t("finance.rejectionReason")}</FormLabel>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="mt-2"
              placeholder={t("finance.rejectionReasonPlaceholder")}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedRequestId) {
                  rejectPayoutRequestMutation.mutate({ id: selectedRequestId, reason: rejectionReason });
                }
              }}
              disabled={rejectPayoutRequestMutation.isPending || !rejectionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {rejectPayoutRequestMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <XCircle className="h-4 w-4 mr-2" />
              )}
              {t("finance.rejectRequest")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}