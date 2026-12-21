import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Layout from "@/components/layout";
import { getBureauStyle, getBureauColors } from "@/lib/bureau-colors";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import FinanceAdvanced from "./finance-advanced";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  CreditCard, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight,
  LineChart,
  BarChart3,
  BadgeCheck,
  Clock,
  ChevronRight,
  RefreshCw,
  Plus,
  Receipt
} from "lucide-react";



// Component for Donations section
const DonationsSection = () => {
  const [selectedBureau, setSelectedBureau] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Fetch bureaux for dropdown
  const { data: bureaux = [] } = useQuery<any[]>({
    queryKey: ["/api/bureaux"],
  });

  // Fetch donations based on selected bureau
  const { data: donations = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/donations", selectedBureau],
    queryFn: async () => {
      const params = selectedBureau !== "all" ? `?bureau=${selectedBureau}` : "";
      const response = await fetch(`/api/donations${params}`);
      return response.json();
    },
  });

  // Calculate pagination
  const totalPages = Math.ceil(donations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDonations = donations.slice(startIndex, startIndex + itemsPerPage);

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
    }).format(num || 0);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA');
  };

  return (
    <div className="space-y-6">
      {/* Bureau Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Filtrer par bureau</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedBureau} onValueChange={setSelectedBureau}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Sélectionner un bureau" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les bureaux</SelectItem>
              {Array.isArray(bureaux) && bureaux.map((bureau: any) => (
                <SelectItem key={bureau.id} value={bureau.id.toString()}>
                  {bureau.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Donations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Donations</CardTitle>
          <CardDescription>
            {donations.length} donation(s) trouvée(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Donateur</TableHead>
                    <TableHead>Collecteur</TableHead>
                    <TableHead>Bureau</TableHead>
                    <TableHead>Méthode de paiement</TableHead>
                    <TableHead>Montant</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedDonations.map((donation) => (
                    <TableRow key={donation.id}>
                      <TableCell>
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-mono">
                          #{donation.id}
                        </span>
                      </TableCell>
                      <TableCell>{formatDate(donation.donation_date || donation.created_at)}</TableCell>
                      <TableCell>{donation.donor_name || 'Anonyme'}</TableCell>
                      <TableCell>{donation.collector_name || 'N/A'}</TableCell>
                      <TableCell>
                        {(() => {
                          console.log('Debug - donation.bureau_id:', donation.bureau_id);
                          console.log('Debug - bureaux:', bureaux);
                          const bureau = bureaux.find(b => b.id === donation.bureau_id);
                          console.log('Debug - found bureau:', bureau);
                          if (bureau) {
                            const colors = getBureauColors(bureau.nom);
                            console.log('Debug - colors:', colors);
                            return (
                              <span 
                                className="px-2 py-1 rounded text-xs font-medium uppercase"
                                style={{ backgroundColor: colors.background, color: colors.text }}
                              >
                                {colors.name}
                              </span>
                            );
                          } else {
                            return (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                Non assigné (ID: {donation.bureau_id})
                              </span>
                            );
                          }
                        })()}
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                          {donation.payment_method || 'Espèces'}
                        </span>
                      </TableCell>
                      <TableCell>{formatCurrency(donation.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} sur {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Component for Commissions section
const CommissionsSection = () => {
  const [selectedBureau, setSelectedBureau] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Fetch bureaux for dropdown
  const { data: bureaux = [] } = useQuery<any[]>({
    queryKey: ["/api/bureaux"],
  });

  // Fetch collectors data with real donation calculations
  const { data: allCollectors = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/collectors-with-donations"],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/collectors-with-donations');
      const data = response.json ? await response.json() : response;
      console.log('Finance page - collectors data received:', data);
      console.log('Sample collector with total_collected:', data.find(c => c.total_collected > 0));
      return data;
    },
    staleTime: 30000 // Cache for 30 seconds
  });

  // Filter collectors by selected bureau
  const filteredCollectors = selectedBureau === "all" 
    ? allCollectors 
    : allCollectors.filter(collector => collector.bureau_id === parseInt(selectedBureau));

  // Calculate pagination
  const totalPages = Math.ceil(filteredCollectors.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCollectors = filteredCollectors.slice(startIndex, startIndex + itemsPerPage);
  
  // Debug log for checking data
  console.log('Finance - filtered collectors:', filteredCollectors);
  console.log('Finance - paginated collectors:', paginatedCollectors);

  // Reset page when bureau changes
  const handleBureauChange = (value: string) => {
    setSelectedBureau(value);
    setCurrentPage(1);
  };

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
    }).format(num || 0);
  };

  const calculateCommission = (totalCollected: number) => {
    // Commission calculation - 35% of total collected
    return totalCollected * 0.35;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Commissions des collecteurs</CardTitle>
          <CardDescription>
            {filteredCollectors.length} collecteur(s) trouvé(s) {selectedBureau !== "all" && `pour le bureau sélectionné`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filtre par bureau */}
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Bureau:</span>
                <Select value={selectedBureau} onValueChange={handleBureauChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sélectionner un bureau" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les bureaux</SelectItem>
                    {Array.isArray(bureaux) && bureaux.map((bureau) => (
                      <SelectItem key={bureau.id} value={bureau.id.toString()}>
                        {bureau.nom.toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Collecteur</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Bureau</TableHead>
                    <TableHead>Total collecté</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedCollectors.map((collector) => (
                    <TableRow key={collector.id}>
                      <TableCell className="font-medium">
                        {collector.users?.full_name || collector.full_name || collector.username || 'Nom non disponible'}
                      </TableCell>
                      <TableCell>{collector.users?.email || collector.email}</TableCell>
                      <TableCell>
                        {(() => {
                          const bureau = bureaux.find(b => b.id === collector.bureau_id);
                          if (bureau) {
                            const colors = getBureauColors(bureau.nom);
                            return (
                              <span 
                                className="px-2 py-1 rounded text-xs font-medium uppercase"
                                style={{ backgroundColor: colors.background, color: colors.text }}
                              >
                                {colors.name}
                              </span>
                            );
                          } else {
                            return (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                Non assigné
                              </span>
                            );
                          }
                        })()}
                      </TableCell>
                      <TableCell>{formatCurrency(collector.total_collected || 0)}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-green-600">
                            {formatCurrency(calculateCommission(collector.total_collected || 0))}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            35% de {formatCurrency(collector.total_collected || 0)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          collector.status === 'actif' ? 'bg-green-100 text-green-800' :
                          collector.status === 'inactif' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {collector.status || 'Actif'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} sur {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Component for Charges section
const ChargesSection = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCharge, setEditingCharge] = useState<any>(null);
  const itemsPerPage = 15;

  // Fetch charges data from Supabase
  const { data: charges = [], isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/charges"],
  });

  // Fetch collectors for dropdown
  const { data: collectors = [] } = useQuery<any[]>({
    queryKey: ["/api/collectors"],
  });

  const totalPages = Math.ceil(charges.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCharges = charges.slice(startIndex, endIndex);

  const handleAddCharge = () => {
    setEditingCharge(null);
    setIsDialogOpen(true);
  };

  const handleEditCharge = (charge: any) => {
    setEditingCharge(charge);
    setIsDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "payé":
      case "paid":
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Payé</span>;
      case "en_attente":
      case "pending":
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">En attente</span>;
      case "annulé":
      case "cancelled":
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">Annulé</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">{status || 'Non défini'}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="w-5 h-5" />
                Charges et Frais
              </CardTitle>
              <CardDescription>
                Gestion des charges opérationnelles et frais des collecteurs ({charges.length} charge{charges.length !== 1 ? 's' : ''})
              </CardDescription>
            </div>
            <Button onClick={handleAddCharge} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Ajouter charge
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
              <span className="ml-2 text-muted-foreground">Chargement des charges...</span>
            </div>
          ) : currentCharges.length > 0 ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Montant</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentCharges.map((charge) => (
                    <TableRow key={charge.id}>
                      <TableCell>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium uppercase">
                          {charge.type || 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">{charge.description || 'N/A'}</TableCell>
                      <TableCell className="text-right font-medium">
                        {charge.montant ? 
                          new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(charge.montant)
                          : 'Non défini'
                        }
                      </TableCell>
                      <TableCell>
                        {charge.date ? new Date(charge.date).toLocaleDateString('fr-CA') : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(charge.status)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditCharge(charge)}
                          className="h-8 px-2"
                        >
                          Modifier
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination pour les charges */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Affichage de {startIndex + 1} à {Math.min(endIndex, charges.length)} sur {charges.length} charges
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronRight className="h-4 w-4 rotate-180" />
                      Précédent
                    </Button>
                    <span className="text-sm">
                      Page {currentPage} sur {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      Suivant
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <Receipt className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-[#262626]">Aucune charge</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Aucune charge n'a été enregistrée pour le moment.</p>
              <Button onClick={handleAddCharge} className="mt-4" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter la première charge
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogue pour ajouter/modifier une charge */}
      <ChargeDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        charge={editingCharge}
        collectors={collectors}
        onSuccess={() => {
          refetch();
          setIsDialogOpen(false);
        }}
      />
    </div>
  );
};

// Schema pour la validation du formulaire de charge
const chargeFormSchema = z.object({
  description: z.string().min(1, "La description est requise"),
  type: z.string().min(1, "Le type est requis"),
  montant: z.coerce.number().min(0, "Le montant doit être positif").optional(),
  payee_le: z.string().optional(),
});

// Composant de dialogue pour ajouter/modifier une charge
interface ChargeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  charge?: any;
  collectors: any[];
  onSuccess: () => void;
}

const ChargeDialog = ({ isOpen, onClose, charge, collectors, onSuccess }: ChargeDialogProps) => {
  const { toast } = useToast();
  const isEditing = !!charge;

  const form = useForm<z.infer<typeof chargeFormSchema>>({
    resolver: zodResolver(chargeFormSchema),
    defaultValues: {
      description: "",
      type: "",
      montant: 0,
      payee_le: new Date().toISOString().slice(0, 16), // Format datetime-local
    },
  });

  // Reset form when charge changes
  useEffect(() => {
    if (charge) {
      // Convertir la date ISO en format datetime-local
      const chargeDate = charge.date ? new Date(charge.date).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16);
      form.reset({
        description: charge.description || "",
        type: charge.type || "",
        montant: charge.montant || 0,
        payee_le: chargeDate,
      });
    } else {
      form.reset({
        description: "",
        type: "",
        montant: 0,
        payee_le: new Date().toISOString().slice(0, 16),
      });
    }
  }, [charge, form]);

  // Mutation pour créer/modifier une charge
  const mutation = useMutation({
    mutationFn: async (data: z.infer<typeof chargeFormSchema>) => {
      const url = isEditing ? `/api/charges/${charge.id}` : "/api/charges";
      const method = isEditing ? "PUT" : "POST";
      return apiRequest(method, url, data);
    },
    onSuccess: () => {
      toast({
        title: "Succès",
        description: isEditing ? "Charge modifiée avec succès" : "Charge ajoutée avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/charges"] });
      onSuccess();
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof chargeFormSchema>) => {
    mutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Modifier la charge" : "Ajouter une nouvelle charge"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Modifiez les informations de la charge"
              : "Saisissez les informations de la nouvelle charge"
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type de charge</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Type de charge (ex: électricité, loyer, téléphone...)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Description de la charge..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="montant"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Montant (CAD)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value === "" ? "0" : e.target.value;
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="payee_le"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date et heure de paiement</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "Modification..." : "Ajout..."}
                  </>
                ) : (
                  isEditing ? "Modifier" : "Ajouter"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default function Finance() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("commissions");

  return (
    <Layout>
      <div className="space-y-6 pb-10">
        {/* En-tête du système financier */}
        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <h1 className="text-2xl font-bold">Système de Gestion Financière</h1>
            <p className="text-muted-foreground mt-1">Gestion des donations et commissions</p>
          </CardContent>
        </Card>

        {/* Navigation principale */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full p-0 h-auto border-b flex overflow-x-auto">
            <TabsTrigger 
              value="commissions" 
              className="py-3 px-4 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              COMMISSIONS
            </TabsTrigger>
            <TabsTrigger 
              value="charges" 
              className="py-3 px-4 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none"
            >
              <Receipt className="w-4 h-4 mr-2" />
              CHARGES
            </TabsTrigger>
            <TabsTrigger 
              value="advanced" 
              className="py-3 px-4 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              RAPPORT AGENTS DONATION
            </TabsTrigger>
          </TabsList>
          
          {/* Contenu de l'onglet des commissions */}
          <TabsContent value="commissions" className="mt-6">
            <CommissionsSection />
          </TabsContent>
          
          {/* Contenu de l'onglet des charges */}
          <TabsContent value="charges" className="mt-6">
            <ChargesSection />
          </TabsContent>
          
          {/* Contenu de l'onglet Rapport Agents Donation */}
          <TabsContent value="advanced" className="mt-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Rapport Agents Donation</CardTitle>
                  <CardDescription>
                    Tableau avancé avec filtres, pagination et export pour le suivi des donations par agent
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FinanceAdvanced />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}