import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, Download, FileSpreadsheet, Search, Plus, FileText, Filter } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Données de démonstration pour le grand livre
const ledgerEntries = [
  { id: 1, date: new Date(2025, 4, 1), description: "Dons collectés - Secteur Montréal", debit: 2500, credit: 0, account: "Revenus de dons", reference: "DON-2025-05001" },
  { id: 2, date: new Date(2025, 4, 1), description: "Dons collectés - Secteur Montréal", debit: 0, credit: 2500, account: "Banque principale", reference: "DON-2025-05001" },
  { id: 3, date: new Date(2025, 4, 2), description: "Paiement loyer bureau", debit: 0, credit: 1200, account: "Banque principale", reference: "DEP-2025-05002" },
  { id: 4, date: new Date(2025, 4, 2), description: "Paiement loyer bureau", debit: 1200, credit: 0, account: "Frais de loyer", reference: "DEP-2025-05002" },
  { id: 5, date: new Date(2025, 4, 3), description: "Salaires collecteurs", debit: 0, credit: 3500, account: "Banque principale", reference: "SAL-2025-05003" },
  { id: 6, date: new Date(2025, 4, 3), description: "Salaires collecteurs", debit: 3500, credit: 0, account: "Salaires", reference: "SAL-2025-05003" },
  { id: 7, date: new Date(2025, 4, 4), description: "Dons corporatifs", debit: 5000, credit: 0, account: "Revenus de dons", reference: "DON-2025-05004" },
  { id: 8, date: new Date(2025, 4, 4), description: "Dons corporatifs", debit: 0, credit: 5000, account: "Banque principale", reference: "DON-2025-05004" },
  { id: 9, date: new Date(2025, 4, 5), description: "Achat fournitures de bureau", debit: 0, credit: 350, account: "Banque principale", reference: "DEP-2025-05005" },
  { id: 10, date: new Date(2025, 4, 5), description: "Achat fournitures de bureau", debit: 350, credit: 0, account: "Fournitures", reference: "DEP-2025-05005" },
  { id: 11, date: new Date(2025, 4, 6), description: "Dons collectés - Secteur Québec", debit: 1800, credit: 0, account: "Revenus de dons", reference: "DON-2025-05006" },
  { id: 12, date: new Date(2025, 4, 6), description: "Dons collectés - Secteur Québec", debit: 0, credit: 1800, account: "Banque principale", reference: "DON-2025-05006" },
];

// Données de démonstration pour les comptes
const accounts = [
  { id: 1, name: "Banque principale", type: "Actif", balance: 25650 },
  { id: 2, name: "Caisse", type: "Actif", balance: 1200 },
  { id: 3, name: "Comptes à recevoir", type: "Actif", balance: 3500 },
  { id: 4, name: "Fournitures", type: "Actif", balance: 2750 },
  { id: 5, name: "Équipement", type: "Actif", balance: 15000 },
  { id: 6, name: "Comptes à payer", type: "Passif", balance: 4800 },
  { id: 7, name: "Salaires à payer", type: "Passif", balance: 2500 },
  { id: 8, name: "Prêt bancaire", type: "Passif", balance: 10000 },
  { id: 9, name: "Capital", type: "Capitaux propres", balance: 20000 },
  { id: 10, name: "Réserves", type: "Capitaux propres", balance: 5000 },
  { id: 11, name: "Revenus de dons", type: "Revenus", balance: 85000 },
  { id: 12, name: "Autres revenus", type: "Revenus", balance: 12000 },
  { id: 13, name: "Salaires", type: "Dépenses", balance: 45000 },
  { id: 14, name: "Frais de loyer", type: "Dépenses", balance: 12000 },
  { id: 15, name: "Frais de déplacement", type: "Dépenses", balance: 8500 },
];

