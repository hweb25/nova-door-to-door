import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MicIcon, StopCircleIcon, RefreshCwIcon, ChevronDownIcon, AlertCircleIcon, WifiIcon } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import { useWebSocket } from '@/hooks/use-websocket';

interface ConversationAnalyzerProps {
  donationId: number;
  collectorId: number;
  onAnalysisComplete?: (analysis: any) => void;
}

export function ConversationAnalyzer({ donationId, collectorId, onAnalysisComplete }: ConversationAnalyzerProps) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [proximity, setProximity] = useState<number | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState<string>('');
  
  // Initialize WebSocket connection
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  
  // Listen for WebSocket messages and update UI accordingly
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'analysis_status') {
      setAnalysisStatus(lastMessage.status);
      
      if (lastMessage.progress) {
        setAnalysisProgress(lastMessage.progress);
      }
      
      if (lastMessage.status === 'completed' && lastMessage.donationId === donationId) {
        setAnalyzing(false);
        toast({
          title: 'Analysis complete',
          description: 'The conversation has been analyzed successfully.',
          variant: 'default'
        });
      }
    }
  }, [lastMessage, donationId]);

  // Query to get analysis if it already exists
  const { data: existingAnalysis, isLoading: loadingAnalysis } = useQuery({
    queryKey: ['/api/donations', donationId, 'analysis'],
    enabled: !!donationId
  });

  // Mutation to analyze conversation
  const analyzeConversation = useMutation({
    mutationFn: async (recordingPath: string) => {
      return apiRequest(`/api/donations/${donationId}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ recordingPath })
      });
    },
    onSuccess: (data: any) => {
      setAnalyzing(false);
      if (data && data.keyPoints) {
        toast({
          title: 'Analysis complete',
          description: 'The conversation has been analyzed successfully.',
          variant: 'default'
        });
        if (onAnalysisComplete) {
          onAnalysisComplete(data);
        }
      } else {
        toast({
          title: 'Analysis failed',
          description: data?.error || 'Failed to analyze the conversation.',
          variant: 'destructive'
        });
      }
    },
    onError: (error) => {
      setAnalyzing(false);
      toast({
        title: 'Error',
        description: 'Failed to analyze the conversation. Please try again.',
        variant: 'destructive'
      });
      console.error('Analysis error:', error);
    }
  });

  // Mutation to upload recording
  const uploadRecording = useMutation({
    mutationFn: async (audioBlob: Blob) => {
      const formData = new FormData();
      formData.append('recording', audioBlob, 'conversation.webm');
      
      return apiRequest(`/api/donations/${donationId}/recording`, {
        method: 'POST',
        headers: {},
        body: formData
      });
    },
    onSuccess: (data: any) => {
      if (data && data.filePath) {
        setAudioUrl(data.filePath);
        // Now analyze the conversation
        setAnalyzing(true);
        analyzeConversation.mutate(data.filePath);
      } else {
        toast({
          title: 'Upload failed',
          description: 'Failed to upload the recording.',
          variant: 'destructive'
        });
      }
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to upload the recording. Please try again.',
        variant: 'destructive'
      });
      console.error('Upload error:', error);
    }
  });

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      
      recorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        // Upload the recording
        uploadRecording.mutate(blob);
      };
      
      setMediaRecorder(recorder);
      recorder.start();
      setRecording(true);
      
      // Start timer
      const interval = setInterval(() => {
        setRecordingTime((prevTime) => prevTime + 1);
      }, 1000);
      
      // Store interval ID for cleanup
      recorder.onstart = () => {
        (recorder as any)._interval = interval;
      };
      
      // Simulate proximity detection (in a real app, this would use device sensors)
      const proximityInterval = setInterval(() => {
        // Simulate distance to donor fluctuating between 1-10 meters
        const distance = Math.floor(Math.random() * 10) + 1;
        setProximity(distance);
        
        // Auto-stop if closer than 2 meters for more than 10 seconds
        if (distance < 2 && recordingTime > 10) {
          clearInterval(proximityInterval);
          stopRecording();
        }
      }, 2000);
      
      // Store interval ID for cleanup
      (recorder as any)._proximityInterval = proximityInterval;
      
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast({
        title: 'Recording failed',
        description: 'Unable to access microphone. Please check permissions.',
        variant: 'destructive'
      });
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      // Clear intervals
      if ((mediaRecorder as any)._interval) {
        clearInterval((mediaRecorder as any)._interval);
      }
      if ((mediaRecorder as any)._proximityInterval) {
        clearInterval((mediaRecorder as any)._proximityInterval);
      }
      // Stop all tracks in the stream
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
      setRecording(false);
    }
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get CSS class for proximity indicator
  const getProximityClass = () => {
    if (proximity === null) return '';
    if (proximity < 2) return 'bg-green-500';
    if (proximity < 5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Render sentiment badge with appropriate color
  const renderSentimentBadge = (sentiment: string) => {
    let variant = 'default';
    if (sentiment === 'positive') variant = 'success';
    if (sentiment === 'neutral') variant = 'outline';
    if (sentiment === 'negative') variant = 'destructive';
    
    return (
      <Badge variant={variant as any}>{sentiment}</Badge>
    );
  };

  if (loadingAnalysis) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-center items-center h-24">
            <RefreshCwIcon className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading analysis...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // If we already have an analysis, show it
  if (existingAnalysis) {
    const { aiAnalysis, transcriptionText, sentiment, qualityScore } = existingAnalysis as any;
    const parsedAnalysis = typeof aiAnalysis === 'string' ? JSON.parse(aiAnalysis) : aiAnalysis;
    
    return (
      <Card>
        <CardHeader>
          <CardTitle>Conversation Analysis</CardTitle>
          <CardDescription>
            AI-powered analysis of donor conversation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Sentiment:</span>
              {renderSentimentBadge(parsedAnalysis?.sentiment || 'unknown')}
            </div>
            
            <div className="space-y-1">
              <span className="font-medium">Donor Interest:</span>
              <div className="flex items-center">
                <Progress value={parsedAnalysis?.donorInterest * 10 || 0} className="h-2" />
                <span className="ml-2">{parsedAnalysis?.donorInterest}/10</span>
              </div>
            </div>
            
            <Accordion type="single" collapsible>
              <AccordionItem value="transcript">
                <AccordionTrigger>Conversation Transcript</AccordionTrigger>
                <AccordionContent>
                  <div className="max-h-40 overflow-y-auto bg-muted p-3 rounded-md text-sm">
                    {transcriptionText || "No transcript available"}
                  </div>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="key-points">
                <AccordionTrigger>Key Points</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc pl-5 space-y-1">
                    {parsedAnalysis?.keyPoints?.map((point: string, i: number) => (
                      <li key={i}>{point}</li>
                    )) || <li>No key points identified</li>}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="follow-up">
                <AccordionTrigger>Follow-up Recommendation</AccordionTrigger>
                <AccordionContent>
                  <p>{parsedAnalysis?.followUpRecommendation || "No recommendations available"}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Otherwise show the recording interface
  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversation Recorder</CardTitle>
        <CardDescription>
          Record and analyze donor conversations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center space-y-4">
          {proximity !== null && (
            <div className="w-full mb-2">
              <div className="flex items-center justify-between text-sm mb-1">
                <span>Distance to donor</span>
                <span>{proximity}m</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${getProximityClass()}`} 
                  style={{ width: `${Math.max(0, 100 - proximity * 10)}%` }}
                ></div>
              </div>
              {proximity < 2 && (
                <div className="flex items-center mt-2 text-xs text-green-600">
                  <AlertCircleIcon className="h-4 w-4 mr-1" />
                  <span>Close enough to record conversation</span>
                </div>
              )}
            </div>
          )}
          
          {recording ? (
            <div className="flex flex-col items-center">
              <div className="relative w-16 h-16 mb-2">
                <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-75"></div>
                <div className="relative flex items-center justify-center w-16 h-16 bg-red-500 rounded-full">
                  <span className="text-white font-bold">{formatTime(recordingTime)}</span>
                </div>
              </div>
              <Button 
                variant="destructive" 
                onClick={stopRecording}
                className="mt-4"
                size="lg"
              >
                <StopCircleIcon className="h-5 w-5 mr-2" />
                Stop Recording
              </Button>
            </div>
          ) : uploadRecording.isPending ? (
            <div className="flex flex-col items-center">
              <RefreshCwIcon className="h-10 w-10 text-primary animate-spin mb-2" />
              <span>Uploading recording...</span>
            </div>
          ) : analyzing ? (
            <div className="flex flex-col items-center">
              <RefreshCwIcon className="h-10 w-10 text-primary animate-spin mb-2" />
              <span>Analyzing conversation...</span>
              <p className="text-sm text-muted-foreground mt-2">{analysisStatus || "This may take a moment"}</p>
              
              {analysisProgress > 0 && (
                <div className="w-full mt-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Analysis progress</span>
                    <span>{Math.round(analysisProgress)}%</span>
                  </div>
                  <Progress value={analysisProgress} className="h-2" />
                </div>
              )}
              
              <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                <WifiIcon className={`h-4 w-4 ${isConnected ? 'text-green-500' : 'text-red-500'}`} />
                <span>{isConnected ? 'Connected to real-time updates' : 'Disconnected from updates'}</span>
              </div>
            </div>
          ) : (
            <Button 
              variant="default" 
              onClick={startRecording}
              size="lg"
              className="w-40 h-40 rounded-full flex flex-col"
              disabled={uploadRecording.isPending}
            >
              <MicIcon className="h-10 w-10 mb-2" />
              <span>Start Recording</span>
            </Button>
          )}
          
          {audioUrl && !analyzing && !uploadRecording.isPending && (
            <div className="w-full mt-4">
              <Separator className="my-4" />
              <p className="text-sm font-medium mb-2">Recording Preview:</p>
              <audio src={audioUrl} controls className="w-full" />
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between text-xs text-muted-foreground">
        <p>Recordings are analyzed with AI to improve donor interactions</p>
      </CardFooter>
    </Card>
  );
}