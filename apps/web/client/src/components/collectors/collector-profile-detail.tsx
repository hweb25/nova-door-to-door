import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, Mail, Calendar, DollarSign, Home } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { getBureauColors } from '@/lib/bureau-colors';

interface CollectorProfileDetailProps {
  collectorId: number;
  collector: any;
}

export default function CollectorProfileDetail({ collectorId, collector }: CollectorProfileDetailProps) {
  // Fetch assigned addresses for this collector
  const { data: addressesData, isLoading: isLoadingAddresses } = useQuery({
    queryKey: [`/api/collector/${collectorId}/addresses`],
    enabled: !!collectorId,
  });

  const addresses = addressesData?.addresses || [];
  const bureauColors = getBureauColors(collector?.user?.bureau_name);

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex-shrink-0 flex items-center justify-center">
              {collector?.user?.profileImage ? (
                <img 
                  src={collector.user.profileImage} 
                  alt={collector.user.fullName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="font-bold text-primary text-xl">
                  {collector?.user?.fullName
                    ? collector.user.fullName.split(' ').map((n: string) => n[0]).join('')
                    : 'C'
                  }
                </div>
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{collector?.user?.fullName || 'Collecteur'}</h2>
              <div className="flex items-center space-x-2 mt-1">
                <Badge 
                  variant="outline"
                  style={{ 
                    backgroundColor: bureauColors.light,
                    borderColor: bureauColors.main,
                    color: bureauColors.dark 
                  }}
                >
                  {collector?.user?.bureau_name || 'Bureau non assigné'}
                </Badge>
                <Badge variant={collector?.status === 'active' ? 'default' : 'secondary'}>
                  {collector?.status === 'active' ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Informations de contact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center space-x-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span>{collector?.user?.email || 'Non spécifié'}</span>
          </div>
          <div className="flex items-center space-x-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>{collector?.phoneNumber || 'Non spécifié'}</span>
          </div>
          <div className="flex items-center space-x-3">
            <Home className="h-4 w-4 text-muted-foreground" />
            <span>{collector?.address || 'Non spécifié'}</span>
          </div>
        </CardContent>
      </Card>

      {/* Financial Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Aperçu financier
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Total collecté</div>
              <div className="text-lg font-semibold">{formatCurrency(collector?.totalCollected || 0)}</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Portefeuille</div>
              <div className="text-lg font-semibold">{formatCurrency(collector?.walletBalance || 0)}</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Caution</div>
              <div className="text-lg font-semibold">{formatCurrency(collector?.caution || 0)}</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Capital</div>
              <div className="text-lg font-semibold">{formatCurrency(collector?.capital || 0)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assigned Addresses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Adresses assignées
            </div>
            <Badge variant="outline">
              {addresses.length} adresse{addresses.length !== 1 ? 's' : ''}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingAddresses ? (
            <div className="text-center py-4 text-muted-foreground">
              Chargement des adresses...
            </div>
          ) : addresses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Aucune adresse assignée à ce collecteur</p>
              <p className="text-sm">Utilisez la fonction d'assignation d'adresses pour ajouter des adresses.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((address: any, index: number) => (
                <div key={address.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="font-medium">{address.address}</span>
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {address.city}, {address.province} {address.postal_code}
                      </div>
                      {address.full_name && (
                        <div className="mt-1 text-sm">
                          <span className="font-medium">Contact:</span> {address.full_name}
                        </div>
                      )}
                      {address.email && (
                        <div className="mt-1 text-sm text-muted-foreground">
                          {address.email}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={
                          address.status?.includes('assigné') ? 'default' :
                          address.status === 'visité et accepté' ? 'default' :
                          address.status === 'non visité' ? 'secondary' :
                          'outline'
                        }
                        className="text-xs"
                      >
                        {address.status || 'Non défini'}
                      </Badge>
                      <div className="text-xs text-muted-foreground mt-1">
                        ID: {address.id}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Statistiques de performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Donations ce mois</div>
              <div className="text-lg font-semibold">{collector?.donationsThisMonth || 0}</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Taux de succès</div>
              <div className="text-lg font-semibold">{collector?.successRate || '0'}%</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Rang actuel</div>
              <div className="text-lg font-semibold">{collector?.currentRankName || 'Distributeur'}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}