import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardSkeleton } from "@/components/ui/skeleton-loader";
import { Download, Filter, Search, RefreshCw } from "lucide-react";

interface PaymentHistoryTableProps {
  limit?: number;
  showFilters?: boolean;
}

// Payment methods with their labels and badge colors
const paymentMethodsConfig = {
  cash: { label: "Cash", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" },
  transfer: { label: "Bank Transfer", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300" },
  square: { label: "Square", color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300" },
  check: { label: "Check", color: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300" },
  other: { label: "Other", color: "bg-gray-100 text-gray-800 dark:bg-white/70 dark:text-[#6E6E6E]" }
};

const PaymentHistoryTable: React.FC<PaymentHistoryTableProps> = ({ 
  limit = 10, 
  showFilters = true 
}) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  // Fetch payments data with filters
  const { data: paymentsData, isLoading, refetch } = useQuery({
    queryKey: [
      "/api/collector-payments", 
      { page, limit, search: searchQuery, method: paymentMethodFilter, date: dateFilter }
    ],
  });

  const payments = paymentsData?.payments || [];
  const totalPages = paymentsData?.totalPages || 1;

  // Format date for display
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setPaymentMethodFilter("all");
    setDateFilter("");
    setPage(1);
    refetch();
  };

  // Generate CSV data for export
  const exportToCSV = () => {
    if (!payments || payments.length === 0) return;

    // Create CSV header
    let csvContent = "Collector,Amount,Payment Method,Date,Reference,Notes\n";
    
    // Add data rows
    payments.forEach((payment: any) => {
      const collectorName = payment.collector?.user?.fullName || `Collector ${payment.collectorId}`;
      const row = [
        `"${collectorName}"`,
        `"${payment.amount}"`,
        `"${payment.paymentMethod}"`,
        `"${payment.paymentDate}"`,
        `"${payment.reference || ''}"`,
        `"${payment.notes || ''}"`
      ].join(',');
      csvContent += row + '\n';
    });
    
    // Create and download CSV file
    const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `collector_payments_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return <CardSkeleton />;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <CardTitle>{t('accounting.paymentHistory') || "Payment History"}</CardTitle>
            <CardDescription>
              {t('accounting.paymentHistoryDescription') || 
                "Track all payments received from collectors"}
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            className="self-start flex items-center"
            onClick={exportToCSV}
            disabled={!payments || payments.length === 0}
          >
            <Download className="mr-2 h-4 w-4" />
            {t('accounting.exportCSV') || "Export CSV"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {showFilters && (
          <div className="mb-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                <Input
                  placeholder={t('accounting.searchPayments') || "Search by collector name or reference..."}
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && refetch()}
                />
              </div>
              
              {/* Payment method filter */}
              <div className="w-full sm:w-48">
                <Select
                  value={paymentMethodFilter}
                  onValueChange={(value) => {
                    setPaymentMethodFilter(value);
                    setPage(1);
                    refetch();
                  }}
                >
                  <SelectTrigger className="h-10">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder={t('accounting.filterByMethod') || "Filter by method"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('common.all') || "All Methods"}</SelectItem>
                    {Object.entries(paymentMethodsConfig).map(([id, config]) => (
                      <SelectItem key={id} value={id}>
                        {t(`accounting.methods.${id}`) || config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Date filter */}
              <div className="w-full sm:w-48 flex">
                <Input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setPage(1);
                    refetch();
                  }}
                  className="rounded-r-none"
                />
                {dateFilter && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setDateFilter("");
                      refetch();
                    }}
                    className="rounded-l-none border border-l-0 border-input h-10"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
            
            {/* Reset filters button */}
            {(searchQuery || paymentMethodFilter !== "all" || dateFilter) && (
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="text-xs"
                >
                  {t('common.resetFilters') || "Reset Filters"}
                </Button>
              </div>
            )}
          </div>
        )}

        {payments && payments.length > 0 ? (
          <>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('accounting.collector') || "Collector"}</TableHead>
                    <TableHead>{t('accounting.amount') || "Amount"}</TableHead>
                    <TableHead>{t('accounting.paymentMethod') || "Payment Method"}</TableHead>
                    <TableHead>{t('accounting.date') || "Date"}</TableHead>
                    <TableHead>{t('accounting.reference') || "Reference"}</TableHead>
                    <TableHead>{t('accounting.notes') || "Notes"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment: any) => {
                    const method = payment.paymentMethod as keyof typeof paymentMethodsConfig;
                    const methodConfig = paymentMethodsConfig[method] || paymentMethodsConfig.other;
                    
                    return (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">
                          {payment.collector?.user?.fullName || `Collector ${payment.collectorId}`}
                        </TableCell>
                        <TableCell>${parseFloat(payment.amount).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge className={methodConfig.color} variant="outline">
                            {t(`accounting.methods.${method}`) || methodConfig.label}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                        <TableCell className="max-w-[150px] truncate">{payment.reference || "-"}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{payment.notes || "-"}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => page > 1 && setPage(page - 1)}
                        className={page <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      // Logic for showing current page in the middle when possible
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      
                      // First and last page buttons
                      if (totalPages > 5) {
                        if (i === 0 && pageNum > 1) {
                          return (
                            <React.Fragment key={i}>
                              <PaginationItem>
                                <PaginationLink
                                  onClick={() => setPage(1)}
                                  isActive={page === 1}
                                >
                                  1
                                </PaginationLink>
                              </PaginationItem>
                              {pageNum > 2 && (
                                <PaginationItem>
                                  <PaginationLink className="cursor-default">...</PaginationLink>
                                </PaginationItem>
                              )}
                            </React.Fragment>
                          );
                        }
                        
                        if (i === 4 && pageNum < totalPages) {
                          return (
                            <React.Fragment key={i}>
                              {pageNum < totalPages - 1 && (
                                <PaginationItem>
                                  <PaginationLink className="cursor-default">...</PaginationLink>
                                </PaginationItem>
                              )}
                              <PaginationItem>
                                <PaginationLink
                                  onClick={() => setPage(totalPages)}
                                  isActive={page === totalPages}
                                >
                                  {totalPages}
                                </PaginationLink>
                              </PaginationItem>
                            </React.Fragment>
                          );
                        }
                      }
                      
                      return (
                        <PaginationItem key={i}>
                          <PaginationLink
                            onClick={() => setPage(pageNum)}
                            isActive={pageNum === page}
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}
                    
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => page < totalPages && setPage(page + 1)}
                        className={page >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-10 text-gray-500">
            <p>{t('accounting.noPaymentsFound') || "No payments found"}</p>
            {(searchQuery || paymentMethodFilter !== "all" || dateFilter) && (
              <Button
                variant="link"
                onClick={resetFilters}
                className="mt-2"
              >
                {t('accounting.clearFilters') || "Clear filters and try again"}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PaymentHistoryTable;