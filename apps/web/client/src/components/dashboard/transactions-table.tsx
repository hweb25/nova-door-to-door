import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MoreVertical } from "lucide-react";
import { format } from "date-fns";

interface TransactionTableProps {
  limit?: number;
  showPagination?: boolean;
}

const TransactionsTable: React.FC<TransactionTableProps> = ({ 
  limit = 5,
  showPagination = true 
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: [`/api/donations?limit=${limit}&offset=${(page - 1) * limit}`],
  });

  // Helper function to generate donor initials
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('');
  };

  // Helper function to format date
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return format(date, 'MMM d, h:mm a');
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  // Filter transactions based on search term
  const filteredTransactions = data?.filter((transaction: any) => {
    if (!searchTerm) return true;

    const searchLower = searchTerm.toLowerCase();
    return (
      transaction.donor_name?.toLowerCase().includes(searchLower) ||
      transaction.collector_name?.toLowerCase().includes(searchLower) ||
      transaction.amount?.toString().includes(searchLower) ||
      transaction.payment_method?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <Card className="glass-card overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300">
      <CardHeader className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-white/90 to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/90">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Recent Transactions</h2>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Input
                type="text"
                placeholder="Search transactions"
                className="pl-10 pr-4 py-2 text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg shadow-sm focus:ring-primary/20 focus:border-primary transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
            <Button size="sm" variant="outline" className="px-4 py-2 h-10 border-primary/20 hover:bg-primary/5 dark:hover:bg-primary/10 transition-all duration-200 text-primary">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </CardHeader>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-gray-50/70 dark:bg-gray-800/40">
            <TableRow className="border-gray-100 dark:border-gray-800">
              <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400 py-4">Donor</TableHead>
              <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400">Agent</TableHead>
              <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400">Amount</TableHead>
              <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400">Method</TableHead>
              <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400">Date</TableHead>
              <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="animate-spin h-8 w-8 border-t-2 border-b-2 border-primary rounded-full"></div>
                    <p>Loading transactions...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredTransactions?.length > 0 ? (
              filteredTransactions.map((transaction: any, index: number) => {
                const initials = getInitials(transaction.donor_name || 'Donateur Anonyme');
                const avatarColors = [
                  "bg-gradient-to-br from-blue-100 to-blue-200 text-primary",
                  "bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600",
                  "bg-gradient-to-br from-amber-100 to-amber-200 text-amber-600",
                  "bg-gradient-to-br from-green-100 to-green-200 text-green-600",
                  "bg-gradient-to-br from-red-100 to-red-200 text-red-600"
                ];
                const avatarColorClass = avatarColors[Math.floor(Math.random() * avatarColors.length)];

                return (
                  <TableRow 
                    key={transaction.id} 
                    className={`
                      border-t border-gray-100 dark:border-gray-800 text-sm 
                      hover:bg-gray-50/60 dark:hover:bg-gray-800/30 transition-colors duration-150
                      ${index % 2 === 0 ? 'bg-white/70 dark:bg-gray-900/70' : 'bg-gray-50/30 dark:bg-gray-800/10'}
                    `}
                  >
                    <TableCell className="py-3">
                      <div className="flex items-center">
                        <div className={`h-9 w-9 ${avatarColorClass} rounded-full flex items-center justify-center font-medium shadow-sm`}>
                          {initials}
                        </div>
                        <div className="ml-3">
                          <p className="font-medium text-gray-800 dark:text-gray-200">
                            {transaction.donor_name || "Donateur anonyme"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{transaction.donor_email || "Non renseigné"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-700 dark:text-gray-300">
                      {transaction.collector_name || "Unknown"}
                    </TableCell>
                    <TableCell className="font-semibold text-gray-800 dark:text-gray-200">
                      CAD ${parseFloat(transaction.amount).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-gray-700 dark:text-gray-300">
                      {transaction.payment_method || "Non spécifié"}
                    </TableCell>
                    <TableCell className="text-gray-500 dark:text-gray-400">
                      {formatDate(transaction.created_at)}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs px-2.5 py-1 transition-all duration-200 ${
                        transaction.status === "completed" 
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800/30" 
                          : transaction.status === "pending"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30"
                          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/30"
                      } rounded-full shadow-sm`}>
                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                      </Badge>
                    </TableCell>

                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                  <div className="flex flex-col items-center justify-center">
                    <p className="mb-2">No transactions found</p>
                    <Button variant="outline" size="sm" onClick={() => setSearchTerm("")}>Clear search</Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {showPagination && (data?.length > 0 || page > 1) && (
        <CardFooter className="p-5 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredTransactions?.length || 0} of {/* Total count would come from API */} 143 transactions
          </p>
          <div className="flex items-center gap-1">
            <Button 
              variant="outline" 
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="border-gray-200 dark:border-gray-700 hover:border-primary/50"
            >
              Previous
            </Button>
            <Button 
              variant={page === 1 ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(1)}
              className={page !== 1 ? "border-gray-200 dark:border-gray-700 hover:border-primary/50" : ""}
            >
              1
            </Button>
            <Button 
              variant={page === 2 ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(2)}
              className={page !== 2 ? "border-gray-200 dark:border-gray-700 hover:border-primary/50" : ""}
            >
              2
            </Button>
            <Button 
              variant={page === 3 ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(3)}
              className={page !== 3 ? "border-gray-200 dark:border-gray-700 hover:border-primary/50" : ""}
            >
              3
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setPage(page + 1)}
              className="border-gray-200 dark:border-gray-700 hover:border-primary/50"
            >
              Next
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
};

export default TransactionsTable;