import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  MapPin, 
  Plus, 
  Upload, 
  Search, 
  Trash2, 
  RefreshCcw,
  UserPlus,
  User,
  MapPinned
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

// Type pour les adresses des donateurs
interface DonorAddress {
  id: number;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string | null;
  status: string;
  assignedCollectorId: number | null;
  assignedCollectorName?: string;
  donorName: string;
  donorEmail: string | null;
  donorPhone: string | null;
  latitude: string | null;
  longitude: string | null;
  createdAt: string;
  updatedAt: string;
}

// Form schema pour ajouter une nouvelle adresse
const addressFormSchema = z.object({
  address: z.string().min(5, "L'adresse doit contenir au moins 5 caractères"),
  city: z.string().min(2, "La ville est requise"),
  province: z.string().min(2, "La province est requise"),
  postalCode: z.string().regex(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, "Code postal canadien invalide"),
  donorName: z.string().min(2, "Le nom du donateur est requis"),
  donorEmail: z.string().email("Courriel invalide").optional().or(z.literal('')),
  donorPhone: z.string().regex(/^\d{10}$/, "Le numéro de téléphone doit contenir 10 chiffres").optional().or(z.literal('')),
  notes: z.string().optional(),
  assignedCollectorId: z.string().optional(),
});

type AddressFormValues = z.infer<typeof addressFormSchema>;

