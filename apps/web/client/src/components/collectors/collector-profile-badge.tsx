import React from 'react';
import { cn } from '@/lib/utils';

interface CollectorProfileBadgeProps {
  imageUrl?: string;
  avatar?: string;
  name: string;
  rank?: string;
  status?: 'active' | 'inactive' | 'training';
  badgeColor?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const CollectorProfileBadge: React.FC<CollectorProfileBadgeProps> = ({
  imageUrl,
  avatar,
  name,
  rank = 'Distributeur',
  status = 'active',
  badgeColor,
  size = 'md',
  className,
}) => {
  // Size dimensions
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  // Get rank color
  const getRankColor = () => {
    if (badgeColor) return badgeColor;
    
    // Default colors by rank
    switch (rank) {
      case 'Gérant (Propriétaire)':
        return '#8b5cf6'; // purple-500
      case 'Chef d\'équipe sénior':
        return '#6366f1'; // indigo-500
      case 'Chef d\'équipe':
        return '#3b82f6'; // blue-500
      case 'Collecteur Senior':
        return '#10b981'; // emerald-500
      case 'Leader':
        return '#3b82f6'; // blue-500
      case 'Distributeur':
      default:
        return '#f59e0b'; // amber-500
    }
  };

  // Get status color
  const getStatusColor = () => {
    switch (status) {
      case 'active':
        return '#10b981'; // emerald-500
      case 'inactive':
        return '#ef4444'; // red-500
      case 'training':
        return '#f59e0b'; // amber-500
      default:
        return '#6b7280'; // gray-500
    }
  };

  // Fallback initials from name
  const getInitials = () => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className={cn("relative flex-shrink-0", className)}>
      <div 
        className={cn(
          "relative rounded-full overflow-hidden z-10",
          sizeClasses[size]
        )}
        style={{
          border: `2px solid ${getRankColor()}`,
          boxShadow: `0 0 0 2px ${getRankColor()}`,
        }}
      >
        {(imageUrl || avatar) ? (
          <img 
            src={imageUrl || avatar} 
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center font-bold text-primary">
            {getInitials()}
          </div>
        )}
      </div>
      
      {/* Rank color overlay */}
      <div 
        className={cn(
          "absolute top-0 left-0 rounded-full -z-10",
          sizeClasses[size]
        )}
        style={{
          backgroundColor: getRankColor(),
          opacity: 0.2,
          transform: 'scale(1.15)',
        }}
      />
      
      {/* Status indicator */}
      <div 
        className="absolute bottom-0 right-0 rounded-full border-2 border-white z-20"
        style={{
          backgroundColor: getStatusColor(),
          width: size === 'sm' ? '8px' : size === 'lg' ? '12px' : '10px',
          height: size === 'sm' ? '8px' : size === 'lg' ? '12px' : '10px',
        }}
      />
    </div>
  );
};

export default CollectorProfileBadge;