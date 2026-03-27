import React from "react";
import { useTranslation } from "react-i18next";
import RoleManagement from "@/components/settings/role-management";
import LanguageSwitcher from "@/components/settings/language-switcher";

const Settings: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">{t("settings.preferences")}</h1>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <LanguageSwitcher />
        </div>
        <div>
          <RoleManagement />
        </div>
      </div>
    </div>
  );
};

export default Settings;
