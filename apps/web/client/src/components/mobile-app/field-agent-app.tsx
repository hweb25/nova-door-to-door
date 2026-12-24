import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Phone,
  Map,
  PlusCircle,
  History,
  Settings,
  Home,
  User,
  Bell,
  BarChart2,
  FileText,
  CheckCircle,
  XCircle,
  Mic,
  Headphones,
  Camera,
  DollarSign,
  Calendar,
  AlertTriangle,
  Upload,
  Radio,
  Clock,
  MapPin,
  ChevronRight,
  Compass,
  Star,
  Award,
  ArrowUpRight,
  BarChart,
  Send
} from "lucide-react";
import { mobileAppApi, DonationRequest } from "./app-api-service";
import { useWebSocket } from "@/hooks/use-websocket";

interface Donor {
  id: number;
  name: string;
  distance: string;
  address: string;
  lastDonation?: {
    amount: string;
    date: string;
  };
  phone?: string;
}

interface DonationTask {
  id: number;
  address: string;
  donorName: string;
  expectedAmount: string;
  status: "pending" | "completed" | "missed";
  time: string;
}

interface Message {
  id: number;
  text: string;
  sender: string;
  timestamp: Date;
  isRead: boolean;
  priority: "normal" | "high";
}

export function FieldAgentApp() {
  const [activeTab, setActiveTab] = useState("home");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(87);
  const [notifications, setNotifications] = useState<Message[]>([
    {
      id: 1,
      text: "Nouveau donateur assigné: Marie Lambert",
      sender: "Système",
      timestamp: new Date(),
      isRead: false,
      priority: "high"
    },
    {
      id: 2,
      text: "Votre objectif mensuel est atteint à 70%",
      sender: "Système",
      timestamp: new Date(Date.now() - 3600000),
      isRead: true,
      priority: "normal"
    },
    {
      id: 3,
      text: "Nouvelle formation disponible",
      sender: "Admin",
      timestamp: new Date(Date.now() - 86400000),
      isRead: false,
      priority: "normal"
    }
  ]);
  
  const [donorSearchQuery, setDonorSearchQuery] = useState("");
  const [todaysTasks, setTodaysTasks] = useState<DonationTask[]>([
    {
      id: 1,
      address: "123 Rue Saint-Denis",
      donorName: "Michel Tremblay",
      expectedAmount: "50.00",
      status: "completed",
      time: "09:30"
    },
    {
      id: 2,
      address: "456 Boul Saint-Laurent",
      donorName: "Sophie Durocher",
      expectedAmount: "75.00",
      status: "pending",
      time: "11:00"
    },
    {
      id: 3,
      address: "789 Rue Sherbrooke",
      donorName: "Jacques Binette",
      expectedAmount: "120.00",
      status: "pending",
      time: "14:30"
    },
    {
      id: 4,
      address: "321 Avenue Mont-Royal",
      donorName: "Lucie Beaudoin",
      expectedAmount: "65.00",
      status: "pending",
      time: "16:00"
    }
  ]);
  
  const [newDonation, setNewDonation] = useState<Partial<DonationRequest>>({
    donorName: "",
    amount: "",
    paymentMethod: "cash"
  });
  
  const [nearbyDonors, setNearbyDonors] = useState<Donor[]>([
    {
      id: 1,
      name: "Nicole Gauthier",
      distance: "120m",
      address: "234 Rue Beaubien",
      lastDonation: {
        amount: "45.00$",
        date: "14 avril 2025"
      },
      phone: "514-123-4567"
    },
    {
      id: 2,
      name: "Pierre Lemieux",
      distance: "250m",
      address: "567 Rue Parc",
      lastDonation: {
        amount: "30.00$",
        date: "28 mars 2025"
      }
    },
    {
      id: 3,
      name: "Antoine Simard",
      distance: "400m",
      address: "890 Rue Saint-Urbain"
    }
  ]);
  
  // Websocket connection
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  
  // Simulate GPS activity
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate small battery drain
      setBatteryLevel(prev => Math.max(prev - 0.1, 0));
      
      // Send position update every minute
      if (isConnected) {
        sendMessage({
          type: "agent_location",
          latitude: 45.5017 + (Math.random() * 0.01 - 0.005),
          longitude: -73.5673 + (Math.random() * 0.01 - 0.005),
          timestamp: new Date().toISOString()
        });
      }
    }, 60000);
    
    return () => clearInterval(interval);
  }, [isConnected, sendMessage]);
  
  // Handle recording timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording]);
  
  // Format recording time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Handle recording toggle
  const toggleRecording = () => {
    setIsRecording(prev => !prev);
    
    if (!isRecording) {
      // Simulate sending message when recording starts
      if (isConnected) {
        sendMessage({
          type: "agent_activity",
          action: "start_recording",
          timestamp: new Date().toISOString()
        });
      }
    } else {
      // Simulate sending message when recording stops
      if (isConnected) {
        sendMessage({
          type: "agent_activity",
          action: "stop_recording",
          duration: recordingTime,
          timestamp: new Date().toISOString()
        });
      }
    }
  };
  
  // Handle new donation submission
  const handleSubmitDonation = () => {
    if (!newDonation.donorName || !newDonation.amount) {
      alert("Veuillez remplir tous les champs requis");
      return;
    }
    
    // Simulate API call
    console.log("Envoi d'un nouveau don:", newDonation);
    
    // Update tasks list
    const updatedTasks = [...todaysTasks];
    const taskIndex = updatedTasks.findIndex(task => 
      task.donorName.toLowerCase() === newDonation.donorName?.toLowerCase());
    
    if (taskIndex !== -1) {
      updatedTasks[taskIndex].status = "completed";
      setTodaysTasks(updatedTasks);
    }
    
    // Reset form
    setNewDonation({
      donorName: "",
      amount: "",
      paymentMethod: "cash"
    });
    
    // Show success message
    alert("Don enregistré avec succès!");
  };
  
  // Mark a notification as read
  const markAsRead = (id: number) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, isRead: true } 
          : notification
      )
    );
  };

  return (
    <div className="tablet-frame bg-zinc-800 rounded-[2rem] p-4 shadow-2xl border-8 border-zinc-700 w-[370px] md:w-[480px]">
      {/* Tablet status bar */}
      <div className="bg-black px-4 py-2 text-white flex justify-between items-center rounded-t-xl text-xs">
        <div className="flex items-center gap-1">
          {isConnected ? (
            <span className="text-green-500 text-xs">●</span>
          ) : (
            <span className="text-red-500 text-xs">●</span>
          )}
          <span>{new Date().toLocaleTimeString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>{batteryLevel.toFixed(0)}%</span>
          <span>{isConnected ? "4G" : "Hors ligne"}</span>
        </div>
      </div>
      
      {/* App container */}
      <div className="bg-white min-h-[700px] rounded-b-xl flex flex-col">
        {/* App header */}
        <div className="bg-primary text-white p-4 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-2">
            <img 
              src="/azirm-logo-white.png" 
              alt="Association Khouna Logo" 
              className="h-8 w-8 rounded-md" 
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23602C94'/%3E%3Ctext x='50' y='58' font-family='Arial' font-size='24' text-anchor='middle' fill='white'%3EA%3C/text%3E%3C/svg%3E";
              }}
            />
            <span className="font-bold text-lg">Association Khouna Collecteur</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell className="h-6 w-6" />
              {notifications.filter(n => !n.isRead).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {notifications.filter(n => !n.isRead).length}
                </span>
              )}
            </div>
            <Avatar className="h-8 w-8 border-2 border-white">
              <AvatarImage src="" />
              <AvatarFallback className="bg-indigo-100 text-primary">JD</AvatarFallback>
            </Avatar>
          </div>
        </div>
        
        {/* Recording indicator */}
        {isRecording && (
          <div className="bg-red-500 text-white px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 bg-white rounded-full animate-pulse"></span>
              <span>Enregistrement en cours: {formatTime(recordingTime)}</span>
            </div>
            <Button variant="ghost" size="sm" className="text-white h-8 w-8 p-0" onClick={toggleRecording}>
              <XCircle className="h-5 w-5" />
            </Button>
          </div>
        )}
        
        {/* App content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid grid-cols-5 p-0 h-14 border-b rounded-none">
            <TabsTrigger value="home" className="flex flex-col rounded-none data-[state=active]:bg-primary/10">
              <Home className="h-5 w-5" />
              <span className="text-[10px] mt-1">Accueil</span>
            </TabsTrigger>
            <TabsTrigger value="map" className="flex flex-col rounded-none data-[state=active]:bg-primary/10">
              <Map className="h-5 w-5" />
              <span className="text-[10px] mt-1">Carte</span>
            </TabsTrigger>
            <TabsTrigger value="donation" className="flex flex-col rounded-none data-[state=active]:bg-primary/10">
              <DollarSign className="h-5 w-5" />
              <span className="text-[10px] mt-1">Dons</span>
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex flex-col rounded-none data-[state=active]:bg-primary/10">
              <Calendar className="h-5 w-5" />
              <span className="text-[10px] mt-1">Tâches</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex flex-col rounded-none data-[state=active]:bg-primary/10">
              <User className="h-5 w-5" />
              <span className="text-[10px] mt-1">Profil</span>
            </TabsTrigger>
          </TabsList>
          
          {/* Home Tab */}
          <TabsContent value="home" className="flex-1 overflow-auto p-4 m-0 space-y-4">
            {/* Today's stats card */}
            <Card>
              <CardHeader className="py-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Aujourd'hui</CardTitle>
                  <span className="text-sm text-muted-foreground">5 Mai 2025</span>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-primary/5 p-3 rounded-lg flex flex-col items-center">
                    <span className="text-muted-foreground text-sm">Dons collectés</span>
                    <span className="text-2xl font-bold">{todaysTasks.filter(t => t.status === "completed").length}</span>
                    <span className="text-xs text-muted-foreground">sur {todaysTasks.length} prévus</span>
                  </div>
                  <div className="bg-primary/5 p-3 rounded-lg flex flex-col items-center">
                    <span className="text-muted-foreground text-sm">Montant total</span>
                    <span className="text-2xl font-bold">175,00$</span>
                    <span className="text-xs text-primary">+15% vs. hier</span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm">Objectif journalier</span>
                    <span className="text-sm font-medium">70%</span>
                  </div>
                  <Progress value={70} className="h-2" />
                </div>
              </CardContent>
            </Card>
            
            {/* Quick actions card */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-lg">Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 pb-4">
                <Button variant="outline" className="h-auto py-2 flex flex-col items-center justify-center" onClick={() => setActiveTab("donation")}>
                  <PlusCircle className="h-5 w-5 mb-1" />
                  <span className="text-xs">Nouveau don</span>
                </Button>
                <Button variant="outline" className="h-auto py-2 flex flex-col items-center justify-center" onClick={toggleRecording}>
                  <Mic className={`h-5 w-5 mb-1 ${isRecording ? "text-red-500" : ""}`} />
                  <span className="text-xs">{isRecording ? "Arrêter" : "Enregistrer"}</span>
                </Button>
                <Button variant="outline" className="h-auto py-2 flex flex-col items-center justify-center" onClick={() => setActiveTab("map")}>
                  <Compass className="h-5 w-5 mb-1" />
                  <span className="text-xs">Navigation</span>
                </Button>
                <Button variant="outline" className="h-auto py-2 flex flex-col items-center justify-center">
                  <Upload className="h-5 w-5 mb-1" />
                  <span className="text-xs">Synchroniser</span>
                </Button>
              </CardContent>
            </Card>
            
            {/* Next assignment card */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-lg">Prochain rendez-vous</CardTitle>
              </CardHeader>
              <CardContent className="pb-4">
                {todaysTasks.find(t => t.status === "pending") ? (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <div>
                        <h3 className="font-medium">{todaysTasks.find(t => t.status === "pending")?.donorName}</h3>
                        <p className="text-sm text-muted-foreground">{todaysTasks.find(t => t.status === "pending")?.address}</p>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-medium">{todaysTasks.find(t => t.status === "pending")?.time}</span>
                        <span className="text-xs text-muted-foreground">Aujourd'hui</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button className="w-full" size="sm" onClick={() => setActiveTab("map")}>
                        <Map className="h-4 w-4 mr-2" />
                        <span>Naviguer</span>
                      </Button>
                      <Button variant="outline" size="sm" className="px-2">
                        <Phone className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                    <p>Tous les rendez-vous sont complétés!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Map Tab */}
          <TabsContent value="map" className="flex-1 overflow-auto p-0 m-0">
            <div className="relative">
              <div className="h-[300px] bg-gray-200 w-full relative">
                {/* This would be the actual map view in a real app */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-muted-foreground">Carte interactive</span>
                </div>
                <div className="absolute bottom-4 right-4 flex flex-col gap-2">
                  <Button size="icon" className="bg-white text-black hover:bg-gray-100 shadow-md">
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button size="icon" className="bg-white text-black hover:bg-gray-100 shadow-md">
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Button size="icon" className="bg-white text-black hover:bg-gray-100 shadow-md">
                    <MapPin className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="p-4 bg-white border-t">
                <h3 className="font-medium mb-2">Donateurs à proximité</h3>
                <Input 
                  placeholder="Rechercher un donateur..." 
                  className="mb-3"
                  value={donorSearchQuery}
                  onChange={(e) => setDonorSearchQuery(e.target.value)}
                />
                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {nearbyDonors.map((donor) => (
                    <div key={donor.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between">
                        <div>
                          <h4 className="font-medium">{donor.name}</h4>
                          <p className="text-xs text-muted-foreground">{donor.address}</p>
                        </div>
                        <div className="flex flex-col items-end">
                          <Badge variant="outline" className="mb-1">{donor.distance}</Badge>
                          {donor.lastDonation && (
                            <span className="text-xs text-muted-foreground">Dernier don: {donor.lastDonation.amount}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" className="flex-1">
                          <DollarSign className="h-4 w-4 mr-1" />
                          Collecter
                        </Button>
                        {donor.phone && (
                          <Button size="sm" variant="outline" className="px-2">
                            <Phone className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
          
          {/* Donation Tab */}
          <TabsContent value="donation" className="flex-1 overflow-auto p-4 m-0">
            <Card>
              <CardHeader>
                <CardTitle>Nouveau don</CardTitle>
                <CardDescription>Enregistrer un nouveau don</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="donorName">Nom du donateur</Label>
                  <Input 
                    id="donorName" 
                    placeholder="Nom du donateur" 
                    value={newDonation.donorName}
                    onChange={(e) => setNewDonation({...newDonation, donorName: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="amount">Montant ($)</Label>
                  <Input 
                    id="amount" 
                    placeholder="0.00" 
                    type="number" 
                    step="0.01"
                    value={newDonation.amount}
                    onChange={(e) => setNewDonation({...newDonation, amount: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Mode de paiement</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button 
                      type="button" 
                      variant={newDonation.paymentMethod === "cash" ? "default" : "outline"}
                      className="justify-start"
                      onClick={() => setNewDonation({...newDonation, paymentMethod: "cash"})}
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Comptant
                    </Button>
                    <Button 
                      type="button" 
                      variant={newDonation.paymentMethod === "card" ? "default" : "outline"}
                      className="justify-start"
                      onClick={() => setNewDonation({...newDonation, paymentMethod: "card"})}
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      Carte
                    </Button>
                    <Button 
                      type="button" 
                      variant={newDonation.paymentMethod === "cheque" ? "default" : "outline"}
                      className="justify-start"
                      onClick={() => setNewDonation({...newDonation, paymentMethod: "cheque"})}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Chèque
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notes">Notes (optionnel)</Label>
                    <span className="text-xs text-muted-foreground">0/200</span>
                  </div>
                  <Textarea 
                    id="notes" 
                    placeholder="Notes supplémentaires..." 
                    rows={3}
                    value={newDonation.notes || ""}
                    onChange={(e) => setNewDonation({...newDonation, notes: e.target.value})}
                  />
                </div>
                
                <div className="flex items-center space-x-2 my-4">
                  <Switch 
                    id="recording" 
                    checked={isRecording}
                    onCheckedChange={toggleRecording}
                  />
                  <Label htmlFor="recording" className="flex items-center gap-2">
                    <Mic className={`h-4 w-4 ${isRecording ? "text-red-500" : ""}`} />
                    <span>Enregistrer la conversation</span>
                  </Label>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("home")}>Annuler</Button>
                <Button onClick={handleSubmitDonation}>Enregistrer le don</Button>
              </CardFooter>
            </Card>
            
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Dons récents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {todaysTasks
                    .filter(task => task.status === "completed")
                    .map((task) => (
                    <div key={task.id} className="flex justify-between items-center border-b pb-2">
                      <div>
                        <h4 className="font-medium">{task.donorName}</h4>
                        <span className="text-xs text-muted-foreground">{task.time} aujourd'hui</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{task.expectedAmount}$</p>
                        <Badge variant="outline" className="text-[10px]">
                          {task.status === "completed" ? "Complété" : "En attente"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  
                  {todaysTasks.filter(task => task.status === "completed").length === 0 && (
                    <div className="text-center py-4 text-muted-foreground">
                      <p>Aucun don enregistré aujourd'hui</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Tasks Tab */}
          <TabsContent value="tasks" className="flex-1 overflow-auto p-4 m-0">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Tâches du jour</CardTitle>
                  <span className="text-sm text-muted-foreground">5 Mai 2025</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {todaysTasks.map((task) => (
                    <div key={task.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                      <div className={`mt-1 flex-shrink-0 rounded-full w-3 h-3 ${
                        task.status === "completed" 
                          ? "bg-green-500" 
                          : task.status === "missed" 
                            ? "bg-red-500" 
                            : "bg-amber-500"
                      }`}></div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h4 className="font-medium">{task.donorName}</h4>
                          <span className="text-sm font-medium">{task.time}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{task.address}</p>
                        <div className="flex justify-between mt-2">
                          <span className="text-sm">Montant prévu: <span className="font-medium">{task.expectedAmount}$</span></span>
                          {task.status === "pending" && (
                            <div className="flex gap-2">
                              <Button size="sm" className="h-7 px-2 py-0" onClick={() => setActiveTab("donation")}>
                                <DollarSign className="h-3 w-3 mr-1" />
                                Collecter
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 w-7 p-0">
                                <Phone className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                          {task.status === "completed" && (
                            <Badge variant="outline" className="bg-green-50">Complété</Badge>
                          )}
                          {task.status === "missed" && (
                            <Badge variant="outline" className="bg-red-50 text-red-500">Manqué</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Performance hebdomadaire</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Cette semaine</span>
                    <span className="text-sm">12 dons / 1,250.00$</span>
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day, i) => (
                      <div key={day} className="flex flex-col items-center">
                        <span className="text-xs text-muted-foreground">{day}</span>
                        <div className={`w-8 h-20 mt-2 rounded-sm flex flex-col items-center justify-end ${
                          i <= 3 ? "bg-primary/20" : "bg-gray-100"
                        }`}>
                          <div className={`w-full ${
                            i <= 3 ? "bg-primary" : "bg-gray-200"
                          }`} style={{ 
                            height: `${i <= 3 ? (i+1)*20 : 0}%` 
                          }}></div>
                        </div>
                        <span className="text-xs font-medium mt-1">{i <= 3 ? (i+1)*2 : 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Profile Tab */}
          <TabsContent value="profile" className="flex-1 overflow-auto p-0 m-0">
            <div className="bg-primary/10 p-6 flex items-center gap-4">
              <Avatar className="h-16 w-16 border-4 border-white">
                <AvatarImage src="" />
                <AvatarFallback className="bg-indigo-100 text-primary text-xl">JD</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold">Jean Dupont</h2>
                <p className="text-muted-foreground">Collecteur - Niveau 2</p>
                <div className="flex items-center mt-1">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <Star className="h-4 w-4 text-amber-500" />
                  <Star className="h-4 w-4 text-amber-500" />
                </div>
              </div>
            </div>
            
            <div className="p-4 space-y-6">
              <Card>
                <CardHeader className="py-3">
                  <CardTitle>Performance</CardTitle>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Objectif mensuel</span>
                        <span className="text-sm font-medium">4,500$ / 6,000$</span>
                      </div>
                      <Progress value={75} className="h-2" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-primary/5 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">Ce mois</span>
                          <ArrowUpRight className="h-4 w-4 text-green-500" />
                        </div>
                        <p className="text-xl font-bold">4,500$</p>
                        <p className="text-xs text-green-600">+12% vs. mois dernier</p>
                      </div>
                      <div className="bg-primary/5 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">Collectés</span>
                          <BarChart className="h-4 w-4 text-primary" />
                        </div>
                        <p className="text-xl font-bold">42</p>
                        <p className="text-xs text-muted-foreground">Dons ce mois</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="py-3">
                  <CardTitle>Mes badges</CardTitle>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col items-center">
                      <div className="bg-green-100 text-green-700 p-3 rounded-full mb-2">
                        <Award className="h-6 w-6" />
                      </div>
                      <span className="text-xs text-center">Collecteur du mois</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="bg-blue-100 text-blue-700 p-3 rounded-full mb-2">
                        <Map className="h-6 w-6" />
                      </div>
                      <span className="text-xs text-center">Explorateur</span>
                    </div>
                    <div className="flex flex-col items-center opacity-50">
                      <div className="bg-gray-100 text-gray-500 p-3 rounded-full mb-2">
                        <BarChart className="h-6 w-6" />
                      </div>
                      <span className="text-xs text-center">Objectif 5000$</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="py-3">
                  <CardTitle>Notifications</CardTitle>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {notifications.map((notification) => (
                      <div 
                        key={notification.id} 
                        className={`p-3 rounded-lg border ${
                          notification.isRead 
                            ? "bg-gray-50" 
                            : "bg-blue-50 border-blue-200"
                        } ${notification.priority === "high" ? "border-l-4 border-l-red-500" : ""}`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex justify-between">
                          <p className="font-medium text-sm">{notification.text}</p>
                          {!notification.isRead && (
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          )}
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-muted-foreground">De: {notification.sender}</span>
                          <span className="text-xs text-muted-foreground">
                            {notification.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="h-4 w-4 mr-2" />
                  Paramètres
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Mes rapports
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Bell className="h-4 w-4 mr-2" />
                  Préférences de notification
                </Button>
                <Button variant="outline" className="w-full justify-start text-red-500">
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
  status: "live" | "beta" | "development";
}

function FeatureCard({ title, description, icon, status }: Feature) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center">
          <div className="bg-primary/10 p-3 rounded-full mb-3">
            {icon}
          </div>
          <h3 className="font-medium mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
          <Badge
            variant={status === "live" ? "default" : status === "beta" ? "secondary" : "outline"}
          >
            {status === "live" ? "Disponible" : status === "beta" ? "Bêta" : "En développement"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function LogOut(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  );
}

function Minus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}

function Plus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}

function CreditCard(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="5" rx="2"></rect>
      <line x1="2" x2="22" y1="10" y2="10"></line>
    </svg>
  );
}