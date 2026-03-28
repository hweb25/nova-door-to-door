import React from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { ThemeProvider } from "@/hooks/use-theme";
import { CompanyProvider } from "@/hooks/use-company";


function ErrorFallback({error, resetErrorBoundary}: {error: Error, resetErrorBoundary: () => void}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full rounded-2xl p-6 bg-card border border-border shadow-xl backdrop-blur-xl">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-foreground mb-4">Une erreur est survenue</h2>
          <p className="text-muted-foreground mb-4">
            Une erreur s'est produite lors du chargement de l'application. Veuillez rafraîchir la page.
          </p>
          <button
            onClick={resetErrorBoundary}
            className="text-white px-5 py-2.5 rounded-xl font-semibold transition-all duration-300"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)', boxShadow: '0 4px 15px rgba(16,185,129,0.3)' }}
          >
            R\u00e9essayer
          </button>
        </div>
      </div>
    </div>
  );
}

import { AnimatedToaster } from "@/components/ui/animated-toast";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import SimpleAuth from "@/pages/simple-auth";
import { SimpleProtectedRoute } from "@/components/simple-protected-route";
import { SimpleAuthProvider } from "@/hooks/use-simple-auth";


// Import toutes les pages du portail
import Collectors from "@/pages/collectors";
import Badges from "@/pages/badges";
import Training from "@/pages/training";
import Finance from "@/pages/finance";
import FinanceAdvanced from "@/pages/finance-advanced";
import CollectorTracking from "@/pages/collector-tracking";
import Analytics from "@/pages/analytics";

import Gamification from "@/pages/gamification";
import GoalsAndMap from "@/pages/goals-and-map";
import Settings from "@/pages/settings";
import Profile from "@/pages/profile/index";
import Notifications from "@/pages/notifications";
import Chat from "@/pages/chat";
import Collaboration from "@/pages/collaboration";
import MobileApp from "@/pages/mobile-app";
import AIData from "@/pages/ai-dashboard";
import Campaigns from "@/pages/campaigns";
import CollectorRanks from "@/pages/collector-ranks";
import Performance from "@/pages/performance";
import DocumentManagement from "@/pages/document-management";
import InterviewManagement from "@/pages/interview-management";
import TrainingManagement from "@/pages/training-management";
import Wallets from "@/pages/wallets";
import MLM from "@/pages/mlm";
import DonorAddresses from "@/pages/donor-addresses";
import AddressAssignment from "@/pages/address-assignment";
import BulkAddressManagement from "@/pages/bulk-address-management";
import GestionPortefeuilles from "@/pages/finance/gestion-portefeuilles";
import Mobile from "@/pages/mobile";
import Map from "@/pages/map";
import Companies from "@/pages/companies";

// HR System Pages
import HRDashboard from "@/pages/hr/index";
import Recruitment from "@/pages/hr/recruitment";
import AgentProfile from "@/pages/hr/agent-profile";
import RoleManagement from "@/pages/hr/role-management";
import Organigram from "@/pages/organigram";
import AgentProfileFull from "@/pages/agent-profile";

function AppContent() {
  return (
    <div className="w-full max-w-none">
    <Switch>
      <Route path="/" component={SimpleAuth} />
      <Route path="/auth" component={SimpleAuth} />
      
      <SimpleProtectedRoute path="/dashboard" component={() => <Dashboard />} />
      <SimpleProtectedRoute path="/map" component={() => <Layout><Map /></Layout>} />
      <SimpleProtectedRoute path="/collectors" component={() => <Collectors />} />
      <SimpleProtectedRoute path="/collector-tracking" component={() => <CollectorTracking />} />
      <SimpleProtectedRoute path="/badges" component={() => <Badges />} />
      <SimpleProtectedRoute path="/training" component={() => <Training />} />
      <SimpleProtectedRoute path="/finance" component={() => <Finance />} />
      <SimpleProtectedRoute path="/finance-advanced" component={() => <FinanceAdvanced />} />
      <SimpleProtectedRoute path="/analytics" component={() => <Analytics />} />

      <SimpleProtectedRoute path="/gamification" component={() => <Gamification />} />
      <SimpleProtectedRoute path="/goals-map" component={() => <GoalsAndMap />} />
      <SimpleProtectedRoute path="/settings" component={() => <Layout><Settings /></Layout>} />
      <SimpleProtectedRoute path="/profile" component={() => <Profile />} />
      <SimpleProtectedRoute path="/notifications" component={() => <Layout><Notifications /></Layout>} />
      <SimpleProtectedRoute path="/chat" component={() => <Chat />} />
      <SimpleProtectedRoute path="/collaboration" component={() => <Layout><Collaboration /></Layout>} />
      <SimpleProtectedRoute path="/mobile" component={() => <MobileApp />} />
      <SimpleProtectedRoute path="/mobile-download" component={() => <Layout><Mobile /></Layout>} />
      <SimpleProtectedRoute path="/ai-dashboard" component={() => <AIData />} />
      <SimpleProtectedRoute path="/campaigns" component={() => <Layout><Campaigns /></Layout>} />
      <SimpleProtectedRoute path="/ranks" component={() => <Layout><CollectorRanks /></Layout>} />
      <SimpleProtectedRoute path="/performance" component={() => <Layout><Performance /></Layout>} />
      <SimpleProtectedRoute path="/documents" component={() => <DocumentManagement />} />
      <SimpleProtectedRoute path="/interviews" component={() => <InterviewManagement />} />
      <SimpleProtectedRoute path="/training-management" component={() => <TrainingManagement />} />
      <SimpleProtectedRoute path="/wallets" component={() => <Wallets />} />
      <SimpleProtectedRoute path="/wallet" component={() => <Wallets />} />
      <SimpleProtectedRoute path="/mlm" component={() => <MLM />} />
      <SimpleProtectedRoute path="/donor-addresses" component={() => <DonorAddresses />} />
      <SimpleProtectedRoute path="/address-assignment" component={() => <Layout><AddressAssignment /></Layout>} />
      <SimpleProtectedRoute path="/bulk-address-management" component={() => <BulkAddressManagement />} />
      <SimpleProtectedRoute path="/gestion-portefeuilles" component={() => <GestionPortefeuilles />} />
      <SimpleProtectedRoute path="/finance/gestion-portefeuilles" component={() => <GestionPortefeuilles />} />
      <SimpleProtectedRoute path="/companies" component={() => <Companies />} />

      {/* Agent Profile Route */}
      <SimpleProtectedRoute path="/agents/:id" component={() => <AgentProfileFull />} />

      {/* HR System Routes */}
      <SimpleProtectedRoute path="/hr" component={() => <HRDashboard />} />
      <SimpleProtectedRoute path="/hr/recruitment" component={() => <Recruitment />} />
      <SimpleProtectedRoute path="/hr/agent/:id" component={() => <AgentProfile />} />
      <SimpleProtectedRoute path="/hr/roles" component={() => <RoleManagement />} />
      <SimpleProtectedRoute path="/organigram" component={() => <Organigram />} />

      <Route component={NotFound} />
    </Switch>
    </div>
  );
}

// Suppression du routeur complexe qui causait des boucles infinies

function App() {
  return (
    <div className="w-full max-w-none">
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onError={(error) => {
          console.error("App Error:", error);
        }}
      >
        <QueryClientProvider client={queryClient}>
          <ThemeProvider defaultTheme="system" storageKey="nova-ui-theme">
            <CompanyProvider>
              <SimpleAuthProvider>
                <AppContent />
                <AnimatedToaster />
              </SimpleAuthProvider>
            </CompanyProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </div>
  );
}

export default App;
