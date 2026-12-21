import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Award, 
  Building2, 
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
  bureau?: string;
  donationAmount?: number;
  donationCount?: number;
}

interface LeaderboardData {
  topAgents: TopPerformer[];
  topBureaus: TopPerformer[];
}

// Demo data for top performers
const demoTopPerformers: LeaderboardData = {
  topAgents: [
    {
      id: 1,
      name: "Jean Tremblay",
      score: 98,
      image: "/uploads/profileImage-1746460069769-484299408.jpeg",
      rank: "Business Owner",
      donationAmount: 12500,
      donationCount: 42
    },
    {
      id: 2,
      name: "Marie Dubois",
      score: 94,
      image: "/uploads/profileImage-1746457187323-368368215.jpeg",
      rank: "Business Owner",
      donationAmount: 10800,
      donationCount: 36
    },
    {
      id: 3,
      name: "Pierre Gagnon",
      score: 89,
      image: "/uploads/profileImage-1746412596534-309083731.jpg",
      rank: "Assistant Manager",
      donationAmount: 8950,
      donationCount: 31
    },
    {
      id: 4,
      name: "Sophie Bernard",
      score: 85,
      image: "/uploads/profileImage-1746458407482-248349147.png",
      rank: "Team Leader",
      donationAmount: 7200,
      donationCount: 28
    },
    {
      id: 5,
      name: "Marc Lavoie",
      score: 82,
      image: "/uploads/profileImage-1746457682343-368368215.jpeg",
      rank: "Representative",
      donationAmount: 6800,
      donationCount: 25
    }
  ],
  topBureaus: [
    {
      id: 101,
      name: "Bureau Centre-Ville Montréal",
      score: 455,
      bureau: "Montréal",
      donationAmount: 45500,
      donationCount: 152
    },
    {
      id: 102,
      name: "Bureau Capitale-Nationale",
      score: 423,
      bureau: "Québec",
      donationAmount: 42300,
      donationCount: 141
    },
    {
      id: 103,
      name: "Bureau Est de Montréal",
      score: 398,
      bureau: "Montréal",
      donationAmount: 39800,
      donationCount: 133
    },
    {
      id: 104,
      name: "Bureau Laval",
      score: 376,
      bureau: "Laval",
      donationAmount: 37600,
      donationCount: 125
    },
    {
      id: 105,
      name: "Bureau Gatineau",
      score: 367,
      bureau: "Gatineau",
      donationAmount: 36700,
      donationCount: 122
    }
  ]
};

