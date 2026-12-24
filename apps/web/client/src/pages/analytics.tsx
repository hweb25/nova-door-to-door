import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Layout from "@/components/layout";
import { AreaChart, BarChart, PieChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Area, Bar, Pie, Cell } from "recharts";
import { 
  BarChart2, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  Users, 
  CreditCard, 
  MapPin, 
  Calendar, 
  DollarSign,
  Activity,
  Award,
  ArrowUp,
  ArrowDown,
  Download
} from "lucide-react";

// Custom types for our analytics data
interface AnalyticsSummary {
  donationsTotal: number;
  donationsTrend: number;
  activeAgents: number;
  activeAgentsTrend: number;
  conversionRate: number;
  conversionRateTrend: number;
  averageDonation: number;
  averageDonationTrend: number;
  totalExpenses: number;
  donationsCount: number;
  chargesCount: number;
}

// Theme colors
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function AnalyticsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isExporting, setIsExporting] = useState(false);

  // Fetch summary data
  const { data: summaryData, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['/api/analytics/summary'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/analytics/summary');
      const responseData = response.json ? await response.json() : response;
      return {
        donationsTotal: responseData?.donationsTotal || 0,
        donationsTrend: responseData?.donationsTrend || 0,
        activeAgents: responseData?.activeAgents || 0,
        activeAgentsTrend: responseData?.activeAgentsTrend || 0,
        conversionRate: responseData?.conversionRate || 0,
        conversionRateTrend: responseData?.conversionRateTrend || 0,
        averageDonation: responseData?.averageDonation || 0,
        averageDonationTrend: responseData?.averageDonationTrend || 0,
        totalExpenses: responseData?.totalExpenses || 0,
        donationsCount: responseData?.donationsCount || 0,
        chargesCount: responseData?.chargesCount || 0
      } as AnalyticsSummary;
    }
  });

  // Fetch donations by time data
  const { data: donationsByTime = [], isLoading: isLoadingDonationsByTime } = useQuery({
    queryKey: ['/api/analytics/donations-by-time'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/analytics/donations-by-time');
      const responseData = response.json ? await response.json() : response;
      return Array.isArray(responseData) ? responseData : [];
    }
  });

  // Fetch donations by bureau data
  const { data: donationsByBureau = [], isLoading: isLoadingDonationsByBureau } = useQuery({
    queryKey: ['/api/analytics/donations-by-bureau'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/analytics/donations-by-bureau');
      const responseData = response.json ? await response.json() : response;
      return Array.isArray(responseData) ? responseData : [];
    }
  });

  // Fetch expenses by type data
  const { data: expensesByType = [], isLoading: isLoadingExpensesByType } = useQuery({
    queryKey: ['/api/analytics/expenses-by-type'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/analytics/expenses-by-type');
      const responseData = response.json ? await response.json() : response;
      return Array.isArray(responseData) ? responseData : [];
    }
  });

  // Fetch collector performance data
  const { data: collectorPerformance = [], isLoading: isLoadingCollectorPerformance } = useQuery({
    queryKey: ['/api/analytics/collector-performance'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/analytics/collector-performance');
      const responseData = response.json ? await response.json() : response;
      return Array.isArray(responseData) ? responseData : [];
    }
  });

  const isLoading = isLoadingSummary || isLoadingDonationsByTime || isLoadingDonationsByBureau || isLoadingExpensesByType || isLoadingCollectorPerformance;

  // Export PDF function with logo and charts
  const exportToPDF = async () => {
    try {
      setIsExporting(true);
      
      // Import required libraries
      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;
      
      // Create new PDF document
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Add logo from header
      try {
        const logoElement = document.querySelector('img[alt="Association Khouna"]') as HTMLImageElement;
        if (logoElement) {
          const logoCanvas = await html2canvas(logoElement, {
            backgroundColor: null,
            scale: 2,
            useCORS: true
          });
          const logoImgData = logoCanvas.toDataURL('image/png');
          doc.addImage(logoImgData, 'PNG', 20, 15, 40, 20);
        }
      } catch (logoError) {
        console.log('Logo capture error, continuing without logo');
      }
      
      // Title and header - clean header with only logo and title
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('RAPPORT D\'ANALYTIQUES', pageWidth / 2, 25, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, 32, { align: 'center' });
      
      // Add line separator
      doc.setLineWidth(0.5);
      doc.line(20, 40, pageWidth - 20, 40);
      
      let yPosition = 50;
      
      // Summary section with adjusted colored background
      doc.setFillColor(240, 248, 255);
      doc.rect(15, yPosition - 5, pageWidth - 30, 30, 'F');
      
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 51, 102);
      doc.text('RÉSUMÉ EXÉCUTIF', 20, yPosition + 5);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      yPosition += 15;
      
      if (summaryData) {
        const summaryItems = [
          `Total des donations: ${formatCurrency(summaryData.donationsTotal)}`,
          `Agents actifs: ${summaryData.activeAgents}`,
          `Don moyen: ${formatCurrency(summaryData.averageDonation)}`,
          `Total des dépenses: ${formatCurrency(summaryData.totalExpenses)}`,
          `Taux de conversion: ${summaryData.conversionRate}%`
        ];
        
        summaryItems.forEach((item, index) => {
          doc.text(`• ${item}`, 25, yPosition + (index * 4));
        });
        yPosition += 30;
      }
      
      // Import autoTable for professional tables
      const autoTable = (await import('jspdf-autotable')).default;
      
      // Add statistics tables instead of charts
      
      // 1. Donations by Bureau Table
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 51, 102);
      doc.text('DONATIONS PAR BUREAU', 20, yPosition);
      yPosition += 10;
      
      if (donationsByBureau && donationsByBureau.length > 0) {
        const donationsTableData = donationsByBureau.map((bureau: any) => [
          bureau.bureau.toUpperCase(),
          formatCurrency(bureau.amount),
          bureau.count.toString(),
          `${((bureau.amount / (summaryData?.donationsTotal || 1)) * 100).toFixed(1)}%`
        ]);
        
        autoTable(doc, {
          startY: yPosition,
          head: [['Bureau', 'Montant', 'Nombre', 'Pourcentage']],
          body: donationsTableData,
          margin: { left: 20 },
          styles: { fontSize: 10, cellPadding: 3 },
          headStyles: { fillColor: [0, 51, 102], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 245, 245] }
        });
        yPosition = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('Aucune donnée de donations par bureau disponible', 25, yPosition);
        yPosition += 15;
      }
      
      // 2. Donations by Time Table
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 51, 102);
      doc.text('ÉVOLUTION TEMPORELLE DES DONATIONS', 20, yPosition);
      yPosition += 10;
      
      if (donationsByTime && donationsByTime.length > 0) {
        const sortedByTime = [...donationsByTime].sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
        const timeTableData = sortedByTime.map((day: any) => [
          new Date(day.date).toLocaleDateString('fr-FR'),
          formatCurrency(day.amount),
          day.count.toString(),
          formatCurrency(day.amount / day.count)
        ]);
        
        autoTable(doc, {
          startY: yPosition,
          head: [['Date', 'Montant Total', 'Nombre', 'Montant Moyen']],
          body: timeTableData,
          margin: { left: 20 },
          styles: { fontSize: 10, cellPadding: 3 },
          headStyles: { fillColor: [0, 51, 102], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 245, 245] }
        });
        yPosition = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('Aucune donnée temporelle disponible', 25, yPosition);
        yPosition += 15;
      }
      
      // Check if we need a new page
      if (yPosition > 220) {
        doc.addPage();
        yPosition = 20;
      }
      
      // 3. Expenses by Type Table
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 51, 102);
      doc.text('DÉPENSES PAR CATÉGORIE', 20, yPosition);
      yPosition += 10;
      
      if (expensesByType && expensesByType.length > 0) {
        const sortedExpenses = [...expensesByType].sort((a: any, b: any) => b.amount - a.amount);
        const totalExpenses = sortedExpenses.reduce((sum: number, expense: any) => sum + expense.amount, 0);
        const expensesTableData = sortedExpenses.map((expense: any) => [
          expense.type.charAt(0).toUpperCase() + expense.type.slice(1),
          formatCurrency(expense.amount),
          `${((expense.amount / totalExpenses) * 100).toFixed(1)}%`
        ]);
        
        // Add total row
        expensesTableData.push(['TOTAL', formatCurrency(totalExpenses), '100.0%']);
        
        autoTable(doc, {
          startY: yPosition,
          head: [['Type de Dépense', 'Montant', 'Pourcentage']],
          body: expensesTableData,
          margin: { left: 20 },
          styles: { fontSize: 10, cellPadding: 3 },
          headStyles: { fillColor: [0, 51, 102], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 245, 245] },
          didParseCell: function(data: any) {
            if (data.row.index === expensesTableData.length - 1) {
              data.cell.styles.fontStyle = 'bold';
              data.cell.styles.fillColor = [220, 220, 220];
            }
          }
        });
        yPosition = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('Aucune donnée de dépenses disponible', 25, yPosition);
        yPosition += 15;
      }
      
      // 4. Top Collectors Performance Table
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 51, 102);
      doc.text('TOP 10 COLLECTEURS PAR PERFORMANCE', 20, yPosition);
      yPosition += 10;
      
      if (collectorPerformance && collectorPerformance.length > 0) {
        const collectorsTableData = collectorPerformance.map((collector: any, index: number) => [
          `#${index + 1}`,
          collector.collectorName,
          formatCurrency(collector.amount),
          collector.donations.toString()
        ]);
        
        autoTable(doc, {
          startY: yPosition,
          head: [['Rang', 'Nom du Collecteur', 'Montant Total', 'Donations']],
          body: collectorsTableData,
          margin: { left: 20 },
          styles: { fontSize: 9, cellPadding: 3 },
          headStyles: { fillColor: [0, 51, 102], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 245, 245] },
          columnStyles: {
            0: { cellWidth: 20, halign: 'center' },
            1: { cellWidth: 80 },
            2: { cellWidth: 40, halign: 'right' },
            3: { cellWidth: 30, halign: 'center' }
          },
          didParseCell: function(data: any) {
            // Highlight top 3 performers
            if (data.row.index < 3 && data.section === 'body') {
              data.cell.styles.fillColor = [255, 248, 220]; // Light gold
              data.cell.styles.fontStyle = 'bold';
            }
          }
        });
        yPosition = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('Aucune donnée de performance des collecteurs disponible', 25, yPosition);
        yPosition += 15;
      }
      
      // Check if we need a new page for summary
      if (yPosition > 200) {
        doc.addPage();
        yPosition = 20;
      }
      
      // 5. Performance Summary Table
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 51, 102);
      doc.text('RÉSUMÉ DE PERFORMANCE GLOBALE', 20, yPosition);
      yPosition += 10;
      
      if (summaryData) {
        const performanceData = [
          ['Total des donations', formatCurrency(summaryData.donationsTotal)],
          ['Agents actifs', summaryData.activeAgents.toString()],
          ['Don moyen', formatCurrency(summaryData.averageDonation)],
          ['Total des dépenses', formatCurrency(summaryData.totalExpenses)],
          ['Taux de conversion', `${summaryData.conversionRate}%`],
          ['Bénéfice net', formatCurrency(summaryData.donationsTotal - summaryData.totalExpenses)]
        ];
        
        autoTable(doc, {
          startY: yPosition,
          head: [['Indicateur', 'Valeur']],
          body: performanceData,
          margin: { left: 20 },
          styles: { fontSize: 10, cellPadding: 4 },
          headStyles: { fillColor: [0, 51, 102], textColor: 255 },
          alternateRowStyles: { fillColor: [245, 245, 245] },
          columnStyles: {
            0: { cellWidth: 80 },
            1: { cellWidth: 60, halign: 'right' }
          }
        });
        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }
      
      // Footer with branding
      const footerY = doc.internal.pageSize.getHeight() - 15;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(128, 128, 128);
      doc.text('Ce rapport a été généré automatiquement par le système Association Khouna', pageWidth / 2, footerY, { align: 'center' });
      
      // Page numbers
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} / ${pageCount}`, pageWidth - 20, footerY, { align: 'right' });
      }
      
      // Save the PDF
      doc.save(`rapport-analytiques-azirm-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: "Succès",
        description: "Le rapport PDF avec graphiques a été téléchargé avec succès",
      });
    } catch (error) {
      console.error('Export PDF error:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de l'export du rapport PDF",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}%`;
  };

  return (
    <Layout>
      <div className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Analytiques</h2>
          <Button 
            variant="outline" 
            className="gap-2" 
            onClick={exportToPDF}
            disabled={isExporting || isLoading}
          >
            <Download className="h-4 w-4" />
            {isExporting ? "Génération en cours..." : "Exporter le rapport PDF"}
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="expenses">Dépenses</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total des donations</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(summaryData?.donationsTotal || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className={summaryData?.donationsTrend && summaryData.donationsTrend >= 0 ? "text-green-600" : "text-red-600"}>
                      {summaryData?.donationsTrend ? formatPercent(summaryData.donationsTrend) : "0%"}
                    </span>
                    {" "}par rapport à la semaine passée
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Agents actifs</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{summaryData?.activeAgents || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    Collecteurs actuellement actifs
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taux de conversion</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{summaryData?.conversionRate?.toFixed(1) || 0}%</div>
                  <p className="text-xs text-muted-foreground">
                    Visites convertites en donations
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Don moyen</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(summaryData?.averageDonation || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className={summaryData?.averageDonationTrend && summaryData.averageDonationTrend >= 0 ? "text-green-600" : "text-red-600"}>
                      {summaryData?.averageDonationTrend ? formatPercent(summaryData.averageDonationTrend) : "0%"}
                    </span>
                    {" "}par rapport à la semaine passée
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Donations Over Time Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Évolution des donations</CardTitle>
                <CardDescription>Montant des donations par jour</CardDescription>
              </CardHeader>
              <CardContent>
                <div data-chart="donations-time-chart">
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={donationsByTime}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      <Area type="monotone" dataKey="amount" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="donations" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Donations by Bureau */}
              <Card>
                <CardHeader>
                  <CardTitle>Donations par bureau</CardTitle>
                  <CardDescription>Répartition des donations par bureau</CardDescription>
                </CardHeader>
                <CardContent>
                  <div data-chart="donations-bureau-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={donationsByBureau}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ bureau, percent }) => `${bureau} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="amount"
                        >
                          {donationsByBureau.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Donations Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>Statistiques de donations</CardTitle>
                  <CardDescription>Cette semaine</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Nombre de donations</span>
                    <Badge variant="secondary">{summaryData?.donationsCount || 0}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Montant total</span>
                    <span className="text-sm font-bold">{formatCurrency(summaryData?.donationsTotal || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Don moyen</span>
                    <span className="text-sm">{formatCurrency(summaryData?.averageDonation || 0)}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Dépenses totales</span>
                    <span className="text-sm text-red-600">{formatCurrency(summaryData?.totalExpenses || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Nombre de charges</span>
                    <Badge variant="outline">{summaryData?.chargesCount || 0}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Dépenses par type</CardTitle>
                <CardDescription>Répartition des charges par catégorie</CardDescription>
              </CardHeader>
              <CardContent>
                <div data-chart="expenses-chart">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={expensesByType}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="type" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      <Bar dataKey="amount" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance des collecteurs</CardTitle>
                <CardDescription>Top 10 des collecteurs par montant collecté</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {collectorPerformance.length > 0 ? collectorPerformance.map((collector, index) => (
                    <div key={collector.collectorId} className="flex items-center space-x-4">
                      <Badge variant={index < 3 ? "default" : "secondary"}>
                        #{index + 1}
                      </Badge>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{collector.collectorName}</span>
                          <span className="text-sm font-bold">{formatCurrency(collector.amount)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{collector.donations} donations</span>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-muted-foreground py-8">
                      Aucune donnée de performance disponible
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Chargement des analytiques...</div>
          </div>
        )}
      </div>
    </Layout>
  );
}