import { useTranslation } from "react-i18next";
import { ChatLayout } from "@/components/chat/chat-layout";
import Layout from "@/components/layout";

export default function ChatPage() {
  const { t } = useTranslation();

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("Internal Chat")}</h1>
          <p className="text-muted-foreground">
            Communication interne de l'équipe
          </p>
        </div>
        <div className="border rounded-lg shadow-sm h-[600px] bg-card">
          <ChatLayout />
        </div>
      </div>
    </Layout>
  );
}