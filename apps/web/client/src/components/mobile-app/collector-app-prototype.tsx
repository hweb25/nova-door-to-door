import React, { useState } from "react";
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
  MessageSquare,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  Clipboard,
  RefreshCw,
  Wifi,
  WifiOff,
  Upload,
  ChevronRight,
  Target
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMobile } from "@/hooks/use-mobile";

// The Collector App Prototype simulates how the Android mobile app would look
// Optimized for Galaxy tablets used by field agents/collectors
export function CollectorAppPrototype() {
  const isMobile = useMobile();
  const [activeTab, setActiveTab] = useState("home");
  const [recordingMode, setRecordingMode] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [pendingUploads, setPendingUploads] = useState(3);

  const mockLocation = {
    latitude: 45.5081,
    longitude: -73.5689,
    address: "Place des Arts, Montréal, QC"
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  const toggleRecordingMode = () => {
    setRecordingMode(!recordingMode);
  };

  const toggleOfflineMode = () => {
    setOfflineMode(!offlineMode);
  };

  const simulateSync = () => {
    setPendingUploads(0);
  };

  // This is a prototype of the Android app optimized for Galaxy tablets
  return (
    <div className="max-w-[800px] mx-auto my-8 tablet-frame bg-white rounded-3xl overflow-hidden shadow-xl p-4 border-8 border-gray-800">
      {/* Status Bar */}
      <div className="flex justify-between items-center bg-gray-100 px-4 py-2 rounded-t-lg">
        <div className="text-sm">Association Khouna Collector</div>
        <div className="flex items-center gap-2">
          {offlineMode ? (
            <WifiOff size={16} className="text-red-500" />
          ) : (
            <Wifi size={16} className="text-green-500" />
          )}
          {pendingUploads > 0 && (
            <Badge variant="outline" className="bg-amber-50">
              <Upload size={14} className="mr-1" /> {pendingUploads}
            </Badge>
          )}
          <Clock size={16} />
          <span className="text-sm">14:30</span>
        </div>
      </div>

      {/* App Content */}
      <div 
        className="bg-gray-50 h-[550px] pb-14 relative"
        style={{ 
          borderRadius: '8px', 
          overflowY: 'auto',
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)'
        }}
      >
        <Tabs 
          value={activeTab} 
          onValueChange={handleTabChange} 
          className="h-full"
        >
          <TabsList className="fixed bottom-0 left-0 right-0 z-10 bg-white shadow-lg p-2 flex justify-around w-full gap-1">
            <TabsTrigger value="home" className="flex-1 flex-col h-14">
              <Home size={18} />
              <span className="text-xs mt-1">Home</span>
            </TabsTrigger>
            <TabsTrigger value="map" className="flex-1 flex-col h-14">
              <Map size={18} />
              <span className="text-xs mt-1">Map</span>
            </TabsTrigger>
            <TabsTrigger value="donations" className="flex-1 flex-col h-14">
              <PlusCircle size={18} />
              <span className="text-xs mt-1">Donate</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-1 flex-col h-14">
              <History size={18} />
              <span className="text-xs mt-1">History</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex-1 flex-col h-14">
              <User size={18} />
              <span className="text-xs mt-1">Profile</span>
            </TabsTrigger>
          </TabsList>

          {/* Home Tab */}
          <TabsContent value="home" className="border-none p-4 h-full">
            <div className="grid gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Bonjour, Jean</h2>
                  <p className="text-muted-foreground">
                    {new Date().toLocaleDateString('fr-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <Avatar className="h-12 w-12">
                  <AvatarImage src="/placeholder-avatar.jpg" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Today's Goal</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-3xl font-bold">CAD 350<span className="text-sm font-normal text-muted-foreground">/500</span></p>
                      <p className="text-muted-foreground">70% of daily target</p>
                    </div>
                    <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                      <Target className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="py-2">
                    <CardTitle className="text-base">Location</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center">
                      <MapPin className="h-8 w-8 text-blue-500 mr-2" />
                      <div>
                        <p className="font-medium">Downtown</p>
                        <p className="text-xs text-muted-foreground">Montreal, QC</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-2">
                    <CardTitle className="text-base">Today</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center">
                      <Calendar className="h-8 w-8 text-purple-500 mr-2" />
                      <div>
                        <p className="font-medium">5 Donors</p>
                        <p className="text-xs text-muted-foreground">+2 pending visits</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Next Visit</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium">Marie Tremblay</h3>
                      <p className="text-sm text-muted-foreground">45 Rue des Érables, Quebec City</p>
                      <div className="flex items-center mt-1 text-sm">
                        <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                        <span className="text-muted-foreground">In 15 minutes</span>
                        <Badge className="ml-2 bg-blue-100 text-blue-800 hover:bg-blue-100">Regular donor</Badge>
                      </div>
                      <div className="flex mt-2 gap-2">
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4 mr-1" /> Call
                        </Button>
                        <Button size="sm" variant="outline">
                          <Map className="h-4 w-4 mr-1" /> Directions
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="py-2">
                    <CardTitle className="text-base">Your Rank</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center mr-2">
                        <BarChart2 className="h-5 w-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-medium">#2 of 23</p>
                        <p className="text-xs text-muted-foreground">Top performer</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-2">
                    <CardTitle className="text-base">New Training</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center mr-2">
                        <FileText className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Donor Engagement</p>
                        <p className="text-xs text-muted-foreground">2 new modules</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="fixed right-4 bottom-24">
                <Button 
                  size="lg" 
                  className={`rounded-full w-14 h-14 ${recordingMode ? 'bg-red-500 hover:bg-red-600' : ''}`}
                  onClick={toggleRecordingMode}
                >
                  {recordingMode ? (
                    <Mic className="h-6 w-6 text-white" />
                  ) : (
                    <Mic className="h-6 w-6" />
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Map Tab */}
          <TabsContent value="map" className="border-none p-4 h-full">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Route Map</h2>
              
              <Card>
                <CardContent className="p-0">
                  <div className="relative bg-blue-50 h-64 w-full flex items-center justify-center">
                    <p className="text-center text-muted-foreground">
                      [Google Maps View - Montreal Area]
                      <br/>
                      <span className="text-sm">Map showing current location and donor routes</span>
                    </p>
                    
                    {/* Map controls */}
                    <div className="absolute top-2 right-2 bg-white rounded-md shadow-md p-2 flex flex-col gap-2">
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Separator orientation="horizontal" />
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <LocateFixed className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {/* Current location marker */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="h-6 w-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-white"></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="py-3">
                  <CardTitle>Your Current Location</CardTitle>
                  <CardDescription>{mockLocation.address}</CardDescription>
                </CardHeader>
              </Card>
              
              <h3 className="font-semibold text-lg">Today's Route</h3>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {[
                    {
                      name: "Marie Tremblay",
                      address: "45 Rue des Érables, Quebec City",
                      distance: "0.4 km",
                      time: "14:45",
                      status: "upcoming"
                    },
                    {
                      name: "David Chen",
                      address: "789 Pine Ave, Quebec City",
                      distance: "1.2 km",
                      time: "15:30",
                      status: "upcoming"
                    },
                    {
                      name: "John Smith",
                      address: "123 Maple St, Quebec City",
                      distance: "2.5 km",
                      time: "16:15",
                      status: "upcoming"
                    },
                    {
                      name: "Sophie Dubois",
                      address: "456 Oak Blvd, Quebec City",
                      distance: "3.1 km",
                      time: "17:00",
                      status: "upcoming"
                    }
                  ].map((donor, i) => (
                    <Card key={i}>
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="h-4 w-4 text-blue-600" />
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium">{donor.name}</h4>
                              <p className="text-xs text-muted-foreground">{donor.address}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  {donor.distance}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {donor.time}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">Navigate</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Donations Tab */}
          <TabsContent value="donations" className="border-none p-4 h-full">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">New Donation</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>Donation Information</CardTitle>
                  <CardDescription>Record a new donation from a donor</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Donor Name</label>
                      <input
                        type="text"
                        placeholder="Full name"
                        className="w-full p-2 border rounded-md mt-1"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Amount</label>
                        <div className="relative mt-1">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="h-4 w-4 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            placeholder="0.00"
                            className="w-full p-2 pl-8 border rounded-md"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Payment Method</label>
                        <select className="w-full p-2 border rounded-md mt-1">
                          <option>Cash</option>
                          <option>Credit Card</option>
                          <option>Debit Card</option>
                          <option>Check</option>
                          <option>Mobile Payment</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Address</label>
                      <input
                        type="text"
                        placeholder="Street address"
                        className="w-full p-2 border rounded-md mt-1"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Email</label>
                        <input
                          type="email"
                          placeholder="email@example.com"
                          className="w-full p-2 border rounded-md mt-1"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Phone</label>
                        <input
                          type="tel"
                          placeholder="(123) 456-7890"
                          className="w-full p-2 border rounded-md mt-1"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Notes</label>
                      <textarea
                        placeholder="Additional notes or comments"
                        className="w-full p-2 border rounded-md mt-1 h-20"
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline">Cancel</Button>
                  <Button>Record Donation</Button>
                </CardFooter>
              </Card>
              
              <Card>
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle>Conversation Recording</CardTitle>
                    <Switch checked={recordingMode} onCheckedChange={toggleRecordingMode} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center p-4 bg-gray-50 rounded-md">
                    {recordingMode ? (
                      <div className="text-center">
                        <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                          <Mic className="h-6 w-6 text-red-600" />
                        </div>
                        <p className="mt-2 text-sm text-red-600">Recording active</p>
                        <p className="text-xs text-muted-foreground">Conversation will be analyzed with AI</p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto">
                          <Mic className="h-6 w-6 text-gray-400" />
                        </div>
                        <p className="mt-2 text-sm">Recording inactive</p>
                        <p className="text-xs text-muted-foreground">Toggle switch to start recording</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="border-none p-4 h-full">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Donation History</h2>
                {offlineMode && pendingUploads > 0 && (
                  <Button size="sm" variant="outline" onClick={simulateSync}>
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Sync ({pendingUploads})
                  </Button>
                )}
              </div>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Today's Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">5</p>
                      <p className="text-xs text-muted-foreground">Donations</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">CAD 350</p>
                      <p className="text-xs text-muted-foreground">Amount</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">8</p>
                      <p className="text-xs text-muted-foreground">Visits</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">Recent Donations</h3>
                <Button variant="ghost" size="sm">
                  See all <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  {[
                    { name: "Marie Tremblay", amount: "CAD 120.00", date: "Today, 14:03", method: "Cash", status: "completed" },
                    { name: "Robert Gagnon", amount: "CAD 75.50", date: "Today, 12:15", method: "Credit Card", status: "completed" },
                    { name: "Julie Lavoie", amount: "CAD 45.00", date: "Today, 11:22", method: "Debit Card", status: "completed" },
                    { name: "Michel Côté", amount: "CAD 60.00", date: "Today, 10:45", method: "Cash", status: "completed" },
                    { name: "David Chen", amount: "CAD 50.00", date: "Today, 09:30", method: "Mobile Payment", status: "pending", offline: true },
                    { name: "Isabelle Roy", amount: "CAD 85.00", date: "Yesterday", method: "Check", status: "pending", offline: true },
                    { name: "Marc Tremblay", amount: "CAD 30.00", date: "Yesterday", method: "Cash", status: "pending", offline: true },
                    { name: "Sophie Dubois", amount: "CAD 125.00", date: "Yesterday", method: "Credit Card", status: "completed" },
                    { name: "Pierre Lapointe", amount: "CAD 95.00", date: "Yesterday", method: "Debit Card", status: "completed" },
                    { name: "Natalie Simard", amount: "CAD 40.00", date: "Yesterday", method: "Cash", status: "completed" }
                  ].map((donation, i) => (
                    <Card key={i}>
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                donation.status === "completed" ? "bg-green-100" : "bg-amber-100"
                              }`}>
                                {donation.status === "completed" ? (
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                ) : (
                                  <Clock className="h-4 w-4 text-amber-600" />
                                )}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium">{donation.name}</h4>
                              <p className="text-xs text-muted-foreground">{donation.date}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge className="text-xs">{donation.method}</Badge>
                                {donation.offline && (
                                  <Badge variant="outline" className="text-xs">
                                    <WifiOff className="h-3 w-3 mr-1" />
                                    Offline
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{donation.amount}</p>
                            <p className="text-xs text-muted-foreground capitalize">{donation.status}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="border-none p-4 h-full">
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src="/placeholder-avatar.jpg" />
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <h2 className="mt-4 text-xl font-bold">Jean Dupont</h2>
                    <p className="text-muted-foreground">Field Collector since 2024</p>
                    <div className="flex mt-2 gap-2">
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                        Top Performer
                      </Badge>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        Certified
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">243</p>
                      <p className="text-xs text-muted-foreground">Total Donations</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">CAD 15,450</p>
                      <p className="text-xs text-muted-foreground">Total Amount</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">75%</p>
                      <p className="text-xs text-muted-foreground">Conversion Rate</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <h3 className="font-semibold text-lg">App Settings</h3>
              
              <Card>
                <CardContent className="p-0">
                  <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Bell className="h-5 w-5 mr-3" />
                      <span>Notifications</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                  <Separator />
                  <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 mr-3" />
                      <span>Training Modules</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                  <Separator />
                  <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Map className="h-5 w-5 mr-3" />
                      <span>Map Settings</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                  <Separator />
                  <button 
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                    onClick={toggleOfflineMode}
                  >
                    <div className="flex items-center">
                      {offlineMode ? (
                        <WifiOff className="h-5 w-5 mr-3" />
                      ) : (
                        <Wifi className="h-5 w-5 mr-3" />
                      )}
                      <span>Offline Mode</span>
                    </div>
                    <div>
                      <Badge variant={offlineMode ? "destructive" : "outline"}>
                        {offlineMode ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                  </button>
                  <Separator />
                  <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Settings className="h-5 w-5 mr-3" />
                      <span>System Settings</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="py-3">
                  <CardTitle>App Version</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted-foreground">Association Khouna Collector v1.0.3</p>
                  <p className="text-xs text-muted-foreground">Last update: April 28, 2025</p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    Check for Updates
                  </Button>
                </CardFooter>
              </Card>
              
              <div className="pt-4 text-center">
                <Button variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                  Logout
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Helper components for the prototype
const Plus = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);

const Minus = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/></svg>
);

const LocateFixed = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/></svg>
);

const Switch = ({ checked, onCheckedChange }: { checked: boolean, onCheckedChange: (checked: boolean) => void }) => (
  <button 
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${checked ? 'bg-blue-500' : 'bg-gray-200'}`}
    role="switch"
    aria-checked={checked}
    onClick={() => onCheckedChange(!checked)}
  >
    <span className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
  </button>
);