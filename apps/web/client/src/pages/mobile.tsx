import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Download, QrCode, ExternalLink } from "lucide-react";

export default function MobilePage() {
  const { t } = useTranslation();

  const apkUrl = "https://expo.dev/accounts/sbabouu/projects/azirm/builds/872b921c-a1f2-4a59-b345-ed2254d10893";

  const handleDownload = () => {
    window.open(apkUrl, '_blank');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <Smartphone className="h-16 w-16 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Application Mobile Association Khouna
        </h1>
        <p className="text-lg text-gray-600 dark:text-[#6E6E6E] max-w-2xl mx-auto">
          Téléchargez l'application mobile Association Khouna pour les collecteurs de terrain. 
          Gérez vos donations, suivez vos performances et synchronisez vos données en temps réel.
        </p>
      </div>

      {/* Download Section */}
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* QR Code Card */}
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              <QrCode className="h-5 w-5" />
              Scanner le QR Code
            </CardTitle>
            <CardDescription>
              Scannez ce code avec votre téléphone pour télécharger l'application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <div className="bg-white p-4 rounded-lg border">
                <img 
                  src="/assets/qr-code-mobile-app.png" 
                  alt="QR Code pour télécharger l'application Association Khouna"
                  className="w-48 h-48 object-contain"
                />
              </div>
            </div>
            <Badge variant="secondary" className="text-xs">
              Compatible Android & iOS
            </Badge>
          </CardContent>
        </Card>

        {/* Direct Download Card */}
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              <Download className="h-5 w-5" />
              Téléchargement Direct
            </CardTitle>
            <CardDescription>
              Cliquez sur le bouton ci-dessous pour télécharger directement
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Button 
                onClick={handleDownload}
                size="lg"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Download className="h-5 w-5 mr-2" />
                Télécharger l'APK
              </Button>
              
              <div className="text-sm text-gray-500 dark:text-gray-400 space-y-2">
                <p>Version: 1.0.0</p>
                <p>Taille: ~25 MB</p>
                <p>Dernière mise à jour: Décembre 2024</p>
              </div>
            </div>

            <div className="pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={handleDownload}
                className="w-full"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Ouvrir dans Expo
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Features Section */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Fonctionnalités de l'Application Mobile</CardTitle>
          <CardDescription>
            Découvrez tout ce que vous pouvez faire avec l'app Association Khouna
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Pour les Collecteurs</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-[#6E6E6E]">
                <li>• Enregistrement des donations en temps réel</li>
                <li>• Suivi GPS et géolocalisation</li>
                <li>• Gestion du portefeuille personnel</li>
                <li>• Historique des performances</li>
                <li>• Notifications push</li>
                <li>• Mode hors ligne</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Synchronisation</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-[#6E6E6E]">
                <li>• Synchronisation automatique avec le serveur</li>
                <li>• Sauvegarde locale des données</li>
                <li>• Connexion sécurisée</li>
                <li>• Mises à jour en temps réel</li>
                <li>• Support multi-bureau</li>
                <li>• Rapports détaillés</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Installation Instructions */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Instructions d'Installation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Android</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-[#6E6E6E]">
                <li>Téléchargez le fichier APK en utilisant le QR code ou le lien direct</li>
                <li>Activez "Sources inconnues" dans Paramètres &gt; Sécurité</li>
                <li>Ouvrez le fichier APK téléchargé</li>
                <li>Suivez les instructions d'installation</li>
                <li>Lancez l'application Association Khouna</li>
              </ol>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">iOS</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-[#6E6E6E]">
                <li>Scannez le QR code avec l'appareil photo</li>
                <li>Ouvrez le lien dans Safari</li>
                <li>Installez l'application via Expo Go</li>
                <li>Ajoutez l'app à votre écran d'accueil</li>
                <li>Connectez-vous avec vos identifiants</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Support */}
      <Card className="max-w-4xl mx-auto bg-blue-50 dark:bg-blue-900/20">
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <h3 className="font-semibold">Besoin d'aide ?</h3>
            <p className="text-sm text-gray-600 dark:text-[#6E6E6E]">
              Contactez l'équipe technique Association Khouna pour toute assistance avec l'installation 
              ou l'utilisation de l'application mobile.
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <Badge variant="outline">Support 24/7</Badge>
              <Badge variant="outline">Formation disponible</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}