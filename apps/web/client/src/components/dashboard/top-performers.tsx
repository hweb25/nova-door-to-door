import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Award, 
  Crown, 
  Trophy, 
  TrendingUp, 
  Users,
  Star,
  Medal
} from "lucide-react";

interface TopPerformer {
  id: number;
  name: string;
  score: number;
  image?: string;
  rank?: string;
  donationAmount: number;
  donationCount: number;
}

const TopPerformers: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState("agents");
  const queryClient = useQueryClient();

  // Fetch top performers with real statistics calculated server-side
  const { data: topPerformersData = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/top-performers'],
    staleTime: 0, // Always fetch fresh data
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    cacheTime: 0, // Don't cache
  });

  // Type the data properly
  const typedData = Array.isArray(topPerformersData) ? topPerformersData as TopPerformer[] : [];

  // Force cache invalidation on mount to ensure fresh data
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['/api/top-performers'] });
  }, [queryClient]);

  console.log('TopPerformers - Server calculated data:', topPerformersData);
  console.log('TopPerformers - Typed data:', typedData);
  console.log('TopPerformers - First performer amount:', typedData[0]?.donationAmount);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-sm text-muted-foreground">Chargement des performants...</div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
      <CardHeader className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-indigo-50/60 via-white/80 to-white/70 dark:from-indigo-900/40 dark:via-gray-900/80 dark:to-gray-800/70">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center mr-3 shadow-inner">
              <Medal className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-lg font-semibold text-indigo-700 dark:text-indigo-300">
              Agents Performants
            </h2>
          </div>
          
          <Badge variant="outline" className="bg-indigo-50/80 text-indigo-700 border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800/50 backdrop-blur-sm font-medium">
            Weekly Stats
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <div className="border-b border-gray-100 dark:border-gray-800">
            <TabsList className="w-full rounded-none bg-gradient-to-r from-white/80 to-indigo-50/80 dark:from-gray-900/80 dark:to-indigo-900/20 backdrop-blur-sm p-0 h-auto">
              <TabsTrigger 
                value="agents" 
                className="flex items-center py-3 px-4 data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 data-[state=active]:text-indigo-700 dark:data-[state=active]:text-indigo-400 rounded-none data-[state=active]:shadow-none bg-transparent transition-all duration-200"
              >
                <Users className="h-4 w-4 mr-2" />
                Top Agents
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="agents" className="m-0">
            {isLoading ? (
              <div className="flex justify-center items-center p-6 min-h-[320px]">
                <div className="animate-spin h-8 w-8 border-t-2 border-b-2 border-primary rounded-full"></div>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {typedData.map((agent: TopPerformer, index: number) => {
                  const getPositionIcon = (position: number) => {
                    switch(position) {
                      case 0:
                        return <Crown className="h-5 w-5 text-yellow-500" />;
                      case 1:
                        return <Award className="h-5 w-5 text-gray-400" />;
                      case 2:
                        return <Trophy className="h-5 w-5 text-amber-700" />;
                      default:
                        return <Star className="h-5 w-5 text-primary/70" />;
                    }
                  };
                  
                  return (
                    <div 
                      key={agent.id} 
                      className={`flex items-center p-4 transition-all duration-200 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20 ${
                        index === 0 ? 'bg-gradient-to-r from-amber-50/70 to-yellow-50/50 dark:from-amber-900/20 dark:to-yellow-900/10' : 
                        index === 1 ? 'bg-gradient-to-r from-gray-50/70 to-slate-50/50 dark:from-gray-800/20 dark:to-slate-800/10' : 
                        index === 2 ? 'bg-gradient-to-r from-amber-50/30 to-orange-50/20 dark:from-amber-900/10 dark:to-orange-900/5' : ''
                      }`}
                    >
                      <div className="flex items-center justify-center h-8 w-8 mr-4">
                        {getPositionIcon(index)}
                      </div>
                      
                      <div className="flex items-center flex-1 min-w-0">
                        {agent.image ? (
                          <div className="relative">
                            <img 
                              src={agent.image} 
                              alt={agent.name} 
                              className="h-12 w-12 rounded-full object-cover mr-3 border-2 border-indigo-100 dark:border-indigo-800 shadow-sm"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(agent.name) + "&background=random";
                              }}
                            />
                            {index < 3 && (
                              <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center shadow-sm border border-white dark:border-gray-700">
                                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">{index + 1}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-800/50 mr-3 flex items-center justify-center">
                            <Users className="h-6 w-6 text-indigo-500 dark:text-indigo-400" />
                          </div>
                        )}
                        
                        <div className="truncate">
                          <p className="font-medium text-gray-900 dark:text-gray-100">{agent.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {agent.rank} • {agent.donationCount} donations
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end ml-4">
                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                          ${agent.donationAmount?.toLocaleString()}
                        </span>
                        <div className="flex items-center text-xs px-2 py-0.5 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {agent.score} pts
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default TopPerformers;