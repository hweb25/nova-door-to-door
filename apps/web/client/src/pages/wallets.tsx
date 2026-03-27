import React from "react";
import WalletCard from "@/components/wallet/wallet-card";
import Layout from "@/components/layout";

const Wallets: React.FC = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestion des Portefeuilles</h1>
            <p className="text-muted-foreground">
              Gérez les portefeuilles des collecteurs et effectuez des ajustements
            </p>
          </div>
        </div>
        <WalletCard showAll={true} />
      </div>
    </Layout>
  );
};

export default Wallets;
