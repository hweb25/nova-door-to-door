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
  FilePlus, 
  FileText, 
  Send,
  FileDown,
  ExternalLink,
  Eye,
  Download,
  Mail,
  Printer,
  Calendar,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const FiscalReceipts: React.FC = () => {
  const [isCreateReceiptDialogOpen, setIsCreateReceiptDialogOpen] = useState(false);
  const [isViewReceiptDialogOpen, setIsViewReceiptDialogOpen] = useState(false);
  const [isGenerateMultipleDialogOpen, setIsGenerateMultipleDialogOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [selectedDonation, setSelectedDonation] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());
  const [statusFilter, setStatusFilter] = useState("all");
  const [batchYear, setBatchYear] = useState(new Date().getFullYear().toString());
  const [batchOrgId, setBatchOrgId] = useState("");
  const limit = 10;

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupérer la liste des reçus fiscaux
  const { data: receipts, isLoading } = useQuery({
    queryKey: ["/api/fiscal-receipts", page, limit, yearFilter, statusFilter, searchTerm],
  });

  // Récupérer la liste des donations (pour la création de reçus)
  const { data: donations } = useQuery({
    queryKey: ["/api/donations"],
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

  // Mutation pour créer un reçu fiscal
  const createReceiptMutation = useMutation({
    mutationFn: async ({ 
      donationId, 
      year, 
      orgId 
    }: { 
      donationId: number, 
      year: number, 
      orgId: number 
    }) => {
      return apiRequest("POST", `/api/fiscal-receipts`, {
        donationId,
        year,
        orgId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fiscal-receipts"] });
      toast({
        title: "Reçu créé",
        description: "Le reçu fiscal a été créé avec succès",
      });
      handleCloseCreateReceiptDialog();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur de création",
        description: error.message || "Une erreur est survenue lors de la création du reçu",
        variant: "destructive",
      });
    }
  });

  // Mutation pour envoyer un reçu par email
  const sendReceiptMutation = useMutation({
    mutationFn: async ({ 
      receiptId 
    }: { 
      receiptId: number 
    }) => {
      return apiRequest("POST", `/api/fiscal-receipts/${receiptId}/send`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fiscal-receipts"] });
      toast({
        title: "Reçu envoyé",
        description: "Le reçu fiscal a été envoyé par email avec succès",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur d'envoi",
        description: error.message || "Une erreur est survenue lors de l'envoi du reçu",
        variant: "destructive",
      });
    }
  });

  // Mutation pour générer un lot de reçus
  const generateBatchMutation = useMutation({
    mutationFn: async ({ 
      year, 
      orgId 
    }: { 
      year: number, 
      orgId: number 
    }) => {
      return apiRequest("POST", `/api/fiscal-receipts/batch`, {
        year,
        orgId
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/fiscal-receipts"] });
      toast({
        title: "Génération terminée",
        description: `${data.count} reçus fiscaux ont été générés avec succès`,
      });
      handleCloseGenerateMultipleDialog();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur de génération",
        description: error.message || "Une erreur est survenue lors de la génération des reçus",
        variant: "destructive",
      });
    }
  });

  // Filtrer les reçus
  const filteredReceipts = receipts?.data?.filter((receipt: any) => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      receipt.donorName?.toLowerCase().includes(searchLower) ||
      receipt.donorEmail?.toLowerCase().includes(searchLower) ||
      receipt.receiptNumber?.toLowerCase().includes(searchLower) ||
      receipt.id?.toString().includes(searchLower) ||
      receipt.donation?.id?.toString().includes(searchLower)
    );
  });

  // Ouvrir la boîte de dialogue de création de reçu
  const handleOpenCreateReceiptDialog = (donation: any = null) => {
    setSelectedDonation(donation);
    setIsCreateReceiptDialogOpen(true);
  };

  // Fermer la boîte de dialogue de création de reçu
  const handleCloseCreateReceiptDialog = () => {
    setIsCreateReceiptDialogOpen(false);
    setSelectedDonation(null);
  };

  // Ouvrir la boîte de dialogue d'affichage de reçu
  const handleOpenViewReceiptDialog = (receipt: any) => {
    setSelectedReceipt(receipt);
    setIsViewReceiptDialogOpen(true);
  };

  // Fermer la boîte de dialogue d'affichage de reçu
  const handleCloseViewReceiptDialog = () => {
    setIsViewReceiptDialogOpen(false);
    setSelectedReceipt(null);
  };

  // Ouvrir la boîte de dialogue de génération multiple
  const handleOpenGenerateMultipleDialog = () => {
    setBatchYear(new Date().getFullYear().toString());
    setBatchOrgId("");
    setIsGenerateMultipleDialogOpen(true);
  };

  // Fermer la boîte de dialogue de génération multiple
  const handleCloseGenerateMultipleDialog = () => {
    setIsGenerateMultipleDialogOpen(false);
  };

  // Soumettre la création d'un reçu
  const handleSubmitCreateReceipt = () => {
    if (!selectedDonation) return;
    
    createReceiptMutation.mutate({
      donationId: selectedDonation.id,
      year: parseInt(yearFilter),
      orgId: parseInt(organizations?.data?.[0]?.id || "1")
    });
  };

  // Envoyer un reçu par email
  const handleSendReceipt = (receipt: any) => {
    if (!receipt) return;
    
    sendReceiptMutation.mutate({
      receiptId: receipt.id
    });
  };

  // Générer un lot de reçus
  const handleSubmitGenerateBatch = () => {
    if (!batchYear || !batchOrgId) return;
    
    generateBatchMutation.mutate({
      year: parseInt(batchYear),
      orgId: parseInt(batchOrgId)
    });
  };

  // Télécharger un reçu (simulé pour l'exemple)
  const handleDownloadReceipt = (receipt: any) => {
    if (!receipt) return;
    
    // Dans une implémentation réelle, cela ouvrirait le PDF ou le téléchargerait
    toast({
      title: "Téléchargement démarré",
      description: `Téléchargement du reçu #${receipt.receiptNumber}`,
    });
  };

  // Télécharger tous les reçus (simulé pour l'exemple)
  const handleDownloadAllReceipts = () => {
    // Dans une implémentation réelle, cela générerait un ZIP avec tous les PDF
    toast({
      title: "Téléchargement démarré",
      description: `Téléchargement de tous les reçus fiscaux (${yearFilter})`,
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

  // Obtenir la couleur du badge en fonction du statut
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'issued':
        return "bg-blue-100 text-blue-800";
      case 'sent':
        return "bg-green-100 text-green-800";
      case 'viewed':
        return "bg-purple-100 text-purple-800";
      case 'downloaded':
        return "bg-indigo-100 text-indigo-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Traduire le statut
  const translateStatus = (status: string) => {
    switch (status) {
      case 'issued':
        return "Émis";
      case 'sent':
        return "Envoyé";
      case 'viewed':
        return "Consulté";
      case 'downloaded':
        return "Téléchargé";
      default:
        return status;
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un reçu..."
              className="pl-10 w-[250px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="w-[120px]">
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="issued">Émis</SelectItem>
              <SelectItem value="sent">Envoyés</SelectItem>
              <SelectItem value="viewed">Consultés</SelectItem>
              <SelectItem value="downloaded">Téléchargés</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadAllReceipts}>
            <FileDown className="h-4 w-4 mr-2" />
            Télécharger tout
          </Button>
          {hasFinanceAccess && (
            <Button onClick={handleOpenGenerateMultipleDialog}>
              <FilePlus className="h-4 w-4 mr-2" />
              Générer un lot
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4 border-b">
          <CardTitle>Reçus fiscaux</CardTitle>
          <CardDescription>
            Gérez les reçus fiscaux pour les donations
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Numéro</TableHead>
                <TableHead>Date d'émission</TableHead>
                <TableHead>Donateur</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Donation ID</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                    Chargement des reçus...
                  </TableCell>
                </TableRow>
              ) : filteredReceipts?.length > 0 ? (
                filteredReceipts.map((receipt: any) => (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-medium">
                      {receipt.receiptNumber}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(receipt.issuedAt)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div>{receipt.donorName}</div>
                        <div className="text-xs text-muted-foreground">{receipt.donorEmail || "Aucun email"}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(receipt.amount, "USD")}
                    </TableCell>
                    <TableCell>
                      #{receipt.donationId}
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(receipt.status)}`}>
                        {translateStatus(receipt.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleOpenViewReceiptDialog(receipt)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDownloadReceipt(receipt)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        {hasFinanceAccess && receipt.donorEmail && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleSendReceipt(receipt)}
                            disabled={sendReceiptMutation.isPending}
                          >
                            <Mail className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                    Aucun reçu fiscal trouvé
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex justify-between p-4 border-t">
          <div className="text-sm text-muted-foreground">
            Affichage de {filteredReceipts?.length || 0} reçus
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
              disabled={!filteredReceipts || filteredReceipts.length < limit}
            >
              Suivant
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Dialogue de création de reçu fiscal */}
      <Dialog open={isCreateReceiptDialogOpen} onOpenChange={setIsCreateReceiptDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Créer un reçu fiscal</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour créer un nouveau reçu fiscal
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="donation-select">Donation</Label>
              <Select 
                value={selectedDonation?.id?.toString() || ""} 
                onValueChange={(value) => {
                  const donation = donations?.data?.find((d: any) => d.id.toString() === value);
                  setSelectedDonation(donation);
                }}
                disabled={!!selectedDonation}
              >
                <SelectTrigger id="donation-select">
                  <SelectValue placeholder="Sélectionner une donation" />
                </SelectTrigger>
                <SelectContent>
                  {donations?.data?.filter((d: any) => 
                    // Ne montrer que les donations sans reçu fiscal pour l'année en cours
                    !d.fiscalReceipts?.some((r: any) => r.year === parseInt(yearFilter))
                  ).map((donation: any) => (
                    <SelectItem key={donation.id} value={donation.id.toString()}>
                      #{donation.id} - {donation.donorName} - {formatCurrency(donation.amount, "USD")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedDonation && (
              <div className="p-3 bg-gray-50 rounded-md">
                <h4 className="font-medium mb-2">Détails de la donation</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Donateur:</span>
                    <p>{selectedDonation.donorName}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p>{selectedDonation.donorEmail || "Non spécifié"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Date:</span>
                    <p>{formatDate(selectedDonation.donatedAt)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Montant:</span>
                    <p className="font-medium">{formatCurrency(selectedDonation.amount, "USD")}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="year-select">Année fiscale</Label>
              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger id="year-select">
                  <SelectValue placeholder="Sélectionner une année" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="org-select">Organisation</Label>
              <Select 
                value={organizations?.data?.[0]?.id?.toString() || ""}
                disabled={!organizations?.data?.length}
              >
                <SelectTrigger id="org-select">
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
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseCreateReceiptDialog}>Annuler</Button>
            <Button 
              onClick={handleSubmitCreateReceipt}
              disabled={!selectedDonation || createReceiptMutation.isPending}
            >
              {createReceiptMutation.isPending ? "Création..." : "Créer le reçu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue d'affichage de reçu fiscal */}
      <Dialog open={isViewReceiptDialogOpen} onOpenChange={setIsViewReceiptDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Reçu fiscal #{selectedReceipt?.receiptNumber}</DialogTitle>
            <DialogDescription>
              Émis le {selectedReceipt ? formatDate(selectedReceipt.issuedAt) : "N/A"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="p-6 border rounded-md bg-white">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold">{organizations?.data?.[0]?.name || "Association Khouna"}</h3>
                  <p className="text-sm text-gray-600">{organizations?.data?.[0]?.address || "123 Main St, Quebec, CA"}</p>
                  <p className="text-sm text-gray-600">{organizations?.data?.[0]?.phone || "(123) 456-7890"}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary">Reçu Fiscal</div>
                  <p className="text-sm text-gray-600">Numéro: {selectedReceipt?.receiptNumber}</p>
                  <p className="text-sm text-gray-600">Année: {selectedReceipt?.year}</p>
                </div>
              </div>
              
              <div className="border-t border-b py-4 my-4">
                <h4 className="font-medium mb-2">Informations du donateur</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-sm text-gray-600">Nom:</span>
                    <p>{selectedReceipt?.donorName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Email:</span>
                    <p>{selectedReceipt?.donorEmail || "Non spécifié"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Adresse:</span>
                    <p>{selectedReceipt?.donorAddress || "Non spécifiée"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">ID fiscal:</span>
                    <p>{selectedReceipt?.taxId || "Non spécifié"}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h4 className="font-medium mb-2">Détails de la donation</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">Montant:</span>
                    <p className="font-bold text-lg">{selectedReceipt ? formatCurrency(selectedReceipt.amount, "USD") : "0.00"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Date de donation:</span>
                    <p>{selectedReceipt ? formatDate(selectedReceipt.donation?.donatedAt) : "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">ID de donation:</span>
                    <p>#{selectedReceipt?.donationId}</p>
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-gray-600 italic mt-6">
                <p>
                  Ce document certifie que le donateur mentionné ci-dessus a fait une contribution à notre organisation.
                  Cette contribution est déductible fiscalement selon les lois en vigueur.
                </p>
              </div>
            </div>
            
            <div className="flex justify-between">
              <div className="text-sm text-muted-foreground">
                Statut: <Badge className={`${getStatusColor(selectedReceipt?.status || "")}`}>
                  {translateStatus(selectedReceipt?.status || "")}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleDownloadReceipt(selectedReceipt)}>
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger
                </Button>
                <Button variant="outline" size="sm">
                  <Printer className="h-4 w-4 mr-2" />
                  Imprimer
                </Button>
                {hasFinanceAccess && selectedReceipt?.donorEmail && (
                  <Button
                    size="sm"
                    onClick={() => handleSendReceipt(selectedReceipt)}
                    disabled={sendReceiptMutation.isPending}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Envoyer
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialogue de génération multiple */}
      <Dialog open={isGenerateMultipleDialogOpen} onOpenChange={setIsGenerateMultipleDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Générer un lot de reçus fiscaux</DialogTitle>
            <DialogDescription>
              Générez des reçus fiscaux pour toutes les donations sans reçu pour l'année spécifiée
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="batch-year">Année fiscale</Label>
              <Select value={batchYear} onValueChange={setBatchYear}>
                <SelectTrigger id="batch-year">
                  <SelectValue placeholder="Sélectionner une année" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="batch-org">Organisation</Label>
              <Select value={batchOrgId} onValueChange={setBatchOrgId}>
                <SelectTrigger id="batch-org">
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
            
            <div className="p-3 bg-amber-50 rounded-md text-amber-800 text-sm">
              <p className="flex items-start">
                <Calendar className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                <span>
                  Cette action va générer des reçus fiscaux pour toutes les donations de l'année {batchYear} 
                  qui n'ont pas encore de reçu associé. Le numéro de reçu sera généré automatiquement.
                </span>
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseGenerateMultipleDialog}>Annuler</Button>
            <Button 
              onClick={handleSubmitGenerateBatch}
              disabled={!batchYear || !batchOrgId || generateBatchMutation.isPending}
            >
              {generateBatchMutation.isPending ? "Génération..." : "Générer les reçus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FiscalReceipts;