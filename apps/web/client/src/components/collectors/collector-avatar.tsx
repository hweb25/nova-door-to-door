import React from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { User, Award, UserCheck, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface CollectorAvatarProps {
  collector: any;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showRankBadge?: boolean;
  showStatusBadge?: boolean;
  showTooltip?: boolean;
  className?: string;
}

const CollectorAvatar: React.FC<CollectorAvatarProps> = ({
  collector,
  size = 'md',
  showRankBadge = true,
  showStatusBadge = true,
  showTooltip = true,
  className,
}) => {
  if (!collector) return null;

  // Get size dimensions
  const getSizeClass = () => {
    switch (size) {
      case 'sm': return 'h-8 w-8';
      case 'lg': return 'h-16 w-16';
      case 'xl': return 'h-24 w-24';
      case 'md':
      default: return 'h-12 w-12';
    }
  };

  // Get border color based on collector's rank
  const getBorderColor = () => {
    const rankId = collector.currentRankId || 1;
    
    switch (rankId) {
      case 5: return 'ring-purple-500 shadow-purple-500/50';  // Gérant (Propriétaire)
      case 4: return 'ring-indigo-500 shadow-indigo-500/50';  // Chef d'équipe sénior
      case 3: return 'ring-blue-500 shadow-blue-500/50';      // Chef d'équipe
      case 2: return 'ring-green-500 shadow-green-500/50';    // Collecteur Senior
      case 1:
      default: return 'ring-amber-500 shadow-amber-500/50';   // Distributeur
    }
  };

  // Get status icon
  const getStatusIcon = () => {
    switch (collector.status) {
      case 'active': return <UserCheck className="h-3 w-3" />;
      case 'training': return <Target className="h-3 w-3" />;
      default: return null;
    }
  };

  // Get status color
  const getStatusColor = () => {
    switch (collector.status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-red-500';
      case 'training': return 'bg-amber-500';
      default: return 'bg-gray-500';
    }
  };

  // Get badge size
  const getBadgeSize = () => {
    switch (size) {
      case 'sm': return 'h-3 w-3 -top-0.5 -right-0.5';
      case 'lg': return 'h-5 w-5 -top-1 -right-1';
      case 'xl': return 'h-6 w-6 -top-1 -right-1';
      case 'md':
      default: return 'h-4 w-4 -top-1 -right-1';
    }
  };

  // Get rank badge
  const getRankBadge = () => {
    if (!showRankBadge) return null;
    
    const rankId = collector.currentRankId || 1;
    let badgeColor = '';
    let rankText = '';
    
    switch (rankId) {
      case 5:
        badgeColor = 'bg-purple-500 text-white';
        rankText = 'GP';
        break;
      case 4:
        badgeColor = 'bg-indigo-500 text-white';
        rankText = 'CES';
        break;
      case 3:
        badgeColor = 'bg-blue-500 text-white';
        rankText = 'CE';
        break;
      case 2:
        badgeColor = 'bg-green-500 text-white';
        rankText = 'CS';
        break;
      case 1:
      default:
        badgeColor = 'bg-amber-500 text-white';
        rankText = 'D';
        break;
    }

    return (
      <Badge 
        className={cn(
          "absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 text-[10px] h-5",
          badgeColor
        )}
      >
        <Award className="h-2 w-2 mr-0.5" />
        {rankText}
      </Badge>
    );
  };

  const avatar = (
    <div className={cn("relative", className)}>
      <Avatar 
        className={cn(
          getSizeClass(),
          "ring-2 shadow-md transition-all duration-200",
          getBorderColor()
        )}
      >
        <AvatarImage 
          src={collector.user?.profileImage} 
          alt={collector.user?.fullName || 'Collecteur'} 
        />
        <AvatarFallback>
          {collector.user?.fullName 
            ? collector.user.fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase()
            : <User className="h-4 w-4" />
          }
        </AvatarFallback>
      </Avatar>
      
      {showStatusBadge && (
        <div 
          className={cn(
            "absolute rounded-full flex items-center justify-center",
            getBadgeSize(),
            getStatusColor()
          )}
        >
          {getStatusIcon()}
        </div>
      )}
      
      {getRankBadge()}
    </div>
  );

  if (showTooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {avatar}
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm">
              <div className="font-semibold">{collector.user?.fullName || 'Collecteur'}</div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Rang: {collector.currentRankName || 'Distributeur'}</span>
                <span className="ml-2">Statut: {collector.status}</span>
              </div>
              {collector.totalCollected && (
                <div className="text-xs mt-1">
                  Total collecté: {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(parseFloat(collector.totalCollected))}
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return avatar;
};

export default CollectorAvatar;