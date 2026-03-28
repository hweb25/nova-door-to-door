import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CollectorsTable from '@/components/collectors/collectors-table-clean';
import { UserPlus, Users, Map, FileText, Download, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import AgentMapWithData from '@/components/maps/agent-map-with-data';
import Layout from '@/components/layout';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { getBureauColors } from '@/lib/bureau-colors';
import { useLocation } from 'wouter';

export default function CollectorsPage() {
  const [selectedCollector, setSelectedCollector] = useState<any>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    address: "",
    password: "",
    username: "",
    profileImage: "",
    bureau: ""
  });
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  // Fetch bureaux for the select dropdown
  const { data: bureaux = [] } = useQuery<any[]>({
    queryKey: ["/api/bureaux"],
  });

  // Handle image upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (limit to 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "Erreur",
          description: "L'image doit faire moins de 2MB",
          variant: "destructive",
        });
        return;
      }

      setImageFile(file);
      
      // Create compressed preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        
        // Compress the image
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Calculate new dimensions (max 300x300)
          const maxSize = 300;
          let { width, height } = img;
          
          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Use higher compression for smaller file size
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
          setImagePreview(compressedBase64);
          setFormData({...formData, profileImage: compressedBase64});
        };
        img.src = base64;
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate username from email
  const generateUsername = (email: string) => {
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    setFormData({...formData, username: username});
  };

  const createCollectorMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/collectors", data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/collectors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/collectors-fresh"] });
      setShowAddForm(false);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        address: "",
        password: "",
        username: "",
        profileImage: "",
        bureau: ""
      });
      setImageFile(null);
      setImagePreview("");
      toast({
        title: "Succès",
        description: `Collecteur ${data.collector?.firstName || 'nouveau'} créé avec succès!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Échec de la création du collecteur",
        variant: "destructive",
      });
    },
  });

  const syncCollectorsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/sync-collectors", {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/collectors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/collectors-fresh"] });
      toast({
        title: "Synchronisation réussie",
        description: `${data.synced} collecteurs synchronisés sur ${data.total_users} utilisateurs`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur de synchronisation",
        description: error.message || "Échec de la synchronisation",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      toast({
        title: "Erreur",
        description: "Prénom, nom, email et mot de passe sont requis",
        variant: "destructive",
      });
      return;
    }
    
    // Auto-generate username if not provided
    if (!formData.username) {
      generateUsername(formData.email);
    }
    
    const submissionData = {
      ...formData,
      fullName: `${formData.firstName} ${formData.lastName}`
    };
    
    createCollectorMutation.mutate(submissionData);
  };

  // Handle collector selection
  const handleSelectCollector = (collector: any) => {
    setSelectedCollector(collector);
    
    toast({
      title: "Collecteur sélectionné",
      description: `Vous avez sélectionné ${collector.user?.fullName || 'Collecteur #' + collector.id}`,
    });
  };

  // Format currency values
  const formatCurrency = (amount: string | number) => {
    if (!amount) return 'CAD 0';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
    }).format(num);
  };

  return (
    <Layout>
      <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des collecteurs</h1>
          <p className="text-muted-foreground">
            Gérez les collecteurs, consultez leurs performances et localisez-les sur la carte
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => syncCollectorsMutation.mutate()}
            disabled={syncCollectorsMutation.isPending}
            variant="outline"
          >
            {syncCollectorsMutation.isPending ? "Synchronisation..." : "Synchroniser collecteurs"}
          </Button>
          <Button onClick={() => setShowAddForm(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Ajouter un collecteur
          </Button>
        </div>
      </div>

      <Tabs defaultValue="list">
        <TabsList className="w-full lg:w-auto">
          <TabsTrigger value="list">
            <Users className="mr-2 h-4 w-4" />
            Liste des collecteurs
          </TabsTrigger>
          <TabsTrigger value="map">
            <Map className="mr-2 h-4 w-4" />
            Carte des collecteurs
          </TabsTrigger>
          <TabsTrigger value="reports">
            <FileText className="mr-2 h-4 w-4" />
            Rapports
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="list" className="mt-6">
          <CollectorsTable onSelectCollector={handleSelectCollector} />
        </TabsContent>
        
        <TabsContent value="map" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <AgentMapWithData height="600px" />
            </div>
            
            <div>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Détails du collecteur</CardTitle>
                  <CardDescription>
                    {selectedCollector 
                      ? `Informations sur ${selectedCollector.user?.fullName || 'le collecteur'}`
                      : 'Sélectionnez un collecteur sur la carte'
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedCollector ? (
                    <div className="space-y-4">
                      <div className="flex items-center">
                        <div className="w-16 h-16 bg-primary/10 rounded-full mr-4 flex-shrink-0">
                          {selectedCollector.user?.profileImage ? (
                            <img 
                              src={selectedCollector.user.profileImage} 
                              alt={selectedCollector.user.fullName}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-primary">
                              {selectedCollector.user?.fullName
                                ? selectedCollector.user.fullName.split(' ').map((n: string) => n[0]).join('')
                                : 'C'
                              }
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">
                            {selectedCollector.user?.fullName || 'Collecteur'}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {selectedCollector.user?.email || ''}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-muted rounded-lg p-3">
                          <div className="text-sm text-muted-foreground">Statut</div>
                          <div className="font-medium capitalize">{selectedCollector.status}</div>
                        </div>
                        <div className="bg-muted rounded-lg p-3">
                          <div className="text-sm text-muted-foreground">Rang</div>
                          <div className="font-medium">{selectedCollector.currentRankName || 'Distributeur'}</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-muted rounded-lg p-3">
                          <div className="text-sm text-muted-foreground">Total collecté</div>
                          <div className="font-medium">{formatCurrency(selectedCollector.totalCollected || 0)}</div>
                        </div>
                        <div className="bg-muted rounded-lg p-3">
                          <div className="text-sm text-muted-foreground">Portefeuille</div>
                          <div className="font-medium">{formatCurrency(selectedCollector.walletBalance || 0)}</div>
                        </div>
                      </div>
                      
                      <div className="pt-4">
                        <Button className="w-full" onClick={() => {
                          const agentId = selectedCollector.id || selectedCollector.user_id;
                          if (agentId) navigate(`/agents/${agentId}`);
                        }}>Voir le profil complet</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Map className="h-12 w-12 mx-auto mb-4 opacity-20" />
                      <p>Sélectionnez un collecteur sur la carte pour voir ses détails</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="reports" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Rapports et analyses des collecteurs</CardTitle>
              <CardDescription>
                Générez des rapports détaillés sur les performances des collecteurs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Performance par région</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Analyse comparative des performances des collecteurs par région géographique
                    </p>
                    <Button variant="outline" className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Évaluation des collecteurs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Rapport détaillé des évaluations et du feedback reçu par les collecteurs
                    </p>
                    <Button variant="outline" className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Progression de rang</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Suivi de la progression des collecteurs dans les différents rangs
                    </p>
                    <Button variant="outline" className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                    </Button>
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-end">
                <Button>
                  <FileText className="mr-2 h-4 w-4" />
                  Créer un rapport personnalisé
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog pour ajouter un collecteur */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-primary">
              Ajouter un nouveau collecteur
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  placeholder="Entrez le prénom"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  placeholder="Entrez le nom"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="exemple@email.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bureau">Bureau</Label>
              <Select value={formData.bureau} onValueChange={(value) => setFormData({...formData, bureau: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un bureau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aucun_bureau">Aucun bureau</SelectItem>
                  {Array.isArray(bureaux) && bureaux.map((bureau: any) => (
                    <SelectItem key={bureau.id} value={bureau.nom}>
                      {bureau.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Numéro de téléphone</Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                placeholder="(514) 123-4567"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="123 rue Example, Montréal, QC"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Nom d'utilisateur</Label>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                placeholder="Auto-généré depuis l'email"
                onBlur={() => !formData.username && formData.email && generateUsername(formData.email)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Entrez un mot de passe sécurisé"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profileImage">Photo de profil</Label>
              <div className="flex items-center space-x-4">
                <Input
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="flex-1"
                />
                {imagePreview && (
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-muted">
                    <img 
                      src={imagePreview} 
                      alt="Aperçu" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
                disabled={createCollectorMutation.isPending}
              >
                <X className="mr-2 h-4 w-4" />
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={createCollectorMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {createCollectorMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Création...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Créer le collecteur
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </Layout>
  );
}