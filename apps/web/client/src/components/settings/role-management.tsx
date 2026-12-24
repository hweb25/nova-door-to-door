import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  UserCog, 
  Building, 
  Paintbrush, 
  Users, 
  Edit, 
  Plus, 
  Shield, 
  UserPlus, 
  Search 
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const RoleManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isOrgDialogOpen, setIsOrgDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  
  // New/edit user form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("collector");
  const [orgId, setOrgId] = useState<number | null>(null);
  
  // New/edit org form state
  const [orgName, setOrgName] = useState("");
  const [orgDescription, setOrgDescription] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#3B82F6");
  
  const queryClient = useQueryClient();

  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["/api/users"],
  });

  const { data: organizations, isLoading: isLoadingOrgs } = useQuery({
    queryKey: ["/api/organizations"],
  });

  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      return apiRequest("POST", "/api/users", userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      handleCloseUserDialog();
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, userData }: { id: number, userData: any }) => {
      return apiRequest("PATCH", `/api/users/${id}`, userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      handleCloseUserDialog();
    },
  });

  const createOrgMutation = useMutation({
    mutationFn: async (orgData: any) => {
      return apiRequest("POST", "/api/organizations", orgData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations"] });
      handleCloseOrgDialog();
    },
  });

  const handleOpenUserDialog = (user: any = null) => {
    if (user) {
      setSelectedUser(user);
      setUsername(user.username);
      setEmail(user.email);
      setFullName(user.fullName);
      setRole(user.role);
      setOrgId(user.orgId);
      setPassword(""); // Don't show password for existing users
    } else {
      resetUserForm();
    }
    setIsUserDialogOpen(true);
  };

  const handleOpenOrgDialog = (org: any = null) => {
    if (org) {
      setSelectedOrg(org);
      setOrgName(org.name);
      setOrgDescription(org.description || "");
      setPrimaryColor(org.primaryColor || "#3B82F6");
    } else {
      resetOrgForm();
    }
    setIsOrgDialogOpen(true);
  };

  const handleCloseUserDialog = () => {
    setIsUserDialogOpen(false);
    resetUserForm();
  };

  const handleCloseOrgDialog = () => {
    setIsOrgDialogOpen(false);
    resetOrgForm();
  };

  const resetUserForm = () => {
    setSelectedUser(null);
    setUsername("");
    setPassword("");
    setEmail("");
    setFullName("");
    setRole("collector");
    setOrgId(null);
  };

  const resetOrgForm = () => {
    setSelectedOrg(null);
    setOrgName("");
    setOrgDescription("");
    setPrimaryColor("#3B82F6");
  };

  const handleSaveUser = () => {
    const userData = {
      username,
      email,
      fullName,
      role,
      orgId,
      ...(password ? { password } : {}),
    };
    
    if (selectedUser) {
      updateUserMutation.mutate({ id: selectedUser.id, userData });
    } else {
      if (!password) return; // Password is required for new users
      createUserMutation.mutate(userData);
    }
  };

  const handleSaveOrg = () => {
    const orgData = {
      name: orgName,
      description: orgDescription,
      primaryColor,
    };
    
    if (selectedOrg) {
      // Update org - not implemented in this example
      console.log("Update org:", orgData);
      handleCloseOrgDialog();
    } else {
      createOrgMutation.mutate(orgData);
    }
  };

  const filteredUsers = users?.filter((user: any) => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      user.username?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.fullName?.toLowerCase().includes(searchLower) ||
      user.role?.toLowerCase().includes(searchLower)
    );
  });

  const getRoleBadge = (role: string) => {
    const roleMap: Record<string, { className: string }> = {
      "admin": { className: "bg-red-100 text-red-800" },
      "supervisor": { className: "bg-blue-100 text-blue-800" },
      "recruiter": { className: "bg-purple-100 text-purple-800" },
      "accountant": { className: "bg-green-100 text-green-800" },
      "collector": { className: "bg-gray-100 text-gray-800" },
    };

    const roleInfo = roleMap[role] || { className: "bg-gray-100 text-gray-800" };

    return (
      <Badge className={`${roleInfo.className} capitalize`}>
        {role}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users" className="flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Users & Roles
          </TabsTrigger>
          <TabsTrigger value="organizations" className="flex items-center">
            <Building className="h-4 w-4 mr-2" />
            Bureaux
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="users" className="py-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center">
                    <UserCog className="h-5 w-5 mr-2" />
                    Gestion des Utilisateurs
                  </CardTitle>
                  <CardDescription>Gérer les utilisateurs et leurs rôles</CardDescription>
                </div>
                <Button onClick={() => handleOpenUserDialog()}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Ajouter un Utilisateur
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4 relative">
                <Search className="absolute top-3 left-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher des utilisateurs..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Nom d'utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Bureau</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingUsers ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-10 text-gray-500">
                          Chargement des utilisateurs...
                        </TableCell>
                      </TableRow>
                    ) : filteredUsers?.length > 0 ? (
                      filteredUsers.map((user: any) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center">
                              <img 
                                src={user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'User')}&background=random`} 
                                alt={user.fullName} 
                                className="w-8 h-8 rounded-full mr-3"
                              />
                              {user.fullName}
                            </div>
                          </TableCell>
                          <TableCell>{user.username}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{getRoleBadge(user.role)}</TableCell>
                          <TableCell>
                            {organizations?.find((org: any) => org.id === user.orgId)?.name || "N/A"}
                          </TableCell>
                          <TableCell>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleOpenUserDialog(user)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-10 text-gray-500">
                          Aucun utilisateur trouvé{searchTerm ? ` correspondant à "${searchTerm}"` : ''}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="organizations" className="py-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center">
                    <Building className="h-5 w-5 mr-2" />
                    Gestion des Bureaux
                  </CardTitle>
                  <CardDescription>Gérez plusieurs bureaux et leurs paramètres</CardDescription>
                </div>
                <Button onClick={() => handleOpenOrgDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un Bureau
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {isLoadingOrgs ? (
                  <div className="text-center py-10 text-gray-500 col-span-full">
                    Chargement des bureaux...
                  </div>
                ) : organizations?.length > 0 ? (
                  organizations.map((org: any) => (
                    <Card key={org.id} className="overflow-hidden">
                      <div 
                        className="h-2" 
                        style={{ backgroundColor: org.primaryColor || "#3B82F6" }}
                      ></div>
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center">
                            {org.logo ? (
                              <img 
                                src={org.logo} 
                                alt={org.name} 
                                className="w-8 h-8 rounded mr-2"
                              />
                            ) : (
                              <div 
                                className="w-8 h-8 rounded flex items-center justify-center text-white font-semibold text-sm"
                                style={{ backgroundColor: org.primaryColor || "#3B82F6" }}
                              >
                                {org.name.charAt(0)}
                              </div>
                            )}
                            <CardTitle className="text-lg">{org.name}</CardTitle>
                          </div>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => handleOpenOrgDialog(org)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {org.description || "Aucune description fournie"}
                        </p>
                      </CardContent>
                      <CardFooter className="flex justify-between pt-4 border-t">
                        <div className="flex items-center text-sm">
                          <Users className="h-4 w-4 text-gray-400 mr-1" />
                          <span>{users?.filter((u: any) => u.orgId === org.id).length || 0} utilisateurs</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Shield className="h-4 w-4 text-gray-400 mr-1" />
                          <span>{users?.filter((u: any) => u.orgId === org.id && u.role === "admin").length || 0} administrateurs</span>
                        </div>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-10 text-gray-500 col-span-full">
                    Aucun bureau trouvé
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* User Dialog */}
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? "Modifier l'Utilisateur" : "Ajouter un Nouvel Utilisateur"}
            </DialogTitle>
            <DialogDescription>
              {selectedUser ? "Mettre à jour les détails et rôles de l'utilisateur" : "Créer un nouveau compte utilisateur"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Nom Complet</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'utilisateur</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="johndoe"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john.doe@example.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">
                {selectedUser ? "Nouveau Mot de Passe (laisser vide pour conserver l'actuel)" : "Mot de Passe"}
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={selectedUser ? "••••••••" : "Entrez un mot de passe"}
              />
            </div>
            
            <Separator className="my-2" />
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Rôle</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Sélectionner un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="supervisor">Supervisor</SelectItem>
                    <SelectItem value="recruiter">Recruiter</SelectItem>
                    <SelectItem value="accountant">Accountant</SelectItem>
                    <SelectItem value="collector">Collector</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="organization">Bureau</Label>
                <Select 
                  value={orgId?.toString() || ""} 
                  onValueChange={(value) => setOrgId(parseInt(value) || null)}
                >
                  <SelectTrigger id="organization">
                    <SelectValue placeholder="Sélectionner un bureau" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Aucun</SelectItem>
                    {organizations?.map((org: any) => (
                      <SelectItem key={org.id} value={org.id.toString()}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseUserDialog}>Annuler</Button>
            <Button 
              onClick={handleSaveUser}
              disabled={(createUserMutation.isPending || updateUserMutation.isPending) || 
                      (!selectedUser && !password) || 
                      !username || !email || !fullName}
            >
              {(createUserMutation.isPending || updateUserMutation.isPending) ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Organization Dialog */}
      <Dialog open={isOrgDialogOpen} onOpenChange={setIsOrgDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {selectedOrg ? "Modifier le Bureau" : "Ajouter un Nouveau Bureau"}
            </DialogTitle>
            <DialogDescription>
              {selectedOrg ? "Mettre à jour les détails du bureau" : "Créer un nouveau bureau"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">Nom du Bureau</Label>
              <Input
                id="orgName"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Association Khouna"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="orgDescription">Description</Label>
              <Input
                id="orgDescription"
                value={orgDescription}
                onChange={(e) => setOrgDescription(e.target.value)}
                placeholder="Nonprofit organization managing field donation operations"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="primaryColor" className="flex items-center">
                <Paintbrush className="h-4 w-4 mr-2" />
                Couleur Principale
              </Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="primaryColor"
                  type="color"
                  className="w-12 h-9 p-1"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                />
                <Input
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  placeholder="#3B82F6"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="p-4 border rounded-md">
              <h4 className="text-sm font-medium mb-2 flex items-center">
                <Paintbrush className="h-4 w-4 mr-2" />
                Aperçu du Thème
              </h4>
              <div className="flex items-center space-x-2">
                <div 
                  className="w-10 h-10 rounded-full"
                  style={{ backgroundColor: primaryColor }}
                ></div>
                <div>
                  <p className="font-medium" style={{ color: primaryColor }}>{orgName || "Nom du Bureau"}</p>
                  <p className="text-sm text-gray-500">{orgDescription || "Description du bureau"}</p>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseOrgDialog}>Annuler</Button>
            <Button 
              onClick={handleSaveOrg}
              disabled={createOrgMutation.isPending || !orgName}
            >
              {createOrgMutation.isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleManagement;
