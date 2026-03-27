import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Lightbulb, PanelRightOpen, BookOpen, PanelLeftOpen, MessageSquare, ThumbsUp, ThumbsDown, Copy, CheckCircle } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

interface AICoachingTipsProps {
  collectorId?: number;
}

interface Tip {
  id: number;
  category: 'donation' | 'training' | 'team' | 'performance';
  title: string;
  content: string;
  source: string;
  createdAt: string;
  isNew: boolean;
  isBookmarked: boolean;
  relevanceScore: number;
}

const AICoachingTips: React.FC<AICoachingTipsProps> = ({ collectorId }) => {
  const [selectedTip, setSelectedTip] = useState<Tip | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<{[key: number]: 'helpful' | 'not_helpful'}>({});
  const [copiedTipId, setCopiedTipId] = useState<number | null>(null);
  
  const queryClient = useQueryClient();

  // Fetch collector data
  const { data: collector } = useQuery({
    queryKey: [`/api/collectors/${collectorId}`],
    enabled: !!collectorId,
  });

  // Fetch AI coaching tips
  const { data: tips = [], isLoading } = useQuery({
    queryKey: [`/api/collectors/${collectorId}/coaching-tips`],
    enabled: !!collectorId,
  });

  // Bookmark tip mutation
  const bookmarkMutation = useMutation({
    mutationFn: async ({ tipId, isBookmarked }: { tipId: number, isBookmarked: boolean }) => {
      const response = await fetch(`/api/collectors/${collectorId}/coaching-tips/${tipId}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBookmarked }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update bookmark status');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/collectors/${collectorId}/coaching-tips`] });
    },
  });

  // Submit feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: async ({ tipId, isHelpful }: { tipId: number, isHelpful: boolean }) => {
      const response = await fetch(`/api/collectors/${collectorId}/coaching-tips/${tipId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHelpful }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit feedback');
      }
      
      return await response.json();
    },
    onSuccess: (_, variables) => {
      setFeedbackSubmitted({
        ...feedbackSubmitted,
        [variables.tipId]: variables.isHelpful ? 'helpful' : 'not_helpful'
      });
    },
  });

  const toggleBookmark = (tip: Tip) => {
    bookmarkMutation.mutate({
      tipId: tip.id,
      isBookmarked: !tip.isBookmarked
    });
  };

  const submitFeedback = (tipId: number, isHelpful: boolean) => {
    feedbackMutation.mutate({ tipId, isHelpful });
  };

  const copyToClipboard = (text: string, tipId: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTipId(tipId);
    setTimeout(() => setCopiedTipId(null), 2000);
  };

  const openTipDetails = (tip: Tip) => {
    setSelectedTip(tip);
    setIsPanelOpen(true);
  };

  const closeTipDetails = () => {
    setIsPanelOpen(false);
  };

  // Filter tips by category
  const filterTipsByCategory = (category: string) => {
    if (category === 'all') return tips;
    if (category === 'bookmarked') return tips.filter((tip: Tip) => tip.isBookmarked);
    return tips.filter((tip: Tip) => tip.category === category);
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  // Get category label and icon
  const getCategoryInfo = (category: string) => {
    switch (category) {
      case 'donation':
        return { label: 'Donation', icon: <Lightbulb className="h-4 w-4" /> };
      case 'training':
        return { label: 'Formation', icon: <BookOpen className="h-4 w-4" /> };
      case 'team':
        return { label: 'Équipe', icon: <MessageSquare className="h-4 w-4" /> };
      case 'performance':
        return { label: 'Performance', icon: <Lightbulb className="h-4 w-4" /> };
      default:
        return { label: 'Général', icon: <Lightbulb className="h-4 w-4" /> };
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Conseils IA personnalisés
          </h2>
          <p className="text-muted-foreground">
            Conseils de coaching adaptés à vos activités et performances
          </p>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="donation">Donation</TabsTrigger>
          <TabsTrigger value="training">Formation</TabsTrigger>
          <TabsTrigger value="team">Équipe</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="bookmarked">Sauvegardés</TabsTrigger>
        </TabsList>
        
        {['all', 'donation', 'training', 'team', 'performance', 'bookmarked'].map((category) => (
          <TabsContent key={category} value={category}>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filterTipsByCategory(category).length > 0 ? (
                filterTipsByCategory(category).map((tip: Tip) => (
                  <Card key={tip.id} className={cn(
                    "transition-all hover:shadow-md cursor-pointer",
                    tip.isNew && "border-l-4 border-l-primary"
                  )}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-2">
                          {getCategoryInfo(tip.category).icon}
                          <CardTitle className="text-base font-medium">
                            {tip.title}
                          </CardTitle>
                        </div>
                        <div className="flex space-x-1">
                          {tip.isNew && <Badge>Nouveau</Badge>}
                          <Badge variant="outline" className="whitespace-nowrap">
                            Score: {tip.relevanceScore}
                          </Badge>
                        </div>
                      </div>
                      <CardDescription className="text-xs mt-1">
                        Source: {tip.source} • {formatDate(tip.createdAt)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm line-clamp-3">
                        {tip.content}
                      </p>
                    </CardContent>
                    <CardFooter className="pt-0 flex justify-between">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => openTipDetails(tip)}
                      >
                        Lire plus
                      </Button>
                      <div className="flex">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(tip);
                          }}
                          className={tip.isBookmarked ? "text-yellow-500" : "text-gray-500"}
                        >
                          {tip.isBookmarked ? (
                            <BookOpen className="h-4 w-4" />
                          ) : (
                            <BookOpen className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full flex justify-center items-center h-64">
                  <div className="text-center text-muted-foreground">
                    <Lightbulb className="h-12 w-12 mx-auto mb-2 opacity-20" />
                    <p>Aucun conseil disponible dans cette catégorie</p>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Tip details panel */}
      <div className={`fixed inset-y-0 right-0 w-96 bg-background border-l shadow-xl transform transition-transform duration-300 ease-in-out ${isPanelOpen ? 'translate-x-0' : 'translate-x-full'} z-30`}>
        {selectedTip && (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-semibold">Détails du conseil</h3>
              <Button variant="ghost" size="icon" onClick={closeTipDetails}>
                <PanelRightOpen className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex justify-between items-start mb-4">
                <Badge variant="outline" className="whitespace-nowrap">
                  {getCategoryInfo(selectedTip.category).label}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDate(selectedTip.createdAt)}
                </span>
              </div>
              
              <h2 className="text-xl font-semibold mb-2">{selectedTip.title}</h2>
              
              <p className="text-sm whitespace-pre-line mb-6">
                {selectedTip.content}
              </p>
              
              <div className="text-xs text-muted-foreground mb-4">
                <strong>Source:</strong> {selectedTip.source}
              </div>
              
              {feedbackSubmitted[selectedTip.id] ? (
                <Alert className="mb-4">
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Merci pour votre retour!</AlertTitle>
                  <AlertDescription>
                    Votre évaluation nous aide à améliorer nos conseils.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="mb-4">
                  <p className="text-sm mb-2">Ce conseil était-il utile?</p>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => submitFeedback(selectedTip.id, true)}
                      className="flex-1"
                    >
                      <ThumbsUp className="h-4 w-4 mr-2" />
                      Utile
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => submitFeedback(selectedTip.id, false)}
                      className="flex-1"
                    >
                      <ThumbsDown className="h-4 w-4 mr-2" />
                      Pas utile
                    </Button>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => copyToClipboard(selectedTip.content, selectedTip.id)}
              >
                {copiedTipId === selectedTip.id ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Copié!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copier le texte
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Backdrop for mobile */}
      {isPanelOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 md:hidden" 
          onClick={closeTipDetails}
        />
      )}

      {/* Quick toggle for panel on mobile */}
      {!isPanelOpen && selectedTip && (
        <Button 
          variant="outline" 
          size="icon" 
          className="fixed bottom-4 right-4 rounded-full shadow-lg z-20 md:hidden"
          onClick={() => setIsPanelOpen(true)}
        >
          <PanelLeftOpen className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default AICoachingTips;