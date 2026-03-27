import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { FadeIn } from "@/components/ui/fade-in";

const LanguageSwitcher: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  useEffect(() => {
    setCurrentLanguage(i18n.language);
  }, [i18n.language]);

  const handleLanguageChange = (language: string) => {
    setCurrentLanguage(language);
  };

  const applyLanguageChange = () => {
    i18n.changeLanguage(currentLanguage);
  };

  return (
    <FadeIn show={true} className="mb-8">
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.language")}</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup 
            value={currentLanguage} 
            onValueChange={handleLanguageChange}
            className="flex flex-col space-y-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="en" id="en" />
              <Label htmlFor="en" className="flex items-center">
                {t("settings.english")}
                {currentLanguage === "en" && (
                  <Check size={16} className="ml-2 text-green-500" />
                )}
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="fr" id="fr" />
              <Label htmlFor="fr" className="flex items-center">
                {t("settings.french")}
                {currentLanguage === "fr" && (
                  <Check size={16} className="ml-2 text-green-500" />
                )}
              </Label>
            </div>
          </RadioGroup>
          
          <Button 
            onClick={applyLanguageChange} 
            className="mt-4"
            disabled={currentLanguage === i18n.language}
          >
            {t("common.save")}
          </Button>
        </CardContent>
      </Card>
    </FadeIn>
  );
};

export default LanguageSwitcher;