const TopPerformers: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("agents");
  
  // Fetch leaderboard data
  const { data: leaderboardData, isLoading } = useQuery<LeaderboardData>({
    queryKey: ["/api/leaderboard"],
    refetchInterval: 60000, // Refresh every minute
  });
  
  // Use API data or fall back to demo data if empty
  const performersData = leaderboardData || demoTopPerformers;
  
  // Get title and icon based on position
  const getPositionInfo = (index: number) => {
    switch(index) {
      case 0:
        return { 
          title: t("leaderboard.firstPlace"),
          icon: <Crown className="h-5 w-5 text-yellow-500" />
        };
      case 1:
        return { 
          title: t("leaderboard.secondPlace"),
          icon: <Award className="h-5 w-5 text-gray-400" />
        };
      case 2:
        return { 
          title: t("leaderboard.thirdPlace"),
          icon: <Trophy className="h-5 w-5 text-amber-700" />
        };
      default:
        return { 
          title: `${index + 1}${t("leaderboard.place")}`,
          icon: <Star className="h-5 w-5 text-primary/70" />
        };
    }
  };
  
  return (
    <Card className="overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 dark:bg-white/80 backdrop-blur-sm">
      <CardHeader className="p-5 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-indigo-50/60 via-white/80 to-white/70 dark:from-indigo-900/40 dark:via-gray-900/80 dark:to-gray-800/70">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center mr-3 shadow-inner">
              <Medal className="h-6 w-6 text-indigo-600 dark:text-indigo-700" />
            </div>
            <h2 className="text-lg font-semibold text-indigo-700 dark:text-indigo-700">
              Top Performers
            </h2>
          </div>
          
          <Badge variant="outline" className="bg-indigo-50/80 text-indigo-700 border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-700 dark:border-indigo-800/50 backdrop-blur-sm font-medium">
            Weekly Stats
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <Tabs defaultValue="agents" onValueChange={setActiveTab} className="w-full">
          <div className="border-b border-gray-100 dark:border-gray-800">
            <TabsList className="w-full rounded-none bg-gradient-to-r from-white/80 to-indigo-50/80 dark:from-gray-900/80 dark:to-indigo-900/20 backdrop-blur-sm p-0 h-auto">
              <TabsTrigger 
                value="agents" 
                className="flex items-center py-3 px-4 data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 data-[state=active]:text-indigo-700 dark:data-[state=active]:text-indigo-700 rounded-none data-[state=active]:shadow-none bg-transparent transition-all duration-200"
              >
                <Users className="h-4 w-4 mr-2" />
                Top Agents
              </TabsTrigger>
              <TabsTrigger 
                value="bureaus" 
                className="flex items-center py-3 px-4 data-[state=active]:border-b-2 data-[state=active]:border-indigo-500 data-[state=active]:text-indigo-700 dark:data-[state=active]:text-indigo-700 rounded-none data-[state=active]:shadow-none bg-transparent transition-all duration-200"
              >
                <Building2 className="h-4 w-4 mr-2" />
                Top Bureaus
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="agents" className="m-0">
            {isLoading ? (
              <div className="flex justify-center items-center p-6 min-h-[320px]">
                <div className="animate-spin h-10 w-10 border-4 border-indigo-100 dark:border-indigo-900/40 border-t-indigo-600 dark:border-t-indigo-500 rounded-full"></div>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {performersData.topAgents.map((agent, index) => {
                  const { title, icon } = getPositionInfo(index);
                  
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
                        {icon}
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
                                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-700">{index + 1}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-800/50 mr-3 flex items-center justify-center">
                            <Users className="h-6 w-6 text-indigo-500 dark:text-indigo-700" />
                          </div>
                        )}
                        
                        <div className="truncate">
                          <p className="font-medium text-gray-900 dark:text-[#262626]">{agent.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {agent.rank || "Agent"} • {agent.donationCount} donations
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end ml-4">
                        <span className="font-semibold text-gray-900 dark:text-[#262626]">
                          CAD {agent.donationAmount?.toLocaleString()}
                        </span>
                        <div className="flex items-center text-xs px-2 py-0.5 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-700">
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
          
          <TabsContent value="bureaus" className="m-0">
            {isLoading ? (
              <div className="flex justify-center items-center p-6 min-h-[320px]">
                <div className="animate-spin h-10 w-10 border-4 border-indigo-100 dark:border-indigo-900/40 border-t-indigo-600 dark:border-t-indigo-500 rounded-full"></div>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {performersData.topBureaus.map((bureau, index) => {
                  const { title, icon } = getPositionInfo(index);
                  
                  return (
                    <div 
                      key={bureau.id} 
                      className={`flex items-center p-4 transition-all duration-200 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20 ${
                        index === 0 ? 'bg-gradient-to-r from-amber-50/70 to-yellow-50/50 dark:from-amber-900/20 dark:to-yellow-900/10' : 
                        index === 1 ? 'bg-gradient-to-r from-gray-50/70 to-slate-50/50 dark:from-gray-800/20 dark:to-slate-800/10' : 
                        index === 2 ? 'bg-gradient-to-r from-amber-50/30 to-orange-50/20 dark:from-amber-900/10 dark:to-orange-900/5' : ''
                      }`}
                    >
                      <div className="flex items-center justify-center h-8 w-8 mr-4">
                        {icon}
                      </div>
                      
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="relative">
                          <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-800/50 mr-3 flex items-center justify-center border-2 border-indigo-100 dark:border-indigo-800 shadow-sm">
                            <Building2 className="h-6 w-6 text-indigo-500 dark:text-indigo-700" />
                          </div>
                          {index < 3 && (
                            <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center shadow-sm border border-white dark:border-gray-700">
                              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-700">{index + 1}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="truncate">
                          <p className="font-medium text-gray-900 dark:text-[#262626]">{bureau.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {bureau.bureau} • {bureau.donationCount} donations
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end ml-4">
                        <span className="font-semibold text-gray-900 dark:text-[#262626]">
                          CAD {bureau.donationAmount?.toLocaleString()}
                        </span>
                        <div className="flex items-center text-xs px-2 py-0.5 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-700">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {bureau.score} pts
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