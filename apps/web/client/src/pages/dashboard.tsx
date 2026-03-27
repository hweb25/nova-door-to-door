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
  MapPin
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { frCA } from "date-fns/locale";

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
  hidden: { y: 12, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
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
        className="p-3 sm:p-4 lg:p-5 space-y-3 sm:space-y-4 w-full"
        initial="hidden"
        animate={isPageLoaded ? "visible" : "hidden"}
        variants={containerVariants}
      >
        {/* Page Header */}
        <motion.div variants={itemVariants}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-800 px-4 py-3 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart2 className="h-4.5 w-4.5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                  Tableau de Contrôle
                </h1>
                <p className="text-gray-400 dark:text-gray-500 text-xs">
                  Dernière actualisation: {formattedDate}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3"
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
                title={t("dashboard.donationsToday")}
                value={`$${(summary.totalDonationsToday || 0).toLocaleString()}`}
                icon={<HandCoins className="h-5 w-5" />}
                change={{ value: "12%", isPositive: true, text: t("dashboard.fromYesterday") }}
                iconBgColor="bg-emerald-50 dark:bg-emerald-900/20"
                iconColor="text-emerald-600 dark:text-emerald-400"
                isLoading={isSummaryLoading}
                delay={100}
              />
              <SummaryCard
                title={t("dashboard.weeklyTotal")}
                value={`$${(summary.totalDonationsThisWeek || 0).toLocaleString()}`}
                icon={<TrendingUp className="h-5 w-5" />}
                change={{ value: "8%", isPositive: true, text: t("dashboard.fromLastWeek") }}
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

        {/* Map - DonorAddressesMap has its own card wrapper */}
        <motion.div variants={itemVariants}>
          <FadeIn show={isPageLoaded} delay={300}>
            <DonorAddressesMap />
          </FadeIn>
        </motion.div>

        {/* Collectors + Performers Grid */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 lg:grid-cols-3 gap-3"
        >
          <motion.div variants={itemVariants}>
            <FadeIn show={isPageLoaded} delay={500}>
              <OnlineCollectors />
            </FadeIn>
          </motion.div>

          <motion.div variants={itemVariants} className="lg:col-span-2">
            <Card className="overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm">
              <CardHeader className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 py-3 px-4">
                <div className="flex items-center gap-2">
                  <div className="bg-primary/10 p-1.5 rounded-lg">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Agents Performants
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <FadeIn show={isPageLoaded} delay={600}>
                  <RealTimePerformers />
                </FadeIn>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm">
            <CardHeader className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 py-3 px-4">
              <div className="flex items-center gap-2">
                <div className="bg-primary/10 p-1.5 rounded-lg">
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
                <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Transactions Récentes
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <FadeIn show={isPageLoaded} delay={700}>
                <TransactionsTableSimple />
              </FadeIn>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </Layout>
  );
};

export default Dashboard;
