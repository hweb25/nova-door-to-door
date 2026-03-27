import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MoreVertical, ChevronRight, Plus, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AgentDetail from "./agent-detail";
import { CollectorRankBadge } from "@/components/collectors/collector-rank-badge";

const AgentList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all_status");
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    address: "",
    bureau: "",
    username: "",
    password: ""
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: collectors, isLoading } = useQuery({
    queryKey: [`/api/collectors${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`],
  });

  const createCollectorMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/collectors", data);
      return response.json();
    },
    onSuccess: (data) => {
      // Invalidate all collector-related queries to force refresh
      queryClient.invalidateQueries({ queryKey: ["/api/collectors"] });
      queryClient.invalidateQueries({ queryKey: ["collectors"] });
      setShowAddForm(false);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        address: "",
        bureau: "",
        username: "",
        password: ""
      });
      toast({
        title: "Succès",
        description: `Collecteur ${data.collector?.firstName || 'nouveau'} créé avec succès!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le collecteur. Veuillez réessayer.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires (prénom, nom, email, mot de passe).",
        variant: "destructive",
      });
      return;
    }
    createCollectorMutation.mutate(formData);
  };

  const { data: collectorRanks } = useQuery({
    queryKey: ["/api/agent-ranks"],
  });

  const filteredCollectors = collectors?.filter((collector: any) => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      collector.user?.fullName?.toLowerCase().includes(searchLower) ||
      collector.user?.email?.toLowerCase().includes(searchLower) ||
      collector.status?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { className: string }> = {
      "active": { className: "status-active" },
      "inactive": { className: "status-inactive" },
      "training": { className: "status-training" },
      "suspended": { className: "status-suspended" },
    };

    const statusInfo = statusMap[status] || { className: "bg-gray-100 text-gray-800" };

    return (
      <Badge className={`${statusInfo.className} capitalize`}>
        {status}
      </Badge>
    );
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `$${num.toFixed(2)}`;
  };

  return (
    <>
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold">Collector Management</CardTitle>
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="h-4 w-4 absolute top-3 left-3 text-gray-400" />
                <Input
                  placeholder="Search collectors..."
                  className="pl-9 w-[250px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_status">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="inactive">Inactif</SelectItem>
                  <SelectItem value="training">En formation</SelectItem>
                  <SelectItem value="suspended">Suspendu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => {
              console.log("Bouton Ajouter un Collecteur cliqué!");
              setShowAddForm(true);
            }}>Ajouter un Collecteur</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Wallet Balance</TableHead>
                  <TableHead>Total Collected</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Onboarding Status</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                      Loading collectors...
                    </TableCell>
                  </TableRow>
                ) : filteredCollectors?.length > 0 ? (
                  filteredCollectors.map((collector: any) => (
                    <TableRow key={collector.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          <div className="relative mr-3">
                            {/* Badge de rang au-dessus de la photo */}
                            {collector.currentRankId && collectorRanks?.length > 0 && (
                              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                                {collectorRanks && Array.isArray(collectorRanks) && (
                                  <CollectorRankBadge 
                                    rank={collectorRanks.find((rank: any) => rank.id === collector.currentRankId)} 
                                    size="sm"
                                    showName={false}
                                  />
                                )}
                              </div>
                            )}
                            <img 
                              src={collector.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(collector.user?.fullName || 'User')}&background=random`} 
                              alt={collector.user?.fullName} 
                              className="w-8 h-8 rounded-full"
                            />
                          </div>
                          <div>
                            <div className="flex items-center">
                              <span>{collector.user?.fullName}</span>
                              {collector.currentRankId && collectorRanks?.length > 0 && (
                                <span className="ml-2 text-xs text-gray-500">
                                  {collectorRanks.find((rank: any) => rank.id === collector.currentRankId)?.name}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500">{collector.user?.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(collector.status)}
                      </TableCell>
                      <TableCell>{formatCurrency(collector.walletBalance)}</TableCell>
                      <TableCell>{formatCurrency(collector.totalCollected)}</TableCell>
                      <TableCell>
                        {collector.rating ? parseFloat(collector.rating).toFixed(1) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge className="capitalize">
                          {collector.onboardingStatus || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end items-center space-x-2">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => setSelectedAgentId(collector.id)}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Profile</DropdownMenuItem>
                              <DropdownMenuItem>Edit Details</DropdownMenuItem>
                              <DropdownMenuItem>View Donations</DropdownMenuItem>
                              <DropdownMenuItem>View Training</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">Suspend</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                      No collectors found{searchTerm ? ` matching "${searchTerm}"` : ''}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AgentDetail 
        agentId={selectedAgentId} 
        onClose={() => setSelectedAgentId(null)} 
        open={selectedAgentId !== null}
      />

      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Ajouter un Nouveau Collecteur</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Numéro de téléphone</Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                placeholder="(123) 456-7890"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="123 Rue Exemple, Ville, Province"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bureau">Bureau</Label>
              <Select
                value={formData.bureau}
                onValueChange={(value) => setFormData({...formData, bureau: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un bureau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mck">MCK</SelectItem>
                  <SelectItem value="lsi">LSI</SelectItem>
                  <SelectItem value="lda">LDA</SelectItem>
                  <SelectItem value="leader conception">Leader Conception</SelectItem>
                  <SelectItem value="triumph">Triumph</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'utilisateur</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  placeholder="Nom d'utilisateur"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={createCollectorMutation.isPending}
              >
                {createCollectorMutation.isPending ? "Ajout en cours..." : "Ajouter"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AgentList;
