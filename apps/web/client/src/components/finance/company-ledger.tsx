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
import { Textarea } from "@/components/ui/textarea";
import { 
  Search, 
  Filter, 
  Plus, 
  FileDown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Info,
  Building2,
  Calculator,
  Briefcase,
  CalendarDays,
  CircleDollarSign
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const CompanyLedger: React.FC = () => {
  const [isAddEntryDialogOpen, setIsAddEntryDialogOpen] = useState(false);
  const [isViewDetailsDialogOpen, setIsViewDetailsDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());
  const [periodFilter, setPeriodFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [orgFilter, setOrgFilter] = useState("all");
  const [entryAmount, setEntryAmount] = useState("");
  const [entryType, setEntryType] = useState("income");
  const [entryCategory, setEntryCategory] = useState("");
  const [entryDescription, setEntryDescription] = useState("");
  const [entryReference, setEntryReference] = useState("");
  const [entryOrgId, setEntryOrgId] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const limit = 10;

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupérer les entrées du grand livre
  const { data: ledgerEntries, isLoading } = useQuery({
    queryKey: [
      "/api/company-ledger", 
      page, 
      limit, 
      yearFilter, 
      periodFilter, 
      categoryFilter, 
      typeFilter, 
      orgFilter, 
      searchTerm
    ],
  });

  // Récupérer la liste des organisations
  const { data: organizations } = useQuery({
    queryKey: ["/api/organizations"],
  });

  // Récupérer l'utilisateur courant
  const { data: currentUser } = useQuery({
    queryKey: ["/api/users/me"],
  });

  // Vérifier si l'utilisateur a les droits appropriés
  const isAdmin = currentUser?.role === "admin";
  const isAccountant = currentUser?.role === "accountant";
  const hasFinanceAccess = isAdmin || isAccountant;

  // Catégories de transactions
  const transactionCategories = [
    "donation",
    "salary",
    "rent",
    "utilities",
    "office_supplies",
    "marketing",
    "insurance",
    "taxes",
    "fees",
    "software",
    "equipment",
    "travel",
    "training",
    "consulting",
    "other"
  ];

  // Mutation pour ajouter une entrée au grand livre
  const addLedgerEntryMutation = useMutation({
    mutationFn: async ({ 
      orgId, 
      amount,
      type,
      category,
      description,
      reference,
      transactionDate,
      fiscalYear,
      fiscalPeriod
    }: { 
      orgId: number,
      amount: number,
      type: string,
      category: string,
      description: string,
      reference?: string,
      transactionDate: string,
      fiscalYear: number,
      fiscalPeriod: number
    }) => {
      return apiRequest("POST", `/api/company-ledger`, {
        orgId,
        amount,
        type,
        category,
        description,
        reference,
        transactionDate,
        fiscalYear,
        fiscalPeriod
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/company-ledger"] });
      toast({
        title: "Entrée ajoutée",
        description: "L'entrée a été ajoutée au grand livre avec succès",
      });
      handleCloseAddEntryDialog();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur d'ajout",
        description: error.message || "Une erreur est survenue lors de l'ajout de l'entrée",
        variant: "destructive",
      });
    }
  });

  // Filtrer les entrées
  const filteredEntries = ledgerEntries?.data?.filter((entry: any) => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      entry.description?.toLowerCase().includes(searchLower) ||
      entry.category?.toLowerCase().includes(searchLower) ||
      entry.reference?.toLowerCase().includes(searchLower) ||
      entry.id?.toString().includes(searchLower)
    );
  });

  // Calculer les totaux
  const calculateTotals = () => {
    if (!filteredEntries?.length) return { income: 0, expense: 0, balance: 0 };
    
    const income = filteredEntries
      .filter((entry: any) => entry.type === 'income')
      .reduce((sum: number, entry: any) => sum + parseFloat(entry.amount), 0);
      
    const expense = filteredEntries
      .filter((entry: any) => entry.type === 'expense')
      .reduce((sum: number, entry: any) => sum + parseFloat(entry.amount), 0);
      
    return { income, expense, balance: income - expense };
  };

  // Ouvrir la boîte de dialogue d'ajout d'entrée
  const handleOpenAddEntryDialog = () => {
    setEntryAmount("");
    setEntryType("income");
    setEntryCategory("");
    setEntryDescription("");
    setEntryReference("");
    setEntryOrgId(organizations?.data?.[0]?.id?.toString() || "");
    setEntryDate(new Date().toISOString().split('T')[0]);
    setIsAddEntryDialogOpen(true);
  };

  // Fermer la boîte de dialogue d'ajout d'entrée
  const handleCloseAddEntryDialog = () => {
    setIsAddEntryDialogOpen(false);
  };

  // Ouvrir la boîte de dialogue de détails
  const handleOpenViewDetailsDialog = (entry: any) => {
    setSelectedEntry(entry);
    setIsViewDetailsDialogOpen(true);
  };

  // Fermer la boîte de dialogue de détails
  const handleCloseViewDetailsDialog = () => {
    setIsViewDetailsDialogOpen(false);
    setSelectedEntry(null);
  };

  // Soumettre l'ajout d'entrée
  const handleSubmitAddEntry = () => {
    if (!entryAmount || !entryType || !entryCategory || !entryDescription || !entryOrgId || !entryDate) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }
    
    const amount = parseFloat(entryAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Montant invalide",
        description: "Le montant doit être un nombre positif",
        variant: "destructive",
      });
      return;
    }
    
    // Déterminer l'année fiscale et la période
    const transactionDate = new Date(entryDate);
    const fiscalYear = transactionDate.getFullYear();
    const fiscalPeriod = Math.floor(transactionDate.getMonth() / 3) + 1;
    
    addLedgerEntryMutation.mutate({
      orgId: parseInt(entryOrgId),
      amount,
      type: entryType,
      category: entryCategory,
      description: entryDescription,
      reference: entryReference,
      transactionDate: entryDate,
      fiscalYear,
      fiscalPeriod
    });
  };

  // Exporter le grand livre (simulé pour l'exemple)
  const handleExportLedger = () => {
    toast({
      title: "Export démarré",
      description: `Exportation du grand livre pour la période sélectionnée`,
    });
  };

  // Formater les montants en devise
  const formatCurrency = (amount: string | number, currency = "USD") => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return num.toLocaleString('fr-CA', { 
      style: 'currency', 
      currency: currency 
    });
  };

  // Formater les dates
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-CA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  // Traduire le type de transaction
  const translateType = (type: string) => {
    switch (type) {
      case 'income':
        return "Revenu";
      case 'expense':
        return "Dépense";
      case 'transfer':
        return "Transfert";
      case 'adjustment':
        return "Ajustement";
      default:
        return type;
    }
  };

  // Traduire la catégorie
  const translateCategory = (category: string) => {
    switch (category) {
      case 'donation':
        return "Don";
      case 'salary':
        return "Salaire";
      case 'rent':
        return "Loyer";
      case 'utilities':
        return "Services";
      case 'office_supplies':
        return "Fournitures de bureau";
      case 'marketing':
        return "Marketing";
      case 'insurance':
        return "Assurance";
      case 'taxes':
        return "Taxes";
      case 'fees':
        return "Frais";
      case 'software':
        return "Logiciels";
      case 'equipment':
        return "Équipement";
      case 'travel':
        return "Voyage";
      case 'training':
        return "Formation";
      case 'consulting':
        return "Conseil";
      case 'other':
        return "Autre";
      default:
        return category;
    }
  };

  // Obtenir la couleur du badge en fonction du type
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income':
        return "bg-green-100 text-green-800";
      case 'expense':
        return "bg-red-100 text-red-800";
      case 'transfer':
        return "bg-blue-100 text-blue-800";
      case 'adjustment':
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Obtenir l'icône en fonction de la catégorie
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'donation':
        return <CircleDollarSign className="h-4 w-4" />;
      case 'salary':
        return <Briefcase className="h-4 w-4" />;
      case 'rent':
        return <Building2 className="h-4 w-4" />;
      default:
        return <Calculator className="h-4 w-4" />;
    }
  };

  const totals = calculateTotals();

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher une entrée..."
              className="pl-10 w-[250px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Année" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={periodFilter} onValueChange={setPeriodFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les périodes</SelectItem>
              <SelectItem value="1">T1 (Jan-Mar)</SelectItem>
              <SelectItem value="2">T2 (Avr-Jun)</SelectItem>
              <SelectItem value="3">T3 (Jul-Sep)</SelectItem>
              <SelectItem value="4">T4 (Oct-Déc)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les types</SelectItem>
              <SelectItem value="income">Revenus</SelectItem>
              <SelectItem value="expense">Dépenses</SelectItem>
              <SelectItem value="transfer">Transferts</SelectItem>
              <SelectItem value="adjustment">Ajustements</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasFinanceAccess && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportLedger}>
              <FileDown className="h-4 w-4 mr-2" />
              Exporter
            </Button>
            <Button onClick={handleOpenAddEntryDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une entrée
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="rounded-full w-12 h-12 flex items-center justify-center bg-green-100 mb-2">
              <ArrowUp className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-medium">Revenus</h3>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.income)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="rounded-full w-12 h-12 flex items-center justify-center bg-red-100 mb-2">
              <ArrowDown className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium">Dépenses</h3>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totals.expense)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="rounded-full w-12 h-12 flex items-center justify-center bg-blue-100 mb-2">
              <Calculator className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium">Solde</h3>
            <p className={`text-2xl font-bold ${totals.balance >= 0 ? "text-blue-600" : "text-red-600"}`}>
              {formatCurrency(totals.balance)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4 border-b">
          <CardTitle>Grand livre</CardTitle>
          <CardDescription>
            Consultez et gérez les écritures comptables de l'organisation
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Organisation</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-gray-500">
                    Chargement des écritures...
                  </TableCell>
                </TableRow>
              ) : filteredEntries?.length > 0 ? (
                filteredEntries.map((entry: any) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(entry.transactionDate)}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {entry.description}
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getTypeColor(entry.type)}`}>
                        {translateType(entry.type)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {getCategoryIcon(entry.category)}
                        <span>{translateCategory(entry.category)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {entry.reference || "—"}
                    </TableCell>
                    <TableCell>
                      {entry.organization?.name || "N/A"}
                    </TableCell>
                    <TableCell className={`font-medium ${entry.type === 'income' ? 'text-green-600' : entry.type === 'expense' ? 'text-red-600' : ''}`}>
                      {formatCurrency(entry.amount, "USD")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleOpenViewDetailsDialog(entry)}
                      >
                        <Info className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-gray-500">
                    Aucune écriture trouvée
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex justify-between p-4 border-t">
          <div className="text-sm text-muted-foreground">
            Affichage de {filteredEntries?.length || 0} écritures
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              Précédent
            </Button>
            <Button variant="outline" size="sm">
              {page}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={!filteredEntries || filteredEntries.length < limit}
            >
              Suivant
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Dialogue d'ajout d'entrée */}
      <Dialog open={isAddEntryDialogOpen} onOpenChange={setIsAddEntryDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Ajouter une entrée comptable</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour créer une nouvelle entrée dans le grand livre
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entry-type">Type d'entrée</Label>
                <Select value={entryType} onValueChange={setEntryType}>
                  <SelectTrigger id="entry-type">
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Revenu</SelectItem>
                    <SelectItem value="expense">Dépense</SelectItem>
                    <SelectItem value="transfer">Transfert</SelectItem>
                    <SelectItem value="adjustment">Ajustement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="entry-category">Catégorie</Label>
                <Select value={entryCategory} onValueChange={setEntryCategory}>
                  <SelectTrigger id="entry-category">
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {transactionCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {translateCategory(category)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entry-amount">Montant</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                  <Input
                    id="entry-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    className="pl-7"
                    value={entryAmount}
                    onChange={(e) => setEntryAmount(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="entry-date">Date de transaction</Label>
                <Input
                  id="entry-date"
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="entry-org">Organisation</Label>
              <Select value={entryOrgId} onValueChange={setEntryOrgId}>
                <SelectTrigger id="entry-org">
                  <SelectValue placeholder="Sélectionner une organisation" />
                </SelectTrigger>
                <SelectContent>
                  {organizations?.data?.map((org: any) => (
                    <SelectItem key={org.id} value={org.id.toString()}>
                      {org.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="entry-description">Description</Label>
              <Textarea
                id="entry-description"
                placeholder="Description de l'entrée..."
                value={entryDescription}
                onChange={(e) => setEntryDescription(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="entry-reference">Référence (optionnel)</Label>
              <Input
                id="entry-reference"
                placeholder="Numéro de référence ou facture..."
                value={entryReference}
                onChange={(e) => setEntryReference(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseAddEntryDialog}>Annuler</Button>
            <Button 
              onClick={handleSubmitAddEntry}
              disabled={
                !entryAmount || 
                !entryType || 
                !entryCategory || 
                !entryDescription || 
                !entryOrgId || 
                !entryDate || 
                addLedgerEntryMutation.isPending
              }
            >
              {addLedgerEntryMutation.isPending ? "Ajout en cours..." : "Ajouter l'entrée"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue de détails */}
      <Dialog open={isViewDetailsDialogOpen} onOpenChange={setIsViewDetailsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Détails de l'entrée comptable</DialogTitle>
            <DialogDescription>
              Entrée #{selectedEntry?.id}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-sm">Date</Label>
                <p className="font-medium">{selectedEntry ? formatDate(selectedEntry.transactionDate) : "N/A"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Montant</Label>
                <p className={`font-medium ${selectedEntry?.type === 'income' ? 'text-green-600' : selectedEntry?.type === 'expense' ? 'text-red-600' : ''}`}>
                  {selectedEntry ? formatCurrency(selectedEntry.amount, "USD") : "0.00"}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Type</Label>
                <p>
                  <Badge className={`${getTypeColor(selectedEntry?.type || "")}`}>
                    {translateType(selectedEntry?.type || "")}
                  </Badge>
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Catégorie</Label>
                <p className="flex items-center gap-1">
                  {getCategoryIcon(selectedEntry?.category || "")}
                  <span>{translateCategory(selectedEntry?.category || "")}</span>
                </p>
              </div>
            </div>
            
            <div>
              <Label className="text-muted-foreground text-sm">Description</Label>
              <div className="p-3 bg-gray-50 rounded-md mt-1">
                <p>{selectedEntry?.description || "Aucune description"}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-sm">Référence</Label>
                <p>{selectedEntry?.reference || "Aucune référence"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Organisation</Label>
                <p>{selectedEntry?.organization?.name || "N/A"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Année fiscale</Label>
                <p>{selectedEntry?.fiscalYear}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Période</Label>
                <p>T{selectedEntry?.fiscalPeriod}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-sm">Créé par</Label>
                <p>{selectedEntry?.createdBy?.fullName || "N/A"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Date de création</Label>
                <p>{selectedEntry ? formatDate(selectedEntry.createdAt) : "N/A"}</p>
              </div>
            </div>
            
            {selectedEntry?.transactionId && (
              <div>
                <Label className="text-muted-foreground text-sm">Transaction liée</Label>
                <div className="p-3 bg-blue-50 text-blue-800 rounded-md mt-1">
                  <p className="text-sm">
                    <span className="font-medium">ID de transaction:</span> #{selectedEntry.transactionId}
                  </p>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseViewDetailsDialog}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CompanyLedger;