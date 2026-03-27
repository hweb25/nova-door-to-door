import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
// import { useWebSocket } from "@/hooks/use-websocket";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { 
  Play, 
  Pause, 
  TrendingUp, 
  Clock, 
  Activity,
  DollarSign,
  Home,
  HandCoins,
  ThumbsDown
} from "lucide-react";

interface MetricData {
  value: number;
  delta: 'increase' | 'decrease' | 'neutral';
  percentage: number;
  chartData: { value: number }[];
}

interface RealTimeMetrics {
  doorsVisited: MetricData;
  donationsCollected: MetricData;
  totalAmount: MetricData;
  refusalRate: MetricData;
  lastUpdated: string;
}

const RealTimeMetrics: React.FC = () => {
  const { t } = useTranslation();
  const [monitoring, setMonitoring] = useState(true);
  const [updateCount, setUpdateCount] = useState(0);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  // const { isConnected, sendMessage } = useWebSocket();
  const isConnected = false;
  const sendMessage = () => {};

  // Initial data state with random starting values
  const [metrics, setMetrics] = useState<RealTimeMetrics>({
    doorsVisited: {
      value: 1255,
      delta: 'increase',
      percentage: 4.2,
      chartData: Array(12).fill(0).map(() => ({ value: Math.floor(Math.random() * 50) + 50 })),
    },
    donationsCollected: {
      value: 44,
      delta: 'increase',
      percentage: 2.8,
      chartData: Array(12).fill(0).map(() => ({ value: Math.floor(Math.random() * 10) + 1 })),
    },
    totalAmount: {
      value: 3542.75,
      delta: 'increase',
      percentage: 3.5,
      chartData: Array(12).fill(0).map(() => ({ value: Math.floor(Math.random() * 500) + 2500 })),
    },
    refusalRate: {
      value: 78.5,
      delta: 'decrease',
      percentage: 1.2,
      chartData: Array(12).fill(0).map(() => ({ value: Math.floor(Math.random() * 10) + 75 })),
    },
    lastUpdated: new Date().toLocaleTimeString()
  });

  // Subscribe to real-time data when component mounts
  useEffect(() => {
    if (isConnected) {
      sendMessage({ 
        type: 'subscribe', 
        payload: { 
          channel: 'metrics',
        } 
      });
    }

    return () => {
      if (isConnected) {
        sendMessage({ 
          type: 'unsubscribe', 
          payload: { 
            channels: ['metrics'],
          } 
        });
      }
    };
  }, [isConnected, sendMessage]);

  // Simulate real-time updates
  useEffect(() => {
    if (!monitoring) return;

    const interval = setInterval(() => {
      if (!monitoring) return;
      
      // Simulate a server message with updated metrics
      updateMetrics();
      setUpdateCount(prev => prev + 1);
      setLastUpdateTime(new Date());
    }, 3000);

    return () => clearInterval(interval);
  }, [monitoring]);

  const updateMetrics = () => {
    setMetrics(prevMetrics => {
      // Helper function to update a single metric
      const updateMetric = (metric: MetricData, volatility: number, minChange: number, isDecimal: boolean = false): MetricData => {
        // Generate a random change
        const change = (Math.random() * volatility * 2) - volatility;
        const absChange = Math.max(minChange, Math.abs(change));
        const finalChange = change < 0 ? -absChange : absChange;
        
        // Calculate new value
        let newValue = metric.value + finalChange;
        if (isDecimal) {
          newValue = Math.round(newValue * 100) / 100;
        } else {
          newValue = Math.max(0, Math.round(newValue));
        }
        
        // Update chart data by removing the first item and adding a new one at the end
        const newChartData = [...metric.chartData.slice(1), { value: isDecimal ? newValue : Math.round(newValue * 0.8 + Math.random() * newValue * 0.4) }];
        
        return {
          value: newValue,
          delta: finalChange > 0 ? 'increase' : finalChange < 0 ? 'decrease' : 'neutral',
          percentage: Math.abs(Math.round((finalChange / metric.value) * 1000) / 10), // Percentage change
          chartData: newChartData,
        };
      };

      return {
        doorsVisited: updateMetric(prevMetrics.doorsVisited, 20, 5),
        donationsCollected: updateMetric(prevMetrics.donationsCollected, 5, 1),
        totalAmount: updateMetric(prevMetrics.totalAmount, 100, 25, true),
        refusalRate: updateMetric(prevMetrics.refusalRate, 0.5, 0.1, true),
        lastUpdated: new Date().toLocaleTimeString()
      };
    });
  };

  const toggleMonitoring = () => {
    setMonitoring(!monitoring);
  };

  // Helper function to render the trend indicator
  const renderTrend = (delta: 'increase' | 'decrease' | 'neutral', percentage: number) => {
    if (delta === 'neutral') return null;
    
    const isUp = delta === 'increase';
    const color = isUp ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400';
    
    return (
      <div className={`flex items-center ml-2 text-xs ${color}`}>
        {isUp ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingUp className="h-3 w-3 mr-1 rotate-180" />}
        {percentage}%
      </div>
    );
  };

  return (
    <Card className="glass-card overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300">
      <CardHeader className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-white/90 to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/90">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400/20 to-blue-600/10 flex items-center justify-center mr-3">
              <Activity className="h-5 w-5 text-blue-500" />
            </div>
            <h2 className="text-lg font-semibold text-blue-600 dark:text-blue-400">
              Statistiques en Temps Réel
            </h2>
          </div>
          
          <Button 
            onClick={toggleMonitoring}
            variant={monitoring ? "destructive" : "default"}
            size="sm"
            className="flex items-center gap-1.5"
          >
            {monitoring ? (
              <>
                <Pause className="h-4 w-4" />
                {t("dashboard.stopLiveMonitoring")}
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {t("dashboard.startLiveMonitoring")}
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="mb-3 flex items-center">
          {isConnected ? (
            <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50">
              <span className="h-2 w-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
              {t("dashboard.monitoringCampaignsInRealTime")}
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400">
              {t("dashboard.disconnected")}
            </Badge>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Doors Visited */}
          <Card className="overflow-hidden shadow-sm hover:shadow transition-all duration-200 border-none bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
            <CardContent className="p-3">
              <div className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1 flex items-center">
                <Home className="h-3.5 w-3.5 mr-1.5 text-blue-500 dark:text-blue-400" />
                {t("dashboard.doorsVisited")}
              </div>
              <div className="flex items-center mb-1">
                <div className="text-2xl font-bold">{metrics.doorsVisited.value.toLocaleString()}</div>
                {renderTrend(metrics.doorsVisited.delta, metrics.doorsVisited.percentage)}
              </div>
              <div className="h-10 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.doorsVisited.chartData}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#3B82F6" 
                      strokeWidth={2} 
                      dot={false} 
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          {/* Donations Collected */}
          <Card className="overflow-hidden shadow-sm hover:shadow transition-all duration-200 border-none bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
            <CardContent className="p-3">
              <div className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1 flex items-center">
                <HandCoins className="h-3.5 w-3.5 mr-1.5 text-purple-500 dark:text-purple-400" />
                {t("dashboard.donationsCollected")}
              </div>
              <div className="flex items-center mb-1">
                <div className="text-2xl font-bold">{metrics.donationsCollected.value.toLocaleString()}</div>
                {renderTrend(metrics.donationsCollected.delta, metrics.donationsCollected.percentage)}
              </div>
              <div className="h-10 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.donationsCollected.chartData}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#8B5CF6" 
                      strokeWidth={2} 
                      dot={false} 
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          {/* Total Amount */}
          <Card className="overflow-hidden shadow-sm hover:shadow transition-all duration-200 border-none bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
            <CardContent className="p-3">
              <div className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1 flex items-center">
                <DollarSign className="h-3.5 w-3.5 mr-1.5 text-emerald-500 dark:text-emerald-400" />
                {t("dashboard.totalAmount")}
              </div>
              <div className="flex items-center mb-1">
                <div className="text-2xl font-bold">${metrics.totalAmount.value.toFixed(2)}</div>
                {renderTrend(metrics.totalAmount.delta, metrics.totalAmount.percentage)}
              </div>
              <div className="h-10 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.totalAmount.chartData}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#10B981" 
                      strokeWidth={2} 
                      dot={false} 
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          {/* Refusal Rate */}
          <Card className="overflow-hidden shadow-sm hover:shadow transition-all duration-200 border-none bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
            <CardContent className="p-3">
              <div className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1 flex items-center">
                <ThumbsDown className="h-3.5 w-3.5 mr-1.5 text-teal-500 dark:text-teal-400" />
                {t("dashboard.refusalRate")}
              </div>
              <div className="flex items-center mb-1">
                <div className="text-2xl font-bold">{metrics.refusalRate.value.toFixed(1)}%</div>
                {renderTrend(metrics.refusalRate.delta, metrics.refusalRate.percentage)}
              </div>
              <div className="h-10 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.refusalRate.chartData}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#14B8A6" 
                      strokeWidth={2} 
                      dot={false} 
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center">
          <Clock className="h-3 w-3 mr-1" />
          {t("dashboard.updatingEvery")} 3 {t("dashboard.seconds")}...
          {t("dashboard.lastEvent")}: {metrics.lastUpdated}
        </div>
      </CardContent>
    </Card>
  );
};

export default RealTimeMetrics;