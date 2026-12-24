import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, User, Mail, Phone, Calendar, Shield } from 'lucide-react';

interface ProfessionalCardProps {
  cardData: {
    collector: {
      id: number;
      name: string;
      email: string;
      phone?: string;
      rank: string;
      profileImage?: string;
      status: string;
      memberSince: string;
    };
    organization: {
      name: string;
      logo: string;
      website: string;
      phone: string;
    };
    qrCode: {
      data: string;
      verificationUrl: string;
    };
    cardId: string;
    issuedDate: string;
  };
}

export function ProfessionalCard({ cardData }: ProfessionalCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    try {
      // Create a canvas to render the card
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size (standard business card: 3.5" x 2" at 300 DPI)
      canvas.width = 1050;
      canvas.height = 600;

      // Draw background
      ctx.fillStyle = '#7B1B51'; // Association Khouna purple
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add white content area
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);

      // Add Association Khouna branding
      ctx.fillStyle = '#7B1B51';
      ctx.font = 'bold 24px Arial';
      ctx.fillText('Association Khouna', 40, 60);

      // Add collector info
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 20px Arial';
      ctx.fillText(cardData.collector.name, 40, 120);
      
      ctx.font = '16px Arial';
      ctx.fillText(cardData.collector.rank, 40, 150);
      ctx.fillText(cardData.collector.email, 40, 180);
      
      if (cardData.collector.phone) {
        ctx.fillText(cardData.collector.phone, 40, 210);
      }

      // Add card ID
      ctx.font = '12px Arial';
      ctx.fillStyle = '#666666';
      ctx.fillText(`ID: ${cardData.cardId}`, 40, 550);

      // Convert canvas to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `carte-professionnelle-${cardData.collector.name.replace(/\s+/g, '-')}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      }, 'image/png');
    } catch (error) {
      console.error('Error generating card:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div ref={cardRef} className="max-w-2xl mx-auto">
        <Card className="overflow-hidden border-2 border-purple-200">
          <CardContent className="p-0">
            {/* Header with Association Khouna branding */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{cardData.organization.name}</h2>
                  <p className="text-purple-200">Carte Professionnelle d'Agent</p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90">{cardData.organization.website}</p>
                  <p className="text-sm opacity-90">{cardData.organization.phone}</p>
                </div>
              </div>
            </div>

            {/* Main content */}
            <div className="p-6 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Collector Info */}
                <div className="md:col-span-2 space-y-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                      {cardData.collector.profileImage ? (
                        <img 
                          src={cardData.collector.profileImage} 
                          alt={cardData.collector.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-8 h-8 text-purple-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{cardData.collector.name}</h3>
                      <p className="text-purple-600 font-medium">{cardData.collector.rank}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Shield className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-600 capitalize">{cardData.collector.status}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span className="text-sm">{cardData.collector.email}</span>
                    </div>
                    {cardData.collector.phone && (
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span className="text-sm">{cardData.collector.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">
                        Membre depuis {new Date(cardData.collector.memberSince).toLocaleDateString('fr-CA')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div className="text-center">
                  <div className="bg-white p-4 rounded-lg shadow-inner border">
                    <QRCodeSVG
                      value={cardData.qrCode.data}
                      size={120}
                      level="M"
                      includeMargin={true}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Scanner pour vérifier</p>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>ID: {cardData.cardId}</span>
                  <span>Émis le {new Date(cardData.issuedDate).toLocaleDateString('fr-CA')}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="text-center">
        <Button onClick={handleDownload} className="bg-purple-600 hover:bg-purple-700">
          <Download className="w-4 h-4 mr-2" />
          Télécharger la carte
        </Button>
      </div>
    </div>
  );
}