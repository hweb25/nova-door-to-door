import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  FileDown, 
  FileSpreadsheet, 
  FileText, 
  FileJson, 
  Calendar,
  Filter,
  Database
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const FinancialExports: React.FC = () => {
  const [activeTab, setActiveTab] = useState("transactions");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [exportFormat, setExportFormat] = useState("csv");
  const [includeDetails, setIncludeDetails] = useState(true);
  const [includeDonations, setIncludeDonations] = useState(true);
  const [includePayouts, setIncludePayouts] = useState(true);
  const [includeRefunds, setIncludeRefunds] = useState(true);
  const [includeCommissions, setIncludeCommissions] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedQuarter, setSelectedQuarter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  
  const { toast } = useToast();

  // Récupérer l'utilisateur courant
  const { data: currentUser } = useQuery({
    queryKey: ["/api/users/me"],
  });

  // Vérifier si l'utilisateur a les droits appropriés
  const isAdmin = currentUser?.role === "admin";
  const isAccountant = currentUser?.role === "accountant";
  const hasFinanceAccess = isAdmin || isAccountant;

  // Mutation pour exporter les données financières
  const exportMutation = useMutation({
    mutationFn: async ({ 
      exportType, 
      format, 
      filters 
    }: { 
      exportType: string, 
      format: string, 
      filters: any 
    }) => {
      return apiRequest("POST", `/api/finance/export`, {
        exportType,
        format,
        filters
      });
    },
    onSuccess: (data) => {
      // Dans une implémentation réelle, cela téléchargerait le fichier d'export
      toast({
        title: "Export réussi",
        description: `Les données financières ont été exportées avec succès (${data.fileName})`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur d'export",
        description: error.message || "Une erreur est survenue lors de l'exportation des données",
        variant: "destructive",
      });
    }
  });

  // Obtenir les filtres actuels en fonction du type d'export
  const getCurrentFilters = () => {
    const baseFilters = {
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      includeDetails
    };

    switch (activeTab) {
      case "transactions":
        return {
          ...baseFilters,
          includeDonations,
          includePayouts,
          includeRefunds,
          includeCommissions
        };
      case "tax":
        return {
          ...baseFilters,
          year: parseInt(selectedYear),
          quarter: selectedQuarter !== "all" ? parseInt(selectedQuarter) : undefined,
          month: selectedMonth !== "all" ? parseInt(selectedMonth) : undefined
        };
      case "ledger":
        return {
          ...baseFilters,
          year: parseInt(selectedYear),
          quarter: selectedQuarter !== "all" ? parseInt(selectedQuarter) : undefined,
          month: selectedMonth !== "all" ? parseInt(selectedMonth) : undefined
        };
      default:
        return baseFilters;
    }
  };

  // Exécuter l'export
  const handleExport = () => {
    exportMutation.mutate({
      exportType: activeTab,
      format: exportFormat,
      filters: getCurrentFilters()
    });
  };

  // Obtenir l'extension de fichier en fonction du format
  const getFileExtension = () => {
    switch (exportFormat) {
      case "csv":
        return "CSV";
      case "excel":
        return "XLSX";
      case "pdf":
        return "PDF";
      case "json":
        return "JSON";
      default:
        return exportFormat.toUpperCase();
    }
  };

  // Obtenir l'icône en fonction du format
  const getFormatIcon = () => {
    switch (exportFormat) {
      case "csv":
        return <FileSpreadsheet className="h-5 w-5" />;
      case "excel":
        return <FileSpreadsheet className="h-5 w-5" />;
      case "pdf":
        return <FileText className="h-5 w-5" />;
      case "json":
        return <FileJson className="h-5 w-5" />;
      default:
        return <FileDown className="h-5 w-5" />;
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Exportations financières</CardTitle>
          <CardDescription>
            Exportez vos données financières dans différents formats
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-3 mb-6">
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="tax">Données fiscales</TabsTrigger>
              <TabsTrigger value="ledger">Grand livre</TabsTrigger>
            </TabsList>
            
            <TabsContent value="transactions" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Période</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="start-date">Date de début</Label>
                        <Input 
                          id="start-date" 
                          type="date" 
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="end-date">Date de fin</Label>
                        <Input 
                          id="end-date" 
                          type="date" 
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Options</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="include-details" 
                          checked={includeDetails}
                          onCheckedChange={(checked) => setIncludeDetails(!!checked)}
                        />
                        <Label htmlFor="include-details">Inclure les détails complets</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="include-donations" 
                          checked={includeDonations}
                          onCheckedChange={(checked) => setIncludeDonations(!!checked)}
                        />
                        <Label htmlFor="include-donations">Inclure les donations</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="include-payouts" 
                          checked={includePayouts}
                          onCheckedChange={(checked) => setIncludePayouts(!!checked)}
                        />
                        <Label htmlFor="include-payouts">Inclure les paiements</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="include-refunds" 
                          checked={includeRefunds}
                          onCheckedChange={(checked) => setIncludeRefunds(!!checked)}
                        />
                        <Label htmlFor="include-refunds">Inclure les remboursements</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="include-commissions" 
                          checked={includeCommissions}
                          onCheckedChange={(checked) => setIncludeCommissions(!!checked)}
                        />
                        <Label htmlFor="include-commissions">Inclure les commissions</Label>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Format d'export</h3>
                    <Select value={exportFormat} onValueChange={setExportFormat}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="excel">Excel (XLSX)</SelectItem>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="json">JSON</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-md space-y-2 mt-4">
                    <h4 className="font-medium">Aperçu de l'export</h4>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Période: {startDate ? new Date(startDate).toLocaleDateString() : "Toutes les dates"} 
                        {endDate ? ` à ${new Date(endDate).toLocaleDateString()}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Filter className="h-4 w-4" />
                      <span>
                        Types: {[
                          includeDonations ? "Donations" : null,
                          includePayouts ? "Paiements" : null,
                          includeRefunds ? "Remboursements" : null,
                          includeCommissions ? "Commissions" : null
                        ].filter(Boolean).join(", ")}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Database className="h-4 w-4" />
                      <span>Détails: {includeDetails ? "Complets" : "Simplifiés"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="tax" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Période fiscale</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="fiscal-year">Année fiscale</Label>
                        <Select value={selectedYear} onValueChange={setSelectedYear}>
                          <SelectTrigger id="fiscal-year">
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
                        <Label htmlFor="fiscal-quarter">Trimestre (optionnel)</Label>
                        <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
                          <SelectTrigger id="fiscal-quarter">
                            <SelectValue placeholder="Sélectionner un trimestre" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Tous les trimestres</SelectItem>
                            <SelectItem value="1">T1 (Jan-Mar)</SelectItem>
                            <SelectItem value="2">T2 (Avr-Jun)</SelectItem>
                            <SelectItem value="3">T3 (Jul-Sep)</SelectItem>
                            <SelectItem value="4">T4 (Oct-Déc)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fiscal-month">Mois (optionnel)</Label>
                        <Select 
                          value={selectedMonth} 
                          onValueChange={setSelectedMonth}
                          disabled={selectedQuarter !== "all"}
                        >
                          <SelectTrigger id="fiscal-month">
                            <SelectValue placeholder="Sélectionner un mois" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Tous les mois</SelectItem>
                            <SelectItem value="1">Janvier</SelectItem>
                            <SelectItem value="2">Février</SelectItem>
                            <SelectItem value="3">Mars</SelectItem>
                            <SelectItem value="4">Avril</SelectItem>
                            <SelectItem value="5">Mai</SelectItem>
                            <SelectItem value="6">Juin</SelectItem>
                            <SelectItem value="7">Juillet</SelectItem>
                            <SelectItem value="8">Août</SelectItem>
                            <SelectItem value="9">Septembre</SelectItem>
                            <SelectItem value="10">Octobre</SelectItem>
                            <SelectItem value="11">Novembre</SelectItem>
                            <SelectItem value="12">Décembre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Options</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="tax-include-details" 
                          checked={includeDetails}
                          onCheckedChange={(checked) => setIncludeDetails(!!checked)}
                        />
                        <Label htmlFor="tax-include-details">Inclure les détails complets</Label>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Format d'export</h3>
                    <Select value={exportFormat} onValueChange={setExportFormat}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="excel">Excel (XLSX)</SelectItem>
                        <SelectItem value="pdf">PDF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-md space-y-2 mt-4">
                    <h4 className="font-medium">Aperçu de l'export fiscal</h4>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Année: {selectedYear}
                        {selectedQuarter !== "all" ? `, Trimestre: ${selectedQuarter}` : ""}
                        {selectedMonth !== "all" && selectedQuarter === "all" ? `, Mois: ${selectedMonth}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Database className="h-4 w-4" />
                      <span>Détails: {includeDetails ? "Complets" : "Simplifiés"}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Cet export contiendra toutes les informations relatives aux reçus fiscaux,
                      donations, et autres données fiscales pertinentes pour la période sélectionnée.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="ledger" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Période comptable</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="ledger-year">Année</Label>
                        <Select value={selectedYear} onValueChange={setSelectedYear}>
                          <SelectTrigger id="ledger-year">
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
                        <Label htmlFor="ledger-quarter">Trimestre (optionnel)</Label>
                        <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
                          <SelectTrigger id="ledger-quarter">
                            <SelectValue placeholder="Sélectionner un trimestre" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Tous les trimestres</SelectItem>
                            <SelectItem value="1">T1 (Jan-Mar)</SelectItem>
                            <SelectItem value="2">T2 (Avr-Jun)</SelectItem>
                            <SelectItem value="3">T3 (Jul-Sep)</SelectItem>
                            <SelectItem value="4">T4 (Oct-Déc)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="ledger-month">Mois (optionnel)</Label>
                        <Select 
                          value={selectedMonth} 
                          onValueChange={setSelectedMonth}
                          disabled={selectedQuarter !== "all"}
                        >
                          <SelectTrigger id="ledger-month">
                            <SelectValue placeholder="Sélectionner un mois" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Tous les mois</SelectItem>
                            <SelectItem value="1">Janvier</SelectItem>
                            <SelectItem value="2">Février</SelectItem>
                            <SelectItem value="3">Mars</SelectItem>
                            <SelectItem value="4">Avril</SelectItem>
                            <SelectItem value="5">Mai</SelectItem>
                            <SelectItem value="6">Juin</SelectItem>
                            <SelectItem value="7">Juillet</SelectItem>
                            <SelectItem value="8">Août</SelectItem>
                            <SelectItem value="9">Septembre</SelectItem>
                            <SelectItem value="10">Octobre</SelectItem>
                            <SelectItem value="11">Novembre</SelectItem>
                            <SelectItem value="12">Décembre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Format d'export</h3>
                    <Select value={exportFormat} onValueChange={setExportFormat}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excel">Excel (XLSX)</SelectItem>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-md space-y-2 mt-4">
                    <h4 className="font-medium">Aperçu de l'export du grand livre</h4>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Année: {selectedYear}
                        {selectedQuarter !== "all" ? `, Trimestre: ${selectedQuarter}` : ""}
                        {selectedMonth !== "all" && selectedQuarter === "all" ? `, Mois: ${selectedMonth}` : ""}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Cet export contiendra toutes les écritures du grand livre pour la période sélectionnée,
                      avec les revenus, dépenses, et autres transactions financières classées par catégories comptables.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            {getFormatIcon()}
            <span>Export au format {getFileExtension()}</span>
          </div>
          <Button 
            onClick={handleExport}
            disabled={exportMutation.isPending}
          >
            <FileDown className="h-4 w-4 mr-2" />
            {exportMutation.isPending ? "Export en cours..." : "Exporter maintenant"}
          </Button>
        </CardFooter>
      </Card>
    </>
  );
};

export default FinancialExports;