import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Users, MapPin, Upload, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Collector {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  phone_number: string;
  status: string;
  bureau_id: number;
  users: {
    bureau_id: number;
  };
}

interface DonorAddress {
  id: number;
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  province: string;
  status: string;
  assigned_collector_id?: number;
}

interface AssignmentRequest {
  collector_id: number;
  addresses: string[];
}

/**
 * Address Assignment Page Component
 * Allows admins to bulk assign donor addresses to specific collectors
 */
export default function AddressAssignment() {
  const [selectedCollectorId, setSelectedCollectorId] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');
  const [inputMethod, setInputMethod] = useState<'textarea' | 'csv'>('textarea');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all collectors
  const { data: collectors, isLoading: collectorsLoading } = useQuery<Collector[]>({
    queryKey: ['/api/collectors-fresh'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch all donor addresses
  const { data: addresses, isLoading: addressesLoading } = useQuery<DonorAddress[]>({
    queryKey: ['/api/donor-addresses'],
    staleTime: 5 * 60 * 1000,
  });

  // Mutation for bulk address assignment
  const assignAddressesMutation = useMutation({
    mutationFn: async (data: AssignmentRequest) => {
      return await apiRequest('POST', '/api/assign-addresses', data);
    },
    onSuccess: () => {
      toast({
        title: "Assignation réussie",
        description: "Les adresses ont été assignées avec succès au collecteur.",
      });
      setAddressInput('');
      setCsvFile(null);
      setSelectedCollectorId('');
      // Invalidate and refetch addresses
      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur d'assignation",
        description: error.message || "Une erreur s'est produite lors de l'assignation.",
        variant: "destructive",
      });
    },
  });

  /**
   * Parse addresses from textarea input
   */
  const parseAddressesFromText = (text: string): string[] => {
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
  };

  /**
   * Parse addresses from CSV file
   */
  const parseAddressesFromCSV = async (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        const addresses = lines
          .map(line => line.trim())
          .filter(line => line.length > 0)
          .map(line => line.replace(/[",]/g, '').trim()); // Remove CSV formatting
        resolve(addresses);
      };
      reader.onerror = () => reject(new Error('Erreur lors de la lecture du fichier'));
      reader.readAsText(file);
    });
  };

  /**
   * Handle bulk address assignment
   */
  const handleAssignAddresses = async () => {
    if (!selectedCollectorId) {
      toast({
        title: "Collecteur requis",
        description: "Veuillez sélectionner un collecteur.",
        variant: "destructive",
      });
      return;
    }

    setIsAssigning(true);
    try {
      let addressesToAssign: string[] = [];

      if (inputMethod === 'textarea' && addressInput.trim()) {
        addressesToAssign = parseAddressesFromText(addressInput);
      } else if (inputMethod === 'csv' && csvFile) {
        addressesToAssign = await parseAddressesFromCSV(csvFile);
      }

      if (addressesToAssign.length === 0) {
        toast({
          title: "Adresses requises",
          description: "Veuillez saisir des adresses à assigner.",
          variant: "destructive",
        });
        setIsAssigning(false);
        return;
      }

      await assignAddressesMutation.mutateAsync({
        collector_id: parseInt(selectedCollectorId),
        addresses: addressesToAssign,
      });
    } catch (error) {
      console.error('Assignment error:', error);
    } finally {
      setIsAssigning(false);
    }
  };

  /**
   * Get collector's assigned addresses count
   */
  const getCollectorAddressCount = (collectorId: number): number => {
    if (!addresses || !Array.isArray(addresses)) return 0;
    
    return addresses.filter((addr: any) => {
      // Check multiple possible fields from the API response
      const isAssignedByStatus = addr.status === `assigné à collecteur ${collectorId}`;
      const isAssignedByCollectorId = addr.collector_id === collectorId;
      const isAssignedByAssignedCollectorId = addr.assigned_collector_id === collectorId;
      
      // Special handling for Yvan - check if collector_id is 3 (old ID) and we're checking for 47 (new ID)
      const isYvanSpecialCase = collectorId === 47 && addr.collector_id === 3;
      
      return isAssignedByStatus || isAssignedByCollectorId || isAssignedByAssignedCollectorId || isYvanSpecialCase;
    }).length;
  };

  /**
   * Find collector by name (specifically for Yvan Loïc POUPA NOMBO)
   */
  const findYvanCollector = () => {
    if (!collectors || !Array.isArray(collectors)) return null;
    return collectors.find((c: Collector) => 
      c.full_name.toLowerCase().includes('yvan') && 
      c.full_name.toLowerCase().includes('poupa')
    );
  };

  // Auto-select Yvan if found
  useEffect(() => {
    const yvanCollector = findYvanCollector();
    if (yvanCollector && !selectedCollectorId) {
      setSelectedCollectorId(yvanCollector.id.toString());
    }
  }, [collectors, selectedCollectorId]);

  if (collectorsLoading || addressesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des données...</span>
      </div>
    );
  }

  const selectedCollector = collectors && Array.isArray(collectors) ? 
    collectors.find((c: Collector) => c.id.toString() === selectedCollectorId) : null;
  const yvanCollector = findYvanCollector();

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
      <div className="flex items-center gap-3 mb-8">
        <MapPin className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Assignation d'Adresses</h1>
          <p className="text-muted-foreground">Assignez des adresses en lot aux collecteurs spécifiques</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Assignment Form */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Nouvelle Assignation
            </CardTitle>
            <CardDescription>
              Assignez des adresses à un collecteur spécifique
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Collector Selection */}
            <div className="space-y-2">
              <Label htmlFor="collector-select">Collecteur</Label>
              <Select value={selectedCollectorId} onValueChange={setSelectedCollectorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un collecteur" />
                </SelectTrigger>
                <SelectContent>
                  {collectors && Array.isArray(collectors) ? collectors.map((collector: Collector) => (
                    <SelectItem key={collector.id} value={collector.id.toString()}>
                      <div className="flex items-center gap-2">
                        <span>{collector.full_name}</span>
                        {collector.full_name.toLowerCase().includes('yvan') && (
                          <Badge variant="secondary">Recommandé</Badge>
                        )}
                      </div>
                    </SelectItem>
                  )) : null}
                </SelectContent>
              </Select>
              {selectedCollector && (
                <div className="text-sm text-muted-foreground">
                  Email: {selectedCollector.email} | 
                  Adresses assignées: {getCollectorAddressCount(selectedCollector.id)}
                </div>
              )}
            </div>

            <Separator />

            {/* Input Method Selection */}
            <div className="space-y-2">
              <Label>Méthode de saisie</Label>
              <div className="flex gap-2">
                <Button
                  variant={inputMethod === 'textarea' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setInputMethod('textarea')}
                >
                  Texte
                </Button>
                <Button
                  variant={inputMethod === 'csv' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setInputMethod('csv')}
                >
                  Fichier CSV
                </Button>
              </div>
            </div>

            {/* Address Input */}
            {inputMethod === 'textarea' ? (
              <div className="space-y-3">
                <Label htmlFor="addresses" className="text-sm font-medium">Adresses (une par ligne)</Label>
                <Textarea
                  id="addresses"
                  placeholder={`1871 Av Laurier E, Montréal, QC, H2H 1B5\n1873 Av Laurier E, Montréal, QC, H2H 1B5\n1875 Av Laurier E, Montréal, QC, H2H 1B5`}
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  rows={10}
                  className="font-mono text-sm resize-none"
                />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {addressInput.trim() ? `${parseAddressesFromText(addressInput).length} adresses saisies` : 'Aucune adresse saisie'}
                  </span>
                  {addressInput.trim() && (
                    <Badge variant="outline" className="text-xs">
                      Prêt à assigner
                    </Badge>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="csv-upload">Fichier CSV</Label>
                <Input
                  id="csv-upload"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                />
                {csvFile && (
                  <div className="text-sm text-muted-foreground">
                    Fichier sélectionné: {csvFile.name}
                  </div>
                )}
              </div>
            )}

            {/* Quick Fill for Yvan */}
            {yvanCollector && (
              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <span className="text-sm">Assignation rapide pour Yvan Loïc POUPA NOMBO</span>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="self-start sm:self-auto"
                      onClick={() => {
                        setSelectedCollectorId(yvanCollector.id.toString());
                        setAddressInput(`1871 Av Laurier E, Montréal, QC, H2H 1B5
1873 Av Laurier E, Montréal, QC, H2H 1B5
1875 Av Laurier E, Montréal, QC, H2H 1B5
1877 Av Laurier E, Montréal, QC, H2H 1B5
1879 Av Laurier E, Montréal, QC, H2H 1B5
1881 Av Laurier E, Montréal, QC, H2H 1B5
1883 Av Laurier E, Montréal, QC, H2H 1B5
1885 Av Laurier E, Montréal, QC, H2H 1B5
1887 Av Laurier E, Montréal, QC, H2H 1B5
1889 Av Laurier E, Montréal, QC, H2H 1B5
1891 Av Laurier E, Montréal, QC, H2H 1B5
1893 Av Laurier E, Montréal, QC, H2H 1B5
1895 Av Laurier E, Montréal, QC, H2H 1B5
1897 Av Laurier E, Montréal, QC, H2H 1B5
1899 Av Laurier E, Montréal, QC, H2H 1B5
2107 Av Laurier E, Montréal, QC, H2H 1C1
2109 Av Laurier E, Montréal, QC, H2H 1C1
2111 Av Laurier E, Montréal, QC, H2H 1C1
2113 Av Laurier E, Montréal, QC, H2H 1C1
2115 Av Laurier E, Montréal, QC, H2H 1C1
2117 Av Laurier E, Montréal, QC, H2H 1C1
2119 Av Laurier E, Montréal, QC, H2H 1C1
2121 Av Laurier E, Montréal, QC, H2H 1C1
2123 Av Laurier E, Montréal, QC, H2H 1C1`);
                        setInputMethod('textarea');
                      }}
                    >
                      Remplir automatiquement
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <Separator />

            {/* Submit Button */}
            <Button 
              onClick={handleAssignAddresses} 
              disabled={isAssigning || !selectedCollectorId || (!addressInput.trim() && !csvFile)}
              className="w-full h-12 text-base font-medium"
              size="lg"
            >
              {isAssigning ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Attribution en cours...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  Assigner les Adresses
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Collectors Overview */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-primary" />
              Collecteurs ({collectors && Array.isArray(collectors) ? collectors.filter((c, i, arr) => i === arr.findIndex(x => x.id === c.id)).length : 0})
            </CardTitle>
            <CardDescription className="text-sm">
              Sélectionnez un collecteur pour l'assignation
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {collectors && Array.isArray(collectors) ? collectors
                .filter((collector, index, self) => 
                  // Remove duplicates based on collector ID
                  index === self.findIndex(c => c.id === collector.id)
                )
                .sort((a, b) => {
                  const aCount = getCollectorAddressCount(a.id);
                  const bCount = getCollectorAddressCount(b.id);
                  return bCount - aCount; // Sort by address count desc
                })
                .map((collector: Collector) => {
                const addressCount = getCollectorAddressCount(collector.id);
                const isYvan = collector.full_name.toLowerCase().includes('yvan') && 
                               collector.full_name.toLowerCase().includes('poupa');
                const isSelected = collector.id.toString() === selectedCollectorId;
                
                return (
                  <div 
                    key={`collector-${collector.id}`} 
                    className={`p-2.5 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-sm ${
                      isSelected 
                        ? 'border-green-500 bg-green-50 shadow-sm' 
                        : 'border-border hover:border-green-300'
                    }`}
                    onClick={() => setSelectedCollectorId(collector.id.toString())}
                  >
                    <div className="flex items-center gap-2.5">
                      {/* Green bullet indicator */}
                      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                        addressCount > 0 ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                      
                      {/* Profile image circle */}
                      <div className="relative flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-xs">
                          {collector.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        {addressCount > 0 && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {addressCount}
                          </div>
                        )}
                      </div>
                      
                      {/* Collector info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-0.5">
                          <h4 className="font-medium text-xs truncate">
                            {collector.full_name}
                          </h4>
                          {isYvan && <Badge variant="secondary" className="text-xs px-1 py-0">Y</Badge>}
                          {isSelected && (
                            <Badge variant="outline" className="text-xs px-1 py-0 bg-green-100 text-green-700 border-green-300">
                              ✓
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {addressCount > 0 ? `${addressCount} adresses` : 'Aucune adresse'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="text-center text-muted-foreground py-8">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Aucun collecteur trouvé</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}