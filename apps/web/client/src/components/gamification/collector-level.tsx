import React from 'react';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';

interface CollectorLevelProps {
  level: number;
  xp: number;
  nextLevelXp: number;
}

export function CollectorLevel({ level, xp, nextLevelXp }: CollectorLevelProps) {
  const { t } = useTranslation();
  const progressPercentage = Math.min(100, (xp / nextLevelXp) * 100);
  
  // Déterminer le style visuel basé sur le niveau
  const getLevelStyle = (level: number) => {
    if (level < 5) return { bgColor: 'bg-emerald-100', textColor: 'text-emerald-700', border: 'border-emerald-300' };
    if (level < 10) return { bgColor: 'bg-blue-100', textColor: 'text-blue-700', border: 'border-blue-300' };
    if (level < 15) return { bgColor: 'bg-purple-100', textColor: 'text-purple-700', border: 'border-purple-300' };
    if (level < 20) return { bgColor: 'bg-amber-100', textColor: 'text-amber-700', border: 'border-amber-300' };
    return { bgColor: 'bg-red-100', textColor: 'text-red-700', border: 'border-red-300' };
  };

  const levelStyle = getLevelStyle(level);

  return (
    <div className="flex flex-col items-center space-y-3">
      <div className={`flex justify-center items-center w-20 h-20 rounded-full ${levelStyle.bgColor} ${levelStyle.border} border-2 relative`}>
        <span className={`text-2xl font-bold ${levelStyle.textColor}`}>{level}</span>
        {level >= 10 && (
          <div className="absolute -top-1 -right-1">
            <Sparkles className="h-5 w-5 text-yellow-500" />
          </div>
        )}
      </div>
      
      <div className="w-full space-y-1">
        <div className="flex justify-between text-xs font-medium">
          <span>{t('Progression')}</span>
          <span>{Math.round(progressPercentage)}%</span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{xp} XP</span>
          <span>{nextLevelXp} XP</span>
        </div>
      </div>
      
      <div className="text-center text-sm">
        <p className="font-medium">{level < 5 ? t('Débutant') : level < 10 ? t('Amateur') : level < 15 ? t('Expert') : level < 20 ? t('Maître') : t('Légendaire')}</p>
        <p className="text-xs text-muted-foreground">
          {level < 20 ? t('Prochain rang à niveau') + ' ' + (level < 5 ? '5' : level < 10 ? '10' : level < 15 ? '15' : '20') : t('Rang maximal atteint')}
        </p>
      </div>
    </div>
  );
}