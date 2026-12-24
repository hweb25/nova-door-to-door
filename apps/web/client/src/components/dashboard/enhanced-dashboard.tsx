import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Progress } from '@/components/ui/progress';
import { 
  CircleDollarSign, 
  Users, 
  TrendingUp, 
  Clock, 
  Calendar, 
  Map, 
  BarChart3,
  FileText,
  CheckCircle,
  AlertCircle,
  Activity,
  Bell,
  Wallet,
  BookOpen,
  Zap,
  UserPlus,
  Building,
  CircleCheck,
  AlertTriangle,
  MapPin,
  Percent
} from 'lucide-react';
import { Link } from 'wouter';
import { Separator } from '@/components/ui/separator';
import { CollectorRankBadge } from '@/components/collectors/collector-rank-badge';
import MapPreview from '@/components/dashboard/map-preview';
import { Badge } from '@/components/ui/badge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface DashboardProps {
  userId?: number;
  userRole?: string;
}

const EnhancedDashboard: React.FC<DashboardProps> = ({ 
  userId, 
  userRole = 'admin' 
}) => {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('week');

  // Fetch dashboard summary data
  const { data: summaryData, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['/api/dashboard/summary'],
  });

  // Fetch recent donations
  const { data: recentDonations = [], isLoading: isLoadingDonations } = useQuery({
    queryKey: ['/api/donations', { limit: 5 }],
  });

  // Fetch top collectors
  const { data: topCollectors = [], isLoading: isLoadingCollectors } = useQuery({
    queryKey: ['/api/leaderboard'],
  });

  // Format currency values
  const formatCurrency = (amount: string | number) => {
    if (!amount) return 'CAD 0';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Format date values
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  // Format time values
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-CA', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Stats Cards
  const DashboardStatsCard = ({ 
    title, 
    value, 
    icon, 
    trend,
    trendValue,
    trendColor,
    subValue,
    subLabel
  }: { 
    title: string; 
    value: string | number; 
    icon: React.ReactNode;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string | number;
    trendColor?: string;
    subValue?: string | number;
    subLabel?: string;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h2 className="text-3xl font-bold mt-2">{value}</h2>
            {subValue && (
              <p className="text-sm text-muted-foreground mt-1">
                {subValue} {subLabel}
              </p>
            )}
          </div>
          <div className="bg-primary/10 p-3 rounded-full">
            {icon}
          </div>
        </div>
        {trend && trendValue && (
          <div className="mt-4 flex items-center">
            <div 
              className={cn(
                "flex items-center text-sm",
                trend === 'up' && (trendColor || 'text-green-600'),
                trend === 'down' && (trendColor || 'text-red-600'),
                trend === 'neutral' && (trendColor || 'text-muted-foreground')
              )}
            >
              {trend === 'up' && <TrendingUp className="h-3 w-3 mr-1" />}
              {trend === 'down' && <TrendingUp className="h-3 w-3 mr-1 transform rotate-180" />}
              {trend === 'up' && `+${trendValue}%`}
              {trend === 'down' && `-${trendValue}%`}
              {trend === 'neutral' && `${trendValue}%`}
            </div>
            <span className="text-sm text-muted-foreground ml-1">depuis la période précédente</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  // Get dynamic chart data from server
  const getDonationChartData = () => {
    const periods = timeRange === 'day' ? 24 : 
                   timeRange === 'week' ? 7 : 
                   timeRange === 'month' ? 30 : 12;
    
    // This would ideally come from your API
    return Array.from({ length: periods }, (_, i) => {
      const date = new Date();
      if (timeRange === 'day') {
        date.setHours(date.getHours() - (periods - i - 1));
        return {
          name: `${date.getHours()}h`,
          donations: Math.floor(Math.random() * 2000) + 500,
          collectors: Math.floor(Math.random() * 10) + 2,
        };
      } else if (timeRange === 'week') {
        date.setDate(date.getDate() - (periods - i - 1));
        return {
          name: new Intl.DateTimeFormat('fr-CA', { weekday: 'short' }).format(date),
          donations: Math.floor(Math.random() * 10000) + 2000,
          collectors: Math.floor(Math.random() * 20) + 5,
        };
      } else if (timeRange === 'month') {
        date.setDate(date.getDate() - (periods - i - 1));
        return {
          name: `${date.getDate()}`,
          donations: Math.floor(Math.random() * 20000) + 5000,
          collectors: Math.floor(Math.random() * 30) + 8,
        };
      } else {
        date.setMonth(date.getMonth() - (periods - i - 1));
        return {
          name: new Intl.DateTimeFormat('fr-CA', { month: 'short' }).format(date),
          donations: Math.floor(Math.random() * 100000) + 20000,
          collectors: Math.floor(Math.random() * 40) + 10,
        };
      }
    });
  };

  // Get regional data for map overlay
  const getRegionalData = () => {
    return [
      { name: 'Montréal', value: 35, color: '#1e40af' },
      { name: 'Québec', value: 20, color: '#3b82f6' },
      { name: 'Sherbrooke', value: 15, color: '#60a5fa' },
      { name: 'Trois-Rivières', value: 10, color: '#93c5fd' },
      { name: 'Gatineau', value: 12, color: '#bfdbfe' },
      { name: 'Autres', value: 8, color: '#dbeafe' },
    ];
  };

  // Loading state
  if (isLoadingSummary) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tableau de bord Association Khouna</h2>
          <p className="text-muted-foreground mt-1">
            Bienvenue sur la plateforme de gestion des collecteurs et des dons
          </p>
        </div>
        <div className="hidden md:flex space-x-2">
          <Button>
            <FileText className="mr-2 h-4 w-4" />
            Rapport
          </Button>
          <Button variant="outline">
            <Calendar className="mr-2 h-4 w-4" />
            {new Date().toLocaleDateString('fr-CA')}
          </Button>
        </div>
      </div>

      {/* Alert section for immediate attention */}
      {summaryData?.alerts && summaryData.alerts.length > 0 && (
        <Alert variant="destructive" className="border-red-600 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Attention requise</AlertTitle>
          <AlertDescription>
            {summaryData.alerts[0].message} - <a href={summaryData.alerts[0].link} className="font-medium">Voir plus</a>
          </AlertDescription>
        </Alert>
      )}

      {/* Announcements */}
      {summaryData?.announcements && summaryData.announcements.length > 0 && (
        <Alert className="border-blue-600 bg-blue-50">
          <Announcement className="h-4 w-4" />
          <AlertTitle>Annonce importante</AlertTitle>
          <AlertDescription>
            {summaryData.announcements[0].message} - <a href={summaryData.announcements[0].link} className="font-medium">En savoir plus</a>
          </AlertDescription>
        </Alert>
      )}

      {/* Main stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white shadow-sm border overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col">
              <h3 className="text-sm font-medium text-gray-500">Total des dons aujourd'hui</h3>
              <p className="text-3xl font-bold mt-2">CAD 4,850.75</p>
              <div className="flex items-center mt-2 text-green-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span>12% par rapport à hier</span>
              </div>
            </div>
            <div className="absolute top-4 right-4 bg-blue-100 rounded-xl p-3">
              <CircleDollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>
        
        <Card className="bg-white shadow-sm border overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col">
              <h3 className="text-sm font-medium text-gray-500">Total hebdomadaire</h3>
              <p className="text-3xl font-bold mt-2">CAD 28,670.50</p>
              <div className="flex items-center mt-2 text-green-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span>8% par rapport à la semaine dernière</span>
              </div>
            </div>
            <div className="absolute top-4 right-4 bg-green-100 rounded-xl p-3">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>
        
        <Card className="bg-white shadow-sm border overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col">
              <h3 className="text-sm font-medium text-gray-500">Agents actifs</h3>
              <p className="text-3xl font-bold mt-2">33</p>
              <div className="flex items-center mt-2 text-red-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1 transform rotate-180" />
                <span>2 de moins qu'hier</span>
              </div>
            </div>
            <div className="absolute top-4 right-4 bg-yellow-100 rounded-xl p-3">
              <Users className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </Card>
        
        <Card className="bg-white shadow-sm border overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col">
              <h3 className="text-sm font-medium text-gray-500">Taux de conversion</h3>
              <p className="text-3xl font-bold mt-2">76%</p>
              <div className="flex items-center mt-2 text-green-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span>5% par rapport à la semaine dernière</span>
              </div>
            </div>
            <div className="absolute top-4 right-4 bg-purple-100 rounded-xl p-3">
              <Percent className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Formation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              24
            </div>
            <div className="text-xs text-muted-foreground mt-1 flex items-center">
              <BookOpen className="h-3 w-3 mr-1" />
              Formations actives en cours
            </div>
            <div className="mt-2 flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Taux de complétion</span>
              <span className="font-medium">68%</span>
            </div>
            <Progress value={68} className="h-1.5 mt-1" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Performances
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              87%
            </div>
            <div className="text-xs text-muted-foreground mt-1 flex items-center">
              <Zap className="h-3 w-3 mr-1" />
              Score de performance moyen
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1 text-xs">
              <div className="bg-green-50 p-1.5 rounded text-center">
                <div className="font-medium">22</div>
                <div className="text-muted-foreground">Élevé</div>
              </div>
              <div className="bg-blue-50 p-1.5 rounded text-center">
                <div className="font-medium">19</div>
                <div className="text-muted-foreground">Normal</div>
              </div>
              <div className="bg-amber-50 p-1.5 rounded text-center">
                <div className="font-medium">7</div>
                <div className="text-muted-foreground">Faible</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Recrutement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              34
            </div>
            <div className="text-xs text-muted-foreground mt-1 flex items-center">
              <UserPlus className="h-3 w-3 mr-1" />
              Nouveaux candidats ce mois
            </div>
            <div className="mt-2 flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Taux d'acceptation</span>
              <span className="font-medium">42%</span>
            </div>
            <Progress value={42} className="h-1.5 mt-1" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Organisations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              18
            </div>
            <div className="text-xs text-muted-foreground mt-1 flex items-center">
              <Building className="h-3 w-3 mr-1" />
              Organisations partenaires actives
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <div>
                <span className="font-medium">76%</span>
                <span className="text-xs text-muted-foreground ml-1">objectif</span>
              </div>
              <div className="text-xs text-green-600 flex items-center">
                <CheckCircle className="h-3 w-3 mr-1" />
                4 objectifs atteints
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main dashboard content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Aperçu des dons</CardTitle>
              <div className="flex bg-muted rounded-md overflow-hidden">
                <Button 
                  variant={timeRange === 'day' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setTimeRange('day')}
                  className="rounded-none text-xs h-8"
                >
                  Jour
                </Button>
                <Button 
                  variant={timeRange === 'week' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setTimeRange('week')}
                  className="rounded-none text-xs h-8"
                >
                  Semaine
                </Button>
                <Button 
                  variant={timeRange === 'month' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setTimeRange('month')}
                  className="rounded-none text-xs h-8"
                >
                  Mois
                </Button>
                <Button 
                  variant={timeRange === 'year' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setTimeRange('year')}
                  className="rounded-none text-xs h-8"
                >
                  Année
                </Button>
              </div>
            </div>
            <CardDescription>
              Montant total des dons et nombre de collecteurs actifs
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={getDonationChartData()}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorDonations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="donations" 
                  stroke="#8884d8" 
                  fillOpacity={1} 
                  fill="url(#colorDonations)" 
                  name="Dons ($)"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="collectors" 
                  stroke="#ff7300" 
                  name="Collecteurs actifs"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
          <CardFooter className="flex justify-between text-xs text-muted-foreground">
            <div>Total des dons: CAD 1,248,500.00</div>
            <div>Mise à jour: {new Date().toLocaleTimeString()}</div>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Meilleurs collecteurs</CardTitle>
            <CardDescription>
              Top 5 des collecteurs basé sur le montant collecté
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingCollectors ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : (
              <div className="space-y-4">
                {topCollectors.map((collector: any, index: number) => (
                  <div key={collector.collector.id} className="flex items-center">
                    <div className={cn(
                      "flex-shrink-0 rounded-full flex items-center justify-center w-8 h-8 font-bold mr-3 text-white",
                      index === 0 && "bg-yellow-400",
                      index === 1 && "bg-gray-400",
                      index === 2 && "bg-amber-700",
                      index > 2 && "bg-muted text-foreground"
                    )}>
                      {index + 1}
                    </div>
                    <div className="flex flex-1 justify-between items-center">
                      <div className="flex items-center">
                        <Avatar className="h-9 w-9 mr-2">
                          <AvatarImage 
                            src={collector.collector.user?.profileImage || ''} 
                            alt={collector.collector.user?.fullName} 
                          />
                          <AvatarFallback className="text-xs">
                            {(collector.collector.user?.fullName || '').split(' ').map((n: string) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium line-clamp-1">
                            {collector.collector.user?.fullName}
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Badge variant="outline" className="text-[10px] h-4">
                              {collector.collector.currentRankName}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="font-semibold text-right">
                        {formatCurrency(collector.amount)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" className="w-full">
              <Users className="mr-2 h-4 w-4" />
              Voir tous les collecteurs
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Répartition géographique</CardTitle>
            <CardDescription>
              Activité et dons par région
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[300px] lg:h-[400px]">
            <div className="grid grid-cols-1 lg:grid-cols-3 h-full">
              <div className="p-4 space-y-4 border-r">
                <h4 className="font-medium text-sm">Distribution par région</h4>
                {getRegionalData().map((region, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{region.name}</span>
                      <span className="font-medium">{region.value}%</span>
                    </div>
                    <Progress 
                      value={region.value} 
                      className="h-1.5"
                      indicatorClassName={`bg-[${region.color}]`}
                    />
                  </div>
                ))}
                
                <div className="pt-4 mt-6 border-t">
                  <h4 className="font-medium text-sm mb-4">Tendances régionales</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Région en croissance</span>
                      <span className="font-medium">Sherbrooke +12%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Région en déclin</span>
                      <span className="font-medium">Gatineau -5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Potentiel inexploité</span>
                      <span className="font-medium">Laval 15k$</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="lg:col-span-2 min-h-[300px]">
                <MapPreview />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" className="w-full">
              <Map className="mr-2 h-4 w-4" />
              Voir la carte complète
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dernières activités</CardTitle>
            <CardDescription>
              Transactions et événements récents
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[400px] overflow-auto">
            <div className="space-y-4">
              {isLoadingDonations ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : (
                recentDonations.map((donation: any) => (
                  <div key={donation.id} className="flex items-start pb-4 border-b last:border-none last:pb-0">
                    <div className={cn(
                      "flex-shrink-0 rounded-full flex items-center justify-center w-8 h-8 mr-3",
                      donation.status === 'completed' && "bg-green-100 text-green-600",
                      donation.status === 'pending' && "bg-amber-100 text-amber-600",
                      donation.status === 'failed' && "bg-red-100 text-red-600"
                    )}>
                      {donation.status === 'completed' && <CheckCircle className="h-4 w-4" />}
                      {donation.status === 'pending' && <Clock className="h-4 w-4" />}
                      {donation.status === 'failed' && <AlertCircle className="h-4 w-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div className="font-medium">{donation.donorName}</div>
                        <div className="font-semibold">{formatCurrency(donation.amount)}</div>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatDate(donation.createdAt)} {formatTime(donation.createdAt)}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {donation.city || 'Ville inconnue'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" className="w-full">
              <FileText className="mr-2 h-4 w-4" />
              Voir toutes les transactions
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Répartition des dons</CardTitle>
            <CardDescription>
              Distribution par type de paiement et statut
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <div className="grid grid-cols-2 h-full">
              <div>
                <h4 className="text-sm font-medium text-center mb-4">Par méthode</h4>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Carte', value: 60, color: '#8884d8' },
                        { name: 'Comptant', value: 25, color: '#82ca9d' },
                        { name: 'Virement', value: 10, color: '#ffc658' },
                        { name: 'Autre', value: 5, color: '#ff8042' },
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {[
                        { name: 'Carte', value: 60, color: '#8884d8' },
                        { name: 'Comptant', value: 25, color: '#82ca9d' },
                        { name: 'Virement', value: 10, color: '#ffc658' },
                        { name: 'Autre', value: 5, color: '#ff8042' },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h4 className="text-sm font-medium text-center mb-4">Par statut</h4>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart
                    data={[
                      { name: 'Complété', value: 75, color: '#4ade80' },
                      { name: 'En cours', value: 15, color: '#facc15' },
                      { name: 'Échoué', value: 10, color: '#f87171' },
                    ]}
                    margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {[
                        { name: 'Complété', value: 75, color: '#4ade80' },
                        { name: 'En cours', value: 15, color: '#facc15' },
                        { name: 'Échoué', value: 10, color: '#f87171' },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <Tabs defaultValue="notifications">
            <CardHeader className="pb-0">
              <div className="flex justify-between items-center">
                <CardTitle>Mises à jour du système</CardTitle>
                <TabsList>
                  <TabsTrigger value="notifications">
                    <Bell className="h-4 w-4 mr-1" />
                    Notifications
                  </TabsTrigger>
                  <TabsTrigger value="tasks">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Tâches
                  </TabsTrigger>
                </TabsList>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <TabsContent value="notifications" className="m-0">
                <div className="space-y-4 max-h-[300px] overflow-auto">
                  {summaryData?.notifications?.map((notification: any, index: number) => (
                    <div key={index} className="flex gap-3 pb-3 border-b last:border-none last:pb-0">
                      <div className={cn(
                        "flex-shrink-0 rounded-full flex items-center justify-center w-8 h-8",
                        notification.type === 'info' && "bg-blue-100 text-blue-600",
                        notification.type === 'success' && "bg-green-100 text-green-600",
                        notification.type === 'warning' && "bg-amber-100 text-amber-600",
                        notification.type === 'error' && "bg-red-100 text-red-600"
                      )}>
                        {notification.type === 'info' && <Bell className="h-4 w-4" />}
                        {notification.type === 'success' && <CheckCircle className="h-4 w-4" />}
                        {notification.type === 'warning' && <AlertCircle className="h-4 w-4" />}
                        {notification.type === 'error' && <AlertCircle className="h-4 w-4" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{notification.title}</p>
                        <p className="text-sm text-muted-foreground">{notification.message}</p>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatDate(notification.createdAt)} {formatTime(notification.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="tasks" className="m-0">
                <div className="space-y-4 max-h-[300px] overflow-auto">
                  {summaryData?.tasks?.map((task: any, index: number) => (
                    <div key={index} className="flex gap-3 pb-3 border-b last:border-none last:pb-0">
                      <div className={cn(
                        "flex-shrink-0 rounded-full flex items-center justify-center w-8 h-8",
                        task.priority === 'high' && "bg-red-100 text-red-600",
                        task.priority === 'medium' && "bg-amber-100 text-amber-600",
                        task.priority === 'low' && "bg-blue-100 text-blue-600",
                        task.completed && "bg-green-100 text-green-600"
                      )}>
                        {task.completed ? (
                          <CircleCheck className="h-4 w-4" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center">
                          <p className={cn(
                            "font-medium",
                            task.completed && "line-through text-muted-foreground"
                          )}>
                            {task.title}
                          </p>
                          {task.priority === 'high' && (
                            <Badge variant="destructive" className="ml-2">Urgent</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{task.description}</p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                          <span className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Échéance: {formatDate(task.dueDate)}
                          </span>
                          {task.assignedTo && (
                            <span>Assigné à: {task.assignedTo}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </CardContent>
            <CardFooter>
              <div className="w-full flex justify-between">
                <Button variant="outline" size="sm">
                  <Bell className="mr-2 h-4 w-4" />
                  Voir tous
                </Button>
                <Button size="sm">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Marquer tout comme lu
                </Button>
              </div>
            </CardFooter>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

// Add missing icon
const Announcement = (props: any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);

export default EnhancedDashboard;