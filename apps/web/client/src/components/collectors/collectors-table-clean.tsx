import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, ChevronLeft, ChevronRight, Users, RefreshCw, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getBureauColors } from "@/lib/bureau-colors";
import { useLocation } from "wouter";

interface CollectorsTableProps {
  onSelectCollector?: (collector: any) => void;
}

export default function CollectorsTable({ onSelectCollector }: CollectorsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  const perPage = 10;
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Fetch bureaux for bureau name lookup
  const { data: bureaux = [] } = useQuery<any[]>({
    queryKey: ["/api/bureaux"],
  });

  // Fetch collectors data from Supabase with auto-refresh
  const {
    data: collectorsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["/api/collectors"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/collectors-fresh", {
          credentials: "include",
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            console.log("Authentication required, redirecting to login");
            window.location.href = "/auth";
            return [];
          }
          throw new Error(`Failed to fetch collectors: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Fetched collectors data from Supabase:', data);
        console.log('Number of collectors received:', data.length);
        
        const collectors = Array.isArray(data) ? data : [];
        
        if (collectors.length > 0) {
          console.log('First collector sample:', collectors[0]);
        }
        
        return collectors;
      } catch (error) {
        console.error("Error fetching collectors:", error);
        return [];
      }
    },
    refetchInterval: 5000, // Auto-refresh every 5 seconds
    refetchIntervalInBackground: true, // Continue refreshing in background
    staleTime: 0, // Always consider data stale to ensure fresh data
  });

  // Update last refresh time when data changes
  useEffect(() => {
    if (collectorsData && collectorsData.length > 0) {
      setLastUpdateTime(new Date());
    }
  }, [collectorsData]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleRatingFilterChange = (value: string) => {
    setRatingFilter(value);
    setPage(1);
  };

  const handleRowClick = (collector: any) => {
    if (onSelectCollector) {
      onSelectCollector(collector);
    }
    // Navigate to agent profile
    const agentId = collector.id || collector.user_id;
    if (agentId) {
      navigate(`/agents/${agentId}`);
    }
  };

  // Helper function to get bureau badge with colors
  const getBureauBadge = (bureauId: number | string | null) => {
    if (!bureauId || !Array.isArray(bureaux) || bureaux.length === 0) {
      return (
        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
          Non assigné
        </span>
      );
    }
    
    const bureau = bureaux.find((b: any) => b.id === Number(bureauId));
    if (!bureau) {
      return (
        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
          Bureau inconnu
        </span>
      );
    }

    const colors = getBureauColors(bureau.nom);
    return (
      <span 
        className="px-2 py-1 rounded text-xs font-medium uppercase"
        style={{ backgroundColor: colors.background, color: colors.text }}
      >
        {colors.name}
      </span>
    );
  };

  // Filter and paginate collectors
  const filteredCollectors = (collectorsData || []).filter((collector) => {
    const matchesSearch = !searchTerm || 
      collector.id?.toString().includes(searchTerm) ||
      collector.user_id?.toString().includes(searchTerm) ||
      collector.status?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || collector.status === statusFilter;
    const matchesRating = ratingFilter === 'all' || 
      (ratingFilter === '4+' && Number(collector.rating || 0) >= 4) ||
      (ratingFilter === '3+' && Number(collector.rating || 0) >= 3) ||
      (ratingFilter === '2+' && Number(collector.rating || 0) >= 2) ||
      (ratingFilter === '1+' && Number(collector.rating || 0) >= 1);
    
    return matchesSearch && matchesStatus && matchesRating;
  });

  console.log('Collectors data length:', collectorsData?.length);
  console.log('Filtered collectors length:', filteredCollectors.length);
  console.log('Current filters - Status:', statusFilter, 'Rating:', ratingFilter, 'Search:', searchTerm);

  const totalItems = filteredCollectors.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const startIndex = (page - 1) * perPage;
  const paginatedCollectors = filteredCollectors.slice(startIndex, startIndex + perPage);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-y-3">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
            <p className="text-muted-foreground">Chargement des collecteurs...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center space-y-3">
            <Users className="h-12 w-12 text-muted-foreground opacity-20" />
            <div className="text-center">
              <p className="text-lg font-medium text-muted-foreground">Erreur de chargement</p>
              <p className="text-sm text-muted-foreground">
                Impossible de charger les données des collecteurs
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Dernière mise à jour: {lastUpdateTime.toLocaleTimeString('fr-CA')}</span>
              <Badge variant="outline" className="text-xs">
                Temps réel
              </Badge>
            </div>
          </div>
          <div className="flex flex-col lg:flex-row gap-4 items-center mt-4">
            <div className="flex-1 w-full">
              <Label htmlFor="search" className="sr-only">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Rechercher par nom ou statut..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2 w-full lg:w-auto">
              <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                <SelectTrigger className="w-full lg:w-[180px]">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="inactive">Inactif</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={ratingFilter} onValueChange={handleRatingFilterChange}>
                <SelectTrigger className="w-full lg:w-[180px]">
                  <SelectValue placeholder="Filtrer par rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les ratings</SelectItem>
                  <SelectItem value="4+">4+ étoiles</SelectItem>
                  <SelectItem value="3+">3+ étoiles</SelectItem>
                  <SelectItem value="2+">2+ étoiles</SelectItem>
                  <SelectItem value="1+">1+ étoiles</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Bureau</TableHead>
                  <TableHead>Formation</TableHead>
                  <TableHead className="text-right">Profil</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCollectors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <div className="flex flex-col items-center space-y-3">
                        <Users className="h-12 w-12 text-muted-foreground opacity-20" />
                        <div>
                          <p className="text-lg font-medium text-muted-foreground">Aucun collecteur trouvé</p>
                          <p className="text-sm text-muted-foreground">
                            {searchTerm || statusFilter !== 'all'
                              ? 'Essayez de modifier vos critères de recherche'
                              : 'Aucune donnée disponible'
                            }
                          </p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCollectors.map((collector) => (
                    <TableRow 
                      key={collector.id} 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleRowClick(collector)}
                    >
                      <TableCell className="font-medium">
                        {collector.users?.full_name || 'Nom non disponible'}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(collector.status)}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center">
                          <span className="text-yellow-500 mr-1">★</span>
                          <span className="font-medium">{Number(collector.rating || 0).toFixed(1)}</span>
                          <span className="text-muted-foreground text-sm ml-1">/5</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getBureauBadge(collector.bureau_id)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {collector.onboarding_status} ({collector.training_progress}%)
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs gap-1 hover:text-emerald-400"
                          onClick={(e) => {
                            e.stopPropagation();
                            const agentId = collector.id || collector.user_id;
                            if (agentId) navigate(`/agents/${agentId}`);
                          }}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Voir
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Affichage de {startIndex + 1} à {Math.min(startIndex + perPage, totalItems)} sur {totalItems} collecteurs
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Précédent
                </Button>
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <Button
                        key={pageNum}
                        variant={page === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPage(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  {totalPages > 5 && (
                    <>
                      <span className="text-muted-foreground">...</span>
                      <Button
                        variant={page === totalPages ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPage(totalPages)}
                        className="w-8 h-8 p-0"
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  Suivant
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function getStatusBadge(status: string) {
  const statusConfig = {
    active: { label: 'Actif', variant: 'default' as const },
    inactive: { label: 'Inactif', variant: 'secondary' as const },
    training: { label: 'Formation', variant: 'outline' as const },
    pending: { label: 'En attente', variant: 'destructive' as const },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || {
    label: status,
    variant: 'secondary' as const
  };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}