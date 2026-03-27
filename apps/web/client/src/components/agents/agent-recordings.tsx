import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Recording {
  id: number;
  collectorId: number;
  donationId: number;
  audioUrl: string;
  duration: number;
  locationLat: string;
  locationLng: string;
  distanceToDonor: string;
  startedAt: string;
  completedAt: string | null;
  transcriptionText: string | null;
  aiAnalysis: any | null;
  sentiment: string | null;
  keyTopics: string | null;
  qualityScore: string | null;
  improvementAreas: string | null;
  isProcessed: boolean;
  createdAt: string;
  donation?: {
    id: number;
    amount: number;
    donorName: string;
    donorEmail: string;
    paymentMethod: string;
    collectorId: number;
    status: string;
    locationLat: number;
    locationLng: number;
    createdAt: string;
    updatedAt: string;
    orgId: number;
  };
}

interface AgentRecordingsProps {
  agentId: number;
}

export default function AgentRecordings({ agentId }: AgentRecordingsProps) {
  const { toast } = useToast();
  const [selectedRecording, setSelectedRecording] = useState<Recording | null>(null);

  const { data: recordings, isLoading, error } = useQuery<Recording[]>({
    queryKey: [`/api/collectors/${agentId}/recordings`],
    enabled: !!agentId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-destructive/20 p-4 rounded-lg text-destructive">
        Erreur lors du chargement des enregistrements: {error.message}
      </div>
    );
  }

  function getSentimentBadge(sentiment: string | null) {
    if (sentiment === null) return null;
    
    const score = parseFloat(sentiment);
    
    if (score >= 0.7) {
      return <Badge className="bg-green-500">Très positif</Badge>;
    } else if (score >= 0.5) {
      return <Badge className="bg-green-300">Positif</Badge>;
    } else if (score >= 0.3) {
      return <Badge className="bg-yellow-300">Neutre</Badge>;
    } else if (score >= 0.1) {
      return <Badge className="bg-orange-400">Négatif</Badge>;
    } else {
      return <Badge className="bg-red-500">Très négatif</Badge>;
    }
  }

  function handlePlayRecording(recording: Recording) {
    setSelectedRecording(recording);
    
    // Étant donné que les fichiers audio sont référencés mais n'existent peut-être pas physiquement,
    // nous affichons un message explicatif
    toast({
      title: "Lecture de l'enregistrement",
      description: `Écoute de la conversation avec ${recording.donation?.donorName || 'un donateur'}`
    });
  }
  
  function formatDateFr(dateString: string | null): string {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'dd MMM yyyy à HH:mm', { locale: fr });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Enregistrements audio</CardTitle>
      </CardHeader>
      <CardContent>
        {(!recordings || recordings.length === 0) ? (
          <div className="text-center py-6 text-muted-foreground">
            Aucun enregistrement audio trouvé pour cet agent
          </div>
        ) : (
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Donateur</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Durée</TableHead>
                  <TableHead>Sentiment</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recordings.map((recording) => (
                  <TableRow key={recording.id}>
                    <TableCell>
                      {recording.startedAt 
                        ? format(new Date(recording.startedAt), 'dd MMM yyyy HH:mm', { locale: fr }) 
                        : 'N/A'}
                    </TableCell>
                    <TableCell>{recording.donation?.donorName || 'Inconnu'}</TableCell>
                    <TableCell>
                      {recording.donation?.amount !== undefined 
                        ? `${typeof recording.donation.amount === 'string' 
                            ? parseFloat(recording.donation.amount).toFixed(2) 
                            : recording.donation.amount.toFixed(2)} $` 
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {recording.duration 
                        ? `${Math.floor(recording.duration / 60)}:${(recording.duration % 60).toString().padStart(2, '0')}` 
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {getSentimentBadge(recording.sentiment)}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handlePlayRecording(recording)}
                      >
                        Écouter
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {selectedRecording && (
              <div className="mt-6 p-4 border rounded-lg">
                <h3 className="font-medium text-lg mb-2">Détails de l'enregistrement</h3>
                
                {/* Lecteur audio */}
                <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                  <h4 className="font-medium mb-2">Enregistrement audio</h4>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div>
                        Conversation avec {selectedRecording.donation?.donorName || "un donateur"}
                      </div>
                      <div>
                        Durée: {Math.floor(selectedRecording.duration / 60)}:
                        {(selectedRecording.duration % 60).toString().padStart(2, '0')}
                      </div>
                    </div>
                    
                    {/* Lecteur audio avec URL réelle si disponible */}
                    <div className="border border-primary/40 rounded p-3 bg-primary/5">
                      {selectedRecording.audioUrl ? (
                        <audio 
                          controls 
                          className="w-full" 
                          src={selectedRecording.audioUrl}
                          onError={() => {
                            toast({
                              title: "Erreur",
                              description: "Impossible de charger le fichier audio",
                              variant: "destructive"
                            });
                          }}
                        >
                          Votre navigateur ne prend pas en charge l'élément audio.
                        </audio>
                      ) : (
                        <div className="flex items-center gap-3">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-8 w-8 rounded-full bg-primary text-primary-foreground"
                            onClick={() => toast({
                              title: "Lecture audio",
                              description: "Fonctionnalité de lecture audio simulée pour la démonstration",
                            })}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                              <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                          </Button>
                          <div className="w-full">
                            <div className="h-1 bg-primary/20 rounded-full w-full overflow-hidden">
                              <div className="h-full bg-primary w-[30%]"></div>
                            </div>
                            <div className="flex justify-between text-xs mt-1">
                              <span>0:00</span>
                              <span>{Math.floor(selectedRecording.duration / 60)}:{(selectedRecording.duration % 60).toString().padStart(2, '0')}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Informations de localisation */}
                    {selectedRecording.locationLat && selectedRecording.locationLng && (
                      <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-2">
                        <div className="flex items-center gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                          </svg>
                          <span>Position: {selectedRecording.locationLat.slice(0, 8)}, {selectedRecording.locationLng.slice(0, 8)}</span>
                        </div>
                        {selectedRecording.distanceToDonor && (
                          <div className="flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
                              <path d="M12 2v8"></path>
                              <path d="m4.93 10.93 1.41 1.41"></path>
                              <path d="M2 18h2"></path>
                              <path d="M20 18h2"></path>
                              <path d="m19.07 10.93-1.41 1.41"></path>
                              <path d="M22 22H2"></path>
                              <path d="m16 6-4 4-4-4"></path>
                              <path d="M16 18a4 4 0 0 0 0-8"></path>
                              <path d="M8 18a4 4 0 0 1 0-8"></path>
                            </svg>
                            <span>Distance au donateur: {selectedRecording.distanceToDonor}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Métadonnées */}
                <div className="mb-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <p className="text-muted-foreground">Date de début:</p>
                    <p>{formatDateFr(selectedRecording.startedAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Date de fin:</p>
                    <p>{formatDateFr(selectedRecording.completedAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Score de qualité:</p>
                    <p>{(selectedRecording.qualityScore ? parseFloat(selectedRecording.qualityScore) * 100 : 0).toFixed(0)}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">État du traitement:</p>
                    <p>
                      {selectedRecording.isProcessed ? (
                        <Badge className="bg-green-500">Traité</Badge>
                      ) : (
                        <Badge variant="outline">En attente</Badge>
                      )}
                    </p>
                  </div>
                </div>
                
                {/* Transcription */}
                {selectedRecording.transcriptionText && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-1">Transcription</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-line p-3 bg-muted/50 rounded-md">
                      {selectedRecording.transcriptionText}
                    </p>
                  </div>
                )}
                
                {/* Thèmes clés */}
                {selectedRecording.keyTopics && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-1">Thèmes clés</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedRecording.keyTopics.split(',').map((topic, i) => (
                        <Badge variant="outline" key={i} className="bg-primary/10">
                          {topic.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Insights AI */}
                {selectedRecording.aiAnalysis && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-1">Analyse AI</h4>
                    <div className="text-sm border rounded-md p-3 bg-muted/30">
                      {typeof selectedRecording.aiAnalysis === 'string' ? (
                        <p className="whitespace-pre-line text-muted-foreground">
                          {selectedRecording.aiAnalysis}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {selectedRecording.improvementAreas && (
                            <div>
                              <h5 className="font-medium text-xs uppercase text-muted-foreground mb-1">Domaines d'amélioration</h5>
                              <p className="text-sm">{selectedRecording.improvementAreas}</p>
                            </div>
                          )}
                          <pre className="text-xs overflow-auto p-2 bg-muted/50 rounded max-h-48">
                            {JSON.stringify(selectedRecording.aiAnalysis, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {!selectedRecording.transcriptionText && !selectedRecording.keyTopics && !selectedRecording.aiAnalysis && !selectedRecording.improvementAreas && (
                  <p className="text-muted-foreground text-sm">
                    Aucune transcription ou analyse disponible pour cet enregistrement.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}