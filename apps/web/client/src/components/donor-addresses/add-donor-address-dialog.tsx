import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Upload } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface DonorAddressFormData {
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  province?: string;
  phone_number?: string;
  email?: string;
  is_regular_donor?: boolean;
  donation_frequency?: string;
  preferred_days?: string;
  preferred_time_range?: string;
  location_lat?: number;
  location_lng?: number;
  bureau_id?: number;
  status?: string;
  assigned_collector_id?: number;
}

export function AddDonorAddressDialog() {
  const [open, setOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState<DonorAddressFormData>({
    full_name: '',
    address: '',
    city: '',
    postal_code: '',
    status: 'non visité'
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      console.log('Submitting donor address data:', formData);
      
      const response = await fetch('/api/donor-addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      console.log('Donor address created successfully:', response);

      toast({
        title: "Succès",
        description: "Adresse ajoutée avec succès"
      });

      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
      setOpen(false);
      setFormData({
        full_name: '',
        address: '',
        city: '',
        postal_code: '',
        status: 'non visité'
      });
    } catch (error) {
      console.error('Error adding donor address:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'ajout de l'adresse",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', csvFile);

    try {
      const response = await fetch('/api/donor-addresses/upload-csv', {
        method: 'POST',
        body: formDataUpload
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      toast({
        title: "Succès",
        description: `${result.count} adresses importées avec succès`
      });

      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
      setOpen(false);
      setCsvFile(null);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'importation du fichier CSV",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter adresse
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajouter une adresse de donateur</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="manual" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Saisie manuelle</TabsTrigger>
            <TabsTrigger value="csv">Import CSV</TabsTrigger>
          </TabsList>
          
          <TabsContent value="manual" className="space-y-4">
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name">Nom complet *</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Adresse *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">Ville *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="postal_code">Code postal *</Label>
                  <Input
                    id="postal_code"
                    value={formData.postal_code}
                    onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="province">Province</Label>
                  <Select value={formData.province || ''} onValueChange={(value) => setFormData({...formData, province: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="QC">Québec</SelectItem>
                      <SelectItem value="ON">Ontario</SelectItem>
                      <SelectItem value="BC">Colombie-Britannique</SelectItem>
                      <SelectItem value="AB">Alberta</SelectItem>
                      <SelectItem value="MB">Manitoba</SelectItem>
                      <SelectItem value="SK">Saskatchewan</SelectItem>
                      <SelectItem value="NS">Nouvelle-Écosse</SelectItem>
                      <SelectItem value="NB">Nouveau-Brunswick</SelectItem>
                      <SelectItem value="PE">Île-du-Prince-Édouard</SelectItem>
                      <SelectItem value="NL">Terre-Neuve-et-Labrador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone_number">Téléphone</Label>
                  <Input
                    id="phone_number"
                    value={formData.phone_number || ''}
                    onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="status">Statut</Label>
                  <Select value={formData.status || 'non visité'} onValueChange={(value) => setFormData({...formData, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="non visité">Non visité</SelectItem>
                      <SelectItem value="visité et accepté">Visité et accepté</SelectItem>
                      <SelectItem value="visité et refusé">Visité et refusé</SelectItem>
                      <SelectItem value="absent">Absent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="is_regular_donor">Donateur régulier</Label>
                  <Select value={formData.is_regular_donor?.toString() || ''} onValueChange={(value) => setFormData({...formData, is_regular_donor: value === 'true'})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Oui</SelectItem>
                      <SelectItem value="false">Non</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="donation_frequency">Fréquence de don</Label>
                  <Select value={formData.donation_frequency || ''} onValueChange={(value) => setFormData({...formData, donation_frequency: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Hebdomadaire</SelectItem>
                      <SelectItem value="monthly">Mensuel</SelectItem>
                      <SelectItem value="quarterly">Trimestriel</SelectItem>
                      <SelectItem value="yearly">Annuel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="preferred_days">Jours préférés</Label>
                  <Input
                    id="preferred_days"
                    value={formData.preferred_days || ''}
                    onChange={(e) => setFormData({...formData, preferred_days: e.target.value})}
                    placeholder="Ex: Lundi, Mercredi"
                  />
                </div>
                <div>
                  <Label htmlFor="preferred_time_range">Heures préférées</Label>
                  <Input
                    id="preferred_time_range"
                    value={formData.preferred_time_range || ''}
                    onChange={(e) => setFormData({...formData, preferred_time_range: e.target.value})}
                    placeholder="Ex: 9h-17h"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location_lat">Latitude (optionnel)</Label>
                  <Input
                    id="location_lat"
                    type="number"
                    step="any"
                    value={formData.location_lat || ''}
                    onChange={(e) => setFormData({...formData, location_lat: e.target.value ? parseFloat(e.target.value) : undefined})}
                    placeholder="Ex: 45.5088"
                  />
                </div>
                <div>
                  <Label htmlFor="location_lng">Longitude (optionnel)</Label>
                  <Input
                    id="location_lng"
                    type="number"
                    step="any"
                    value={formData.location_lng || ''}
                    onChange={(e) => setFormData({...formData, location_lng: e.target.value ? parseFloat(e.target.value) : undefined})}
                    placeholder="Ex: -73.5878"
                  />
                </div>
              </div>

              <Button type="submit" disabled={uploading} className="w-full">
                {uploading ? 'Ajout en cours...' : 'Ajouter l\'adresse'}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="csv" className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  Sélectionnez un fichier CSV avec les colonnes suivantes:
                </p>
                <div className="text-xs text-gray-500 text-left max-w-md mx-auto">
                  <p><strong>Colonnes requises:</strong> full_name, address, city, postal_code</p>
                  <p><strong>Colonnes optionnelles:</strong> province, phone_number, email, is_regular_donor, donation_frequency, preferred_days, preferred_time_range, location_lat, location_lng, bureau_id, status, assigned_collector_id</p>
                </div>
              </div>
              <Input
                type="file"
                accept=".csv"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="mt-4"
              />
            </div>
            
            {csvFile && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm font-medium">Fichier sélectionné: {csvFile.name}</p>
                <p className="text-xs text-gray-600">Taille: {(csvFile.size / 1024).toFixed(2)} KB</p>
              </div>
            )}
            
            <Button 
              onClick={handleCsvUpload} 
              disabled={!csvFile || uploading}
              className="w-full"
            >
              {uploading ? 'Import en cours...' : 'Importer le fichier CSV'}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}