import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { getBureauColors } from "@/lib/bureau-colors";
import { 
  Users, 
  Crown, 
  Award, 
  Trophy, 
  Star, 
  TrendingUp,
  Building2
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

interface TopBureau {
  id: number;
  name: string;
  color: string;
  totalAmount: number;
  totalDonations: number;
  agentCount: number;
  averagePerAgent: number;
  agents: Array<{
    name: string;
    amount: number;
    count: number;
  }>;
}

interface PerformersData {
  topAgents: TopPerformer[];
  topBureaux: TopBureau[];
}

const RealTimePerformers: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState("agents");
  const queryClient = useQueryClient();

  // Fetch top performers with real statistics calculated server-side
  const { data: performersData, isLoading } = useQuery({
    queryKey: ['/api/top-performers'],
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  // Type the data properly - handle both old array format and new object format
  const realTimeAgents: TopPerformer[] = Array.isArray(performersData) 
    ? performersData as TopPerformer[]
    : (performersData as PerformersData)?.topAgents || [];

  const realTimeBureaux: TopBureau[] = (performersData as PerformersData)?.topBureaux || [];

  // Force cache invalidation on mount to ensure fresh data
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['/api/top-performers'] });
  }, [queryClient]);

  console.log('RealTimePerformers - Raw server data:', performersData);
  console.log('RealTimePerformers - Agents count:', realTimeAgents.length);
  console.log('RealTimePerformers - Bureaux count:', realTimeBureaux.length);
  if (realTimeAgents.length > 0) {
    console.log('RealTimePerformers - First performer:', {
      name: realTimeAgents[0].name,
      donationAmount: realTimeAgents[0].donationAmount,
      donationCount: realTimeAgents[0].donationCount
    });
  }

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-t-2 border-b-2 border-primary rounded-full"></div>
      </div>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center space-x-2">
          <Crown className="h-5 w-5 text-amber-500" />
          <h3 className="text-lg font-semibold">Top Agents par Montant Collecté</h3>
        </div>
        <Badge variant="secondary" className="text-xs">
          Live Data
        </Badge>
      </CardHeader>
      <CardContent className="px-0">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <div className="px-3 sm:px-6 pb-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger 
                value="agents" 
                className="text-xs sm:text-sm font-medium"
              >
                <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden xs:inline">Top </span>Agents
              </TabsTrigger>
              <TabsTrigger 
                value="bureaux" 
                className="text-xs sm:text-sm font-medium"
              >
                <Building2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden xs:inline">Top </span>Bureaux
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="agents" className="m-0">
            {realTimeAgents.length === 0 ? (
              <div className="flex justify-center items-center p-6 min-h-[320px]">
                <p className="text-gray-500">Aucune donnée disponible</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {realTimeAgents.map((agent: TopPerformer, index: number) => {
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
                      key={`performer-${agent.id}-${index}`}
                      className={`flex items-center p-3 sm:p-4 transition-all duration-200 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20 ${
                        index === 0 ? 'bg-gradient-to-r from-amber-50/70 to-yellow-50/50 dark:from-amber-900/20 dark:to-yellow-900/10' : 
                        index === 1 ? 'bg-gradient-to-r from-gray-50/70 to-slate-50/50 dark:from-gray-800/20 dark:to-slate-800/10' : 
                        index === 2 ? 'bg-gradient-to-r from-amber-50/30 to-orange-50/20 dark:from-amber-900/10 dark:to-orange-900/5' : ''
                      }`}
                    >
                      <div className="flex items-center justify-center h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-4">
                        {getPositionIcon(index)}
                      </div>
                      
                      <div className="flex items-center flex-1 min-w-0">
                        {agent.image ? (
                          <div className="relative">
                            <img 
                              src={agent.image} 
                              alt={agent.name} 
                              className="h-10 w-10 sm:h-12 sm:w-12 rounded-full object-cover mr-2 sm:mr-3 border-2 border-indigo-100 dark:border-indigo-800 shadow-sm"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(agent.name) + "&background=random";
                              }}
                            />
                            {index < 3 && (
                              <div className="absolute -top-1 -right-1 h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center shadow-sm border border-white dark:border-gray-700">
                                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-700">{index + 1}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-indigo-100 dark:bg-indigo-800/50 mr-2 sm:mr-3 flex items-center justify-center">
                            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-500 dark:text-indigo-700" />
                          </div>
                        )}
                        
                        <div className="truncate">
                          <p className="font-medium text-gray-900 dark:text-[#262626] text-sm sm:text-base">{agent.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            <span className="hidden sm:inline">{agent.rank || 'Representative'} • </span>
                            {agent.donationCount} don<span className="hidden xs:inline">ations</span>
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end ml-2 sm:ml-4">
                        <span className="font-semibold text-gray-900 dark:text-[#262626] text-sm sm:text-lg">
                          ${(agent.donationAmount || 0).toLocaleString()}
                        </span>
                        <div className="flex items-center text-xs px-1.5 sm:px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-700">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          <span className="hidden xs:inline">Total </span>collecté
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bureaux" className="m-0">
            {realTimeBureaux.length === 0 ? (
              <div className="flex justify-center items-center p-6 min-h-[320px]">
                <p className="text-gray-500">Aucune donnée de bureau disponible</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {realTimeBureaux.map((bureau: TopBureau, index: number) => {
                  const colors = getBureauColors(bureau.color);
                  const getPositionIcon = (position: number) => {
                    switch(position) {
                      case 0:
                        return <Crown className="h-5 w-5 text-yellow-500" />;
                      case 1:
                        return <Award className="h-5 w-5 text-gray-400" />;
                      case 2:
                        return <Trophy className="h-5 w-5 text-amber-700" />;
                      default:
                        return <Building2 className="h-5 w-5 text-primary/70" />;
                    }
                  };
                  
                  return (
                    <div 
                      key={`bureau-${bureau.id}-${index}`}
                      className={`flex items-center p-3 sm:p-4 transition-all duration-200 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20 ${
                        index === 0 ? 'bg-gradient-to-r from-amber-50/70 to-yellow-50/50 dark:from-amber-900/20 dark:to-yellow-900/10' : 
                        index === 1 ? 'bg-gradient-to-r from-gray-50/70 to-slate-50/50 dark:from-gray-800/20 dark:to-slate-800/10' : 
                        index === 2 ? 'bg-gradient-to-r from-amber-50/30 to-orange-50/20 dark:from-amber-900/10 dark:to-orange-900/5' : ''
                      }`}
                    >
                      <div className="flex items-center justify-center h-6 w-6 sm:h-8 sm:w-8 mr-2 sm:mr-4">
                        {getPositionIcon(index)}
                      </div>
                      
                      <div className="flex items-center flex-1 min-w-0">
                        <div 
                          className="h-10 w-10 sm:h-12 sm:w-12 rounded-full mr-2 sm:mr-3 flex items-center justify-center border-2 shadow-sm"
                          style={{ 
                            backgroundColor: colors.background,
                            borderColor: colors.background,
                            color: colors.text
                          }}
                        >
                          <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />
                        </div>
                        
                        <div className="truncate">
                          <p className="font-medium text-gray-900 dark:text-[#262626] text-sm sm:text-base">
                            {bureau.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {bureau.agentCount} agent<span className="hidden xs:inline">s</span> • {bureau.totalDonations} don<span className="hidden xs:inline">ations</span>
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end ml-2 sm:ml-4">
                        <span className="font-semibold text-gray-900 dark:text-[#262626] text-sm sm:text-base">
                          ${(bureau.totalAmount || 0).toLocaleString()}
                        </span>
                        <div className="flex items-center text-xs px-1.5 sm:px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-700">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          <span className="hidden xs:inline">${(bureau.averagePerAgent || 0).toLocaleString()}/</span>agent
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

export default RealTimePerformers;