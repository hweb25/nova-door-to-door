import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import Layout from '@/components/layout';
import { getBureauColors } from '@/lib/bureau-colors';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Search,
  Eye,
  EyeOff,
  FileText,
  FileSpreadsheet,
  Settings
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

// DataTables imports
import moment from 'moment';
import 'moment-timezone';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import 'moment/locale/fr-ca';

// Helper function to format currency
const formatCurrency = (amount: number | string) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(num || 0);
};

// Helper function to convert UTC timestamp to Montreal time
const toMontrealTime = (timestamp: string | Date): moment.Moment => {
  // Use moment timezone for proper DST handling
  return moment.utc(timestamp).tz('America/Montreal');
};

// Helper function to format date in Montreal timezone
const formatMontrealDate = (timestamp: string | Date): string => {
  if (!timestamp) return '--';
  try {
    const montrealTime = toMontrealTime(timestamp);
    return montrealTime.format('DD/MM/YYYY');
  } catch (error) {
    console.error('Error formatting Montreal date:', error);
    return '--';
  }
};

// Helper function to format time in Montreal timezone
const formatMontrealTime = (timestamp: string | Date): string => {
  if (!timestamp) return '--';
  try {
    const montrealTime = toMontrealTime(timestamp);
    return montrealTime.format('HH:mm:ss');
  } catch (error) {
    console.error('Error formatting Montreal time:', error);
    return '--';
  }
};

// Helper function to format full datetime in Montreal timezone
const formatMontrealDateTime = (timestamp: string | Date): string => {
  if (!timestamp) return '--';
  try {
    const montrealTime = toMontrealTime(timestamp);
    return montrealTime.format('DD/MM/YYYY HH:mm:ss');
  } catch (error) {
    console.error('Error formatting Montreal datetime:', error);
    return '--';
  }
};

interface FinanceAdvancedProps {}

