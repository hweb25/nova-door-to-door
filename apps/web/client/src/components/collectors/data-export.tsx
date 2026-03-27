import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMutation, useQuery } from '@tanstack/react-query';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Download, 
  FileSpreadsheet, 
  FilePdf, 
  Printer, 
  Share2, 
  Mail, 
  Clock, 
  Calendar, 
  Check, 
  X 
} from 'lucide-react';
import { ToastAction } from '@/components/ui/toast';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface DataExportProps {
  collectorId?: number;
  isAdmin?: boolean;
}

interface ExportFormat {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

interface ExportType {
  id: string;
  name: string;
  description: string;
  fields: Array<{
    id: string;
    name: string;
    required: boolean;
  }>;
}

const DataExport: React.FC<DataExportProps> = ({ collectorId, isAdmin = false }) => {
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date(),
  });

  const [exportType, setExportType] = useState<string>('donations');
  const [exportFormat, setExportFormat] = useState<string>('csv');
  const [selectedFields, setSelectedFields] = useState<{[key: string]: boolean}>({});
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [lastExportDate, setLastExportDate] = useState<Date | null>(null);

  const { toast } = useToast();

  // Fetch reports history
  const { data: reportsHistory = [], isLoading } = useQuery({
    queryKey: [`/api/collectors/${collectorId}/reports`],
    enabled: !!collectorId,
  });

  // Fetch collector data
  const { data: collector } = useQuery({
    queryKey: [`/api/collectors/${collectorId}`],
    enabled: !!collectorId,
  });

  // Export mutation
  const exportMutation = useMutation({
    mutationFn: async (exportData: any) => {
      setIsGenerating(true);
      const response = await fetch(`/api/export/${exportType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...exportData,
          collectorId: isAdmin ? null : collectorId,
          format: exportFormat,
          dateRange,
          fields: Object.keys(selectedFields).filter(key => selectedFields[key]),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate export');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exportType}-export-${new Date().toISOString().split('T')[0]}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      setLastExportDate(new Date());
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: 'Export réussi!',
        description: `Les données ${exportType} ont été exportées avec succès au format ${exportFormat.toUpperCase()}.`,
        action: <ToastAction altText="Ok">Ok</ToastAction>,
      });
      setIsGenerating(false);
    },
    onError: (error) => {
      toast({
        title: 'Échec de l\'export',
        description: `Une erreur s'est produite: ${error.message}`,
        variant: 'destructive',
        action: <ToastAction altText="Réessayer">Réessayer</ToastAction>,
      });
      setIsGenerating(false);
    },
  });

  // Available export formats
  const exportFormats: ExportFormat[] = [
    { 
      id: 'csv', 
      name: 'CSV', 
      icon: <FileSpreadsheet className="h-4 w-4" />,
      description: 'Format tableur compatible avec Excel, Google Sheets, etc.'
    },
    { 
      id: 'pdf', 
      name: 'PDF', 
      icon: <FilePdf className="h-4 w-4" />,
      description: 'Document PDF formaté pour impression et partage'
    },
    { 
      id: 'xlsx', 
      name: 'Excel', 
      icon: <FileSpreadsheet className="h-4 w-4" />,
      description: 'Fichier Excel natif avec formatage avancé'
    },
  ];

  // Available export types
  const exportTypes: ExportType[] = [
    {
      id: 'donations',
      name: 'Dons collectés',
      description: 'Rapport de tous les dons collectés dans la période sélectionnée',
      fields: [
        { id: 'donorName', name: 'Nom du donateur', required: true },
        { id: 'amount', name: 'Montant', required: true },
        { id: 'date', name: 'Date', required: true },
        { id: 'paymentMethod', name: 'Méthode de paiement', required: false },
        { id: 'status', name: 'Statut', required: false },
        { id: 'donorEmail', name: 'Email du donateur', required: false },
        { id: 'donorPhone', name: 'Téléphone du donateur', required: false },
        { id: 'donorAddress', name: 'Adresse du donateur', required: false },
        { id: 'notes', name: 'Notes', required: false },
      ]
    },
    {
      id: 'commissions',
      name: 'Commissions',
      description: 'Rapport des commissions gagnées sur les dons collectés',
      fields: [
        { id: 'date', name: 'Date', required: true },
        { id: 'donationAmount', name: 'Montant du don', required: true },
        { id: 'commissionRate', name: 'Taux de commission', required: true },
        { id: 'commissionAmount', name: 'Montant de la commission', required: true },
        { id: 'donorName', name: 'Nom du donateur', required: false },
        { id: 'paymentStatus', name: 'Statut de paiement', required: false },
      ]
    },
    {
      id: 'performance',
      name: 'Performance',
      description: 'Rapport de performance avec statistiques et indicateurs clés',
      fields: [
        { id: 'date', name: 'Date', required: true },
        { id: 'donationsCount', name: 'Nombre de dons', required: true },
        { id: 'totalAmount', name: 'Montant total', required: true },
        { id: 'avgDonation', name: 'Don moyen', required: true },
        { id: 'successRate', name: 'Taux de réussite', required: false },
        { id: 'activeHours', name: 'Heures actives', required: false },
        { id: 'areasCovered', name: 'Zones couvertes', required: false },
      ]
    },
    {
      id: 'team',
      name: 'Équipe',
      description: 'Rapport de performance de l\'équipe (pour les leaders)',
      fields: [
        { id: 'memberName', name: 'Nom du membre', required: true },
        { id: 'totalCollected', name: 'Montant total collecté', required: true },
        { id: 'donationsCount', name: 'Nombre de dons', required: true },
        { id: 'joinDate', name: 'Date d\'adhésion', required: true },
        { id: 'rank', name: 'Rang', required: false },
        { id: 'status', name: 'Statut', required: false },
        { id: 'commissionsPaid', name: 'Commissions payées', required: false },
      ]
    },
  ];

  // Get current export type
  const currentExportType = exportTypes.find(type => type.id === exportType);

  // Initialize selected fields on export type change
  React.useEffect(() => {
    if (currentExportType) {
      const initialSelectedFields: {[key: string]: boolean} = {};
      currentExportType.fields.forEach(field => {
        initialSelectedFields[field.id] = field.required;
      });
      setSelectedFields(initialSelectedFields);
    }
  }, [exportType]);

  // Handle export button click
  const handleExport = () => {
    exportMutation.mutate({});
  };

  // Handle field selection toggle
  const toggleField = (fieldId: string, required: boolean) => {
    if (required) return; // Can't toggle required fields
    setSelectedFields({
      ...selectedFields,
      [fieldId]: !selectedFields[fieldId]
    });
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Exportation de données
          </h2>
          <p className="text-muted-foreground">
            Générez des rapports et exportez vos données pour analyse
          </p>
        </div>
      </div>

      <Tabs defaultValue="export" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="export">Nouvel export</TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
        </TabsList>
        
        <TabsContent value="export">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Options d'exportation</CardTitle>
                <CardDescription>
                  Configurez les paramètres de votre exportation de données
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Type de rapport</Label>
                  <Select 
                    value={exportType} 
                    onValueChange={setExportType}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un type de rapport" />
                    </SelectTrigger>
                    <SelectContent>
                      {exportTypes.map(type => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {currentExportType && (
                    <p className="text-xs text-muted-foreground">
                      {currentExportType.description}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Période</Label>
                  <DateRangePicker 
                    value={dateRange}
                    onChange={setDateRange}
                    align="start"
                    locale="fr"
                    placeholder="Sélectionner une période"
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Format</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {exportFormats.map(format => (
                      <Card 
                        key={format.id} 
                        className={`cursor-pointer transition-all ${
                          exportFormat === format.id 
                            ? 'border-primary bg-primary/5' 
                            : 'hover:border-primary/50'
                        }`}
                        onClick={() => setExportFormat(format.id)}
                      >
                        <CardContent className="p-3 text-center">
                          <div className="mx-auto w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                            {format.icon}
                          </div>
                          <p className="font-medium text-sm">{format.name}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Champs à inclure</CardTitle>
                <CardDescription>
                  Sélectionnez les informations à inclure dans votre rapport
                </CardDescription>
              </CardHeader>
              <CardContent>
                {currentExportType && (
                  <div className="space-y-4">
                    {currentExportType.fields.map(field => (
                      <div 
                        key={field.id}
                        className="flex items-center space-x-3"
                      >
                        <Checkbox 
                          id={field.id}
                          checked={!!selectedFields[field.id]}
                          onCheckedChange={() => toggleField(field.id, field.required)}
                          disabled={field.required}
                        />
                        <Label 
                          htmlFor={field.id}
                          className={`${field.required ? 'font-medium' : ''}`}
                        >
                          {field.name}
                          {field.required && (
                            <span className="text-xs ml-2 text-muted-foreground">
                              (obligatoire)
                            </span>
                          )}
                        </Label>
                      </div>
                    ))}

                    <Alert className="mt-4">
                      <Calendar className="h-4 w-4" />
                      <AlertTitle>Données filtrées par période</AlertTitle>
                      <AlertDescription>
                        Le rapport ne contiendra que les données de la période du{' '}
                        <span className="font-medium">
                          {dateRange.from?.toLocaleDateString('fr-CA')}
                        </span>{' '}
                        au{' '}
                        <span className="font-medium">
                          {dateRange.to?.toLocaleDateString('fr-CA')}
                        </span>.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  onClick={handleExport}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <LoadingSpinner className="mr-2 h-4 w-4" />
                      Génération en cours...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 h-4 w-4" />
                      Générer et télécharger le rapport
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Historique des rapports générés</CardTitle>
              <CardDescription>
                Téléchargez à nouveau vos rapports précédemment générés
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="lg" />
                </div>
              ) : reportsHistory.length > 0 ? (
                <div className="space-y-4">
                  {reportsHistory.map((report: any) => (
                    <div 
                      key={report.id}
                      className="flex items-center justify-between border-b last:border-b-0 pb-4 last:pb-0"
                    >
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          {report.type === 'donations' && <FileSpreadsheet className="h-4 w-4 mr-2 text-blue-500" />}
                          {report.type === 'commissions' && <FileSpreadsheet className="h-4 w-4 mr-2 text-green-500" />}
                          {report.type === 'performance' && <FileSpreadsheet className="h-4 w-4 mr-2 text-amber-500" />}
                          {report.type === 'team' && <FileSpreadsheet className="h-4 w-4 mr-2 text-purple-500" />}
                          <h4 className="font-medium">
                            {report.name}
                          </h4>
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          Généré le {formatDate(report.createdAt)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          <span className="bg-gray-100 px-1.5 py-0.5 rounded">
                            {report.format.toUpperCase()}
                          </span>
                          <span className="ml-2">
                            {report.recordCount} enregistrements
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => window.open(report.downloadUrl, '_blank')}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Download className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>Vous n'avez pas encore généré de rapports</p>
                  <p className="text-sm mt-1">Générez votre premier rapport depuis l'onglet "Nouvel export"</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataExport;