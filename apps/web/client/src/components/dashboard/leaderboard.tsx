import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { ArrowUp, ArrowDown } from "lucide-react";

const LeaderboardList: React.FC = () => {
  const { data: topCollectors, isLoading } = useQuery({
    queryKey: ["/api/collectors/leaderboard/top"],
  });

  // Functions to calculate the random change percentages
  // In a real app, this would come from the API
  const getRandomChange = (): { value: number; isPositive: boolean } => {
    const isPositive = Math.random() > 0.2; // 80% chance of positive change
    const value = Math.floor(Math.random() * 12) + 1; // 1-12%
    return { value, isPositive };
  };

  return (
    <Card>
      <CardHeader className="p-4 border-b border-gray-200">
        <h2 className="font-semibold">Collector Leaderboard</h2>
        <p className="text-xs text-gray-500">Top 5 this week</p>
      </CardHeader>
      <CardContent className="p-4">
        {isLoading ? (
          <div className="py-4 text-center text-gray-500">Loading leaderboard...</div>
        ) : (
          <ul className="space-y-3">
            {topCollectors?.map((item: any, index: number) => {
              if (!item || !item.collector) return null;
              
              const change = getRandomChange();
              
              return (
                <li key={item.collector.id} className="flex items-center pb-3 border-b border-gray-100 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-blue-100 text-primary font-bold text-sm">
                    {index + 1}
                  </div>
                  <img 
                    src={item.collector.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.collector.user?.fullName || 'User')}&background=random`} 
                    className="h-8 w-8 rounded-full ml-3" 
                    alt={item.collector.user?.fullName || 'Collector'}
                  />
                  <div className="ml-3">
                    <p className="text-sm font-medium">{item.collector.user?.fullName}</p>
                    <p className="text-xs text-gray-500">
                      ${item.totalAmount?.toFixed(2)} ({item.donationCount} donations)
                    </p>
                  </div>
                  <div className="ml-auto">
                    <span className={`text-xs px-2 py-1 ${change.isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} rounded-full`}>
                      {change.isPositive ? '+' : '-'}{change.value}%
                    </span>
                  </div>
                </li>
              );
            })}
            
            {topCollectors?.length === 0 && (
              <div className="text-center py-4 text-gray-500">No collectors data available</div>
            )}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default LeaderboardList;
