import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Download, QrCode, Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import QRCodeJS from 'qrcode';

interface QRCodeGeneratorProps {
  collectorId?: number;
  badgeId?: string;
  onQRGenerated?: (qrCodeDataUrl: string) => void;
}

export function QRCodeGenerator({ collectorId, badgeId, onQRGenerated }: QRCodeGeneratorProps) {
  const { toast } = useToast();
  const [qrData, setQrData] = useState('');
  const [qrSize, setQrSize] = useState('256');
  const [qrFormat, setQrFormat] = useState('png');
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState('M');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate default verification URL when collectorId and badgeId are provided
  useEffect(() => {
    if (collectorId && badgeId) {
      const baseUrl = window.location.origin;
      const verificationUrl = `${baseUrl}/verify/badge/${badgeId}?collector=${collectorId}`;
      setQrData(verificationUrl);
    }
  }, [collectorId, badgeId]);

  const generateQRCode = async () => {
    if (!qrData.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer du texte ou une URL",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const options = {
        width: parseInt(qrSize),
        errorCorrectionLevel: errorCorrectionLevel as 'L' | 'M' | 'Q' | 'H',
        type: 'image/png' as const,
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      };

      const dataUrl = await QRCodeJS.toDataURL(qrData, options);
      setQrCodeDataUrl(dataUrl);
      
      if (onQRGenerated) {
        onQRGenerated(dataUrl);
      }

      toast({
        title: "QR Code généré",
        description: "Le code QR a été généré avec succès"
      });
    } catch (error) {
      console.error('Erreur lors de la génération du QR code:', error);
      toast({
        title: "Erreur",
        description: "Impossible de générer le code QR",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeDataUrl) return;

    const link = document.createElement('a');
    link.download = `qr-code-${badgeId || Date.now()}.png`;
    link.href = qrCodeDataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Téléchargement",
      description: "Le code QR a été téléchargé"
    });
  };

  const copyToClipboard = async () => {
    if (!qrData) return;

    try {
      await navigator.clipboard.writeText(qrData);
      toast({
        title: "Copié",
        description: "L'URL a été copiée dans le presse-papiers"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de copier l'URL",
        variant: "destructive"
      });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          Générateur de code QR
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuration */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="qr-data">Contenu du QR Code</Label>
              <div className="flex gap-2 mt-2">
                <Textarea
                  id="qr-data"
                  placeholder="URL de vérification du badge ou texte personnalisé"
                  value={qrData}
                  onChange={(e) => setQrData(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  disabled={!qrData}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="qr-size">Taille</Label>
                <Select value={qrSize} onValueChange={setQrSize}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="128">128x128</SelectItem>
                    <SelectItem value="256">256x256</SelectItem>
                    <SelectItem value="512">512x512</SelectItem>
                    <SelectItem value="1024">1024x1024</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="error-correction">Correction d'erreur</Label>
                <Select value={errorCorrectionLevel} onValueChange={setErrorCorrectionLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">Faible (7%)</SelectItem>
                    <SelectItem value="M">Moyen (15%)</SelectItem>
                    <SelectItem value="Q">Élevé (25%)</SelectItem>
                    <SelectItem value="H">Maximum (30%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Button 
                onClick={generateQRCode}
                disabled={isGenerating || !qrData.trim()}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Génération...
                  </>
                ) : (
                  <>
                    <QrCode className="h-4 w-4 mr-2" />
                    Générer le QR Code
                  </>
                )}
              </Button>

              {qrCodeDataUrl && (
                <Button 
                  variant="outline"
                  onClick={downloadQRCode}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger
                </Button>
              )}
            </div>
          </div>

          {/* Aperçu */}
          <div className="space-y-4">
            <Label>Aperçu du QR Code</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center min-h-[300px] flex items-center justify-center">
              {qrCodeDataUrl ? (
                <div className="space-y-4">
                  <img 
                    src={qrCodeDataUrl} 
                    alt="QR Code généré" 
                    className="mx-auto"
                    style={{ maxWidth: '100%', height: 'auto' }}
                  />
                  <div className="text-sm text-gray-600">
                    Taille: {qrSize}x{qrSize}px
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <QrCode className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Le QR code apparaîtra ici</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Entrez du contenu et cliquez sur "Générer"
                  </p>
                </div>
              )}
            </div>

            {qrCodeDataUrl && (
              <div className="text-xs text-gray-500 space-y-1">
                <div><strong>URL:</strong> {qrData.length > 50 ? qrData.substring(0, 50) + '...' : qrData}</div>
                <div><strong>Correction d'erreur:</strong> {errorCorrectionLevel}</div>
                <div><strong>Taille:</strong> {qrSize}x{qrSize} pixels</div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions d'utilisation */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="text-sm font-semibold mb-2">Instructions d'utilisation</h3>
          <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
            <li>• Entrez l'URL de vérification du badge ou tout texte personnalisé</li>
            <li>• Choisissez la taille appropriée selon l'usage (256px recommandé pour l'impression)</li>
            <li>• Un niveau de correction d'erreur élevé permet une meilleure lecture même si le code est endommagé</li>
            <li>• Le code QR peut être intégré directement dans les badges numériques</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}