import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import Layout from "@/components/layout";
import SummaryCard from "@/components/dashboard/summary-card";
import DonorAddressesMap from "@/components/dashboard/donor-addresses-map";
import TransactionsTableSimple from "@/components/dashboard/transactions-table-simple";
import RealTimePerformers from "@/components/dashboard/real-time-performers";
import OnlineCollectors from "@/components/dashboard/online-collectors";
import FadeIn from "@/components/ui/fade-in";
import { CardSkeleton } from "@/components/ui/skeleton-loader";
import { motion } from "framer-motion";
import {
  HandCoins,
  TrendingUp,
  Users,
  Percent,
  BarChart2,
  DollarSign,
  MapPin,
  Activity,
  Zap,
  ArrowUpRight,
  Plus,
  FileText,
  UserPlus,
  Download,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { frCA } from "date-fns/locale";
import { useCompany } from "@/hooks/use-company";

interface DashboardSummary {
  totalDonationsToday: number;
  totalDonationsThisWeek: number;
  activeAgentsCount: number;
  conversionRate?: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 16, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 280, damping: 22 }
  }
};

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { selectedCompany, industryConfig } = useCompany();
  const { data: summaryData, isLoading: isSummaryLoading } = useQuery<DashboardSummary>({
    queryKey: ["/api/dashboard/summary"],
  });

  const summary = summaryData || {
    totalDonationsToday: 0,
    totalDonationsThisWeek: 0,
    activeAgentsCount: 0,
    conversionRate: 0
  };

  const [isPageLoaded, setIsPageLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsPageLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const formattedDate = format(new Date(), "d MMMM yyyy, HH:mm", { locale: frCA });

  return (
    <Layout>
      <motion.div
        className="p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 w-full relative"
        initial="hidden"
        animate={isPageLoaded ? "visible" : "hidden"}
        variants={containerVariants}
      >
        {/* Floating background orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="nova-orb nova-orb-emerald" style={{ width: '400px', height: '400px', top: '10%', right: '10%' }} />
          <div className="nova-orb nova-orb-violet" style={{ width: '300px', height: '300px', bottom: '20%', left: '5%' }} />
        </div>

        {/* Welcome Header */}
        <motion.div variants={itemVariants} className="relative z-10">
          <div className="glass-card-gradient p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.15)',
                  }}
                >
                  <Sparkles className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    {selectedCompany.name} — <span className="nova-gradient-text">{industryConfig.label}</span>
                  </h1>
                  <p className="text-muted-foreground text-sm flex items-center gap-2">
                    <Activity className="h-3 w-3 text-emerald-400" />
                    {formattedDate}
                    <span className="inline-flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold text-emerald-400"
                      style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-status-pulse" style={{ boxShadow: '0 0 4px rgba(16,185,129,0.6)' }} />
                      En direct
                    </span>
                  </p>
                </div>
              </div>
              {/* Quick actions */}
              <div className="flex items-center gap-2">
                <button className="nova-quick-action text-emerald-400 hover:text-emerald-300">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs">Nouvel agent</span>
                </button>
                <button className="nova-quick-action text-violet-400 hover:text-violet-300">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs">Rapport</span>
                </button>
                <button className="nova-quick-action text-cyan-400 hover:text-cyan-300">
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs">Exporter</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 relative z-10"
          variants={itemVariants}
        >
          {isSummaryLoading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            <>
              <SummaryCard
                title={industryConfig.statsLabels.todayCount}
                value={`$${(summary.totalDonationsToday || 0).toLocaleString()}`}
                icon={<HandCoins className="h-5 w-5" />}
                change={{ value: "12%", isPositive: true, text: "vs hier" }}
                iconBgColor="bg-emerald-50 dark:bg-emerald-900/20"
                iconColor="text-emerald-600 dark:text-emerald-400"
                isLoading={isSummaryLoading}
                delay={100}
              />
              <SummaryCard
                title={industryConfig.statsLabels.totalRevenue}
                value={`$${(summary.totalDonationsThisWeek || 0).toLocaleString()}`}
                icon={<TrendingUp className="h-5 w-5" />}
                change={{ value: "8%", isPositive: true, text: "vs sem. dernière" }}
                iconBgColor="bg-green-50 dark:bg-green-900/20"
                iconColor="text-green-600 dark:text-green-400"
                isLoading={isSummaryLoading}
                delay={200}
              />
              <SummaryCard
                title={t("dashboard.activeAgents")}
                value={(summary.activeAgentsCount || 0).toLocaleString()}
                icon={<Users className="h-5 w-5" />}
                change={{ value: "2", isPositive: false, text: t("dashboard.lessThanYesterday") }}
                iconBgColor="bg-slate-100 dark:bg-slate-800/40"
                iconColor="text-slate-600 dark:text-slate-400"
                isLoading={isSummaryLoading}
                delay={300}
              />
              <SummaryCard
                title={t("dashboard.conversionRate")}
                value={`${summary.conversionRate}%`}
                icon={<Percent className="h-5 w-5" />}
                change={{ value: "5%", isPositive: true, text: t("dashboard.fromLastWeek") }}
                iconBgColor="bg-indigo-50 dark:bg-indigo-900/20"
                iconColor="text-indigo-600 dark:text-indigo-400"
                isLoading={isSummaryLoading}
                delay={400}
              />
            </>
          )}
        </motion.div>

        {/* Map */}
        <motion.div variants={itemVariants} className="relative z-10">
          <FadeIn show={isPageLoaded} delay={300}>
            <DonorAddressesMap />
          </FadeIn>
        </motion.div>

        {/* Collectors + Performers Grid */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 relative z-10"
        >
          <motion.div variants={itemVariants}>
            <FadeIn show={isPageLoaded} delay={500}>
              <OnlineCollectors />
            </FadeIn>
          </motion.div>

          <motion.div variants={itemVariants} className="lg:col-span-2">
            <div className="glass-card overflow-hidden">
              <div className="px-5 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="h-9 w-9 rounded-xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)',
                  }}
                >
                  <Users className="h-4 w-4 text-emerald-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Agents Performants
                </h3>
                <span className="ml-auto text-[10px] font-medium px-2 py-1 rounded-full text-emerald-400"
                  style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
                >
                  Temps r\u00e9el
                </span>
              </div>
              <div className="p-0">
                <FadeIn show={isPageLoaded} delay={600}>
                  <RealTimePerformers />
                </FadeIn>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div variants={itemVariants} className="relative z-10">
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="h-9 w-9 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                }}
              >
                <DollarSign className="h-4 w-4 text-violet-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-100">
                Transactions R\u00e9centes
              </h3>
              <span className="ml-auto text-[10px] font-medium px-2 py-1 rounded-full text-violet-400"
                style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.15)' }}
              >
                Aujourd'hui
              </span>
            </div>
            <div className="p-0">
              <FadeIn show={isPageLoaded} delay={700}>
                <TransactionsTableSimple />
              </FadeIn>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </Layout>
  );
};

export default Dashboard;
