import { useState } from 'react';
import { 
  UserRoundPlus, 
  Edit, 
  FileEdit, 
  Trash, 
  Folder, 
  FilePlus2, 
  MessageSquarePlus, 
  Clock,
  FileCheck,
  User,
  DollarSign,
  ArrowLeftRight
} from 'lucide-react';
import { 
  CollaborationCenter, 
  ActivityFeed, 
  UserPresence 
} from '@/components/collaboration';
import { useCollaboration } from '@/hooks/use-collaboration';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

export default function CollaborationPage() {
  const [tab, setTab] = useState('dashboard');
  const { 
    isConnected, 
    activeUsers, 
    recentActivities, 
    broadcastActivity 
  } = useCollaboration(); // Uses auto-generated unique ID

  // Create demo activities for the different modules
  const createDemoActivity = (
    action: string, 
    resourceType: string, 
    resourceName?: string, 
    details?: Record<string, any>
  ) => {
    const resourceId = Date.now();
    broadcastActivity(action, resourceType, resourceId, resourceName, details);
  };

  return (
    <div className="container mx-auto py-6 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Collaboration</h1>
          <p className="text-muted-foreground">Real-time collaboration and activity tracking for your team</p>
        </div>
        <UserPresence compact maxDisplayUsers={5} showHeader={false} />
      </div>

      <Tabs defaultValue={tab} onValueChange={setTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="activity">Activity Feed</TabsTrigger>
          <TabsTrigger value="demo">Demo Actions</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Collaboration Center</CardTitle>
                <CardDescription>
                  See who's online and what they're working on
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CollaborationCenter />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>Currently online: {activeUsers.length}</CardDescription>
              </CardHeader>
              <CardContent>
                <UserPresence height="400px" title="Online Team Members" />
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest actions from your team</CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityFeed maxItems={10} title="Team Activity" />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="activity" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Full Activity Feed</CardTitle>
              <CardDescription>Comprehensive view of all team activities</CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityFeed maxItems={50} height="600px" title="All Activities" />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="demo" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Simulate Collaboration Activities</CardTitle>
              <CardDescription>
                Try out different actions to see real-time collaboration in action
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-3">Donor Management</h3>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'created', 
                        'donor', 
                        'John Smith', 
                        { email: 'john@example.com', amount: 'CAD 500' }
                      )}
                    >
                      <UserRoundPlus className="h-4 w-4 mr-2" />
                      Add Donor
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'updated', 
                        'donor', 
                        'Sarah Johnson', 
                        { field: 'email', from: 'sarah@old.com', to: 'sarah@new.com' }
                      )}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Donor
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'deleted', 
                        'donor', 
                        'Inactive Donor', 
                        { reason: 'Requested removal' }
                      )}
                    >
                      <Trash className="h-4 w-4 mr-2" />
                      Delete Donor
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-lg font-medium mb-3">Donation Processing</h3>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'received', 
                        'donation', 
                        'CAD 1,250 from ABC Corporation', 
                        { method: 'bank transfer', program: 'Annual Fund' }
                      )}
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Record Donation
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'processed', 
                        'payment', 
                        'CAD 750 for Agent #42', 
                        { collector: 'James Wilson', commission: '15%' }
                      )}
                    >
                      <ArrowLeftRight className="h-4 w-4 mr-2" />
                      Process Payment
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'finalized', 
                        'transaction', 
                        'Monthly batch', 
                        { count: 24, total: 'CAD 15,750' }
                      )}
                    >
                      <FileCheck className="h-4 w-4 mr-2" />
                      Finalize Batch
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-lg font-medium mb-3">Collector Management</h3>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'assigned', 
                        'collector', 
                        'Maria Garcia', 
                        { area: 'Downtown', addresses: 15 }
                      )}
                    >
                      <User className="h-4 w-4 mr-2" />
                      Assign Collector
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'reviewed', 
                        'performance', 
                        'Q2 Metrics', 
                        { collector: 'Marcus Johnson', rating: '95%' }
                      )}
                    >
                      <FileEdit className="h-4 w-4 mr-2" />
                      Review Performance
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'scheduled', 
                        'training', 
                        'Advanced Techniques Workshop', 
                        { date: '2025-05-15', participants: 12 }
                      )}
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Schedule Training
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-lg font-medium mb-3">Document Collaboration</h3>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'created', 
                        'document', 
                        'Q3 Campaign Strategy', 
                        { type: 'strategy', department: 'Marketing' }
                      )}
                    >
                      <FilePlus2 className="h-4 w-4 mr-2" />
                      Create Document
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'shared', 
                        'report', 
                        'Financial Analysis', 
                        { with: 'Finance Team', access: 'edit' }
                      )}
                    >
                      <Folder className="h-4 w-4 mr-2" />
                      Share Report
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => createDemoActivity(
                        'commented', 
                        'proposal', 
                        'New Initiative Draft', 
                        { comment: 'Looks great! Just a few minor edits needed.' }
                      )}
                    >
                      <MessageSquarePlus className="h-4 w-4 mr-2" />
                      Add Comment
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}