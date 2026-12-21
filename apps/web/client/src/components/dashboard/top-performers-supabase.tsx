import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

const TopPerformersSupabase: React.FC = () => {
  const { t } = useTranslation();
  const [selectedTab, setSelectedTab] = useState("agents");

  // Fetch top collectors from Supabase leaderboard
  const { data: leaderboardData = [], isLoading } = useQuery({
    queryKey: ['/api/leaderboard'],
  });

  // Debug logging
  console.log("TopPerformers - Leaderboard data:", leaderboardData);
  console.log("TopPerformers - Is loading:", isLoading);
  console.log("TopPerformers - Data type:", typeof leaderboardData, Array.isArray(leaderboardData));
  
  if (leaderboardData && Array.isArray(leaderboardData) && leaderboardData.length > 0) {
    console.log("TopPerformers - First collector sample:", leaderboardData[0]);
  }

  // Transform Supabase data to TopPerformer format
  const transformedData: LeaderboardData = {
    topAgents: (Array.isArray(leaderboardData) ? leaderboardData : []).slice(0, 5).map((collector: any, index: number) => {
      console.log(`TopPerformers - Processing collector ${index}:`, collector);
      return {
        id: collector.id,
        name: collector.users?.full_name || collector.users?.username || 'Collecteur',
        score: Math.round(collector.rating * 20) || (95 - index * 3), // Convert rating to score
        image: collector.users?.profile_image,
        rank: getRankFromScore(collector.total_collected || 0),
        donationAmount: collector.total_collected || 0,
        donationCount: Math.floor((collector.total_collected || 0) / 25) // Estimate donations
      };
    }),
    topBureaus: [] // Not implemented yet
  };

  console.log("TopPerformers - Transformed data:", transformedData);

  function getRankFromScore(totalCollected: number): string {
    if (totalCollected >= 5000) return "Business Owner";
    if (totalCollected >= 3000) return "Assistant Manager";
    if (totalCollected >= 1000) return "Team Leader";
    return "Representative";
  }

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-sm text-muted-foreground">Chargement des performants...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="agents" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Top Agents
          </TabsTrigger>
          <TabsTrigger value="bureaus" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Top Bureaux
          </TabsTrigger>
        </TabsList>

        <TabsContent value="agents" className="mt-4">
          <div className="space-y-3">
            {transformedData.topAgents.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-8">
                {isLoading ? "Chargement..." : "Aucun agent trouvé"}
                <div className="text-xs mt-2">
                  Debug: {JSON.stringify({
                    hasData: !!leaderboardData,
                    dataLength: Array.isArray(leaderboardData) ? leaderboardData.length : 0,
                    isLoading
                  })}
                </div>
              </div>
            ) : (
              transformedData.topAgents.map((agent, index) => (
                <TopPerformerCard 
                  key={agent.id} 
                  performer={agent} 
                  rank={index + 1}
                  type="agent"
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="bureaus" className="mt-4">
          <div className="text-center text-sm text-muted-foreground py-8">
            Données des bureaux non disponibles
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// TopPerformerCard component
interface TopPerformerCardProps {
  performer: TopPerformer;
  rank: number;
  type: "agent" | "bureau";
}

const TopPerformerCard: React.FC<TopPerformerCardProps> = ({ performer, rank, type }) => {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <Trophy className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white";
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500 text-white";
      case 3:
        return "bg-gradient-to-r from-amber-400 to-amber-600 text-white";
      default:
        return "bg-gray-100 text-gray-600 dark:bg-white/70 dark:text-[#6E6E6E]";
    }
  };

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${getRankBadgeColor(rank)}`}>
          {rank <= 3 ? getRankIcon(rank) : rank}
        </div>
        
        {type === "agent" && (
          <Avatar className="h-10 w-10">
            <AvatarImage src={performer.image} alt={performer.name} />
            <AvatarFallback>
              {performer.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>
        )}
        
        <div>
          <div className="font-medium text-sm">{performer.name}</div>
          {performer.rank && (
            <div className="text-xs text-muted-foreground">{performer.rank}</div>
          )}
          {performer.bureau && (
            <div className="text-xs text-muted-foreground">{performer.bureau}</div>
          )}
        </div>
      </div>
      
      <div className="text-right">
        <div className="font-bold text-lg text-primary">
          ${(performer.donationAmount || 0).toLocaleString()}
        </div>
        <div className="text-xs text-muted-foreground">
          {performer.donationCount || 0} donations
        </div>
        <div className="flex items-center gap-1 mt-1">
          <Star className="h-3 w-3 text-yellow-500 fill-current" />
          <span className="text-xs font-medium">{performer.score}/100</span>
        </div>
      </div>
    </div>
  );
};

export default TopPerformersSupabase;