const FinanceAdvanced: React.FC<FinanceAdvancedProps> = () => {
  const { toast } = useToast();
  
  // Filter states
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('all');
  const [selectedBureau, setSelectedBureau] = useState('all');
  const [selectedMethod, setSelectedMethod] = useState('all');
  const [globalSearch, setGlobalSearch] = useState('');
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortColumn, setSortColumn] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  
  // Column visibility states
  const [columnVisibility, setColumnVisibility] = useState({
    id: true,
    date: true,
    time: true,
    agent: true,
    bureau: true,
    amount: true,
    method: true,
    address: true,
    donor_name: true,
    donor_phone: true,
    donor_email: true,
    status: false,
    notes: false
  });

  // Fetch filter options
  const { data: filterOptions } = useQuery({
    queryKey: ['/api/finance/filters'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/finance/filters');
      return response.json();
    }
  });

  // Fetch donations with filtering and pagination
  const { data: donationsData, isLoading, refetch } = useQuery({
    queryKey: [
      '/api/finance/donations',
      currentPage,
      pageSize,
      sortColumn,
      sortDirection,
      dateStart,
      dateEnd,
      selectedAgent,
      selectedBureau,
      selectedMethod,
      globalSearch
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        start: ((currentPage - 1) * pageSize).toString(),
        length: pageSize.toString(),
        orderColumn: sortColumn,
        orderDir: sortDirection,
        ...(dateStart && { dateStart }),
        ...(dateEnd && { dateEnd }),
        ...(selectedAgent !== 'all' && { agent: selectedAgent }),
        ...(selectedBureau !== 'all' && { bureau: selectedBureau }),
        ...(selectedMethod !== 'all' && { method: selectedMethod }),
        ...(globalSearch && { search: globalSearch })
      });
      
      const response = await apiRequest('GET', `/api/finance/donations?${params.toString()}`);
      return response.json();
    },
    staleTime: 30000
  });

  // Export mutations
  const excelExportMutation = useMutation({
    mutationFn: async (filters: any) => {
      const params = new URLSearchParams();
      if (filters.dateStart) params.append('dateStart', filters.dateStart);
      if (filters.dateEnd) params.append('dateEnd', filters.dateEnd);
      if (filters.agent !== 'all') params.append('agent', filters.agent);
      if (filters.bureau !== 'all') params.append('bureau', filters.bureau);
      if (filters.method !== 'all') params.append('method', filters.method);
      
      // Use direct fetch for CSV download with cache-busting
      const response = await fetch(`/api/finance/export/excel?${params.toString()}&_t=${Date.now()}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      if (!response.ok) {
        throw new Error(`Export failed with status ${response.status}: ${response.statusText}`);
      }
      const csvData = await response.text();
      
      // Validate CSV data
      if (!csvData || csvData.trim().length === 0) {
        throw new Error('Empty CSV data received');
      }
      
      return csvData;
    },
    onSuccess: (csvData) => {
      // Download CSV file directly
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donations-export-${moment().format('YYYY-MM-DD')}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      // Count lines for success message
      const lines = csvData.split('\n').filter(line => line.trim()).length - 1; // -1 for header
      
      toast({
        title: 'Export terminé',
        description: `${lines} donations exportées avec succès`,
      });
    },
    onError: (error) => {
      console.error('Export error:', error);
      toast({
        title: 'Erreur d\'export',
        description: error.message || 'Impossible d\'exporter les données',
        variant: 'destructive',
      });
    }
  });

  const pdfExportMutation = useMutation({
    mutationFn: async (filters: any) => {
      const params = new URLSearchParams();
      if (filters.dateStart) params.append('dateStart', filters.dateStart);
      if (filters.dateEnd) params.append('dateEnd', filters.dateEnd);
      if (filters.agent !== 'all') params.append('agent', filters.agent);
      if (filters.bureau !== 'all') params.append('bureau', filters.bureau);
      if (filters.method !== 'all') params.append('method', filters.method);
      
      const response = await apiRequest('GET', `/api/finance/export/pdf?${params.toString()}`);
      return response.json();
    },
    onSuccess: (data) => {
      // Create simplified PDF as HTML print
      const printContent = `
        <html>
          <head>
            <title>Rapport de Donations Association Khouna</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; font-size: 24px; font-weight: bold; margin-bottom: 20px; }
              .summary { font-size: 14px; margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <div class="header">Rapport de Donations Association Khouna</div>
            <div class="summary">
              <p>Généré le ${toMontrealTime(new Date()).format('DD/MM/YYYY HH:mm')} (Heure de Montréal)</p>
              <p>Total: ${data.summary.totalRecords} donations pour un montant de ${data.summary.totalAmount.toFixed(2)}$ CAD</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Collecteur</th>
                  <th>Bureau</th>
                  <th>Montant</th>
                  <th>Méthode</th>
                  <th>Donateur</th>
                </tr>
              </thead>
              <tbody>
                ${data.data.map((item: any) => `
                  <tr>
                    <td>${item.id}</td>
                    <td>${item.date}</td>
                    <td>${item.agent}</td>
                    <td>${item.bureau}</td>
                    <td>${item.amount.toFixed(2)}$</td>
                    <td>${item.method}</td>
                    <td>${item.donor}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const printWindow = window.open('', '_blank');
      printWindow?.document.write(printContent);
      printWindow?.document.close();
      printWindow?.print();
      
      toast({
        title: 'PDF généré',
        description: `Rapport de ${data.summary.totalRecords} donations créé`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Erreur PDF',
        description: 'Impossible de générer le PDF',
        variant: 'destructive',
      });
    }
  });

  // Handle sorting
  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  // Get total pages
  const totalPages = Math.ceil((donationsData?.recordsFiltered || 0) / pageSize);

  // Get visible columns
  const visibleColumns = Object.entries(columnVisibility)
    .filter(([_, visible]) => visible)
    .map(([key, _]) => key);

  // Handle column visibility toggle
  const toggleColumnVisibility = (column: string) => {
    setColumnVisibility(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  // Render table cell based on column type
  const renderCell = (donation: any, column: string) => {
    switch (column) {
      case 'id':
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-mono">
            #{donation.id}
          </span>
        );
      case 'date':
        return formatMontrealDate(donation.created_at || donation.date);
      case 'time':
        return formatMontrealTime(donation.created_at || donation.date);
      case 'agent':
        return donation.agent;
      case 'bureau':
        if (donation.bureau && donation.bureau.nom) {
          const colors = getBureauColors(donation.bureau.nom);
          return (
            <span
              className="px-2 py-1 rounded text-xs font-medium uppercase"
              style={{ backgroundColor: colors.background, color: colors.text }}
            >
              {colors.name}
            </span>
          );
        }
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
            Non assigné
          </span>
        );
      case 'amount':
        return formatCurrency(donation.amount);
      case 'method':
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
            {donation.method || 'Espèces'}
          </span>
        );
      case 'address':
        return donation.address || 'Adresse inconnue';
      case 'donor_name':
        return donation.donor_name || 'Anonyme';
      case 'donor_phone':
        return donation.donor_phone || '--';
      case 'donor_email':
        return donation.donor_email || '--';
      case 'status':
        return (
          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
            {donation.status || 'Completed'}
          </span>
        );
      case 'notes':
        return donation.notes || '--';
      default:
        return donation[column] || '--';
    }
  };

  // Column headers
  const columnHeaders = {
    id: 'ID',
    date: 'Date',
    time: 'Heure',
    agent: 'Collecteur',
    bureau: 'Bureau',
    amount: 'Montant',
    method: 'Méthode',
    address: 'Adresse',
    donor_name: 'Donateur',
    donor_phone: 'Téléphone',
    donor_email: 'Email',
    status: 'Statut',
    notes: 'Notes'
  };

  // Handle export actions
  const handleExcelExport = () => {
    excelExportMutation.mutate({
      dateStart,
      dateEnd,
      agent: selectedAgent,
      bureau: selectedBureau,
      method: selectedMethod
    });
  };

  // Alternative direct download method
  const handleDirectDownload = () => {
    const params = new URLSearchParams();
    if (dateStart) params.append('dateStart', dateStart);
    if (dateEnd) params.append('dateEnd', dateEnd);
    if (selectedAgent !== 'all') params.append('agent', selectedAgent);
    if (selectedBureau !== 'all') params.append('bureau', selectedBureau);
    if (selectedMethod !== 'all') params.append('method', selectedMethod);
    
    const downloadUrl = `/api/finance/export/excel?${params.toString()}&_t=${Date.now()}`;
    window.open(downloadUrl, '_blank');
  };

  const handlePdfExport = () => {
    pdfExportMutation.mutate({
      dateStart,
      dateEnd,
      agent: selectedAgent,
      bureau: selectedBureau,
      method: selectedMethod
    });
  };

  // Clear all filters
  const clearFilters = () => {
    setDateStart('');
    setDateEnd('');
    setSelectedAgent('all');
    setSelectedBureau('all');
    setSelectedMethod('all');
    setGlobalSearch('');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExcelExport}
            disabled={excelExportMutation.isPending}
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            {excelExportMutation.isPending ? 'Exportation...' : 'Export Excel'}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleDirectDownload}
            title="Téléchargement direct si l'export Excel échoue"
          >
            <Download className="w-4 h-4 mr-2" />
            Télécharger CSV
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handlePdfExport}
            disabled={pdfExportMutation.isPending}
          >
            <FileText className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

        {/* Filters Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filtres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {/* Date Range */}
              <div className="space-y-2">
                <Label>Date de début</Label>
                <Input
                  type="date"
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Date de fin</Label>
                <Input
                  type="date"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                />
              </div>

              {/* Agent Filter */}
              <div className="space-y-2">
                <Label>Agent</Label>
                <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un agent" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les agents</SelectItem>
                    {filterOptions?.agents?.map((agent: any) => (
                      <SelectItem key={agent.id} value={agent.name}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Bureau Filter */}
              <div className="space-y-2">
                <Label>Bureau</Label>
                <Select value={selectedBureau} onValueChange={setSelectedBureau}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un bureau" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les bureaux</SelectItem>
                    {filterOptions?.bureaux?.map((bureau: any) => (
                      <SelectItem key={bureau.id} value={bureau.id.toString()}>
                        {bureau.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Method Filter */}
              <div className="space-y-2">
                <Label>Méthode</Label>
                <Select value={selectedMethod} onValueChange={setSelectedMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une méthode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les méthodes</SelectItem>
                    {filterOptions?.methods?.map((method: any) => (
                      <SelectItem key={method.id} value={method.id}>
                        {method.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-between items-center mt-4">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                <Input
                  placeholder="Recherche globale..."
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  className="w-64"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Réinitialiser
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4 mr-2" />
                      Colonnes
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-4">
                      <h4 className="font-medium">Visibilité des colonnes</h4>
                      <ScrollArea className="h-48">
                        <div className="space-y-2">
                          {Object.entries(columnVisibility).map(([key, visible]) => (
                            <div key={key} className="flex items-center space-x-2">
                              <Checkbox
                                id={key}
                                checked={visible}
                                onCheckedChange={() => toggleColumnVisibility(key)}
                              />
                              <Label htmlFor={key} className="text-sm">
                                {key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ')}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Données de donations</CardTitle>
            <CardDescription>
              Tableau avancé avec pagination côté serveur et tri
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Table Info */}
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm text-gray-600">
                Affichage {((currentPage - 1) * pageSize) + 1} à {Math.min(currentPage * pageSize, donationsData?.recordsFiltered || 0)} sur {donationsData?.recordsTotal || 0} éléments
                {donationsData?.recordsFiltered !== donationsData?.recordsTotal && (
                  <span className="ml-2 text-blue-600">
                    (filtré de {donationsData?.recordsTotal} éléments au total)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="pageSize" className="text-sm">Afficher:</Label>
                <Select value={pageSize.toString()} onValueChange={(value) => {
                  setPageSize(parseInt(value));
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-gray-600">éléments</span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {visibleColumns.map((column) => (
                      <th
                        key={column}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort(column)}
                      >
                        <div className="flex items-center gap-1">
                          {columnHeaders[column]}
                          {sortColumn === column && (
                            <span className="text-blue-600">
                              {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {isLoading ? (
                    <tr>
                      <td colSpan={visibleColumns.length} className="px-6 py-4 text-center text-gray-500">
                        <div className="flex items-center justify-center">
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Chargement...
                        </div>
                      </td>
                    </tr>
                  ) : donationsData?.data?.length > 0 ? (
                    donationsData.data.map((donation: any) => (
                      <tr key={donation.id} className="hover:bg-gray-50">
                        {visibleColumns.map((column) => (
                          <td key={column} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {renderCell(donation, column)}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={visibleColumns.length} className="px-6 py-4 text-center text-gray-500">
                        Aucune donnée disponible
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Précédent
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  Page {currentPage} sur {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNumber = i + 1;
                    if (totalPages <= 5) {
                      return (
                        <Button
                          key={pageNumber}
                          variant={currentPage === pageNumber ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(pageNumber)}
                          className="w-8 h-8"
                        >
                          {pageNumber}
                        </Button>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Suivant
              </Button>
            </div>
          </CardContent>
        </Card>
    </div>
  );
};

export default FinanceAdvanced;