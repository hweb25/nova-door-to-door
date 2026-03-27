import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Search,
  UserCheck,
  UserX,
  Filter,
  Users,
  Map,
  Wallet,
  Bell,
  Star,
  Edit,
  Trash2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import CollectorProfileBadge from './collector-profile-badge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CollectorsTableProps {
  onSelectCollector?: (collector: any) => void;
}

const CollectorsTable: React.FC<CollectorsTableProps> = ({
  onSelectCollector,
}) => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rankFilter, setRankFilter] = useState<string>('all');
  const [editingCollector, setEditingCollector] = useState<any>(null);
  const [deletingCollector, setDeletingCollector] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Edit collector mutation
  const editCollectorMutation = useMutation({
    mutationFn: async (data: { id: number; status: string; current_rank_id?: number }) => {
      return await apiRequest('PUT', `/api/collectors/${data.id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Collecteur modifié",
        description: "Les informations du collecteur ont été mises à jour avec succès.",
      });
      setEditingCollector(null);
      setEditFormData({});
      queryClient.invalidateQueries({ queryKey: ['/api/collectors-fresh'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur de modification",
        description: error.message || "Impossible de modifier le collecteur.",
        variant: "destructive",
      });
    },
  });

  // Delete collector mutation
  const deleteCollectorMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest('DELETE', `/api/collectors/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Collecteur supprimé",
        description: "Le collecteur a été supprimé avec succès.",
      });
      setDeletingCollector(null);
      queryClient.invalidateQueries({ queryKey: ['/api/collectors-fresh'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur de suppression",
        description: error.message || "Impossible de supprimer le collecteur.",
        variant: "destructive",
      });
    },
  });

  // Handlers
  const handleEdit = (collector: any) => {
    setEditingCollector(collector);
    setEditFormData({
      status: collector.status || 'active',
      current_rank_id: collector.current_rank_id || null,
    });
  };

  const handleDelete = (collector: any) => {
    setDeletingCollector(collector);
  };

  const handleSaveEdit = () => {
    if (!editingCollector) return;
    editCollectorMutation.mutate({
      id: editingCollector.id,
      ...editFormData,
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingCollector) return;
    deleteCollectorMutation.mutate(deletingCollector.id);
  };

  // Fetch collectors with proper typing
  const { data: collectorsData, isLoading } = useQuery<any[]>({
    queryKey: ['/api/collectors', { page, perPage, searchTerm, statusFilter, rankFilter }],
    queryFn: async ({ queryKey }) => {
      try {
        const [url] = queryKey;
        
        const response = await fetch(url as string, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            console.log('Authentication required, redirecting to login');
            window.location.href = '/auth';
            return [];
          }
          throw new Error(`Failed to fetch collectors: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Fetched collectors data from Supabase:', data);
        console.log('Number of collectors received:', data.length);
        
        const collectors = Array.isArray(data) ? data : [];
        
        // Log first collector to verify data structure
        if (collectors.length > 0) {
          console.log('First collector sample:', collectors[0]);
        }
        
        return collectors;
      } catch (error) {
        console.error("Error fetching collectors:", error);
        return [];
      }
    }
  });

  // Fetch collector ranks with proper typing
  const { data: collectorRanks = [] } = useQuery<any[]>({
    queryKey: ['/api/agent-ranks'],
    queryFn: async ({ queryKey }) => {
      try {
        const response = await fetch(queryKey[0] as string);
        if (!response.ok) {
          throw new Error('Failed to fetch collector ranks');
        }
        const data = await response.json();
        return Array.isArray(data) ? data : [];
      } catch (error) {
        console.error("Error fetching collector ranks:", error);
        return [];
      }
    }
  });

  // Format currency values
  const formatCurrency = (amount: string | number) => {
    if (!amount) return 'CAD 0';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
    }).format(num);
  };

  // Format date values
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return format(date, 'PPP', { locale: fr });
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50 border-green-200">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5" />
            Actif
          </Badge>
        );
      case 'inactive':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50 border-red-200">
            <div className="h-1.5 w-1.5 rounded-full bg-red-500 mr-1.5" />
            Inactif
          </Badge>
        );
      case 'training':
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 hover:bg-amber-50 border-amber-200">
            <div className="h-1.5 w-1.5 rounded-full bg-amber-500 mr-1.5" />
            En formation
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            {status}
          </Badge>
        );
    }
  };

  // Handle row click
  const handleRowClick = (collector: any) => {
    if (onSelectCollector) {
      onSelectCollector(collector);
    }
  };

  // Edit collector mutation
  const editCollectorMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest(`/api/collectors/${data.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Succès",
        description: "Collecteur modifié avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/collectors'] });
      setEditingCollector(null);
      setEditFormData({});
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la modification",
        variant: "destructive",
      });
    },
  });

  // Delete collector mutation
  const deleteCollectorMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/collectors/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      toast({
        title: "Succès",
        description: "Collecteur supprimé avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/collectors'] });
      setDeletingCollector(null);
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la suppression",
        variant: "destructive",
      });
    },
  });

  // Handle edit
  const handleEdit = (collector: any) => {
    setEditingCollector(collector);
    setEditFormData({
      id: collector.id,
      status: collector.status,
      current_rank_id: collector.current_rank_id,
      is_training_completed: collector.is_training_completed,
    });
  };

  // Handle delete
  const handleDelete = (collector: any) => {
    setDeletingCollector(collector);
  };

  // Save edit
  const handleSaveEdit = () => {
    editCollectorMutation.mutate(editFormData);
  };

  // Confirm delete
  const handleConfirmDelete = () => {
    if (deletingCollector) {
      deleteCollectorMutation.mutate(deletingCollector.id);
    }
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reset to first page on search
  };

  // Handle filter change
  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleRankFilterChange = (value: string) => {
    setRankFilter(value);
    setPage(1);
  };

  // Filter and paginate collectors
  const filteredCollectors = (collectorsData || []).filter((collector) => {
    const matchesSearch = !searchTerm || 
      collector.id?.toString().includes(searchTerm) ||
      collector.user_id?.toString().includes(searchTerm) ||
      collector.status?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || collector.status === statusFilter;
    const matchesRank = rankFilter === 'all' || collector.current_rank_id?.toString() === rankFilter;
    
    return matchesSearch && matchesStatus && matchesRank;
  });

  console.log('Collectors data length:', collectorsData?.length);
  console.log('Filtered collectors length:', filteredCollectors.length);
  console.log('Current filters - Status:', statusFilter, 'Rank:', rankFilter, 'Search:', searchTerm);

  const totalItems = filteredCollectors.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedCollectors = filteredCollectors.slice(startIndex, endIndex);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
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
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 w-full">
              <Label htmlFor="search" className="sr-only">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Rechercher par nom, email, ou nom d'utilisateur..."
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
                  <SelectItem value="training">En formation</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={rankFilter} onValueChange={handleRankFilterChange}>
                <SelectTrigger className="w-full lg:w-[180px]">
                  <SelectValue placeholder="Filtrer par rang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les rangs</SelectItem>
                  {collectorRanks.map((rank) => (
                    <SelectItem key={rank.id} value={rank.id.toString()}>
                      {rank.name}
                    </SelectItem>
                  ))}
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
                  <TableHead>ID</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Portefeuille</TableHead>
                  <TableHead className="text-right">Total Collecté</TableHead>
                  <TableHead>Rang ID</TableHead>
                  <TableHead>Formation</TableHead>
                  <TableHead>Créé le</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCollectors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-12">
                      <div className="flex flex-col items-center space-y-3">
                        <Users className="h-12 w-12 text-muted-foreground opacity-20" />
                        <div>
                          <p className="text-lg font-medium text-muted-foreground">Aucun collecteur trouvé</p>
                          <p className="text-sm text-muted-foreground">
                            {searchTerm || statusFilter !== 'all' || rankFilter !== 'all'
                              ? 'Essayez de modifier vos critères de recherche'
                              : 'Commencez par ajouter des collecteurs à votre organisation'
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
                        {collector.id}
                      </TableCell>
                      <TableCell>
                        {collector.user_id}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(collector.status)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ${Number(collector.wallet_balance || 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        ${Number(collector.total_collected || 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {collector.current_rank_id || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {collector.onboarding_status} ({collector.training_progress}%)
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {collector.created_at ? new Date(collector.created_at).toLocaleDateString('fr-CA') : 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEdit(collector); }}>
                              <Edit className="mr-2 h-4 w-4" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => { e.stopPropagation(); handleDelete(collector); }}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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

// Helper functions remain the same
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

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}