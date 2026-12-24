import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Download, QrCode, ExternalLink } from "lucide-react";
import Layout from '@/components/layout';

export default function MobileAppPage() {
  const { t } = useTranslation();

  const apkUrl = "https://expo.dev/accounts/sbabouu/projects/azirm/builds/872b921c-a1f2-4a59-b345-ed2254d10893";

  const handleDownload = () => {
    window.open(apkUrl, '_blank');
  };

  return (
    <Layout>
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
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Téléchargement Direct
              </CardTitle>
              <CardDescription>
                Téléchargez directement le fichier d'installation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Button 
                  onClick={handleDownload}
                  className="w-full h-12 text-base font-medium"
                  size="lg"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Télécharger APK Android
                </Button>
                
                <div className="text-center">
                  <a 
                    href={apkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-700 dark:hover:text-blue-700 inline-flex items-center gap-1"
                  >
                    Ouvrir dans le navigateur
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-white/70 rounded-lg p-4">
                <h4 className="font-medium text-sm mb-2">Informations de l'application</h4>
                <div className="space-y-2 text-sm text-gray-600 dark:text-[#6E6E6E]">
                  <div className="flex justify-between">
                    <span>Version:</span>
                    <span>1.0.5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taille:</span>
                    <span>~25 MB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Plateforme:</span>
                    <span>Android 7.0+</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Installation Instructions */}
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Instructions d'installation</CardTitle>
              <CardDescription>
                Suivez ces étapes pour installer l'application Association Khouna sur votre appareil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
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
                  <h3 className="font-semibold mb-2">iOS (à venir)</h3>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-[#6E6E6E]">
                    <li>L'application sera bientôt disponible sur l'App Store</li>
                    <li>Recherchez "Association Khouna" dans l'App Store</li>
                    <li>Appuyez sur "Obtenir" pour télécharger</li>
                    <li>Connectez-vous avec vos identifiants Association Khouna</li>
                  </ol>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Note importante
                </h4>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Cette application est réservée aux collecteurs Association Khouna autorisés. 
                  Vous aurez besoin de vos identifiants de connexion pour accéder aux fonctionnalités.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features Overview */}
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Fonctionnalités principales</CardTitle>
              <CardDescription>
                Découvrez ce que l'application mobile Association Khouna peut faire pour vous
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Smartphone className="h-6 w-6 text-blue-600 dark:text-blue-700" />
                  </div>
                  <h4 className="font-medium mb-2">Gestion des donations</h4>
                  <p className="text-sm text-gray-600 dark:text-[#6E6E6E]">
                    Enregistrez et suivez toutes vos donations en temps réel
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <QrCode className="h-6 w-6 text-green-600 dark:text-green-700" />
                  </div>
                  <h4 className="font-medium mb-2">Localisation GPS</h4>
                  <p className="text-sm text-gray-600 dark:text-[#6E6E6E]">
                    Suivi de votre position et navigation optimisée
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Download className="h-6 w-6 text-purple-600 dark:text-purple-700" />
                  </div>
                  <h4 className="font-medium mb-2">Synchronisation</h4>
                  <p className="text-sm text-gray-600 dark:text-[#6E6E6E]">
                    Synchronisation automatique avec le système central
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}