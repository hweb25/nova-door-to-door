import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  Calendar,
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Search,
  FileText,
  DollarSign,
  Eye,
  AlertCircle,
  BarChart,
  Send,
  Printer,
  HelpCircle,
  Coins,
  Tag,
  Upload
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ToastAction } from '@/components/ui/toast';
import CollectorProfileBadge from '../collectors/collector-profile-badge';
import { cn } from '@/lib/utils';

interface DonationsReconciliationProps {
  date?: Date;
}

const DonationsReconciliation: React.FC<DonationsReconciliationProps> = ({
  date = new Date(),
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(date);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedDonation, setSelectedDonation] = useState<any | null>(null);
  const [commentText, setCommentText] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState<boolean>(false);
  const [rejectReason, setRejectReason] = useState<string>('');
  const [discrepancyAmount, setDiscrepancyAmount] = useState<string>('');
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Format selected date for queries
  const formattedDate = format(selectedDate, 'yyyy-MM-dd');

  // Fetch daily donations for reconciliation
  const { data: donations = [], isLoading: isLoadingDonations } = useQuery({
    queryKey: ['/api/finance/daily-donations', { date: formattedDate, status: filterStatus, search: searchTerm }],
  });

  // Fetch daily summary stats
  const { data: dailySummary = {}, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['/api/finance/daily-summary', { date: formattedDate }],
  });

  // Approve donation mutation
  const approveDonationMutation = useMutation({
    mutationFn: async ({ donationId, comment, confirmedAmount }: { donationId: number, comment: string, confirmedAmount: string | null }) => {
      const response = await apiRequest('POST', `/api/finance/approve-donation/${donationId}`, {
        comment,
        confirmedAmount: confirmedAmount || undefined,
        approvedAt: new Date().toISOString(),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to approve donation');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Don approuvé',
        description: 'Le don a été approuvé avec succès',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/finance/daily-donations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/finance/daily-summary'] });
      setIsDialogOpen(false);
      setSelectedDonation(null);
      setCommentText('');
      setDiscrepancyAmount('');
    },
    onError: (error: Error) => {
      toast({
        title: 'Erreur',
        description: `Une erreur est survenue: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Reject donation mutation
  const rejectDonationMutation = useMutation({
    mutationFn: async ({ donationId, reason }: { donationId: number, reason: string }) => {
      const response = await apiRequest('POST', `/api/finance/reject-donation/${donationId}`, {
        reason,
        rejectedAt: new Date().toISOString(),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reject donation');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Don rejeté',
        description: 'Le don a été rejeté et le collecteur a été notifié',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/finance/daily-donations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/finance/daily-summary'] });
      setIsRejectDialogOpen(false);
      setSelectedDonation(null);
      setRejectReason('');
    },
    onError: (error: Error) => {
      toast({
        title: 'Erreur',
        description: `Une erreur est survenue: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Handle view donation details
  const handleViewDonation = (donation: any) => {
    setSelectedDonation(donation);
    setIsDialogOpen(true);
  };

  // Handle donation approval
  const handleApproveDonation = () => {
    if (!selectedDonation) return;
    
    approveDonationMutation.mutate({
      donationId: selectedDonation.id,
      comment: commentText,
      confirmedAmount: discrepancyAmount || null,
    });
  };

  // Handle donation rejection dialog
  const handleRejectClick = () => {
    setIsDialogOpen(false);
    setIsRejectDialogOpen(true);
  };

  // Handle donation rejection
  const handleRejectDonation = () => {
    if (!selectedDonation || !rejectReason) return;
    
    rejectDonationMutation.mutate({
      donationId: selectedDonation.id,
      reason: rejectReason,
    });
  };

  // Format currency
  const formatCurrency = (amount: string | number) => {
    if (!amount) return 'CAD 0';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Approuvé
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejeté
          </Badge>
        );
      case 'pending':
      default:
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">
            <Clock className="h-3 w-3 mr-1" />
            En attente
          </Badge>
        );
    }
  };

  // Calculate reconciliation progress
  const getReconciliationProgress = () => {
    if (!dailySummary.totalDonations) return 0;
    return Math.round((dailySummary.approvedDonations / dailySummary.totalDonations) * 100);
  };

  // Check if there is a discrepancy in donation amount
  const hasDiscrepancy = (donation: any, enteredAmount: string) => {
    if (!enteredAmount) return false;
    return parseFloat(donation.amount) !== parseFloat(enteredAmount);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Réconciliation des dons
          </h2>
          <p className="text-muted-foreground">
            Vérifiez et approuvez les dons reçus par les collecteurs
          </p>
        </div>
        <div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex items-center">
                <Calendar className="mr-2 h-4 w-4" />
                {format(selectedDate, 'PPP', { locale: fr })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="border-0"
                locale={fr}
                disabled={(date) => date > new Date() || date < new Date(new Date().getFullYear() - 1, 0, 1)}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {dailySummary.totalDonations > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-4 mb-2">
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-muted-foreground">Total des dons</h4>
                <div className="text-2xl font-bold">{dailySummary.totalDonations}</div>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-muted-foreground">Montant collecté</h4>
                <div className="text-2xl font-bold">{formatCurrency(dailySummary.totalAmount || 0)}</div>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-muted-foreground">Approuvés</h4>
                <div className="text-2xl font-bold">{dailySummary.approvedDonations || 0}</div>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-muted-foreground">Montant approuvé</h4>
                <div className="text-2xl font-bold">{formatCurrency(dailySummary.approvedAmount || 0)}</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between mb-1 text-sm">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Progression de la réconciliation
                </span>
                <span>{getReconciliationProgress()}%</span>
              </div>
              <Progress value={getReconciliationProgress()} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="pending">
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="pending" onClick={() => setFilterStatus('pending')}>
              <Clock className="h-4 w-4 mr-2" />
              En attente
              {dailySummary.pendingDonations > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {dailySummary.pendingDonations}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="approved" onClick={() => setFilterStatus('approved')}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Approuvés
            </TabsTrigger>
            <TabsTrigger value="rejected" onClick={() => setFilterStatus('rejected')}>
              <XCircle className="h-4 w-4 mr-2" />
              Rejetés
            </TabsTrigger>
            <TabsTrigger value="all" onClick={() => setFilterStatus('all')}>
              Tous
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Rechercher..."
                className="pl-8 w-60"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filtres
            </Button>
            <Button variant="outline">
              <Printer className="h-4 w-4 mr-2" />
              Imprimer
            </Button>
          </div>
        </div>

        <TabsContent value="pending" className="mt-0">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Collecteur</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Méthode</TableHead>
                    <TableHead>Reçu à</TableHead>
                    <TableHead>Région</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingDonations ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <div className="mt-2 text-sm text-muted-foreground">Chargement des données...</div>
                      </TableCell>
                    </TableRow>
                  ) : donations.length > 0 ? (
                    donations.map((donation: any) => (
                      <TableRow key={donation.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="flex items-center">
                            <CollectorProfileBadge
                              imageUrl={donation.collector?.user?.profileImage}
                              name={donation.collector?.user?.fullName || 'Collecteur'}
                              rank={donation.collector?.currentRankName || 'Distributeur'}
                              status={donation.collector?.status || 'active'}
                              size="sm"
                              className="mr-3"
                            />
                            <div>
                              <div className="font-medium">{donation.collector?.user?.fullName}</div>
                              <div className="text-xs text-muted-foreground">
                                ID: {donation.collector?.id || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="font-medium">{formatCurrency(donation.amount)}</div>
                          {donation.originalAmount && donation.originalAmount !== donation.amount && (
                            <div className="text-xs text-orange-500">
                              Ajusté: {formatCurrency(donation.originalAmount)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <Badge variant="outline">
                            {donation.paymentMethod === 'cash' && 'Espèces'}
                            {donation.paymentMethod === 'card' && 'Carte'}
                            {donation.paymentMethod === 'check' && 'Chèque'}
                            {donation.paymentMethod === 'transfer' && 'Virement'}
                            {!donation.paymentMethod && 'Inconnu'}
                          </Badge>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="text-sm">
                            {donation.createdAt && format(new Date(donation.createdAt), 'HH:mm', { locale: fr })}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="text-sm">
                            {donation.region || 'Montréal'}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          {getStatusBadge(donation.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleViewDonation(donation)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => handleViewDonation(donation)}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => {
                                setSelectedDonation(donation);
                                setIsRejectDialogOpen(true);
                              }}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <FileText className="h-8 w-8 text-muted-foreground mb-2 opacity-40" />
                          {filterStatus === 'pending' ? (
                            <>
                              <p>Aucun don en attente pour cette date</p>
                              <p className="text-sm text-muted-foreground">Tous les dons ont été traités</p>
                            </>
                          ) : filterStatus === 'approved' ? (
                            <>
                              <p>Aucun don approuvé pour cette date</p>
                              <p className="text-sm text-muted-foreground">Les dons approuvés apparaîtront ici</p>
                            </>
                          ) : filterStatus === 'rejected' ? (
                            <>
                              <p>Aucun don rejeté pour cette date</p>
                              <p className="text-sm text-muted-foreground">Les dons rejetés apparaîtront ici</p>
                            </>
                          ) : (
                            <>
                              <p>Aucun don enregistré pour cette date</p>
                              <p className="text-sm text-muted-foreground">Sélectionnez une autre date ou vérifiez les critères de recherche</p>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved" className="mt-0">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Collecteur</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Méthode</TableHead>
                    <TableHead>Approuvé par</TableHead>
                    <TableHead>Commentaire</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingDonations ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <div className="mt-2 text-sm text-muted-foreground">Chargement des données...</div>
                      </TableCell>
                    </TableRow>
                  ) : donations.length > 0 ? (
                    donations.map((donation: any) => (
                      <TableRow key={donation.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="flex items-center">
                            <CollectorProfileBadge
                              imageUrl={donation.collector?.user?.profileImage}
                              name={donation.collector?.user?.fullName || 'Collecteur'}
                              rank={donation.collector?.currentRankName || 'Distributeur'}
                              status={donation.collector?.status || 'active'}
                              size="sm"
                              className="mr-3"
                            />
                            <div>
                              <div className="font-medium">{donation.collector?.user?.fullName}</div>
                              <div className="text-xs text-muted-foreground">
                                ID: {donation.collector?.id || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="font-medium">{formatCurrency(donation.amount)}</div>
                          {donation.originalAmount && donation.originalAmount !== donation.amount && (
                            <div className="text-xs text-orange-500">
                              Original: {formatCurrency(donation.originalAmount)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <Badge variant="outline">
                            {donation.paymentMethod === 'cash' && 'Espèces'}
                            {donation.paymentMethod === 'card' && 'Carte'}
                            {donation.paymentMethod === 'check' && 'Chèque'}
                            {donation.paymentMethod === 'transfer' && 'Virement'}
                            {!donation.paymentMethod && 'Inconnu'}
                          </Badge>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="font-medium text-sm">{donation.approvedBy || 'Système'}</div>
                          <div className="text-xs text-muted-foreground">
                            {donation.approvedAt && format(new Date(donation.approvedAt), 'PPp', { locale: fr })}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="text-sm truncate max-w-[200px]">
                            {donation.approvalComment || 'Aucun commentaire'}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          {getStatusBadge(donation.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end">
                            <Button variant="ghost" size="icon" onClick={() => handleViewDonation(donation)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <CheckCircle2 className="h-8 w-8 text-muted-foreground mb-2 opacity-40" />
                          <p>Aucun don approuvé pour cette date</p>
                          <p className="text-sm text-muted-foreground">Les dons approuvés apparaîtront ici</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected" className="mt-0">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Collecteur</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Méthode</TableHead>
                    <TableHead>Rejeté par</TableHead>
                    <TableHead>Raison</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingDonations ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <div className="mt-2 text-sm text-muted-foreground">Chargement des données...</div>
                      </TableCell>
                    </TableRow>
                  ) : donations.length > 0 ? (
                    donations.map((donation: any) => (
                      <TableRow key={donation.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="flex items-center">
                            <CollectorProfileBadge
                              imageUrl={donation.collector?.user?.profileImage}
                              name={donation.collector?.user?.fullName || 'Collecteur'}
                              rank={donation.collector?.currentRankName || 'Distributeur'}
                              status={donation.collector?.status || 'active'}
                              size="sm"
                              className="mr-3"
                            />
                            <div>
                              <div className="font-medium">{donation.collector?.user?.fullName}</div>
                              <div className="text-xs text-muted-foreground">
                                ID: {donation.collector?.id || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="font-medium">{formatCurrency(donation.amount)}</div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <Badge variant="outline">
                            {donation.paymentMethod === 'cash' && 'Espèces'}
                            {donation.paymentMethod === 'card' && 'Carte'}
                            {donation.paymentMethod === 'check' && 'Chèque'}
                            {donation.paymentMethod === 'transfer' && 'Virement'}
                            {!donation.paymentMethod && 'Inconnu'}
                          </Badge>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="font-medium text-sm">{donation.rejectedBy || 'Système'}</div>
                          <div className="text-xs text-muted-foreground">
                            {donation.rejectedAt && format(new Date(donation.rejectedAt), 'PPp', { locale: fr })}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="text-sm truncate max-w-[200px]">
                            {donation.rejectionReason || 'Aucune raison spécifiée'}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          {getStatusBadge(donation.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleViewDonation(donation)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => handleViewDonation(donation)}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <XCircle className="h-8 w-8 text-muted-foreground mb-2 opacity-40" />
                          <p>Aucun don rejeté pour cette date</p>
                          <p className="text-sm text-muted-foreground">Les dons rejetés apparaîtront ici</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="mt-0">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Collecteur</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Méthode</TableHead>
                    <TableHead>Date & Heure</TableHead>
                    <TableHead>Traité par</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingDonations ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <div className="mt-2 text-sm text-muted-foreground">Chargement des données...</div>
                      </TableCell>
                    </TableRow>
                  ) : donations.length > 0 ? (
                    donations.map((donation: any) => (
                      <TableRow key={donation.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="flex items-center">
                            <CollectorProfileBadge
                              imageUrl={donation.collector?.user?.profileImage}
                              name={donation.collector?.user?.fullName || 'Collecteur'}
                              rank={donation.collector?.currentRankName || 'Distributeur'}
                              status={donation.collector?.status || 'active'}
                              size="sm"
                              className="mr-3"
                            />
                            <div>
                              <div className="font-medium">{donation.collector?.user?.fullName}</div>
                              <div className="text-xs text-muted-foreground">
                                ID: {donation.collector?.id || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="font-medium">{formatCurrency(donation.amount)}</div>
                          {donation.originalAmount && donation.originalAmount !== donation.amount && (
                            <div className="text-xs text-orange-500">
                              Original: {formatCurrency(donation.originalAmount)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <Badge variant="outline">
                            {donation.paymentMethod === 'cash' && 'Espèces'}
                            {donation.paymentMethod === 'card' && 'Carte'}
                            {donation.paymentMethod === 'check' && 'Chèque'}
                            {donation.paymentMethod === 'transfer' && 'Virement'}
                            {!donation.paymentMethod && 'Inconnu'}
                          </Badge>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="text-sm">
                            {donation.createdAt && format(new Date(donation.createdAt), 'PPp', { locale: fr })}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          <div className="text-sm">
                            {donation.status === 'approved' && donation.approvedBy}
                            {donation.status === 'rejected' && donation.rejectedBy}
                            {donation.status === 'pending' && '-'}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => handleViewDonation(donation)}>
                          {getStatusBadge(donation.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end">
                            <Button variant="ghost" size="icon" onClick={() => handleViewDonation(donation)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <FileText className="h-8 w-8 text-muted-foreground mb-2 opacity-40" />
                          <p>Aucun don enregistré pour cette date</p>
                          <p className="text-sm text-muted-foreground">Sélectionnez une autre date ou vérifiez les critères de recherche</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Donation Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Détails du don</DialogTitle>
            <DialogDescription>
              Vérifiez les détails du don avant de l'approuver ou le rejeter
            </DialogDescription>
          </DialogHeader>
          
          {selectedDonation && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-muted-foreground text-sm">Collecteur</Label>
                  <div className="flex items-center mt-1.5">
                    <CollectorProfileBadge
                      imageUrl={selectedDonation.collector?.user?.profileImage}
                      name={selectedDonation.collector?.user?.fullName || 'Collecteur'}
                      rank={selectedDonation.collector?.currentRankName || 'Distributeur'}
                      status={selectedDonation.collector?.status || 'active'}
                      size="sm"
                      className="mr-3"
                    />
                    <div>
                      <div className="font-medium">{selectedDonation.collector?.user?.fullName}</div>
                      <div className="text-xs text-muted-foreground">
                        ID: {selectedDonation.collector?.id || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">Statut</Label>
                  <div className="mt-2">
                    {getStatusBadge(selectedDonation.status)}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">Montant déclaré</Label>
                  <div className="text-xl font-semibold mt-1">
                    {formatCurrency(selectedDonation.amount)}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">Méthode de paiement</Label>
                  <div className="mt-2">
                    <Badge variant="outline">
                      {selectedDonation.paymentMethod === 'cash' && 'Espèces'}
                      {selectedDonation.paymentMethod === 'card' && 'Carte'}
                      {selectedDonation.paymentMethod === 'check' && 'Chèque'}
                      {selectedDonation.paymentMethod === 'transfer' && 'Virement'}
                      {!selectedDonation.paymentMethod && 'Inconnu'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">Date & Heure</Label>
                  <div className="font-medium mt-1.5">
                    {selectedDonation.createdAt && format(new Date(selectedDonation.createdAt), 'PPP', { locale: fr })}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {selectedDonation.createdAt && format(new Date(selectedDonation.createdAt), 'HH:mm', { locale: fr })}
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">Région</Label>
                  <div className="font-medium mt-1.5">
                    {selectedDonation.region || 'Montréal'}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              {selectedDonation.status === 'pending' && (
                <>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="verified-amount">Montant vérifié</Label>
                      <div className="flex items-center mt-1.5">
                        <DollarSign className="h-4 w-4 text-muted-foreground mr-2" />
                        <Input
                          id="verified-amount"
                          placeholder="Montant vérifié"
                          type="number"
                          step="0.01"
                          defaultValue={selectedDonation.amount}
                          value={discrepancyAmount}
                          onChange={(e) => setDiscrepancyAmount(e.target.value)}
                        />
                      </div>
                      {hasDiscrepancy(selectedDonation, discrepancyAmount) && (
                        <Alert className="mt-2 bg-amber-50 border-amber-200">
                          <AlertCircle className="h-4 w-4 text-amber-600" />
                          <AlertTitle className="text-amber-800">Écart détecté</AlertTitle>
                          <AlertDescription className="text-amber-700">
                            Il y a une différence entre le montant déclaré ({formatCurrency(selectedDonation.amount)}) et le montant vérifié ({formatCurrency(discrepancyAmount)}).
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div>
                      <Label htmlFor="comment">Commentaire (optionnel)</Label>
                      <Textarea
                        id="comment"
                        placeholder="Ajoutez un commentaire..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                  
                  <DialogFooter className="flex gap-2">
                    <Button variant="outline" onClick={handleRejectClick}>
                      <XCircle className="h-4 w-4 mr-2" />
                      Rejeter
                    </Button>
                    <Button onClick={handleApproveDonation} disabled={approveDonationMutation.isPending}>
                      {approveDonationMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Traitement...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Approuver
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </>
              )}
              
              {selectedDonation.status === 'approved' && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground text-sm">Approuvé par</Label>
                    <div className="font-medium mt-1.5">
                      {selectedDonation.approvedBy || 'Système'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {selectedDonation.approvedAt && format(new Date(selectedDonation.approvedAt), 'PPp', { locale: fr })}
                    </div>
                  </div>
                  
                  {selectedDonation.approvalComment && (
                    <div>
                      <Label className="text-muted-foreground text-sm">Commentaire</Label>
                      <div className="mt-1.5 bg-muted p-3 rounded-md text-sm">
                        {selectedDonation.approvalComment}
                      </div>
                    </div>
                  )}
                  
                  {selectedDonation.originalAmount && selectedDonation.originalAmount !== selectedDonation.amount && (
                    <Alert className="bg-blue-50 border-blue-200">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      <AlertTitle className="text-blue-800">Montant ajusté</AlertTitle>
                      <AlertDescription className="text-blue-700">
                        Le montant a été ajusté de {formatCurrency(selectedDonation.originalAmount)} à {formatCurrency(selectedDonation.amount)}.
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Fermer
                    </Button>
                  </DialogFooter>
                </div>
              )}
              
              {selectedDonation.status === 'rejected' && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground text-sm">Rejeté par</Label>
                    <div className="font-medium mt-1.5">
                      {selectedDonation.rejectedBy || 'Système'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {selectedDonation.rejectedAt && format(new Date(selectedDonation.rejectedAt), 'PPp', { locale: fr })}
                    </div>
                  </div>
                  
                  {selectedDonation.rejectionReason && (
                    <Alert className="bg-red-50 border-red-200">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertTitle className="text-red-800">Raison du rejet</AlertTitle>
                      <AlertDescription className="text-red-700">
                        {selectedDonation.rejectionReason}
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  <DialogFooter className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Fermer
                    </Button>
                    <Button onClick={() => {
                      setIsDialogOpen(false);
                      setSelectedDonation(selectedDonation);
                      // Add a small delay to avoid dialog animations clashing
                      setTimeout(() => setIsDialogOpen(true), 100);
                    }}>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Reconsidérer et approuver
                    </Button>
                  </DialogFooter>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Donation Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-red-600">Rejeter le don</DialogTitle>
            <DialogDescription>
              Veuillez indiquer la raison pour laquelle ce don est rejeté
            </DialogDescription>
          </DialogHeader>
          
          {selectedDonation && (
            <div className="space-y-4">
              <div className="flex items-center p-3 border rounded-md">
                <div className="flex items-center flex-1">
                  <CollectorProfileBadge
                    imageUrl={selectedDonation.collector?.user?.profileImage}
                    name={selectedDonation.collector?.user?.fullName || 'Collecteur'}
                    rank={selectedDonation.collector?.currentRankName || 'Distributeur'}
                    status={selectedDonation.collector?.status || 'active'}
                    size="sm"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium">{selectedDonation.collector?.user?.fullName}</div>
                    <div className="text-xs text-muted-foreground">
                      ID: {selectedDonation.collector?.id || 'N/A'}
                    </div>
                  </div>
                </div>
                <div className="font-bold">{formatCurrency(selectedDonation.amount)}</div>
              </div>
              
              <div>
                <Label htmlFor="reject-reason">Raison du rejet <span className="text-red-500">*</span></Label>
                <Textarea
                  id="reject-reason"
                  placeholder="Indiquez la raison pour laquelle ce don est rejeté..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="mt-1.5"
                />
                {rejectReason.length === 0 && (
                  <div className="text-xs text-red-500 mt-1">
                    La raison du rejet est obligatoire
                  </div>
                )}
              </div>
              
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertTitle className="text-amber-800">Important</AlertTitle>
                <AlertDescription className="text-amber-700">
                  Le rejet d'un don entraînera une notification automatique au collecteur. Assurez-vous que la raison fournie est claire et justifiée.
                </AlertDescription>
              </Alert>
              
              <DialogFooter className="flex gap-2">
                <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                  Annuler
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleRejectDonation}
                  disabled={rejectDonationMutation.isPending || rejectReason.length === 0}
                >
                  {rejectDonationMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Traitement...
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 mr-2" />
                      Confirmer le rejet
                    </>
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DonationsReconciliation;