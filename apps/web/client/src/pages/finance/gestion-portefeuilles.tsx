import React, { useState, useMemo } from 'react';
import Layout from '@/components/layout';
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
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
import { Loader2, Eye, Search, ArrowUpDown } from "lucide-react";

const GestionPortefeuilles: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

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

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Portefeuilles</h1>
          <p className="text-muted-foreground">
            Gérez les portefeuilles des collecteurs et leurs commissions
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Portefeuilles des Collecteurs</CardTitle>
          </CardHeader>
          <CardContent>
            {/* CONTRÔLES DE RECHERCHE ET TRI - TOUJOURS VISIBLES */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-700 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-4">
                Recherche et Tri
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Barre de recherche */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Rechercher par nom de collecteur
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 h-4 w-4" />
                    <Input
                      placeholder="Tapez le nom du collecteur..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white dark:bg-gray-800 border-blue-300 focus:border-blue-500"
                    />
                  </div>
                  {searchTerm && (
                    <div className="text-sm text-blue-600 dark:text-blue-400">
                      Résultats trouvés: {filteredAndSortedData.length}
                    </div>
                  )}
                </div>

                {/* Sélecteur de tri */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Trier par Total Collected
                  </label>
                  <Select value={sortOrder} onValueChange={(value: "asc" | "desc") => setSortOrder(value)}>
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-blue-300">
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desc">Plus élevé vers plus bas (9999 → 0)</SelectItem>
                      <SelectItem value="asc">Plus bas vers plus élevé (0 → 9999)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {isLoadingWallets ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2">Chargement des portefeuilles...</span>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Collecteur</TableHead>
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
                      const commission = parseFloat(wallet.commission || 0);
                      const caution = parseFloat(wallet.caution || 0); // Use stored value
                      const capital = parseFloat(wallet.capital || 0); // Use stored value
                      const walletBalance = wallet.wallet_balance || wallet.walletBalance || 0;
                      
                      return (
                        <TableRow key={wallet.id}>
                          <TableCell>
                            <div className="font-medium">
                              {wallet.full_name || wallet.user?.username || wallet.user?.email || "Nom non disponible"}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            ${parseFloat(walletBalance).toFixed(2)}
                          </TableCell>
                          <TableCell className="font-medium text-green-600">
                            ${totalCollected.toFixed(2)}
                          </TableCell>
                          <TableCell className="font-medium text-blue-600">
                            <div className="flex flex-col">
                              <span>${commission.toFixed(2)}</span>
                              <span className="text-xs text-muted-foreground">
                                35% de ${totalCollected.toFixed(2)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-orange-600">
                            ${caution.toFixed(2)}
                          </TableCell>
                          <TableCell className="font-medium text-purple-600">
                            ${capital.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-800">
                              {wallet.status || "active"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" variant="outline">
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
              </div>
            )}

            {filteredAndSortedData.length === 0 && !isLoadingWallets && (
              <div className="py-12 text-center">
                <p className="text-muted-foreground text-lg">
                  {searchTerm ? `Aucun collecteur trouvé pour "${searchTerm}"` : "Aucun portefeuille trouvé"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default GestionPortefeuilles;