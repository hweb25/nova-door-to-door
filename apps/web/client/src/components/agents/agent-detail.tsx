import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MapPin, Phone, Mail, Calendar, Award, CreditCard, Book, User, Edit, Mic } from "lucide-react";
import AgentRecordings from "./agent-recordings";

interface AgentDetailProps {
  agentId: number | null;
  open: boolean;
  onClose: () => void;
}

const AgentDetail: React.FC<AgentDetailProps> = ({ agentId, open, onClose }) => {
  const { data: agent, isLoading } = useQuery({
    queryKey: [`/api/collectors/${agentId}`],
    enabled: !!agentId,
  });

  const { data: trainingProgress, isLoading: isLoadingTraining } = useQuery({
    queryKey: [`/api/collectors/${agentId}/training-progress`],
    enabled: !!agentId,
  });

  if (!agentId) return null;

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

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-md overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle>Collector Details</SheetTitle>
          <SheetDescription>View and manage collector information</SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <p>Loading agent information...</p>
          </div>
        ) : agent ? (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center pt-2 pb-4">
              <img 
                src={agent.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(agent.user?.fullName || 'User')}&background=random`} 
                alt={agent.user?.fullName} 
                className="w-24 h-24 rounded-full mb-3"
              />
              <h2 className="text-xl font-semibold">{agent.user?.fullName}</h2>
              <div className="mt-1">{getStatusBadge(agent.status)}</div>
              <p className="text-sm text-gray-500 mt-1">Collector since {formatDate(agent.createdAt)}</p>
            </div>

            <Tabs defaultValue="overview">
              <TabsList className="grid grid-cols-4 mb-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="training">Training</TabsTrigger>
                <TabsTrigger value="finances">Finances</TabsTrigger>
                <TabsTrigger value="recordings">
                  <Mic className="h-4 w-4 mr-2" />
                  Audio
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Contact Information</h3>
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 text-gray-500 mr-2" />
                        <span className="text-sm">{agent.user?.email}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 text-gray-500 mr-2" />
                        <span className="text-sm">{agent.user?.phoneNumber || "Not provided"}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Location</h3>
                  <Card>
                    <CardContent className="p-4">
                      {agent.lastLocationLat && agent.lastLocationLng ? (
                        <div className="space-y-3">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 text-gray-500 mr-2" />
                            <span className="text-sm">
                              Lat: {parseFloat(agent.lastLocationLat).toFixed(4)}, 
                              Lng: {parseFloat(agent.lastLocationLng).toFixed(4)}
                            </span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                            <span className="text-sm">
                              Last updated: {agent.lastLocationTimestamp ? new Date(agent.lastLocationTimestamp).toLocaleString() : 'N/A'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No location data available</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Performance</h3>
                  <Card>
                    <CardContent className="p-4 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Rating</p>
                        <div className="flex items-center mt-1">
                          <Award className="h-4 w-4 text-amber-500 mr-1" />
                          <span className="font-medium">{agent.rating ? parseFloat(agent.rating).toFixed(1) : 'N/A'}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total Collected</p>
                        <p className="font-medium mt-1">${parseFloat(agent.totalCollected || "0").toFixed(2)}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="training" className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Training Status</h3>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <Book className="h-4 w-4 text-gray-500 mr-2" />
                          <span className="text-sm font-medium">Onboarding Progress</span>
                        </div>
                        <Badge className="capitalize">
                          {agent.onboardingStatus || 'N/A'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {isLoadingTraining ? (
                  <div className="text-center py-4">Loading training data...</div>
                ) : (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Training Programs</h3>
                    <div className="space-y-3">
                      {trainingProgress?.map((training: any) => (
                        <Card key={training.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-medium">{training.training.title}</p>
                                <p className="text-xs text-gray-500">{training.training.description}</p>
                              </div>
                              {training.certified && (
                                <Badge className="bg-green-100 text-green-800">Certified</Badge>
                              )}
                            </div>
                            <div className="mt-3">
                              <div className="flex justify-between text-xs mb-1">
                                <span>Progress</span>
                                <span>{training.percentComplete}%</span>
                              </div>
                              <Progress value={training.percentComplete} className="h-2" />
                            </div>
                            {training.completedAt && (
                              <p className="text-xs text-gray-500 mt-2">
                                Completed on: {formatDate(training.completedAt)}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      ))}

                      {(!trainingProgress || trainingProgress.length === 0) && (
                        <Card>
                          <CardContent className="p-4 text-center text-gray-500">
                            No training records found for this collector
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="finances" className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Financial Summary</h3>
                  <Card>
                    <CardContent className="p-4 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Wallet Balance</p>
                        <p className="font-medium mt-1">${parseFloat(agent.walletBalance).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Bonus Multiplier</p>
                        <p className="font-medium mt-1">{parseFloat(agent.bonusMultiplier || "1.0").toFixed(2)}x</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Commission Settings</h3>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center text-sm mb-3">
                        <CreditCard className="h-4 w-4 text-gray-500 mr-2" />
                        <span>Commission rate based on performance and tenure</span>
                      </div>
                      
                      <div className="bg-gray-50 p-3 rounded">
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-gray-500">Current Rate</span>
                          <span className="text-xs font-medium">7.5%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-500">Next Threshold</span>
                          <span className="text-xs font-medium">${parseFloat(agent.totalCollected || "0") < 5000 ? "5,000.00" : "10,000.00"}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Button variant="outline" className="w-full">
                  <CreditCard className="h-4 w-4 mr-2" />
                  View Transaction History
                </Button>
              </TabsContent>
              
              <TabsContent value="recordings" className="space-y-4">
                <AgentRecordings agentId={agentId} />
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          <div className="flex justify-center py-12">
            <p>Collector not found</p>
          </div>
        )}

        <SheetFooter className="mt-6">
          <div className="flex space-x-2 w-full">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Close
            </Button>
            <Button className="flex-1">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default AgentDetail;
