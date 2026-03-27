import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

// Données de démonstration pour les tendances d'humeur financière
const moodTrends = [
  { month: "Jan", mood: 65 },
  { month: "Fév", mood: 60 },
  { month: "Mar", mood: 55 },
  { month: "Avr", mood: 62 },
  { month: "Mai", mood: 70 },
  { month: "Juin", mood: 75 },
  { month: "Juil", mood: 85 },
  { month: "Août", mood: 82 },
  { month: "Sept", mood: 78 },
  { month: "Oct", mood: 80 },
  { month: "Nov", mood: 85 },
  { month: "Déc", mood: 90 },
];

// Données de démonstration pour les ratios financiers
const financialRatios = [
  { name: "Solvabilité", value: 75 },
  { name: "Liquidité", value: 82 },
  { name: "Rentabilité", value: 65 },
  { name: "Dettes/Actifs", value: 45 },
  { name: "Croissance", value: 90 },
];

// Fonction pour déterminer l'emoji en fonction du score
const getMoodEmoji = (score: number) => {
  if (score >= 90) return { emoji: "😁", label: "excellent", color: "text-emerald-500" };
  if (score >= 75) return { emoji: "🙂", label: "bon", color: "text-green-500" };
  if (score >= 60) return { emoji: "😐", label: "stable", color: "text-blue-500" };
  if (score >= 40) return { emoji: "😕", label: "préoccupant", color: "text-amber-500" };
  return { emoji: "😟", label: "critique", color: "text-red-500" };
};

// Fonction pour déterminer la couleur de la barre de progression
const getProgressColor = (score: number) => {
  if (score >= 90) return "bg-emerald-500";
  if (score >= 75) return "bg-green-500";
  if (score >= 60) return "bg-blue-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
};

export default function FinancialHealthDashboard() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Calcul du score de santé financière global (moyenne des ratios)
  const overallScore = Math.round(
    financialRatios.reduce((sum, ratio) => sum + ratio.value, 0) / financialRatios.length
  );
  
  const overallMood = getMoodEmoji(overallScore);
  
  // Conseils personnalisés basés sur le score global
  const getFinancialAdvice = (score: number) => {
    if (score >= 90) {
      return t("finance.health.advice.excellent") || 
        "Votre santé financière est excellente ! Continuez votre stratégie actuelle et envisagez de développer de nouveaux programmes.";
    }
    if (score >= 75) {
      return t("finance.health.advice.good") ||
        "Votre situation financière est bonne. Pensez à optimiser davantage certains aspects pour améliorer encore votre score.";
    }
    if (score >= 60) {
      return t("finance.health.advice.stable") ||
        "Situation financière stable. Surveillez vos dépenses et cherchez des opportunités pour augmenter les revenus.";
    }
    if (score >= 40) {
      return t("finance.health.advice.concerning") ||
        "Des aspects de votre santé financière sont préoccupants. Établissez un plan d'action pour redresser la situation.";
    }
    return t("finance.health.advice.critical") ||
      "Votre situation financière nécessite une attention immédiate. Consultez un conseiller financier dès que possible.";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {t("finance.health.title") || "Tableau de bord de santé financière"}
          </CardTitle>
          <CardDescription>
            {t("finance.health.description") || 
              "Analysez la santé financière de votre fondation avec des indicateurs personnalisés"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid grid-cols-3 mb-4">
              <TabsTrigger value="overview">{t("finance.health.tabs.overview") || "Vue générale"}</TabsTrigger>
              <TabsTrigger value="ratios">{t("finance.health.tabs.ratios") || "Ratios financiers"}</TabsTrigger>
              <TabsTrigger value="trends">{t("finance.health.tabs.trends") || "Tendances"}</TabsTrigger>
            </TabsList>
            
            {/* Vue générale */}
            <TabsContent value="overview" className="space-y-6">
              <div className="flex flex-col items-center justify-center p-6 bg-muted/30 rounded-lg">
                <div className="text-6xl mb-2">{overallMood.emoji}</div>
                <h3 className="text-2xl font-bold mb-1">{t("finance.health.overall_score") || "Score global"}: {overallScore}/100</h3>
                <p className={`text-lg font-medium mb-4 ${overallMood.color}`}>
                  {t(`finance.health.mood.${overallMood.label}`) || overallMood.label}
                </p>
                <Progress value={overallScore} className="w-full h-2.5 mb-4" indicatorClassName={getProgressColor(overallScore)} />
                <div className="text-sm text-muted-foreground max-w-md text-center">
                  {getFinancialAdvice(overallScore)}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{t("finance.health.strengths") || "Points forts"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {financialRatios
                        .filter(ratio => ratio.value >= 75)
                        .map(ratio => (
                          <li key={ratio.name} className="flex items-center gap-2">
                            <span className="text-green-500">✓</span>
                            <span>{ratio.name}: {ratio.value}/100</span>
                          </li>
                        ))}
                    </ul>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{t("finance.health.improvement_areas") || "Axes d'amélioration"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {financialRatios
                        .filter(ratio => ratio.value < 75)
                        .map(ratio => (
                          <li key={ratio.name} className="flex items-center gap-2">
                            <span className="text-amber-500">→</span>
                            <span>{ratio.name}: {ratio.value}/100</span>
                          </li>
                        ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Ratios financiers */}
            <TabsContent value="ratios" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {financialRatios.map(ratio => {
                  const mood = getMoodEmoji(ratio.value);
                  return (
                    <Card key={ratio.name}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <span className="text-2xl">{mood.emoji}</span>
                          {ratio.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold mb-1">{ratio.value}/100</div>
                        <Progress 
                          value={ratio.value} 
                          className="w-full h-2 mb-2" 
                          indicatorClassName={getProgressColor(ratio.value)} 
                        />
                        <p className={`text-sm font-medium ${mood.color}`}>
                          {t(`finance.health.mood.${mood.label}`) || mood.label}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>{t("finance.health.ratios.financial_ratios") || "Ratios financiers"}</CardTitle>
                  <CardDescription>
                    {t("finance.health.ratios.financial_ratios_description") || 
                      "Visualisation comparative des principaux ratios financiers"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={financialRatios}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip formatter={(value) => `${value}/100`} />
                        <Legend />
                        <Bar 
                          dataKey="value" 
                          name={t("finance.health.ratios.score") || "Score"} 
                          fill="#8884d8" 
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tendances */}
            <TabsContent value="trends" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t("finance.health.trends.mood_trends") || "Tendances de santé financière"}</CardTitle>
                  <CardDescription>
                    {t("finance.health.trends.mood_trends_description") || 
                      "Évolution de la santé financière au cours des 12 derniers mois"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={moodTrends}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip formatter={(value) => `${value}/100`} />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="mood" 
                          stroke="#8884d8" 
                          name={t("finance.health.trends.health_score") || "Score de santé"}
                          activeDot={{ r: 8 }} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { month: "Déc", emoji: "😁", score: 90, change: "+5%" },
                  { month: "Nov", emoji: "🙂", score: 85, change: "+5%" },
                  { month: "Oct", emoji: "🙂", score: 80, change: "+2%" },
                  { month: "Sept", emoji: "🙂", score: 78, change: "-4%" }
                ].map(item => (
                  <Card key={item.month}>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-4xl mb-2">{item.emoji}</div>
                        <div className="text-sm text-muted-foreground">{item.month}</div>
                        <div className="text-lg font-bold">{item.score}/100</div>
                        <div className={`text-xs ${item.change.startsWith("+") ? "text-emerald-500" : "text-red-500"}`}>
                          {item.change}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}