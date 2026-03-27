import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Eye, Search } from "lucide-react";

const WalletManagement: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const { data: walletsData, isLoading: isLoadingWallets } = useQuery({
    queryKey: ["/api/wallet-data"],
    staleTime: 0,
    gcTime: 0,
  });

  // Filtrage et tri des données
  const filteredAndSortedData = useMemo(() => {
    if (!walletsData || !Array.isArray(walletsData)) return [];
    
    // Filtrage par nom de collecteur
    let filtered = walletsData.filter((wallet: any) => {
      const fullName = wallet.full_name || wallet.user?.username || wallet.user?.email || "";
      return fullName.toLowerCase().includes(searchTerm.toLowerCase());
    });
    
    // Tri par total collected
    filtered.sort((a: any, b: any) => {
      const totalA = parseFloat(a.total_collected || 0);
      const totalB = parseFloat(b.total_collected || 0);
      
      if (sortOrder === "asc") {
        return totalA - totalB;
      } else {
        return totalB - totalA;
      }
    });
    
    return filtered;
  }, [walletsData, searchTerm, sortOrder]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">{t("finance.active")}</Badge>;
      case "suspended":
        return <Badge variant="destructive">{t("finance.suspended")}</Badge>;
      case "pending":
        return <Badge variant="secondary">{t("finance.pending")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("finance.walletManagement")}</h1>
        <p className="text-muted-foreground">
          {t("finance.manageWalletsDescription")}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("finance.wallets")}</CardTitle>
          <CardDescription>
            {t("finance.walletsDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Barre de recherche et tri - Version visible améliorée */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="🔍 Rechercher par nom de collecteur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white dark:bg-gray-700 border-2 border-primary/20 focus:border-primary"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary">Trier par Total Collected :</span>
                <Select value={sortOrder} onValueChange={(value: "asc" | "desc") => setSortOrder(value)}>
                  <SelectTrigger className="w-64 bg-white dark:bg-gray-700 border-2 border-primary/20">
                    <SelectValue placeholder="Choisir l'ordre de tri" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asc">📈 Croissant (0 → 9999)</SelectItem>
                    <SelectItem value="desc">📉 Décroissant (9999 → 0)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {searchTerm && (
              <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Recherche active : "{searchTerm}" - {filteredAndSortedData.length} résultat(s)
              </div>
            )}
          </div>

          {isLoadingWallets ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Collector</TableHead>
                  <TableHead>Wallet Balance</TableHead>
                  <TableHead>Total Collected</TableHead>
                  <TableHead>Commission (35%)</TableHead>
                  <TableHead>Caution (5%)</TableHead>
                  <TableHead>Capital (5%)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedData.map((wallet: any) => {
                  const totalCollected = parseFloat(wallet.total_collected || 0);
                  const commission = totalCollected * 0.35;
                  const caution = commission * 0.05;
                  const capital = commission * 0.05;
                  const walletBalance = wallet.wallet_balance || wallet.walletBalance || 0;
                  
                  return (
                    <TableRow key={wallet.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <div>
                            <div className="font-medium">
                              {wallet.full_name || wallet.user?.username || wallet.user?.email || "Nom non disponible"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        ${parseFloat(walletBalance).toFixed(2)}
                      </TableCell>
                      <TableCell className="font-medium">
                        ${totalCollected.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-medium text-green-600">
                        ${commission.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-medium text-orange-600">
                        ${caution.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-medium text-blue-600">
                        ${capital.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`capitalize ${wallet.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                          {wallet.status || "active"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                        >
                          Adjust
                        </Button>
                        <Button 
                          size="sm" 
                          className="bg-green-600 hover:bg-green-700"
                          disabled={parseFloat(walletBalance) <= 0}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Withdraw
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {filteredAndSortedData.length === 0 && !isLoadingWallets && (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                {searchTerm ? `Aucun collecteur trouvé pour "${searchTerm}"` : "Aucun portefeuille trouvé"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WalletManagement;