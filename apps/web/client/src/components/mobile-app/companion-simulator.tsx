import React, { useState } from "react";
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, DollarSign, Calendar, Clock, Send, Image, Mic, PlusCircle } from "lucide-react";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";

/**
 * Mobile Companion App Simulator
 * 
 * This component simulates the mobile experience for field agents
 * using the Association Khouna mobile companion application
 */
export function MobileCompanionSimulator() {
  const [activeTab, setActiveTab] = useState("donations");
  const [donationAmount, setDonationAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [recordingActive, setRecordingActive] = useState(false);
  
  const handleRecordToggle = () => {
    setRecordingActive(!recordingActive);
  };
  
  const handleSubmitDonation = () => {
    // Here we would integrate with the API
    alert(`Donation of $${donationAmount} from ${donorName} recorded successfully!`);
    setDonationAmount("");
    setDonorName("");
  };
  
  return (
    <div className="mx-auto max-w-sm">
      {/* Outer phone frame */}
      <div className="bg-white/70 p-4 rounded-[3rem] shadow-2xl">
        {/* Phone status bar */}
        <div className="bg-black text-white rounded-t-2xl flex justify-between items-center px-6 py-2 text-xs">
          <span>9:41</span>
          <div className="flex items-center gap-1">
            <span className="text-xs">4G</span>
            <span>📶</span>
            <span>🔋</span>
          </div>
        </div>
        
        {/* App content */}
        <div className="bg-white rounded-b-2xl overflow-hidden min-h-[36rem]">
          {/* App header */}
          <div className="bg-primary text-white p-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8 bg-primary-foreground">
                  <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80" alt="Agent" />
                  <AvatarFallback>SJ</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-bold">Sarah Johnson</div>
                  <div className="text-xs opacity-80">Field Agent</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Badge className="bg-green-500">Active</Badge>
              </div>
            </div>
          </div>
          
          {/* Today's stats */}
          <div className="p-4">
            <div className="grid grid-cols-3 gap-2 mb-4">
              <StatCard 
                label="Donations" 
                value="8" 
                icon={<DollarSign className="h-4 w-4 text-green-600" />}
              />
              <StatCard 
                label="Total" 
                value="CAD 450" 
                icon={<DollarSign className="h-4 w-4 text-green-600" />}
              />
              <StatCard 
                label="Locations" 
                value="12" 
                icon={<MapPin className="h-4 w-4 text-blue-600" />}
              />
            </div>
          </div>
          
          {/* App tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-4 mx-4">
              <TabsTrigger value="donations">
                <div className="flex flex-col items-center text-xs">
                  <DollarSign className="h-4 w-4" />
                  <span>Donate</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="map">
                <div className="flex flex-col items-center text-xs">
                  <MapPin className="h-4 w-4" />
                  <span>Map</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="history">
                <div className="flex flex-col items-center text-xs">
                  <Clock className="h-4 w-4" />
                  <span>History</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="profile">
                <div className="flex flex-col items-center text-xs">
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </div>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="donations" className="p-4 pt-0">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Collect Donation</CardTitle>
                  <CardDescription>
                    Record a new donation from a donor
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Donor Name</label>
                    <Input 
                      placeholder="Enter donor name"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Donation Amount ($)</label>
                    <Input 
                      type="number" 
                      placeholder="0.00"
                      value={donationAmount}
                      onChange={(e) => setDonationAmount(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Payment Method</label>
                    <select className="w-full p-2 border rounded-md text-sm">
                      <option>Cash</option>
                      <option>Credit Card</option>
                      <option>Mobile Payment</option>
                      <option>Check</option>
                    </select>
                  </div>
                  
                  <div className="flex justify-between">
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" className="h-8 w-8">
                        <Image className="h-4 w-4" />
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant={recordingActive ? "destructive" : "outline"} 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={handleRecordToggle}
                          >
                            <Mic className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Conversation Recording</DialogTitle>
                            <DialogDescription>
                              {recordingActive 
                                ? "Recording in progress. This conversation will be analyzed by AI for insights and training purposes."
                                : "Record donor conversations to improve donation processes and training."
                              }
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4">
                            {recordingActive ? (
                              <div className="flex flex-col items-center gap-3">
                                <div className="h-24 w-24 rounded-full bg-red-100 flex items-center justify-center">
                                  <div className="h-16 w-16 rounded-full bg-red-500 animate-pulse flex items-center justify-center">
                                    <Mic className="h-8 w-8 text-white" />
                                  </div>
                                </div>
                                <div>Recording: 00:28</div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-3">
                                <div className="h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center">
                                  <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
                                    <Mic className="h-8 w-8 text-gray-500" />
                                  </div>
                                </div>
                                <div>Tap to start recording</div>
                              </div>
                            )}
                          </div>
                          <DialogFooter>
                            <Button 
                              variant={recordingActive ? "destructive" : "default"}
                              onClick={handleRecordToggle}
                            >
                              {recordingActive ? "Stop Recording" : "Start Recording"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div>
                      <Button 
                        onClick={handleSubmitDonation}
                        disabled={!donationAmount || !donorName}
                      >
                        Submit Donation
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="mt-4">
                <h3 className="text-sm font-bold mb-2">Recent Donors</h3>
                <div className="space-y-2">
                  <DonorItem 
                    name="John Smith" 
                    address="123 Maple St" 
                    lastDonation="CAD 75 - Yesterday"
                  />
                  <DonorItem 
                    name="Marie Tremblay" 
                    address="45 Rue des Érables" 
                    lastDonation="CAD 120 - Last week"
                  />
                  <DonorItem 
                    name="David Chen" 
                    address="789 Pine Ave" 
                    lastDonation="CAD 50 - 2 weeks ago"
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="map" className="p-0">
              <div className="relative h-[25rem]">
                <img 
                  src="https://via.placeholder.com/400x560?text=Quebec+Map" 
                  alt="Map"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-bold">Current Route</div>
                    <div className="text-xs text-muted-foreground">3 stops remaining</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md">
                      <div className="bg-green-100 h-6 w-6 rounded-full flex items-center justify-center">
                        <MapPin className="h-3 w-3 text-green-600" />
                      </div>
                      <div className="flex-1 text-xs">
                        <div className="font-medium">45 Rue des Érables</div>
                        <div className="text-muted-foreground">Marie Tremblay - 0.4 km</div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <MapPin className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md">
                      <div className="bg-blue-100 h-6 w-6 rounded-full flex items-center justify-center">
                        <MapPin className="h-3 w-3 text-blue-600" />
                      </div>
                      <div className="flex-1 text-xs">
                        <div className="font-medium">789 Pine Ave</div>
                        <div className="text-muted-foreground">David Chen - 1.2 km</div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <MapPin className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="history" className="p-4 pt-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Today's Donations</h3>
                  <span className="text-xs text-muted-foreground">May 2, 2025</span>
                </div>
                
                <div className="space-y-3">
                  <DonationItem 
                    name="Anna Wilson"
                    amount="CAD 25.00"
                    time="9:15 AM"
                    status="completed"
                  />
                  <DonationItem 
                    name="Michael Robertson"
                    amount="CAD 100.00"
                    time="10:22 AM"
                    status="completed"
                  />
                  <DonationItem 
                    name="Sophie Dubois"
                    amount="CAD 75.00"
                    time="11:05 AM"
                    status="completed"
                  />
                  <DonationItem 
                    name="Carlos Mendez"
                    amount="CAD 50.00"
                    time="12:30 PM"
                    status="completed"
                  />
                  <DonationItem 
                    name="Emma Thompson"
                    amount="CAD 150.00"
                    time="2:15 PM"
                    status="completed"
                  />
                  <DonationItem 
                    name="Liu Wei"
                    amount="CAD 40.00"
                    time="3:20 PM"
                    status="pending"
                  />
                  <DonationItem 
                    name="James Johnson"
                    amount="CAD 10.00"
                    time="3:45 PM"
                    status="declined"
                  />
                  <DonationItem 
                    name="Patricia Brown"
                    amount="CAD 60.00"
                    time="4:10 PM"
                    status="completed"
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="profile" className="p-4 pt-0">
              <div className="flex flex-col items-center mb-4">
                <Avatar className="h-20 w-20 mb-2">
                  <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80" alt="Sarah Johnson" />
                  <AvatarFallback>SJ</AvatarFallback>
                </Avatar>
                <h2 className="text-lg font-bold">Sarah Johnson</h2>
                <div className="text-sm text-muted-foreground">Field Agent</div>
                <div className="flex gap-2 mt-2">
                  <Badge>Quebec City</Badge>
                  <Badge variant="outline">2 Years</Badge>
                </div>
              </div>
              
              <Card className="mb-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Today's Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <DollarSign className="h-5 w-5 text-green-600 mb-1" />
                      <div className="text-sm font-semibold">CAD 450</div>
                      <div className="text-xs text-muted-foreground">Collected</div>
                    </div>
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <User className="h-5 w-5 text-blue-600 mb-1" />
                      <div className="text-sm font-semibold">8</div>
                      <div className="text-xs text-muted-foreground">Donors</div>
                    </div>
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <Clock className="h-5 w-5 text-amber-600 mb-1" />
                      <div className="text-sm font-semibold">6h 12m</div>
                      <div className="text-xs text-muted-foreground">Active Time</div>
                    </div>
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <MapPin className="h-5 w-5 text-purple-600 mb-1" />
                      <div className="text-sm font-semibold">12</div>
                      <div className="text-xs text-muted-foreground">Locations</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Training Modules</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                    <div className="text-sm">Donation Collection</div>
                    <Badge className="bg-green-500">Completed</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                    <div className="text-sm">Donor Communication</div>
                    <Badge className="bg-green-500">Completed</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                    <div className="text-sm">App Navigation</div>
                    <Badge className="bg-green-500">Completed</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                    <div className="text-sm">Advanced Techniques</div>
                    <Badge className="bg-amber-500">In Progress</Badge>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="bg-gray-50 p-2 rounded-md flex flex-col items-center">
      {icon}
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

interface DonorItemProps {
  name: string;
  address: string;
  lastDonation: string;
}

function DonorItem({ name, address, lastDonation }: DonorItemProps) {
  return (
    <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
      <Avatar className="h-10 w-10">
        <AvatarFallback className="bg-primary/20 text-primary">
          {name.split(' ').map(n => n[0]).join('')}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="text-sm font-medium">{name}</div>
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {address}
        </div>
      </div>
      <div className="text-xs text-right">
        <div className="font-medium">{lastDonation.split(' - ')[0]}</div>
        <div className="text-muted-foreground">{lastDonation.split(' - ')[1]}</div>
      </div>
    </div>
  );
}

interface DonationItemProps {
  name: string;
  amount: string;
  time: string;
  status: "completed" | "pending" | "declined";
}

function DonationItem({ name, amount, time, status }: DonationItemProps) {
  const statusColors = {
    completed: "bg-green-100 text-green-800",
    pending: "bg-amber-100 text-amber-800",
    declined: "bg-red-100 text-red-800"
  };
  
  const statusLabel = {
    completed: "Completed",
    pending: "Pending",
    declined: "Declined"
  };
  
  return (
    <div className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
      <div className="flex items-center gap-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary/20 text-primary text-xs">
            {name.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="text-sm font-medium">{name}</div>
          <div className="text-xs text-muted-foreground">{time}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-bold text-sm">{amount}</div>
        <Badge className={`text-xs ${statusColors[status]}`}>
          {statusLabel[status]}
        </Badge>
      </div>
    </div>
  );
}