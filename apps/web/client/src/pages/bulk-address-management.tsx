import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import Layout from '@/components/layout';
import { Upload, MapPin, Users, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ProcessedAddress {
  address: string;
  city: string;
  postal_code: string;
  latitude?: number;
  longitude?: number;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string;
}

interface Collector {
  id: number;
  full_name: string;
  email: string;
  bureau?: {
    nom: string;
    couleur: string;
  };
}

export default function BulkAddressManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [addressText, setAddressText] = useState('');
  const [selectedCollector, setSelectedCollector] = useState<string>('');
  const [processedAddresses, setProcessedAddresses] = useState<ProcessedAddress[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch collectors for assignment
  const { data: collectors, isLoading: collectorsLoading } = useQuery<Collector[]>({
    queryKey: ['/api/collectors'],
  });

  // Parse addresses from text input
  const parseAddresses = (text: string): ProcessedAddress[] => {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const parts = line.split(',').map(part => part.trim());
      
      if (parts.length >= 2) {
        const address = parts[0];
        const city = parts[1];
        const postal_code = parts[2] || '';
        
        return {
          address,
          city,
          postal_code,
          status: 'pending' as const
        };
      }
      
      return {
        address: line,
        city: 'Montréal',
        postal_code: '',
        status: 'pending' as const
      };
    });
  };

  // Generate GPS coordinates for addresses
  const generateCoordinates = async (addresses: ProcessedAddress[]): Promise<ProcessedAddress[]> => {
    const updatedAddresses = [...addresses];
    
    for (let i = 0; i < updatedAddresses.length; i++) {
      const addr = updatedAddresses[i];
      addr.status = 'processing';
      setProcessedAddresses([...updatedAddresses]);
      
      try {
        // Use HERE API for accurate geocoding
        const fullAddress = `${addr.address}, ${addr.city}, QC, Canada`;
        const response: any = await apiRequest(`/api/geocode`, {
          method: 'POST',
          body: JSON.stringify({ address: fullAddress })
        });
        
        if (response.latitude && response.longitude) {
          addr.latitude = response.latitude;
          addr.longitude = response.longitude;
          addr.status = 'success';
          
          // Use postal code from HERE API if available
          if (!addr.postal_code && response.postal_code) {
            addr.postal_code = response.postal_code;
          }
          
          // Update formatted address if provided by HERE API
          if (response.formatted_address) {
            addr.address = response.formatted_address;
          }
        } else {
          addr.status = 'error';
          addr.error = 'Adresse non trouvée';
        }
      } catch (error: any) {
        addr.status = 'error';
        if (error.message && error.message.includes('404')) {
          addr.error = 'Adresse non trouvée par HERE API';
        } else if (error.message && error.message.includes('500')) {
          addr.error = 'Service de géocodage indisponible';
        } else {
          addr.error = 'Erreur de géocodage HERE API';
        }
      }
      
      setProcessedAddresses([...updatedAddresses]);
      
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    return updatedAddresses;
  };

  // Bulk assignment mutation
  const bulkAssignMutation = useMutation({
    mutationFn: async ({ addresses, collectorId }: { addresses: ProcessedAddress[], collectorId: number }) => {
      return apiRequest('/api/bulk-assign-addresses', {
        method: 'POST',
        body: JSON.stringify({
          addresses: addresses.filter(addr => addr.status === 'success'),
          collector_id: collectorId
        })
      });
    },
    onSuccess: () => {
      toast({
        title: "Succès",
        description: "Adresses assignées avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
      setAddressText('');
      setProcessedAddresses([]);
      setSelectedCollector('');
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'assignation des adresses",
        variant: "destructive",
      });
    },
  });

  const handleProcessAddresses = async () => {
    if (!addressText.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir des adresses",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    const parsed = parseAddresses(addressText);
    setProcessedAddresses(parsed);
    
    try {
      await generateCoordinates(parsed);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors du traitement des adresses",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkAssign = () => {
    if (!selectedCollector) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un collecteur",
        variant: "destructive",
      });
      return;
    }

    const successAddresses = processedAddresses.filter(addr => addr.status === 'success');
    if (successAddresses.length === 0) {
      toast({
        title: "Erreur",
        description: "Aucune adresse valide à assigner",
        variant: "destructive",
      });
      return;
    }

    bulkAssignMutation.mutate({
      addresses: successAddresses,
      collectorId: parseInt(selectedCollector)
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return <MapPin className="w-4 h-4 text-gray-400" />;
    }
  };

  const successCount = processedAddresses.filter(addr => addr.status === 'success').length;

  return (
    <Layout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Gestion des Adresses en Masse
            </CardTitle>
            <CardDescription>
              Ajoutez des adresses en masse avec géocodage automatique et assignation aux collecteurs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Address Input Section */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="addresses">Adresses (une par ligne)</Label>
                <Textarea
                  id="addresses"
                  placeholder="1234 Rue Example, Montréal, H1A 1A1&#10;5678 Avenue Test, Québec, G1A 1A1&#10;..."
                  value={addressText}
                  onChange={(e) => setAddressText(e.target.value)}
                  rows={8}
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Format: Adresse, Ville, Code postal (optionnel) - Utilise HERE API pour géocodage précis
                </p>
              </div>

              <Button 
                onClick={handleProcessAddresses}
                disabled={isProcessing || !addressText.trim()}
                className="w-full"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Traitement en cours...
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 mr-2" />
                    Traiter les Adresses
                  </>
                )}
              </Button>
            </div>

            {/* Processed Addresses Display */}
            {processedAddresses.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Adresses Traitées</h3>
                  <div className="text-sm text-muted-foreground">
                    {successCount} sur {processedAddresses.length} réussies
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto border rounded-lg">
                  {processedAddresses.map((addr, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border-b last:border-b-0">
                      <div className="flex-1">
                        <div className="font-medium">{addr.address}</div>
                        <div className="text-sm text-muted-foreground">
                          {addr.city} {addr.postal_code}
                          {addr.latitude && addr.longitude && (
                            <span className="ml-2 text-green-600">
                              ({addr.latitude.toFixed(4)}, {addr.longitude.toFixed(4)})
                            </span>
                          )}
                        </div>
                        {addr.error && (
                          <div className="text-sm text-red-500">{addr.error}</div>
                        )}
                      </div>
                      <div className="flex items-center">
                        {getStatusIcon(addr.status)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Collector Assignment */}
                {successCount > 0 && (
                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Assignation aux Collecteurs
                    </h3>
                    
                    <div className="flex gap-4">
                      <div className="flex-1">
                        <Label htmlFor="collector">Sélectionner un collecteur</Label>
                        <Select value={selectedCollector} onValueChange={setSelectedCollector}>
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Choisir un collecteur..." />
                          </SelectTrigger>
                          <SelectContent>
                            {collectorsLoading ? (
                              <SelectItem value="loading" disabled>Chargement...</SelectItem>
                            ) : (
                              collectors?.map((collector) => (
                                <SelectItem key={collector.id} value={collector.id.toString()}>
                                  {collector.full_name} - {collector.email}
                                  {collector.bureau && (
                                    <span className="ml-2 text-sm opacity-70">
                                      ({collector.bureau.nom})
                                    </span>
                                  )}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="flex items-end">
                        <Button 
                          onClick={handleBulkAssign}
                          disabled={!selectedCollector || successCount === 0 || bulkAssignMutation.isPending}
                        >
                          {bulkAssignMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Assignation...
                            </>
                          ) : (
                            <>
                              <Users className="w-4 h-4 mr-2" />
                              Assigner ({successCount})
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}