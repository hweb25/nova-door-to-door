import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const TransactionsTableSimple: React.FC = () => {
  const { data: transactions, isLoading } = useQuery({
    queryKey: ['/api/donations?limit=5'],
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

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-gray-50/70 dark:bg-gray-800/40">
          <TableRow className="border-gray-100 dark:border-gray-800">
            <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400 py-3 sm:py-4">Donor</TableHead>
            <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400 hidden sm:table-cell">Agent</TableHead>
            <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400">Amount</TableHead>
            <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400 hidden md:table-cell">Method</TableHead>
            <TableHead className="text-xs font-medium text-gray-500 dark:text-gray-400 hidden lg:table-cell">Date</TableHead>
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
          ) : Array.isArray(transactions) && transactions.length > 0 ? (
            transactions.slice(0, 5).map((transaction: any, index: number) => {
              const initials = getInitials(transaction.donor_name || 'Unknown');
              const avatarColors = [
                "bg-gradient-to-br from-blue-100 to-blue-200 text-primary",
                "bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600",
                "bg-gradient-to-br from-amber-100 to-amber-200 text-amber-600",
                "bg-gradient-to-br from-green-100 to-green-200 text-green-600",
                "bg-gradient-to-br from-red-100 to-red-200 text-red-600"
              ];
              const avatarColorClass = avatarColors[index % avatarColors.length];

              return (
                <TableRow 
                  key={`${transaction.id}-${index}`}
                  className={`
                    border-t border-gray-100 dark:border-gray-800 text-sm 
                    hover:bg-gray-50/60 dark:hover:bg-gray-800/30 transition-colors duration-150
                    ${index % 2 === 0 ? 'bg-white/70 dark:bg-gray-900/70' : 'bg-gray-50/30 dark:bg-gray-800/10'}
                  `}
                >
                  <TableCell className="py-2 sm:py-3">
                    <div className="flex items-center">
                      <div className={`h-8 w-8 sm:h-9 sm:w-9 ${avatarColorClass} rounded-full flex items-center justify-center font-medium shadow-sm text-xs sm:text-sm`}>
                        {initials}
                      </div>
                      <div className="ml-2 sm:ml-3 min-w-0">
                        <p className="font-medium text-gray-800 dark:text-gray-200 text-sm truncate">
                          {transaction.donor_name || "Donateur anonyme"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate sm:hidden">{transaction.collector_name || "Collecteur inconnu"}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate hidden sm:block">{transaction.donor_email || "Non renseigné"}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-700 dark:text-gray-300 hidden sm:table-cell">
                    {transaction.collector_name || "Unknown"}
                  </TableCell>
                  <TableCell className="font-semibold text-gray-800 dark:text-gray-200 text-sm">
                    ${parseFloat(transaction.amount).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-gray-700 dark:text-gray-300 hidden md:table-cell text-sm">
                    {transaction.payment_method || "Non spécifié"}
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-gray-400 hidden lg:table-cell text-xs">
                    {formatDate(transaction.created_at)}
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs px-2.5 py-1 transition-all duration-200 ${
                      transaction.status === "validé" 
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800/30" 
                        : transaction.status === "en attente"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/30"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border border-gray-200 dark:border-gray-800/30"
                    } rounded-full shadow-sm`}>
                      {transaction.status ? transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1) : "En attente"}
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
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default TransactionsTableSimple;