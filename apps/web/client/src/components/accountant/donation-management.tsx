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
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, Download, FileSpreadsheet, Printer, Search, FileText } from "lucide-react";

// Données de démonstration pour les dons
const donations = [
  { id: 1, date: new Date(2025, 4, 1), donorName: "Marc Dupont", amount: 50, collectorName: "Jean Tremblay", status: "completed", paymentMethod: "cash" },
  { id: 2, date: new Date(2025, 4, 2), donorName: "Sophie Lavoie", amount: 100, collectorName: "Marie Côté", status: "completed", paymentMethod: "transfer" },
  { id: 3, date: new Date(2025, 4, 3), donorName: "Pierre Gagnon", amount: 25, collectorName: "Jean Tremblay", status: "completed", paymentMethod: "cash" },
  { id: 4, date: new Date(2025, 4, 4), donorName: "Nathalie Roy", amount: 75, collectorName: "David Bouchard", status: "pending", paymentMethod: "transfer" },
  { id: 5, date: new Date(2025, 4, 5), donorName: "Robert Bélanger", amount: 200, collectorName: "Marie Côté", status: "completed", paymentMethod: "check" },
  { id: 6, date: new Date(2025, 4, 6), donorName: "Caroline Morin", amount: 50, collectorName: "Paul Leblanc", status: "completed", paymentMethod: "cash" },
  { id: 7, date: new Date(2025, 4, 6), donorName: "Louis Fortin", amount: 150, collectorName: "Jean Tremblay", status: "pending", paymentMethod: "transfer" },
  { id: 8, date: new Date(2025, 4, 7), donorName: "Isabelle Bergeron", amount: 30, collectorName: "David Bouchard", status: "completed", paymentMethod: "cash" },
  { id: 9, date: new Date(2025, 4, 7), donorName: "Michel Paquette", amount: 100, collectorName: "Marie Côté", status: "completed", paymentMethod: "transfer" },
  { id: 10, date: new Date(2025, 4, 8), donorName: "Sylvie Dubois", amount: 75, collectorName: "Paul Leblanc", status: "cancelled", paymentMethod: "cash" },
];

// Fonction pour obtenir la couleur du badge selon le statut
const getStatusColor = (status: string) => {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400";
    case "pending":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-800/20 dark:text-yellow-400";
    case "cancelled":
      return "bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800/20 dark:text-gray-400";
  }
};

// Fonction pour obtenir le libellé du statut traduit
const getStatusLabel = (status: string, t: any) => {
  switch (status) {
    case "completed":
      return t("finance.accounting.status_completed") || "Complété";
    case "pending":
      return t("finance.accounting.status_pending") || "En attente";
    case "cancelled":
      return t("finance.accounting.status_cancelled") || "Annulé";
    default:
      return status;
  }
};

// Fonction pour obtenir le libellé de la méthode de paiement traduit
const getPaymentMethodLabel = (method: string, t: any) => {
  switch (method) {
    case "cash":
      return t("finance.accounting.payment_method_cash") || "Espèces";
    case "transfer":
      return t("finance.accounting.payment_method_transfer") || "Virement";
    case "check":
      return t("finance.accounting.payment_method_check") || "Chèque";
    default:
      return method;
  }
};

export default function DonationManagement() {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  
  // Filtrage des dons
  const filteredDonations = donations.filter(donation => {
    // Filtrage par recherche
    const searchMatch = donation.donorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        donation.collectorName.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtrage par statut
    const statusMatch = statusFilter === "all" || donation.status === statusFilter;
    
    // Filtrage par date de début
    const startDateMatch = !startDate || donation.date >= startDate;
    
    // Filtrage par date de fin
    const endDateMatch = !endDate || donation.date <= endDate;
    
    return searchMatch && statusMatch && startDateMatch && endDateMatch;
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("finance.accounting.donation_filters") || "Filtres des dons"}</CardTitle>
          <CardDescription>
            {t("finance.accounting.donation_filters_description") || 
              "Filtrez les dons par nom, statut ou date"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("finance.accounting.search_placeholder") || "Rechercher un donateur, collecteur..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder={t("finance.accounting.filter_by_status") || "Filtrer par statut"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("finance.accounting.all_statuses") || "Tous les statuts"}</SelectItem>
                <SelectItem value="completed">{t("finance.accounting.status_completed") || "Complété"}</SelectItem>
                <SelectItem value="pending">{t("finance.accounting.status_pending") || "En attente"}</SelectItem>
                <SelectItem value="cancelled">{t("finance.accounting.status_cancelled") || "Annulé"}</SelectItem>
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
          
          <div className="flex justify-end mt-4 gap-2">
            <Button variant="outline" size="sm" className="gap-1">
              <Printer className="h-4 w-4" />
              {t("finance.accounting.print") || "Imprimer"}
            </Button>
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
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>{t("finance.accounting.donation_list") || "Liste des dons"}</CardTitle>
          <CardDescription>
            {t("finance.accounting.donation_list_description") || 
              `${filteredDonations.length} dons trouvés correspondant aux critères`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("finance.accounting.date") || "Date"}</TableHead>
                <TableHead>{t("finance.accounting.donor") || "Donateur"}</TableHead>
                <TableHead>{t("finance.accounting.amount") || "Montant"}</TableHead>
                <TableHead>{t("finance.accounting.collector") || "Collecteur"}</TableHead>
                <TableHead>{t("finance.accounting.payment_method") || "Méthode"}</TableHead>
                <TableHead>{t("finance.accounting.status") || "Statut"}</TableHead>
                <TableHead className="text-right">{t("common.actions") || "Actions"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDonations.map((donation) => (
                <TableRow key={donation.id}>
                  <TableCell>
                    {format(donation.date, "d MMM yyyy", { locale: i18n.language === "fr" ? fr : undefined })}
                  </TableCell>
                  <TableCell className="font-medium">{donation.donorName}</TableCell>
                  <TableCell>{donation.amount} $</TableCell>
                  <TableCell>{donation.collectorName}</TableCell>
                  <TableCell>
                    {getPaymentMethodLabel(donation.paymentMethod, t)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(donation.status)}>
                      {getStatusLabel(donation.status, t)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      {t("common.view") || "Voir"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredDonations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {t("finance.accounting.no_donations_found") || "Aucun don trouvé"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}