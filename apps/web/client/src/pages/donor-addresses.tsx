import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Phone, Mail, ArrowLeft, Filter, Download } from "lucide-react";
import { Link } from "wouter";
import Layout from "@/components/layout";

// Status color mapping
const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case "visité":
      return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
    case "non visité":
      return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
    case "en cours":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
    case "rejeté":
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    default:
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
  }
};

export default function DonorAddressesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all_statuses");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Fetch donor addresses
  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["/api/donor-addresses"],
  });

  // Filter addresses based on search and status
  const filteredAddresses = (addresses as any[]).filter((address: any) => {
    const matchesSearch = 
      address.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.phone_number?.toString().includes(searchTerm);

    const matchesStatus = statusFilter === "all_statuses" || address.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredAddresses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAddresses = filteredAddresses.slice(startIndex, startIndex + itemsPerPage);

  // Export function
  const handleExport = () => {
    const csvContent = [
      ["Nom complet", "Adresse", "Ville", "Code postal", "Téléphone", "Email", "Statut", "Donateur régulier", "Fréquence"],
      ...filteredAddresses.map((addr: any) => [
        addr.full_name || "",
        addr.address || "",
        addr.city || "",
        addr.postal_code || "",
        addr.phone_number || "",
        addr.email || "",
        addr.status || "",
        addr.is_regular_donor ? "Oui" : "Non",
        addr.donation_frequency || ""
      ])
    ].map(row => row.map((cell: any) => `"${cell}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `adresses_donateurs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Retour au tableau de bord
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Toutes les Adresses de Donateurs
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {filteredAddresses.length} adresse{filteredAddresses.length !== 1 ? 's' : ''} trouvée{filteredAddresses.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <Button onClick={handleExport} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Exporter CSV
            </Button>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtres et recherche
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher par nom, adresse, ville, email ou téléphone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all_statuses">Tous les statuts</SelectItem>
                      <SelectItem value="visité">Visité</SelectItem>
                      <SelectItem value="non visité">Non visité</SelectItem>
                      <SelectItem value="en cours">En cours</SelectItem>
                      <SelectItem value="rejeté">Rejeté</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-gray-500">Chargement des adresses...</p>
                  </div>
                </div>
              ) : paginatedAddresses.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Aucune adresse trouvée</p>
                    <p className="text-sm text-gray-400">Essayez de modifier vos critères de recherche</p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nom complet</TableHead>
                        <TableHead>Adresse</TableHead>
                        <TableHead>Ville</TableHead>
                        <TableHead>Code postal</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Donateur régulier</TableHead>
                        <TableHead>Fréquence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedAddresses.map((address: any) => (
                        <TableRow key={address.id}>
                          <TableCell className="font-medium">
                            {address.full_name || "N/A"}
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs">
                              <p className="text-sm">{address.address || "N/A"}</p>
                            </div>
                          </TableCell>
                          <TableCell>{address.city || "N/A"}</TableCell>
                          <TableCell>{address.postal_code || "N/A"}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {address.phone_number && (
                                <div className="flex items-center gap-1 text-sm">
                                  <Phone className="h-3 w-3" />
                                  {address.phone_number}
                                </div>
                              )}
                              {address.email && (
                                <div className="flex items-center gap-1 text-sm">
                                  <Mail className="h-3 w-3" />
                                  <span className="truncate max-w-32">{address.email}</span>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(address.status)}>
                              {address.status || "Non défini"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={address.is_regular_donor ? "default" : "secondary"}>
                              {address.is_regular_donor ? "Oui" : "Non"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {address.donation_frequency || "N/A"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-500">
                Affichage de {startIndex + 1} à {Math.min(startIndex + itemsPerPage, filteredAddresses.length)} sur {filteredAddresses.length} adresses
              </div>
              <div className="flex items-center gap-2">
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
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}