export default function GeneralLedger() {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [accountFilter, setAccountFilter] = useState("all");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [activeTab, setActiveTab] = useState("journal");
  
  // Filtrage des entrées du journal
  const filteredLedgerEntries = ledgerEntries.filter(entry => {
    // Filtrage par recherche
    const searchMatch = entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        entry.reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtrage par compte
    const accountMatch = accountFilter === "all" || entry.account === accountFilter;
    
    // Filtrage par date de début
    const startDateMatch = !startDate || entry.date >= startDate;
    
    // Filtrage par date de fin
    const endDateMatch = !endDate || entry.date <= endDate;
    
    return searchMatch && accountMatch && startDateMatch && endDateMatch;
  });

  // Filtrage des comptes
  const filteredAccounts = accounts.filter(account => 
    account.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 mb-6">
          <TabsTrigger value="journal">{t("finance.accounting.journal") || "Journal général"}</TabsTrigger>
          <TabsTrigger value="accounts">{t("finance.accounting.chart_of_accounts") || "Plan comptable"}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="journal" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("finance.accounting.journal_filters") || "Filtres du journal"}</CardTitle>
              <CardDescription>
                {t("finance.accounting.journal_filters_description") || 
                  "Filtrez les entrées par description, compte ou date"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("finance.accounting.search_placeholder") || "Rechercher une description, référence..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                
                <Select value={accountFilter} onValueChange={setAccountFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("finance.accounting.filter_by_account") || "Filtrer par compte"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("finance.accounting.all_accounts") || "Tous les comptes"}</SelectItem>
                    {accounts.map(account => (
                      <SelectItem key={account.id} value={account.name}>{account.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? (
                        format(startDate, "P", { locale: i18n.language === "fr" ? fr : undefined })
                      ) : (
                        <span>{t("finance.accounting.start_date") || "Date de début"}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? (
                        format(endDate, "P", { locale: i18n.language === "fr" ? fr : undefined })
                      ) : (
                        <span>{t("finance.accounting.end_date") || "Date de fin"}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="flex justify-between mt-4">
                <Button variant="secondary" size="sm" className="gap-1">
                  <Plus className="h-4 w-4" />
                  {t("finance.accounting.new_entry") || "Nouvelle écriture"}
                </Button>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-1">
                    <FileSpreadsheet className="h-4 w-4" />
                    {t("finance.accounting.export_excel") || "Excel"}
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1">
                    <FileText className="h-4 w-4" />
                    {t("finance.accounting.export_pdf") || "PDF"}
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1">
                    <Download className="h-4 w-4" />
                    {t("finance.accounting.export_csv") || "CSV"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>{t("finance.accounting.journal_entries") || "Écritures du journal"}</CardTitle>
              <CardDescription>
                {t("finance.accounting.journal_entries_description") || 
                  `${filteredLedgerEntries.length} écritures trouvées correspondant aux critères`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("finance.accounting.date") || "Date"}</TableHead>
                    <TableHead>{t("finance.accounting.reference") || "Référence"}</TableHead>
                    <TableHead>{t("finance.accounting.description") || "Description"}</TableHead>
                    <TableHead>{t("finance.accounting.account") || "Compte"}</TableHead>
                    <TableHead className="text-right">{t("finance.accounting.debit") || "Débit"}</TableHead>
                    <TableHead className="text-right">{t("finance.accounting.credit") || "Crédit"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLedgerEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        {format(entry.date, "d MMM yyyy", { locale: i18n.language === "fr" ? fr : undefined })}
                      </TableCell>
                      <TableCell>{entry.reference}</TableCell>
                      <TableCell className="font-medium">{entry.description}</TableCell>
                      <TableCell>{entry.account}</TableCell>
                      <TableCell className="text-right">
                        {entry.debit > 0 ? `${entry.debit.toLocaleString()} $` : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        {entry.credit > 0 ? `${entry.credit.toLocaleString()} $` : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredLedgerEntries.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {t("finance.accounting.no_entries_found") || "Aucune écriture trouvée"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="accounts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("finance.accounting.accounts_filters") || "Filtres des comptes"}</CardTitle>
              <CardDescription>
                {t("finance.accounting.accounts_filters_description") || 
                  "Recherchez et filtrez les comptes du plan comptable"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("finance.accounting.search_account") || "Rechercher un compte..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                
                <Button variant="outline" className="gap-1 md:w-auto">
                  <Filter className="h-4 w-4" />
                  {t("finance.accounting.filter_accounts") || "Filtrer les comptes"}
                </Button>
                
                <div className="flex items-center justify-end gap-2">
                  <Button variant="secondary" size="sm" className="gap-1">
                    <Plus className="h-4 w-4" />
                    {t("finance.accounting.new_account") || "Nouveau compte"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>{t("finance.accounting.chart_of_accounts") || "Plan comptable"}</CardTitle>
              <CardDescription>
                {t("finance.accounting.chart_of_accounts_description") || 
                  "Liste des comptes utilisés pour la comptabilité"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("finance.accounting.account_name") || "Nom du compte"}</TableHead>
                    <TableHead>{t("finance.accounting.account_type") || "Type"}</TableHead>
                    <TableHead className="text-right">{t("finance.accounting.balance") || "Solde"}</TableHead>
                    <TableHead className="text-right">{t("common.actions") || "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-medium">{account.name}</TableCell>
                      <TableCell>{account.type}</TableCell>
                      <TableCell className="text-right">{account.balance.toLocaleString()} $</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          {t("common.view") || "Voir"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredAccounts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        {t("finance.accounting.no_accounts_found") || "Aucun compte trouvé"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}