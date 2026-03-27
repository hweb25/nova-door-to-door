import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { PageTitle } from "@/components/ui/page-title";
import { Users, ClipboardCheck, BarChart3, Settings } from "lucide-react";
import { AttendanceTracker } from "@/components/performance/attendance-tracker";
import { AttendanceConfig } from "@/components/performance/attendance-config";

export default function PerformancePage() {
  const [activeTab, setActiveTab] = useState("attendance");

  return (
    <div className="container mx-auto py-6 space-y-6">
      <PageTitle
        title="Gestion des performances"
        description="Suivez les performances et la présence des collecteurs"
        icon={<BarChart3 className="h-6 w-6" />}
      />

      <Tabs
        defaultValue="attendance"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-3 w-full max-w-2xl mb-4">
          <TabsTrigger value="attendance" className="flex items-center">
            <ClipboardCheck className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Registre de présence</span>
            <span className="sm:hidden">Présence</span>
          </TabsTrigger>
          <TabsTrigger value="performance-metrics" className="flex items-center">
            <BarChart3 className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Métriques de performance</span>
            <span className="sm:hidden">Métriques</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center">
            <Settings className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Paramètres de suivi</span>
            <span className="sm:hidden">Paramètres</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          <AttendanceTracker />
        </TabsContent>

        <TabsContent value="performance-metrics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Métriques de performance</CardTitle>
              <CardDescription>
                Suivez les indicateurs clés de performance des collecteurs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 border border-dashed rounded-md border-gray-300">
                <div className="text-center">
                  <BarChart3 className="mx-auto h-10 w-10 text-gray-400" />
                  <p className="mt-2 text-lg font-medium text-gray-900">
                    Module en cours de développement
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Cette fonctionnalité sera bientôt disponible.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <AttendanceConfig />
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Paramètres des évaluations</CardTitle>
              <CardDescription>
                Configurez les paramètres d'évaluation des performances
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 border border-dashed rounded-md border-gray-300">
                <div className="text-center">
                  <Settings className="mx-auto h-10 w-10 text-gray-400" />
                  <p className="mt-2 text-lg font-medium text-gray-900">
                    Module en cours de développement
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Cette fonctionnalité sera bientôt disponible.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}