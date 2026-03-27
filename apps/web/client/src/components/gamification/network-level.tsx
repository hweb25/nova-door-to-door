import React from 'react';
import { useTranslation } from 'react-i18next';
import { Users, UserCheck, Network } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NetworkLevelProps {
  level: number;
  teamMembers: number;
  activeMembers: number;
}

export function NetworkLevel({ level, teamMembers, activeMembers }: NetworkLevelProps) {
  const { t } = useTranslation();
  
  // Calculer le pourcentage de membres actifs
  const activePercentage = teamMembers > 0 ? Math.round((activeMembers / teamMembers) * 100) : 0;
  
  // Déterminer le style visuel basé sur le niveau du réseau
  const getNetworkStyle = (level: number) => {
    if (level < 3) return { bgColor: 'bg-slate-100', textColor: 'text-slate-700', border: 'border-slate-300', icon: 'text-slate-500' };
    if (level < 6) return { bgColor: 'bg-blue-100', textColor: 'text-blue-700', border: 'border-blue-300', icon: 'text-blue-500' };
    if (level < 9) return { bgColor: 'bg-indigo-100', textColor: 'text-indigo-700', border: 'border-indigo-300', icon: 'text-indigo-500' };
    if (level < 12) return { bgColor: 'bg-violet-100', textColor: 'text-violet-700', border: 'border-violet-300', icon: 'text-violet-500' };
    return { bgColor: 'bg-fuchsia-100', textColor: 'text-fuchsia-700', border: 'border-fuchsia-300', icon: 'text-fuchsia-500' };
  };

  const networkStyle = getNetworkStyle(level);
  
  // Déterminer le titre du réseau basé sur le niveau
  const getNetworkTitle = (level: number) => {
    if (level < 3) return t('Réseau Débutant');
    if (level < 6) return t('Réseau Établi');
    if (level < 9) return t('Réseau Influent');
    if (level < 12) return t('Réseau Puissant');
    return t('Réseau Dominant');
  };

  return (
    <div className="flex flex-col items-center space-y-3">
      <div className={`flex justify-center items-center w-20 h-20 rounded-full ${networkStyle.bgColor} ${networkStyle.border} border-2 relative`}>
        <Network className={cn("h-8 w-8", networkStyle.icon)} />
        <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1">
          <span className={`font-bold text-xs ${networkStyle.textColor}`}>{level}</span>
        </div>
      </div>
      
      <div className="flex flex-col items-center text-center">
        <span className="font-medium">{getNetworkTitle(level)}</span>
        <span className="text-xs text-muted-foreground">
          {level < 15 ? t('Prochain rang à niveau') + ' ' + (level < 3 ? '3' : level < 6 ? '6' : level < 9 ? '9' : level < 12 ? '12' : '15') : t('Rang maximal atteint')}
        </span>
      </div>
      
      <div className="flex w-full justify-between text-sm">
        <div className="flex flex-col items-center">
          <Users className="h-5 w-5 text-muted-foreground mb-1" />
          <span className="font-medium">{teamMembers}</span>
          <span className="text-xs text-muted-foreground">{t('Total')}</span>
        </div>
        
        <div className="flex flex-col items-center">
          <UserCheck className="h-5 w-5 text-muted-foreground mb-1" />
          <span className="font-medium">{activeMembers}</span>
          <span className="text-xs text-muted-foreground">{t('Actifs')}</span>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="h-5 w-5 flex items-center justify-center text-xs font-bold mb-1 rounded-full bg-muted">%</div>
          <span className="font-medium">{activePercentage}%</span>
          <span className="text-xs text-muted-foreground">{t('Activité')}</span>
        </div>
      </div>
    </div>
  );
}