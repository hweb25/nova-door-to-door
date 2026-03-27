import React, { useState } from "react";
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter 
} from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users, UserPlus, DollarSign, ArrowDown, ChevronRight, 
  Search, ArrowUp, ArrowUpDown, Filter, Download, Layers, ArrowRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import Layout from '@/components/layout';

// Composant temporaire pour la visualisation de la hiérarchie
const HierarchyTree = () => (
  <div className="bg-muted h-96 rounded-md flex items-center justify-center">
    <div className="text-center">
      <Layers className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
      <p className="text-sm text-muted-foreground">Visualisation de la Gestion Pyramidal</p>
    </div>
  </div>
);

const MlmPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState("structure");
  
  // Données temporaires pour la démonstration
  const hierarchyData = [
    {
      id: 1,
      collectorId: 3,
      collectorName: "Ahmed Ben Ali",
      avatar: null,
      role: "leader",
      level: 3,
      downlines: 8,
      commissionRate: 0.05,
      totalCommission: 1250.75,
      status: "active"
    },
    {
      id: 2,
      collectorId: 7,
      collectorName: "Sofia Tremblay",
      avatar: null,
      role: "leader",
      level: 2,
      downlines: 5,
      commissionRate: 0.04,
      totalCommission: 875.50,
      status: "active"
    },
    {
      id: 3,
      collectorId: 2,
      collectorName: "Mohamed El Mansouri",
      avatar: null,
      role: "supervisor",
      level: 2,
      downlines: 3,
      commissionRate: 0.03,
      totalCommission: 620.25,
      status: "active"
    },
    {
      id: 4,
      collectorId: 5,
      collectorName: "Jasmine Roy",
      avatar: null,
      role: "leader",
      level: 1,
      downlines: 2,
      commissionRate: 0.02,
      totalCommission: 350.00,
      status: "active"
    },
    {
      id: 5,
      collectorId: 9,
      collectorName: "Ibrahim Saad",
      avatar: null,
      role: "sub_collector",
      level: 1,
      downlines: 0,
      commissionRate: 0.01,
      totalCommission: 125.50,
      status: "active"
    }
  ];
  
  const commissionsData = [
    {
      id: 1,
      fromCollectorId: 9,
      fromCollectorName: "Ibrahim Saad",
      toCollectorId: 5,
      toCollectorName: "Jasmine Roy",
      amount: 25.50,
      donationId: 128,
      rate: 0.02,
      status: "paid",
      createdAt: "2025-04-25T14:32:45Z",
      paidAt: "2025-04-25T15:00:00Z"
    },
    {
      id: 2,
      fromCollectorId: 15,
      fromCollectorName: "Lucas Bergeron",
      toCollectorId: 7,
      toCollectorName: "Sofia Tremblay",
      amount: 42.75,
      donationId: 132,
      rate: 0.04,
      status: "paid",
      createdAt: "2025-04-28T09:15:20Z",
      paidAt: "2025-04-28T10:00:00Z"
    },
    {
      id: 3,
      fromCollectorId: 7,
      fromCollectorName: "Sofia Tremblay",
      toCollectorId: 3,
      toCollectorName: "Ahmed Ben Ali",
      amount: 30.40,
      donationId: 135,
      rate: 0.05,
      status: "pending",
      createdAt: "2025-05-02T11:23:15Z",
      paidAt: null
    },
    {
      id: 4,
      fromCollectorId: 12,
      fromCollectorName: "Amir Hassan",
      toCollectorId: 2,
      toCollectorName: "Mohamed El Mansouri",
      amount: 18.60,
      donationId: 140,
      rate: 0.03,
      status: "pending",
      createdAt: "2025-05-03T16:45:30Z",
      paidAt: null
    }
  ];
  
  return (
    <Layout>
      <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center">
            <Layers className="h-6 w-6 mr-2 text-primary" />
            Gestion Pyramidal
          </h1>
          <p className="text-muted-foreground">Gérez la hiérarchie des agents et le système de commissions</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" className="mr-2">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Ajouter un membre
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Users className="h-4 w-4 mr-2 text-primary" />
              Gestion Pyramidal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hierarchyData.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Membres dans la Gestion Pyramidal
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <DollarSign className="h-4 w-4 mr-2 text-green-500" />
              Commissions totales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${hierarchyData.reduce((sum, member) => sum + member.totalCommission, 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Versées aux membres de la Gestion Pyramidal
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <ArrowUpDown className="h-4 w-4 mr-2 text-blue-500" />
              Transactions récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{commissionsData.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {commissionsData.filter(c => c.status === "pending").length} en attente de paiement
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="structure">
            <Layers className="h-4 w-4 mr-2" />
            Structure
          </TabsTrigger>
          <TabsTrigger value="commissions">
            <DollarSign className="h-4 w-4 mr-2" />
            Commissions
          </TabsTrigger>
          <TabsTrigger value="visualization">
            <Users className="h-4 w-4 mr-2" />
            Visualisation
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="structure" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <CardTitle>Membres de la Gestion Pyramidal</CardTitle>
                <div className="flex space-x-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="search" 
                      placeholder="Rechercher..." 
                      className="pl-8 w-[200px]" 
                    />
                  </div>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Membre</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Niveau</TableHead>
                    <TableHead>Sous-agents</TableHead>
                    <TableHead>Taux de commission</TableHead>
                    <TableHead>Total commissions</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hierarchyData.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8 mr-2">
                            {member.avatar ? (
                              <AvatarImage src={member.avatar} alt={member.collectorName} />
                            ) : (
                              <AvatarFallback>{member.collectorName.charAt(0)}</AvatarFallback>
                            )}
                          </Avatar>
                          <div>
                            <div className="font-medium">{member.collectorName}</div>
                            <div className="text-xs text-muted-foreground">ID: {member.collectorId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {member.role === "leader" && "Leader"}
                          {member.role === "supervisor" && "Superviseur"}
                          {member.role === "sub_collector" && "Sous-collecteur"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={member.level >= 3 ? "default" : "outline"}>
                          {member.level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                          {member.downlines}
                        </div>
                      </TableCell>
                      <TableCell>
                        {(member.commissionRate * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${member.totalCommission.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={member.status === "active" ? "success" : "secondary"}>
                          {member.status === "active" ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            Gérer
                          </Button>
                          <Button size="sm" variant="outline">
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="commissions" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <CardTitle>Historique des commissions</CardTitle>
                <div className="flex space-x-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="search" 
                      placeholder="Rechercher..." 
                      className="pl-8 w-[200px]" 
                    />
                  </div>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>De</TableHead>
                    <TableHead>À</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Taux</TableHead>
                    <TableHead>Don associé</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissionsData.map((commission) => (
                    <TableRow key={commission.id}>
                      <TableCell>
                        {new Date(commission.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <div>
                            <div className="font-medium">{commission.fromCollectorName}</div>
                            <div className="text-xs text-muted-foreground">ID: {commission.fromCollectorId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <ArrowRight className="h-4 w-4 mr-1 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{commission.toCollectorName}</div>
                            <div className="text-xs text-muted-foreground">ID: {commission.toCollectorId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${commission.amount.toFixed(2)}</div>
                      </TableCell>
                      <TableCell>
                        {(commission.rate * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">#{commission.donationId}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={commission.status === "paid" ? "success" : commission.status === "pending" ? "outline" : "secondary"}
                        >
                          {commission.status === "paid" ? "Payé" : commission.status === "pending" ? "En attente" : "Annulé"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            Détails
                          </Button>
                          {commission.status === "pending" && (
                            <Button size="sm">
                              <ArrowRight className="h-4 w-4 mr-1" />
                              Payer
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="visualization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Visualisation de la Gestion Pyramidal</CardTitle>
              <CardDescription>Vue graphique de la hiérarchie des agents</CardDescription>
            </CardHeader>
            <CardContent>
              <HierarchyTree />
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button variant="outline">
                Mode plein écran
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </Layout>
  );
};

export default MlmPage;