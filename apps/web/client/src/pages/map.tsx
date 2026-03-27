import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import AgentMap from "@/components/agents/agent-map";
import AddressManager from "../components/addresses/address-manager";

const Map: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("agent-map");

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Gestion de la Carte</CardTitle>
          <CardDescription>
            Visualisez et gérez les agents et adresses sur la carte interactive
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs 
            defaultValue="agent-map" 
            value={activeTab} 
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid grid-cols-2 mb-4">
              <TabsTrigger value="agent-map">Carte des Agents</TabsTrigger>
              <TabsTrigger value="address-manager">Gestionnaire d'Adresses</TabsTrigger>
            </TabsList>
            
            <TabsContent value="agent-map" className="h-[calc(100vh-220px)]">
              <AgentMap />
            </TabsContent>
            
            <TabsContent value="address-manager">
              <AddressManager />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Map;
