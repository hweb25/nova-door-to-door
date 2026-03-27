import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Wallet, ArrowUp, ArrowDown, Users, Gift, AlertCircle, Target, Send } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const WalletCard: React.FC<{
  collectorId?: number;
  showAll?: boolean;
}> = ({ collectorId, showAll = true }) => {
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState<"bonus" | "penalty">("bonus");
  const [adjustmentAmount, setAdjustmentAmount] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedCollector, setSelectedCollector] = useState<any>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: collectors, isLoading } = useQuery({
    queryKey: [`/api/wallet-data${collectorId ? `/${collectorId}` : ""}`],
    staleTime: 0, // Force fresh data
    gcTime: 0, // Don't cache (updated from cacheTime in v5)
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    queryFn: () => {
      if (collectorId) {
        // If specific collector ID, filter on frontend for now
        return fetch("/api/wallet-data").then(res => res.json()).then(data => 
          data.find((c: any) => c.id === collectorId)
        );
      }
      return fetch("/api/wallet-data").then(res => res.json());
    }
  });

  // Force cache invalidation on mount
  React.useEffect(() => {
    queryClient.invalidateQueries({ queryKey: [`/api/wallet-data`] });
  }, [queryClient]);

  // Debug logging
  React.useEffect(() => {
    if (collectors) {
      console.log('WalletCard received collectors data:', collectors);
      if (Array.isArray(collectors)) {
        collectors.forEach((collector, index) => {
          console.log(`Collector ${index}:`, {
            id: collector.id,
            users: collector.users,
            full_name: collector.users?.full_name,
            username: collector.users?.username,
            email: collector.users?.email
          });
        });
      }
    }
  }, [collectors]);

  // If we have a specific collector ID, we only want that collector
  const displayCollectors = collectorId && !Array.isArray(collectors) ? [collectors] : collectors;

  const adjustWalletMutation = useMutation({
    mutationFn: async ({ id, amount, type, reason }: { id: number, amount: number, type: string, reason: string }) => {
      console.log(`Applying ${type} of ${amount} to collector ${id}`);
      
      // Calculate the adjustment amount - ensure penalty is negative
      const adjustedAmount = type === "penalty" ? -amount : amount;
      
      console.log(`Adjusted amount: ${adjustedAmount}`);
      
      // Get current balance from collectors data
      const currentCollector = displayCollectors?.find((c: any) => c.id === id);
      const currentBalance = parseFloat(currentCollector?.wallet_balance || "0");
      const newBalance = currentBalance + adjustedAmount;
      
      console.log(`Current balance: ${currentBalance}, New balance: ${newBalance}`);
      
      // Update the collector's wallet balance
      return apiRequest("PATCH", `/api/collectors/${id}`, { 
        walletBalance: newBalance.toString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Balance ajusté avec succès",
        description: `Le solde du portefeuille a été mis à jour`,
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet-data"] });
      handleCloseDialog();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur d'ajustement",
        description: error?.message || "Erreur lors de l'ajustement du solde",
        variant: "destructive",
      });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async ({ collectorId, amount }: { collectorId: number, amount: string }) => {
      console.log(`Withdrawing ${amount} from collector ${collectorId}`);
      
      const withdrawalAmount = parseFloat(amount);
      
      // Get current balance from collectors data
      const currentCollector = displayCollectors?.find((c: any) => c.id === collectorId);
      const currentBalance = parseFloat(currentCollector?.wallet_balance || "0");
      const newBalance = currentBalance - withdrawalAmount;
      
      console.log(`Current balance: ${currentBalance}, Withdrawal: ${withdrawalAmount}, New balance: ${newBalance}`);
      
      // Update the collector's wallet balance by subtracting the withdrawal amount
      return apiRequest("PATCH", `/api/collectors/${collectorId}`, { 
        walletBalance: newBalance.toString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Retrait réussi",
        description: `Le montant a été retiré avec succès du portefeuille`,
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet-data"] });
      handleCloseWithdrawDialog();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur de retrait",
        description: error?.message || "Erreur lors du retrait",
        variant: "destructive",
      });
    },
  });

  const handleOpenAdjustDialog = (collector: any) => {
    setSelectedCollector(collector);
    setIsAdjustDialogOpen(true);
  };

  const handleOpenWithdrawDialog = (collector: any) => {
    setSelectedCollector(collector);
    setIsWithdrawDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsAdjustDialogOpen(false);
    setSelectedCollector(null);
    setAdjustmentType("bonus");
    setAdjustmentAmount("");
    setAdjustmentReason("");
  };

  const handleCloseWithdrawDialog = () => {
    setIsWithdrawDialogOpen(false);
    setSelectedCollector(null);
    setWithdrawAmount("");
  };

  const handleAdjustWallet = () => {
    if (!selectedCollector || !adjustmentAmount) return;
    
    const amount = parseFloat(adjustmentAmount);
    if (isNaN(amount) || amount <= 0) return;
    
    adjustWalletMutation.mutate({
      id: selectedCollector.id,
      amount,
      type: adjustmentType,
      reason: adjustmentReason
    });
  };

  const handleWithdraw = (collector: any) => {
    const currentBalance = collector.walletBalance || collector.wallet_balance || "0";
    if (parseFloat(currentBalance) <= 0) {
      toast({
        title: "Erreur",
        description: "Aucun montant disponible pour le retrait",
        variant: "destructive",
      });
      return;
    }
    
    // Open withdraw dialog instead of immediate withdrawal
    handleOpenWithdrawDialog(collector);
  };

  const handleConfirmWithdraw = () => {
    if (!selectedCollector || !withdrawAmount) return;
    
    const amount = parseFloat(withdrawAmount);
    const currentBalance = parseFloat(selectedCollector.wallet_balance || "0");
    
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir un montant valide",
        variant: "destructive",
      });
      return;
    }
    
    if (amount > currentBalance) {
      toast({
        title: "Erreur",
        description: "Le montant demandé dépasse le solde disponible",
        variant: "destructive",
      });
      return;
    }
    
    withdrawMutation.mutate({
      collectorId: selectedCollector.id,
      amount: withdrawAmount
    });
  };

  const formatCurrency = (amount: string | number | null | undefined) => {
    if (amount === null || amount === undefined) return 'CAD 0.00';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) return 'CAD 0.00';
    return num.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' });
  };

  return (
    <>
      {showAll ? (
        <Card>
          <CardHeader className="border-b border-gray-200">
            <div className="flex justify-between items-center">
            </div>
          </CardHeader>
          <CardContent className="p-0">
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
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10 text-gray-500">
                      Loading collector wallets...
                    </TableCell>
                  </TableRow>
                ) : displayCollectors?.length > 0 ? (
                  displayCollectors.map((collector: any) => (
                    <TableRow key={collector.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <img 
                            src={collector.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(collector.full_name || collector.username || 'User')}&background=random`} 
                            alt={collector.full_name || collector.username} 
                            className="w-8 h-8 rounded-full mr-3"
                          />
                          <div>
                            <div className="font-medium">{collector.full_name || collector.users?.full_name || collector.users?.username || 'Collecteur'}</div>
                            <div className="text-xs text-gray-500">{collector.email || collector.users?.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(collector.walletBalance || collector.wallet_balance)}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(collector.totalCollected || collector.total_collected || 0)}
                      </TableCell>
                      <TableCell className="font-medium text-green-600">
                        {formatCurrency(collector.commission || (parseFloat(collector.totalCollected || collector.total_collected || "0") * 0.35))}
                      </TableCell>
                      <TableCell className="font-medium text-orange-600">
                        {formatCurrency(parseFloat(collector.walletBalance || collector.wallet_balance || "0") * 0.05)}
                      </TableCell>
                      <TableCell className="font-medium text-blue-600">
                        {formatCurrency(parseFloat(collector.walletBalance || collector.wallet_balance || "0") * 0.05)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`capitalize ${collector.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                          {collector.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleOpenAdjustDialog(collector)}
                        >
                          Adjust
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => handleWithdraw(collector)}
                          disabled={withdrawMutation.isPending || parseFloat(collector.walletBalance || collector.wallet_balance || "0") <= 0}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Send className="h-4 w-4 mr-1" />
                          {withdrawMutation.isPending ? "Envoi..." : "Withdraw"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10 text-gray-500">
                      No collectors found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Wallet className="h-5 w-5 mr-2" />
              Wallet Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-6">Loading wallet information...</div>
            ) : displayCollectors?.length > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xl font-semibold">
                      {formatCurrency(displayCollectors[0].walletBalance || displayCollectors[0].wallet_balance)}
                    </p>
                    <p className="text-sm text-gray-500">Current Balance</p>
                  </div>
                  <Button onClick={() => handleOpenAdjustDialog(displayCollectors[0])}>
                    Adjust Balance
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Bonus Multiplier</p>
                    <p className="font-semibold mt-1">
                      {(parseFloat(displayCollectors[0].bonusMultiplier || displayCollectors[0].bonus_multiplier || "1.0")).toFixed(2)}x
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Total Collected</p>
                    <p className="font-semibold mt-1">
                      {formatCurrency(displayCollectors[0].totalCollected || displayCollectors[0].total_collected || 0)}
                    </p>
                  </div>
                </div>
                
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <h3 className="text-sm font-medium mb-2">Commission Rules</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center">
                      <Target className="h-4 w-4 mr-2 text-gray-500" />
                      <span>Base commission: 5% of donations</span>
                    </li>
                    <li className="flex items-center">
                      <ArrowUp className="h-4 w-4 mr-2 text-green-500" />
                      <span>Bonus multiplier increases with higher donation volume</span>
                    </li>
                    <li className="flex items-center">
                      <Gift className="h-4 w-4 mr-2 text-purple-500" />
                      <span>Special bonuses for exceeding monthly targets</span>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                No wallet information found
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Wallet Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Wallet Balance</DialogTitle>
            <DialogDescription>
              {selectedCollector?.full_name || selectedCollector?.username || 'Collector'} - Current Balance: {selectedCollector ? formatCurrency(selectedCollector.wallet_balance || selectedCollector.walletBalance || '0') : 'CAD 0.00'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="adjustment-type">Adjustment Type</Label>
              <Select
                value={adjustmentType}
                onValueChange={(value) => setAdjustmentType(value as "bonus" | "penalty")}
              >
                <SelectTrigger id="adjustment-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bonus">Bonus (Add Funds)</SelectItem>
                  <SelectItem value="penalty">Penalty (Deduct Funds)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="adjustment-amount">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5">$</span>
                <Input
                  id="adjustment-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  className="pl-7"
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="adjustment-reason">Reason</Label>
              <Input
                id="adjustment-reason"
                placeholder="Reason for adjustment"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
              />
            </div>
            
            {adjustmentType === "penalty" && (
              <div className="flex items-start mt-2 p-3 bg-amber-50 text-amber-800 rounded-md">
                <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-sm">
                  This will reduce the collector's wallet balance. Make sure you have a valid reason for this deduction.
                </p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>Cancel</Button>
            <Button 
              onClick={handleAdjustWallet}
              disabled={!adjustmentAmount || parseFloat(adjustmentAmount) <= 0 || adjustWalletMutation.isPending}
              variant={adjustmentType === "penalty" ? "destructive" : "default"}
            >
              {adjustWalletMutation.isPending ? "Processing..." : adjustmentType === "bonus" ? "Add Funds" : "Deduct Funds"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Retrait de fonds</DialogTitle>
            <DialogDescription>
              Retirez des fonds du portefeuille de {selectedCollector?.users?.full_name || 'ce collecteur'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Solde actuel</Label>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(selectedCollector?.wallet_balance || "0")}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">Montant à retirer</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="withdraw-amount"
                  type="number"
                  min="0"
                  max={selectedCollector?.wallet_balance || "0"}
                  step="0.01"
                  placeholder="0.00"
                  className="pl-7"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Maximum disponible: {formatCurrency(selectedCollector?.wallet_balance || "0")}
              </p>
            </div>
            
            <div className="flex items-start mt-2 p-3 bg-blue-50 text-blue-800 rounded-md">
              <Send className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
              <p className="text-sm">
                Le montant sera retiré du portefeuille du collecteur et peut être envoyé via votre méthode de paiement préférée.
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseWithdrawDialog}>Annuler</Button>
            <Button 
              onClick={handleConfirmWithdraw}
              disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0 || withdrawMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {withdrawMutation.isPending ? "Traitement..." : "Confirmer le retrait"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WalletCard;
