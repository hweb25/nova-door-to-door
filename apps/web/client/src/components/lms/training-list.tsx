import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Users, Book, Check, Eye } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const TrainingList: React.FC = () => {
  const [selectedTraining, setSelectedTraining] = useState<any>(null);
  const [isTrainingDialogOpen, setIsTrainingDialogOpen] = useState(false);
  const [isProgressDialogOpen, setIsProgressDialogOpen] = useState(false);
  const [selectedCollectorProgress, setSelectedCollectorProgress] = useState<any>(null);
  const [progressValue, setProgressValue] = useState(0);
  const [isCertified, setIsCertified] = useState(false);

  const queryClient = useQueryClient();

  const { data: trainings, isLoading } = useQuery({
    queryKey: ["/api/trainings"],
  });

  const updateProgressMutation = useMutation({
    mutationFn: async ({ trainingId, collectorId, percentComplete, certified }: any) => {
      return apiRequest("POST", "/api/training-progress", {
        trainingId,
        collectorId,
        percentComplete,
        certified,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trainings"] });
      setIsProgressDialogOpen(false);
      setSelectedCollectorProgress(null);
      setProgressValue(0);
      setIsCertified(false);
    },
  });

  const handleViewTraining = (training: any) => {
    setSelectedTraining(training);
    setIsTrainingDialogOpen(true);
  };

  const handleUpdateProgress = (training: any, collector: any) => {
    setSelectedTraining(training);
    setSelectedCollectorProgress(collector);
    setProgressValue(collector.percentComplete || 0);
    setIsCertified(collector.certified || false);
    setIsProgressDialogOpen(true);
  };

  const handleSaveProgress = () => {
    if (!selectedTraining || !selectedCollectorProgress) return;
    
    updateProgressMutation.mutate({
      trainingId: selectedTraining.id,
      collectorId: selectedCollectorProgress.collector.id,
      percentComplete: progressValue,
      certified: isCertified,
    });
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'Not completed';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <>
      <div className="grid gap-6">
        {isLoading ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-gray-500">Loading training programs...</div>
            </CardContent>
          </Card>
        ) : trainings?.length > 0 ? (
          trainings.map((training: any) => (
            <Card key={training.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center text-xl font-semibold">
                      <Book className="h-5 w-5 mr-2" />
                      {training.title}
                    </CardTitle>
                    <CardDescription className="mt-1">{training.description}</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="capitalize">
                      {training.moduleCount} {training.moduleCount === 1 ? "module" : "modules"}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={() => handleViewTraining(training)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Users className="h-5 w-5 text-gray-500 mr-2" />
                      <span className="font-medium">Participants</span>
                    </div>
                    <span className="text-sm">{training.progress?.length || 0} collectors</span>
                  </div>
                  
                  <div className="rounded-md border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Collector</TableHead>
                          <TableHead>Progress</TableHead>
                          <TableHead>Certification</TableHead>
                          <TableHead>Completion Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {training.progress?.length > 0 ? (
                          training.progress.map((progress: any) => (
                            <TableRow key={progress.id}>
                              <TableCell>
                                <div className="flex items-center">
                                  <img 
                                    src={progress.collector.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(progress.collector.user?.fullName || 'User')}&background=random`} 
                                    alt={progress.collector.user?.fullName} 
                                    className="w-8 h-8 rounded-full mr-3"
                                  />
                                  <div>
                                    <div className="font-medium">{progress.collector.user?.fullName}</div>
                                    <div className="text-xs text-gray-500">{progress.collector.user?.email}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="w-full max-w-xs">
                                  <div className="flex justify-between text-xs mb-1">
                                    <span>Progress</span>
                                    <span>{progress.percentComplete}%</span>
                                  </div>
                                  <Progress value={progress.percentComplete} className="h-2" />
                                </div>
                              </TableCell>
                              <TableCell>
                                {progress.certified ? (
                                  <Badge className="bg-green-100 text-green-800 flex items-center w-fit">
                                    <Check className="h-3 w-3 mr-1" />
                                    Certified
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-gray-500 w-fit">
                                    Not Certified
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                {formatDate(progress.completedAt)}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button 
                                  size="sm" 
                                  onClick={() => handleUpdateProgress(training, progress)}
                                >
                                  Update
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-6 text-gray-500">
                              No collectors enrolled in this training program
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-gray-500">No training programs found</div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Training Details Dialog */}
      <Dialog open={isTrainingDialogOpen} onOpenChange={setIsTrainingDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{selectedTraining?.title}</DialogTitle>
            <DialogDescription>
              {selectedTraining?.description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">Training Details</h3>
              <Badge className="capitalize">
                {selectedTraining?.moduleCount} {selectedTraining?.moduleCount === 1 ? "module" : "modules"}
              </Badge>
            </div>
            
            <div className="space-y-3">
              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-sm font-medium mb-2">Module Breakdown</h4>
                <ul className="space-y-2">
                  {Array.from({ length: selectedTraining?.moduleCount || 0 }).map((_, i) => (
                    <li key={i} className="flex items-center text-sm">
                      <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center mr-2 text-xs">
                        {i + 1}
                      </span>
                      <span>Module {i + 1}: {["Introduction", "Core Training", "Advanced Skills", "Field Practice", "Certification"][i] || `Module ${i + 1}`}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-sm font-medium mb-2">Training Stats</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Participants</p>
                    <p className="font-medium">{selectedTraining?.progress?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Completion Rate</p>
                    <p className="font-medium">
                      {selectedTraining?.progress?.filter((p: any) => p.percentComplete === 100).length || 0} / {selectedTraining?.progress?.length || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Certified</p>
                    <p className="font-medium">
                      {selectedTraining?.progress?.filter((p: any) => p.certified).length || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTrainingDialogOpen(false)}>Close</Button>
            <Button>Add Collector</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Progress Dialog */}
      <Dialog open={isProgressDialogOpen} onOpenChange={setIsProgressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Training Progress</DialogTitle>
            <DialogDescription>
              Update progress for {selectedCollectorProgress?.collector.user?.fullName} on {selectedTraining?.title}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="progress-value">Progress Percentage</Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="progress-value"
                  type="number"
                  min="0"
                  max="100"
                  value={progressValue}
                  onChange={(e) => setProgressValue(parseInt(e.target.value) || 0)}
                />
                <span>%</span>
              </div>
              <Progress value={progressValue} className="h-2 mt-2" />
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="certified"
                checked={isCertified}
                onCheckedChange={(checked) => setIsCertified(checked === true)}
              />
              <Label htmlFor="certified" className="cursor-pointer">Mark as certified</Label>
            </div>
            
            {progressValue === 100 && !isCertified && (
              <div className="bg-amber-50 p-3 rounded-md text-amber-800 text-sm">
                <p>Progress is at 100%. Consider marking the collector as certified.</p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProgressDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleSaveProgress}
              disabled={updateProgressMutation.isPending}
            >
              {updateProgressMutation.isPending ? "Saving..." : "Save Progress"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TrainingList;