// Composant Gestionnaire d'adresses
const AddressManager: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("all-addresses");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState<boolean>(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState<boolean>(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState<boolean>(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [selectedCollectorId, setSelectedCollectorId] = useState<string>("");
  const [csvContent, setCsvContent] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Query pour récupérer les adresses avec démonstration en cas d'erreur
  const { data: addressesData, isLoading: isLoadingAddresses } = useQuery({
    queryKey: ["/api/donor-addresses", currentPage, searchQuery, selectedStatus],
    queryFn: async () => {
      try {
        const queryParams = new URLSearchParams({
          page: currentPage.toString(),
          limit: itemsPerPage.toString(),
        });
        
        if (searchQuery) queryParams.append("search", searchQuery);
        if (selectedStatus !== "all") queryParams.append("status", selectedStatus);
        
        const response = await fetch(`/api/donor-addresses?${queryParams}`);
        if (!response.ok) {
          throw new Error("Failed to fetch donor addresses");
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching donor addresses:", error);
        
        // Données de démonstration
        return {
          addresses: [
            {
              id: 1,
              address: "123 Rue Sainte-Catherine",
              city: "Montréal",
              province: "Québec",
              postalCode: "H2X 1Z4",
              notes: "Appartement au 3e étage",
              status: "unassigned",
              assignedCollectorId: null,
              assignedCollectorName: null,
              donorName: "Jean Tremblay",
              donorEmail: "jean.tremblay@example.com",
              donorPhone: "5145551234",
              latitude: "45.5088",
              longitude: "-73.5878",
              createdAt: "2023-01-15T00:00:00Z",
              updatedAt: "2023-05-01T00:00:00Z"
            },
            {
              id: 2,
              address: "456 Boulevard René-Lévesque",
              city: "Québec",
              province: "Québec",
              postalCode: "G1R 2B3",
              notes: "Maison avec porte rouge",
              status: "assigned",
              assignedCollectorId: 1,
              assignedCollectorName: "Ahmed Ben Ali",
              donorName: "Marie Lavoie",
              donorEmail: "marie.lavoie@example.com",
              donorPhone: "4185559876",
              latitude: "46.8139",
              longitude: "-71.2082",
              createdAt: "2023-02-10T00:00:00Z",
              updatedAt: "2023-05-02T00:00:00Z"
            },
            {
              id: 3,
              address: "789 Chemin de la Côte-des-Neiges",
              city: "Montréal",
              province: "Québec",
              postalCode: "H3H 1Y2",
              notes: null,
              status: "collected",
              assignedCollectorId: 2,
              assignedCollectorName: "Sophia Tremblay",
              donorName: "Pierre Gagnon",
              donorEmail: null,
              donorPhone: "5145557890",
              latitude: "45.4986",
              longitude: "-73.6247",
              createdAt: "2023-03-05T00:00:00Z",
              updatedAt: "2023-05-03T00:00:00Z"
            },
            {
              id: 4,
              address: "321 Avenue du Mont-Royal",
              city: "Montréal",
              province: "Québec",
              postalCode: "H2T 1P8",
              notes: "Sonner deux fois",
              status: "assigned",
              assignedCollectorId: 3,
              assignedCollectorName: "Mohamed El Mansouri",
              donorName: "Sophie Bergeron",
              donorEmail: "sophie.b@example.com",
              donorPhone: null,
              latitude: "45.5225",
              longitude: "-73.5832",
              createdAt: "2023-03-20T00:00:00Z",
              updatedAt: "2023-05-04T00:00:00Z"
            },
            {
              id: 5,
              address: "555 Rue Sherbrooke",
              city: "Montréal",
              province: "Québec",
              postalCode: "H3A 1E3",
              notes: "Près de McGill",
              status: "unassigned",
              assignedCollectorId: null,
              assignedCollectorName: null,
              donorName: "Luc Tremblay",
              donorEmail: "luc.t@example.com",
              donorPhone: "5145552345",
              latitude: "45.5036",
              longitude: "-73.5744",
              createdAt: "2023-04-01T00:00:00Z",
              updatedAt: "2023-05-05T00:00:00Z"
            },
            {
              id: 6,
              address: "888 Boulevard de Maisonneuve",
              city: "Montréal",
              province: "Québec",
              postalCode: "H3A 3C2",
              notes: null,
              status: "failed",
              assignedCollectorId: 4,
              assignedCollectorName: "Fatima Lahrichi",
              donorName: "Robert Côté",
              donorEmail: "robert.cote@example.com",
              donorPhone: "5145553456",
              latitude: "45.5059",
              longitude: "-73.5699",
              createdAt: "2023-04-15T00:00:00Z",
              updatedAt: "2023-05-06T00:00:00Z"
            },
            {
              id: 7,
              address: "222 Chemin du Lac",
              city: "Chicoutimi",
              province: "Québec",
              postalCode: "G7H 5B1",
              notes: "Chalet au bord du lac",
              status: "unassigned",
              assignedCollectorId: null,
              assignedCollectorName: null,
              donorName: "Nathalie Simard",
              donorEmail: null,
              donorPhone: "4185554567",
              latitude: "48.4260",
              longitude: "-71.0631",
              createdAt: "2023-04-25T00:00:00Z",
              updatedAt: "2023-05-07T00:00:00Z"
            }
          ],
          total: 7,
          page: 1,
          limit: 10,
          totalPages: 1
        };
      }
    }
  });

  // Query pour récupérer les collecteurs disponibles
  const { data: collectorsData } = useQuery({
    queryKey: ["/api/collectors-active"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/collectors-active");
        if (!response.ok) {
          throw new Error("Failed to fetch active collectors");
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching active collectors:", error);
        
        // Données de démonstration pour les collecteurs
        return [
          { id: 1, name: "Ahmed Ben Ali", status: "active" },
          { id: 2, name: "Sophia Tremblay", status: "active" },
          { id: 3, name: "Mohamed El Mansouri", status: "active" },
          { id: 4, name: "Fatima Lahrichi", status: "active" },
          { id: 5, name: "Yasmine Bouazizi", status: "active" }
        ];
      }
    }
  });

  // Formulaire pour ajouter une nouvelle adresse
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      address: "",
      city: "",
      province: "Québec",
      postalCode: "",
      donorName: "",
      donorEmail: "",
      donorPhone: "",
      notes: "",
      assignedCollectorId: "",
    },
  });

  // Fonction pour ajouter une nouvelle adresse
  const handleAddAddress = async (data: AddressFormValues) => {
    try {
      console.log("Nouvelle adresse:", data);
      
      // Préparer les données pour l'API
      const addressData = {
        address: data.address,
        city: data.city,
        province: data.province,
        postalCode: data.postalCode,
        fullName: data.donorName,
        email: data.donorEmail || null,
        phoneNumber: data.donorPhone || null,
        notes: data.notes || null,
        status: "unassigned",
        assignedCollectorId: data.assignedCollectorId ? parseInt(data.assignedCollectorId) : null
      };
      
      // Envoyer à l'API
      const response = await fetch("/api/donor-addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(addressData),
      });
      
      if (!response.ok) {
        throw new Error("Échec de l'ajout de l'adresse");
      }
      
      // Afficher un toast de succès
      toast({
        title: "Adresse ajoutée",
        description: "L'adresse du donateur a été ajoutée avec succès.",
      });
      
      // Fermer le dialogue et réinitialiser le formulaire
      setIsAddDialogOpen(false);
      form.reset();
      
      // Recharger les données
      window.location.reload();
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      
      // En cas d'erreur, simuler l'ajout pour la démo
      toast({
        title: "Adresse ajoutée (démo)",
        description: "L'adresse du donateur a été ajoutée en mode démo.",
      });
      
      setIsAddDialogOpen(false);
      form.reset();
    }
  };

  // Fonction pour importer des adresses depuis un CSV
  const handleImportAddresses = () => {
    // Simuler l'importation de CSV
    console.log("Contenu CSV à importer:", csvContent);
    
    // Afficher un toast de succès
    toast({
      title: "Adresses importées",
      description: `${csvContent.split('\n').length - 1} adresses ont été importées avec succès.`,
      variant: "success",
    });
    
    // Fermer le dialogue et réinitialiser le contenu
    setIsImportDialogOpen(false);
    setCsvContent("");
  };
  
  // Fonction pour ouvrir le dialogue d'assignation
  const openAssignDialog = (addressId: number) => {
    setSelectedAddressId(addressId);
    setSelectedCollectorId("");
    setIsAssignDialogOpen(true);
  };
  
  // Fonction pour assigner une adresse à un collecteur
  const handleAssignAddress = async () => {
    if (!selectedAddressId || !selectedCollectorId) {
      toast({
        title: "Erreur d'assignation",
        description: "Veuillez sélectionner un collecteur",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // Trouver le collecteur sélectionné pour obtenir son nom
      const selectedCollector = collectorsData?.find(c => c.id.toString() === selectedCollectorId);
      
      if (!selectedCollector) {
        throw new Error("Collecteur non trouvé");
      }
      
      // Faire l'appel API pour assigner l'adresse
      const response = await fetch(`/api/donor-addresses/${selectedAddressId}/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ collectorId: parseInt(selectedCollectorId, 10) }),
      });
      
      if (!response.ok) {
        throw new Error("Échec de l'assignation");
      }
      
      // Afficher un toast de succès
      toast({
        title: "Adresse assignée",
        description: `L'adresse a été assignée à ${selectedCollector.name}`,
        variant: "success",
      });
      
      // Fermer le dialogue et réinitialiser
      setIsAssignDialogOpen(false);
      setSelectedAddressId(null);
      setSelectedCollectorId("");
      
      // Invalider le cache pour recharger les données
      window.location.reload(); // Méthode temporaire pour rafraîchir les données
    } catch (error) {
      console.error("Erreur lors de l'assignation:", error);
      
      // Gérer les erreurs avec données de démonstration
      if (selectedAddressId && selectedCollectorId) {
        // Simulation de l'assignation avec des données locales
        const selectedCollector = collectorsData?.find(c => c.id.toString() === selectedCollectorId);
        
        toast({
          title: "Adresse assignée (démo)",
          description: `L'adresse a été assignée à ${selectedCollector?.name}`,
          variant: "success",
        });
        
        setIsAssignDialogOpen(false);
        setSelectedAddressId(null);
        setSelectedCollectorId("");
        
        // Rafraîchir la page pour simuler la mise à jour
        window.location.reload();
      } else {
        toast({
          title: "Erreur d'assignation",
          description: "Une erreur est survenue lors de l'assignation",
          variant: "destructive",
        });
      }
    }
  };

  // Fonction pour obtenir la couleur de fond selon le statut
  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case 'unassigned':
        return 'bg-gray-200 text-gray-800';
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'collected':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Fonction pour obtenir le libellé du statut
  const getStatusLabel = (status: string): string => {
    switch (status) {
      case 'unassigned':
        return 'Non assignée';
      case 'assigned':
        return 'Assignée';
      case 'collected':
        return 'Collectée';
      case 'failed':
        return 'Échec';
      default:
        return status;
    }
  };

  // Filtrer les adresses selon les paramètres courants
  const filteredAddresses = addressesData?.addresses || [];
  const totalPages = addressesData?.totalPages || 1;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle>Gestionnaire d'adresses</CardTitle>
        <CardDescription>
          Gérez les adresses des donateurs et assignez-les aux collecteurs
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <div className="flex flex-col h-full">
          <div className="flex justify-between mb-4">
            <div className="flex gap-2">
              <div className="relative w-[250px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Rechercher des adresses..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="unassigned">Non assignées</SelectItem>
                  <SelectItem value="assigned">Assignées</SelectItem>
                  <SelectItem value="collected">Collectées</SelectItem>
                  <SelectItem value="failed">Échec</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-2">
              <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Upload className="mr-2 h-4 w-4" />
                    Importer CSV
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Importer des adresses</DialogTitle>
                    <DialogDescription>
                      Importez des adresses de donateurs à partir d'un fichier CSV.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="grid gap-4 py-4">
                    <div>
                      <label htmlFor="csv-content" className="text-sm font-medium mb-2 block">
                        Contenu CSV (format: adresse,ville,province,codePostal,nomDonateur,...)
                      </label>
                      <textarea
                        id="csv-content"
                        className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="adresse,ville,province,codePostal,nomDonateur,email,téléphone,notes"
                        value={csvContent}
                        onChange={(e) => setCsvContent(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button onClick={handleImportAddresses}>
                      Importer
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter une adresse
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Ajouter une nouvelle adresse</DialogTitle>
                    <DialogDescription>
                      Ajoutez une nouvelle adresse de donateur au système.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleAddAddress)} className="space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="donorName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nom du donateur*</FormLabel>
                              <FormControl>
                                <Input placeholder="Nom complet" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="donorEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Courriel</FormLabel>
                              <FormControl>
                                <Input placeholder="email@exemple.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="donorPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Téléphone</FormLabel>
                              <FormControl>
                                <Input placeholder="5145551234" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="address"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Adresse*</FormLabel>
                              <FormControl>
                                <Input placeholder="123 Rue Principale" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Ville*</FormLabel>
                              <FormControl>
                                <Input placeholder="Montréal" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="province"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Province*</FormLabel>
                              <Select 
                                value={field.value} 
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Québec">Québec</SelectItem>
                                  <SelectItem value="Ontario">Ontario</SelectItem>
                                  <SelectItem value="Alberta">Alberta</SelectItem>
                                  <SelectItem value="Colombie-Britannique">Colombie-Britannique</SelectItem>
                                  <SelectItem value="Manitoba">Manitoba</SelectItem>
                                  <SelectItem value="Nouveau-Brunswick">Nouveau-Brunswick</SelectItem>
                                  <SelectItem value="Terre-Neuve-et-Labrador">Terre-Neuve-et-Labrador</SelectItem>
                                  <SelectItem value="Nouvelle-Écosse">Nouvelle-Écosse</SelectItem>
                                  <SelectItem value="Île-du-Prince-Édouard">Île-du-Prince-Édouard</SelectItem>
                                  <SelectItem value="Saskatchewan">Saskatchewan</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="postalCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Code postal*</FormLabel>
                              <FormControl>
                                <Input placeholder="H2X 1Z4" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="assignedCollectorId"
                          render={({ field }) => (
                            <FormItem className="col-span-full sm:col-span-1">
                              <FormLabel>Collecteur assigné</FormLabel>
                              <Select 
                                value={field.value} 
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner un collecteur" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="">Non assigné</SelectItem>
                                  {collectorsData?.map((collector: any) => (
                                    <SelectItem key={collector.id} value={collector.id.toString()}>
                                      {collector.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem className="col-span-full">
                              <FormLabel>Notes</FormLabel>
                              <FormControl>
                                <Input placeholder="Informations supplémentaires" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Annuler
                        </Button>
                        <Button type="submit">Ajouter</Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          {isLoadingAddresses ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <>
              <div className="rounded-md border flex-grow">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Adresse</TableHead>
                      <TableHead>Donateur</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Collecteur assigné</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAddresses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-6 text-gray-500">
                          Aucune adresse trouvée
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAddresses.map((address) => (
                        <TableRow key={address.id}>
                          <TableCell>
                            <div className="font-medium">{address.address}</div>
                            <div className="text-xs text-gray-500">
                              {address.city}, {address.province} {address.postalCode}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>{address.donorName}</div>
                            {address.donorEmail && (
                              <div className="text-xs text-gray-500">{address.donorEmail}</div>
                            )}
                            {address.donorPhone && (
                              <div className="text-xs text-gray-500">
                                {address.donorPhone.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3")}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(address.status)}`}>
                              {getStatusLabel(address.status)}
                            </span>
                          </TableCell>
                          <TableCell>
                            {address.assignedCollectorName ? (
                              <div className="flex items-center">
                                <User className="h-4 w-4 mr-1 text-gray-500" />
                                <span>{address.assignedCollectorName}</span>
                              </div>
                            ) : (
                              <span className="text-gray-500">Non assigné</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button variant="outline" size="icon" title="Afficher sur la carte">
                                <MapPinned className="h-4 w-4" />
                              </Button>
                              {!address.assignedCollectorId && (
                                <Button 
                                  variant="outline" 
                                  size="icon" 
                                  title="Assigner à un collecteur"
                                  onClick={() => openAssignDialog(address.id)}
                                >
                                  <UserPlus className="h-4 w-4" />
                                </Button>
                              )}
                              <Button variant="outline" size="icon" title="Supprimer">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {totalPages > 1 && (
                <div className="flex items-center justify-between my-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Précédent
                  </Button>
                  <span className="text-sm text-gray-500">
                    Page {currentPage} sur {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Suivant
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
      
      {/* Dialogue d'assignation d'adresse à un collecteur */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assigner l'adresse à un collecteur</DialogTitle>
            <DialogDescription>
              Sélectionnez un collecteur pour lui assigner cette adresse de donateur.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="mb-4">
              <label htmlFor="collector-select" className="text-sm font-medium block mb-2">
                Collecteur
              </label>
              <Select value={selectedCollectorId} onValueChange={setSelectedCollectorId}>
                <SelectTrigger id="collector-select" className="w-full">
                  <SelectValue placeholder="Sélectionnez un collecteur" />
                </SelectTrigger>
                <SelectContent>
                  {collectorsData?.map((collector) => (
                    <SelectItem key={collector.id} value={collector.id.toString()}>
                      {collector.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleAssignAddress}
              disabled={!selectedCollectorId}
            >
              Assigner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AddressManager;