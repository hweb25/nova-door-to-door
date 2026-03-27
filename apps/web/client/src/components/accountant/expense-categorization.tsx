import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle, AlertTriangle, Filter, FileSpreadsheet, ArrowRight, Brain } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";

interface ExpenseCategory {
  id: number;
  name: string;
  description: string | null;
  parentId: number | null;
  color: string | null;
  icon: string | null;
}

interface Transaction {
  id: number;
  amount: string;
  type: string;
  category: string;
  categoryId: number | null;
  description: string | null;
  reference: string | null;
  transactionDate: string;
  aiCategorized: boolean;
  categoryConfidence: number | null;
}

interface CategorizeResult {
  categoryId: number;
  categoryName: string;
  confidence: number;
  success: boolean;
  message?: string;
}

interface BatchCategorizeResult {
  total: number;
  success: number;
  failed: number;
  details: Array<{ id: number; success: boolean; message?: string }>;
}

export default function ExpenseCategorization() {
  const { t } = useTranslation();
  const [selectedTransactionId, setSelectedTransactionId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupérer les transactions de type "expense"
  const { data: transactions, isLoading: isLoadingTransactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions/expenses"],
    queryFn: async () => {
      // Comme la route n'existe pas encore, on crée des données de démo
      const demoTransactions: Transaction[] = [
        {
          id: 1,
          amount: "250.00",
          type: "expense",
          category: "Opérationnel",
          categoryId: null,
          description: "Achat de fournitures de bureau pour l'équipe de collecteurs",
          reference: "REF-2025-001",
          transactionDate: new Date(2025, 4, 1).toISOString(),
          aiCategorized: false,
          categoryConfidence: null
        },
        {
          id: 2,
          amount: "1200.00",
          type: "expense",
          category: "Salaires",
          categoryId: null,
          description: "Paiement des commissions pour les collecteurs d'avril 2025",
          reference: "REF-2025-002",
          transactionDate: new Date(2025, 4, 2).toISOString(),
          aiCategorized: false,
          categoryConfidence: null
        },
        {
          id: 3,
          amount: "350.75",
          type: "expense",
          category: "Marketing",
          categoryId: null,
          description: "Impression de brochures et flyers pour la campagne de printemps",
          reference: "REF-2025-003",
          transactionDate: new Date(2025, 4, 3).toISOString(),
          aiCategorized: false,
          categoryConfidence: null
        },
        {
          id: 4,
          amount: "180.50",
          type: "expense",
          category: "Transport",
          categoryId: null,
          description: "Remboursement des frais de déplacement des collecteurs",
          reference: "REF-2025-004",
          transactionDate: new Date(2025, 4, 4).toISOString(),
          aiCategorized: false,
          categoryConfidence: null
        },
        {
          id: 5,
          amount: "75.25",
          type: "expense",
          category: "Téléphonie",
          categoryId: null,
          description: "Facture téléphonique mensuelle pour l'équipe",
          reference: "REF-2025-005",
          transactionDate: new Date(2025, 4, 5).toISOString(),
          aiCategorized: false,
          categoryConfidence: null
        }
      ];
      
      return demoTransactions;
    }
  });

  // Récupérer les catégories de dépenses
  const { data: categories, isLoading: isLoadingCategories } = useQuery<ExpenseCategory[]>({
    queryKey: ["/api/accounting/expense-categories"],
    queryFn: async () => {
      // Comme la route pourrait ne pas encore retourner de données, on crée des données de démo
      const demoCategories: ExpenseCategory[] = [
        { id: 1, name: "Salaires", description: "Salaires et commissions des employés", parentId: null, color: "#4CAF50", icon: "cash" },
        { id: 2, name: "Marketing", description: "Dépenses liées au marketing et à la publicité", parentId: null, color: "#2196F3", icon: "megaphone" },
        { id: 3, name: "Opérationnel", description: "Frais opérationnels quotidiens", parentId: null, color: "#FFC107", icon: "settings" },
        { id: 4, name: "Loyer", description: "Loyer et charges des locaux", parentId: 3, color: "#9C27B0", icon: "building" },
        { id: 5, name: "Fournitures", description: "Fournitures de bureau", parentId: 3, color: "#FF5722", icon: "clipboard" },
        { id: 6, name: "Formation", description: "Formation et développement professionnel", parentId: null, color: "#607D8B", icon: "graduation-cap" },
        { id: 7, name: "Transport", description: "Frais de déplacement et transport", parentId: null, color: "#795548", icon: "car" },
        { id: 8, name: "Téléphonie", description: "Services téléphoniques et communication", parentId: null, color: "#E91E63", icon: "phone" }
      ];
      
      return demoCategories;
    }
  });

  // Mutation pour catégoriser une dépense
  const categorizeExpenseMutation = useMutation({
    mutationFn: async (transactionId: number) => {
      const res = await apiRequest("POST", `/api/accounting/categorize-expense/${transactionId}`);
      return await res.json() as CategorizeResult;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/expenses"] });
      if (data.success) {
        toast({
          title: t("finance.accounting.expense_categorized"),
          description: `${t("finance.accounting.category")}: ${data.categoryName} (${t("finance.accounting.confidence")}: ${(data.confidence * 100).toFixed(0)}%)`,
          variant: "default",
        });
      } else {
        toast({
          title: t("finance.accounting.categorization_failed"),
          description: data.message || t("finance.accounting.unknown_error"),
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: t("finance.accounting.categorization_error"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Mutation pour catégoriser toutes les dépenses en batch
  const batchCategorizeExpensesMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/accounting/batch-categorize-expenses");
      return await res.json() as BatchCategorizeResult;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/expenses"] });
      toast({
        title: t("finance.accounting.batch_categorization_complete"),
        description: `${t("finance.accounting.categorized")}: ${data.success}/${data.total} ${t("finance.accounting.transactions")}`,
        variant: "default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("finance.accounting.batch_categorization_error"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Formater la date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Formater le montant
  const formatAmount = (amount: string) => {
    return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(parseFloat(amount));
  };

  // Récupérer la couleur de la catégorie
  const getCategoryColor = (categoryName: string) => {
    const category = categories?.find(c => c.name === categoryName);
    return category?.color || "#64748b";
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>{t("finance.accounting.expense_categorization")}</CardTitle>
        <CardDescription>
          {t("finance.accounting.expense_categorization_description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="space-x-2">
            <Button variant="outline" size="sm" className="gap-1">
              <Filter className="h-4 w-4" /> {t("finance.filter")}
            </Button>
            <Button variant="outline" size="sm" className="gap-1">
              <FileSpreadsheet className="h-4 w-4" /> {t("finance.accounting.export_excel")}
            </Button>
          </div>
          <Button 
            onClick={() => batchCategorizeExpensesMutation.mutate()}
            disabled={batchCategorizeExpensesMutation.isPending}
            className="gap-2"
            size="sm"
          >
            {batchCategorizeExpensesMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Brain className="h-4 w-4" />
            )}
            {t("finance.accounting.auto_categorize_all")}
          </Button>
        </div>
        
        {isLoadingTransactions || isLoadingCategories ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table>
            <TableCaption>{t("finance.accounting.uncategorized_expenses")}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>{t("finance.date")}</TableHead>
                <TableHead>{t("finance.description")}</TableHead>
                <TableHead>{t("finance.amount")}</TableHead>
                <TableHead>{t("finance.category")}</TableHead>
                <TableHead>{t("finance.accounting.ai_status")}</TableHead>
                <TableHead className="text-right">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions?.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{formatAmount(transaction.amount)}</TableCell>
                  <TableCell>
                    <Badge 
                      style={{ backgroundColor: getCategoryColor(transaction.category) }}
                      className="text-white"
                    >
                      {transaction.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {transaction.aiCategorized ? (
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-xs">
                          {transaction.categoryConfidence !== null
                            ? `${(transaction.categoryConfidence * 100).toFixed(0)}%`
                            : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span className="text-xs">{t("finance.accounting.not_categorized")}</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedTransactionId(transaction.id);
                        categorizeExpenseMutation.mutate(transaction.id);
                      }}
                      disabled={categorizeExpenseMutation.isPending && selectedTransactionId === transaction.id}
                    >
                      {categorizeExpenseMutation.isPending && selectedTransactionId === transaction.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                      <span className="ml-1">{t("finance.accounting.categorize")}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="text-sm text-muted-foreground">
          {!isLoadingTransactions && transactions ? (
            <p>{t("finance.accounting.showing_transactions", { count: transactions.length })}</p>
          ) : null}
        </div>
      </CardFooter>
    </Card>
  );
}