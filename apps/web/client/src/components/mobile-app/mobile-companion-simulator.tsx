import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  DollarSignIcon,
  SettingsIcon,
  ClipboardIcon,
  BellIcon,
  MessageSquareIcon
} from 'lucide-react';
import { useWebSocket } from '@/hooks/use-websocket';

export function MobileCompanionSimulator() {
  const [activeTab, setActiveTab] = useState('home');
  const [notificationCount, setNotificationCount] = useState(3);
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [logMessages, setLogMessages] = useState<string[]>([
    'App initialized',
    'Location services active',
    'Syncing data with server...',
    'Sync complete'
  ]);
  
  // WebSocket connection for real-time updates
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  
  // Add a log message
  const addLogMessage = (message: string) => {
    setLogMessages(prev => [...prev, message]);
  };
  
  // Handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    addLogMessage(`Navigated to ${value} screen`);
    
    // Send tab change to WebSocket if connected
    if (isConnected) {
      sendMessage({
        type: 'agent_activity',
        action: 'tab_change',
        tab: value,
        timestamp: new Date().toISOString()
      });
    }
  };
  
  // Mock donation request
  const handleDonationRequest = () => {
    addLogMessage('New donation requested');
    setNotificationCount(prev => prev + 1);
  };
  
  // Mock check-in at location
  const handleCheckIn = () => {
    addLogMessage('Agent checked in at current location');
    setBatteryLevel(prev => Math.max(0, prev - 2));
    
    // Send check-in to WebSocket if connected
    if (isConnected) {
      sendMessage({
        type: 'agent_activity',
        action: 'check_in',
        location: {
          lat: 45.5017, 
          lng: -73.5673
        },
        timestamp: new Date().toISOString()
      });
    }
  };
  
  return (
    <div className="w-[320px] h-[600px] bg-white rounded-[36px] shadow-xl border-4 border-gray-200 overflow-hidden relative">
      {/* Phone status bar */}
      <div className="h-6 bg-black text-white text-xs flex items-center justify-between px-6">
        <span>9:41 AM</span>
        <div className="flex items-center gap-1">
          <span>{isConnected ? '4G' : '---'}</span>
          <span>{batteryLevel}%</span>
        </div>
      </div>
      
      {/* App header */}
      <div className="bg-primary text-white p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold">Association Khouna</span>
          <Badge variant="secondary" className="text-[10px]">Agent</Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <BellIcon className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {notificationCount}
              </span>
            )}
          </div>
          <div className="h-6 w-6 bg-white text-primary rounded-full flex items-center justify-center text-xs font-bold">
            JD
          </div>
        </div>
      </div>
      
      {/* App content */}
      <div className="h-[calc(100%-90px)] overflow-y-auto">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-14">
            <TabsTrigger value="home" className="flex flex-col gap-1 h-full pt-1">
              <UserIcon className="h-4 w-4" />
              <span className="text-[10px]">Home</span>
            </TabsTrigger>
            <TabsTrigger value="map" className="flex flex-col gap-1 h-full pt-1">
              <MapPinIcon className="h-4 w-4" />
              <span className="text-[10px]">Map</span>
            </TabsTrigger>
            <TabsTrigger value="donations" className="flex flex-col gap-1 h-full pt-1">
              <DollarSignIcon className="h-4 w-4" />
              <span className="text-[10px]">Donations</span>
            </TabsTrigger>
            <TabsTrigger value="more" className="flex flex-col gap-1 h-full pt-1">
              <SettingsIcon className="h-4 w-4" />
              <span className="text-[10px]">More</span>
            </TabsTrigger>
          </TabsList>
          
          {/* Home tab */}
          <TabsContent value="home" className="p-3 space-y-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium text-sm">Agent Status</h3>
                <Badge variant="outline" className="text-[10px]">Active</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2 rounded border">
                  <span className="text-muted-foreground">Today's Collections</span>
                  <p className="font-bold text-lg">12</p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <span className="text-muted-foreground">Total Amount</span>
                  <p className="font-bold text-lg">CAD 254.50</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  className="text-xs h-auto py-1 flex items-center justify-center gap-1"
                  onClick={handleDonationRequest}
                >
                  <DollarSignIcon className="h-3 w-3" />
                  New Donation
                </Button>
                <Button 
                  variant="outline" 
                  className="text-xs h-auto py-1 flex items-center justify-center gap-1"
                  onClick={handleCheckIn}
                >
                  <MapPinIcon className="h-3 w-3" />
                  Check In
                </Button>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Today's Schedule</h3>
              <div className="space-y-2">
                <div className="bg-white p-2 rounded border text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">Hochelaga District</span>
                    <Badge variant="secondary" className="text-[10px]">Next</Badge>
                  </div>
                  <div className="text-muted-foreground">9:00 AM - 11:30 AM</div>
                </div>
                <div className="bg-white p-2 rounded border text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">Downtown Montreal</span>
                    <Badge variant="outline" className="text-[10px]">Pending</Badge>
                  </div>
                  <div className="text-muted-foreground">1:00 PM - 4:00 PM</div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          {/* Map tab */}
          <TabsContent value="map" className="p-3 space-y-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Current Location</h3>
              <div className="bg-gray-200 h-32 rounded-lg flex items-center justify-center">
                <span className="text-sm text-muted-foreground">Map view</span>
              </div>
              <div className="mt-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address:</span>
                  <span>1234 Rue Sainte-Catherine, Montreal</span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-muted-foreground">Coordinates:</span>
                  <span>45.5017° N, 73.5673° W</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Nearby Donors</h3>
              <div className="space-y-2">
                <div className="bg-white p-2 rounded border text-xs flex justify-between items-center">
                  <div>
                    <div className="font-medium">Marie Tremblay</div>
                    <div className="text-muted-foreground">120m away</div>
                  </div>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <PhoneIcon className="h-3 w-3" />
                  </Button>
                </div>
                <div className="bg-white p-2 rounded border text-xs flex justify-between items-center">
                  <div>
                    <div className="font-medium">Jean Côté</div>
                    <div className="text-muted-foreground">350m away</div>
                  </div>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <PhoneIcon className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Collection Route</h3>
              <Button variant="default" className="w-full text-xs h-auto py-1.5">
                Start Navigation
              </Button>
            </div>
          </TabsContent>
          
          {/* Donations tab */}
          <TabsContent value="donations" className="p-3 space-y-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Recent Donations</h3>
              <div className="space-y-2">
                <div className="bg-white p-2 rounded border text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">Pierre Lavoie</span>
                    <span className="font-medium">CAD 45.00</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-muted-foreground">Today, 9:15 AM</span>
                    <Badge variant="outline" className="text-[10px]">Cash</Badge>
                  </div>
                </div>
                <div className="bg-white p-2 rounded border text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">Sophie Tremblay</span>
                    <span className="font-medium">CAD 20.00</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-muted-foreground">Today, 8:47 AM</span>
                    <Badge variant="outline" className="text-[10px]">Card</Badge>
                  </div>
                </div>
                <div className="bg-white p-2 rounded border text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">Marc Leblanc</span>
                    <span className="font-medium">CAD 75.00</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-muted-foreground">Yesterday, 4:21 PM</span>
                    <Badge variant="outline" className="text-[10px]">Transfer</Badge>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Collection Summary</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2 rounded border">
                  <span className="text-muted-foreground">This Week</span>
                  <p className="font-bold text-lg">CAD 985.50</p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <span className="text-muted-foreground">This Month</span>
                  <p className="font-bold text-lg">CAD 4,320.75</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  className="text-xs h-auto py-1 flex items-center justify-center gap-1"
                >
                  <DollarSignIcon className="h-3 w-3" />
                  New Donation
                </Button>
                <Button 
                  variant="outline" 
                  className="text-xs h-auto py-1 flex items-center justify-center gap-1"
                >
                  <ClipboardIcon className="h-3 w-3" />
                  Export Receipt
                </Button>
                <Button 
                  variant="outline" 
                  className="text-xs h-auto py-1 flex items-center justify-center gap-1 col-span-2"
                >
                  <MessageSquareIcon className="h-3 w-3" />
                  Record Conversation
                </Button>
              </div>
            </div>
          </TabsContent>
          
          {/* More tab */}
          <TabsContent value="more" className="p-3 space-y-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">App Status</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">WebSocket:</span>
                  <Badge variant={isConnected ? "outline" : "destructive"} className={`text-[10px] ${isConnected ? "text-green-500" : ""}`}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sync Status:</span>
                  <Badge variant="outline" className="text-[10px]">
                    Last sync: 2 min ago
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Battery:</span>
                  <span className={batteryLevel < 20 ? 'text-red-500' : ''}>
                    {batteryLevel}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version:</span>
                  <span>1.0.5</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Activity Log</h3>
              <div className="bg-black text-green-700 font-mono text-[10px] p-2 rounded h-32 overflow-y-auto">
                {logMessages.map((msg, i) => (
                  <div key={i}>
                    [{new Date().toLocaleTimeString()}] {msg}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="font-medium text-sm mb-2">Options</h3>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full text-xs h-auto py-1.5 justify-start"
                  onClick={() => addLogMessage('Settings opened')}
                >
                  <SettingsIcon className="h-3 w-3 mr-2" />
                  Settings
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full text-xs h-auto py-1.5 justify-start"
                  onClick={() => {
                    addLogMessage('Sync initiated');
                    setTimeout(() => addLogMessage('Sync completed'), 1500);
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 10V8a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v6a5 5 0 0 0 5 5h6"/><path d="m17 17 5 5"/><path d="m17 22 5-5"/></svg>
                  Sync Data
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full text-xs h-auto py-1.5 justify-start text-red-500"
                  onClick={() => addLogMessage('Logged out')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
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