import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Download, QrCode, RefreshCw, Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { CollectorBadge } from '@shared/schema';

interface BadgeGeneratorProps {
  collectorId?: number;
  showCollectorSelect?: boolean;
}

export function BadgeGenerator({ collectorId, showCollectorSelect = true }: BadgeGeneratorProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCollectorId, setSelectedCollectorId] = useState<number | null>(collectorId || null);
  const [badgeType, setBadgeType] = useState<string>('profile');

  // Fetch collectors for selection
  const { data: collectors = [] } = useQuery({
    queryKey: ['/api/collectors'],
    enabled: showCollectorSelect,
  });

  // Fetch existing badges for the selected collector
  const { data: existingBadges = [], refetch: refetchBadges } = useQuery({
    queryKey: ['/api/collector-badges', selectedCollectorId],
    enabled: !!selectedCollectorId,
  });

  // Generate badge mutation
  const generateBadgeMutation = useMutation({
    mutationFn: async (data: { collectorId: number; badgeType: string }) => {
      const response = await apiRequest('POST', '/api/collector-badges/generate', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: t('badges.generateSuccess'),
        description: t('badges.badgeGenerated'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/collector-badges'] });
      refetchBadges();
    },
    onError: (error: any) => {
      toast({
        title: t('badges.generateError'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Download badge mutation
  const downloadBadgeMutation = useMutation({
    mutationFn: async (badgeId: number) => {
      const response = await apiRequest('GET', `/api/collector-badges/${badgeId}/download`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `badge-${badgeId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    onSuccess: () => {
      toast({
        title: t('badges.downloadSuccess'),
        description: t('badges.badgeDownloaded'),
      });
    },
    onError: (error: any) => {
      toast({
        title: t('badges.downloadError'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleGenerateBadge = () => {
    if (!selectedCollectorId) {
      toast({
        title: t('badges.selectCollector'),
        description: t('badges.selectCollectorFirst'),
        variant: 'destructive',
      });
      return;
    }

    generateBadgeMutation.mutate({
      collectorId: selectedCollectorId,
      badgeType,
    });
  };

  const handleDownloadBadge = (badgeId: number) => {
    downloadBadgeMutation.mutate(badgeId);
  };

  const getBadgeTypeLabel = (type: string) => {
    switch (type) {
      case 'profile':
        return t('badges.types.profile');
      case 'certification':
        return t('badges.types.certification');
      case 'achievement':
        return t('badges.types.achievement');
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            {t('badges.generator.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {showCollectorSelect && (
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('badges.selectCollector')}</label>
              <Select value={selectedCollectorId?.toString() || ''} onValueChange={(value) => setSelectedCollectorId(Number(value))}>
                <SelectTrigger>
                  <SelectValue placeholder={t('badges.selectCollectorPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {collectors.map((collector: any) => (
                    <SelectItem key={collector.id} value={collector.id.toString()}>
                      {collector.user?.fullName || collector.user?.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">{t('badges.badgeType')}</label>
            <Select value={badgeType} onValueChange={setBadgeType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="profile">{t('badges.types.profile')}</SelectItem>
                <SelectItem value="certification">{t('badges.types.certification')}</SelectItem>
                <SelectItem value="achievement">{t('badges.types.achievement')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleGenerateBadge}
            disabled={!selectedCollectorId || generateBadgeMutation.isPending}
            className="w-full"
          >
            {generateBadgeMutation.isPending ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                {t('badges.generating')}
              </>
            ) : (
              <>
                <QrCode className="mr-2 h-4 w-4" />
                {t('badges.generateBadge')}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {existingBadges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('badges.existingBadges')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {existingBadges.map((badge: CollectorBadge) => (
                <div key={badge.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant={badge.isActive ? 'default' : 'secondary'}>
                      {getBadgeTypeLabel(badge.badgeType)}
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      {t('badges.createdAt')}: {new Date(badge.createdAt).toLocaleDateString()}
                    </div>
                    {badge.validUntil && (
                      <div className="text-sm text-muted-foreground">
                        {t('badges.validUntil')}: {new Date(badge.validUntil).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {badge.publicProfileUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(badge.publicProfileUrl, '_blank')}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadBadge(badge.id)}
                      disabled={downloadBadgeMutation.isPending}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}