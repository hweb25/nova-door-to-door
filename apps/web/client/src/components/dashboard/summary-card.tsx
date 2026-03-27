import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ArrowUp, ArrowDown } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change: {
    value: string | number;
    isPositive: boolean;
    text: string;
  };
  iconBgColor: string;
  iconColor: string;
  isLoading?: boolean;
  delay?: number;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  icon,
  change,
  iconBgColor,
  iconColor,
  isLoading = false,
  delay = 0
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [loadedValue, setLoadedValue] = useState<string | number>('');
  const [isValueLoaded, setIsValueLoaded] = useState(false);
  
  // Animation for card appearance
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    
    return () => clearTimeout(timer);
  }, [delay]);
  
  // Animate value counting up
  useEffect(() => {
    if (isLoading || !isVisible) return;
    
    let start = 0;
    const end = typeof value === 'number' ? value : parseFloat(value) || 0;
    const duration = 1200;
    const increment = end / (duration / 16); // 60fps
    
    // Don't animate if value is not a number or is small
    if (isNaN(end) || end < 10) {
      setLoadedValue(value);
      setIsValueLoaded(true);
      return;
    }
    
    // Handle string values with currency symbols
    const prefix = typeof value === 'string' ? value.replace(/[0-9,.]/g, '') : '';
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setLoadedValue(value);
        setIsValueLoaded(true);
      } else {
        const formattedValue = Math.floor(start).toLocaleString();
        setLoadedValue(`${prefix}${formattedValue}`);
      }
    }, 16);
    
    return () => clearInterval(timer);
  }, [value, isLoading, isVisible]);
  
  return (
    <Card 
      className={`
        glass-card overflow-hidden relative group 
        ${isVisible ? 'animate-slideUpFade' : 'opacity-0'}
        ${isLoading ? 'animate-pulse-custom' : ''}
        hover:shadow-xl transition-all duration-300 border-l-4 border-l-primary hover:translate-y-[-4px]
        bg-gradient-to-br from-white to-primary/5 dark:from-gray-900 dark:to-primary/10
      `}
      style={{ 
        animationDelay: `${delay}ms`
      }}
    >
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-2">
              {/* Modern gradient icon with improved shadow */}
              <div className={`
                h-10 w-10 rounded-full bg-gradient-to-br ${iconBgColor} flex items-center justify-center ${iconColor}
                shadow-lg shadow-${iconBgColor.split('-')[1]}-500/20 
                group-hover:scale-110 transition-all duration-300 mr-3
                ${isLoading ? 'opacity-70' : ''}
              `}>
                {icon}
              </div>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{title}</p>
            </div>
            
            {isLoading ? (
              <div className="mt-2 mb-3 flex items-center space-x-2">
                <LoadingSpinner size="sm" color="primary" />
                <span className="text-gray-400 dark:text-gray-500 text-sm">Loading data...</span>
              </div>
            ) : (
              <>
                <h3 className={`
                  text-3xl font-bold mt-1 text-gray-800 dark:text-gray-100
                  ${isValueLoaded ? '' : 'transition-all duration-300'}
                `}>
                  {loadedValue}
                </h3>
                
                <div className={`
                  inline-flex items-center px-2 py-0.5 mt-2 text-xs font-medium rounded-md
                  ${change.isPositive ? 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}
                  transition-all duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}
                `} style={{ transitionDelay: '300ms' }}>
                  {change.isPositive ? 
                    <ArrowUp className="h-3 w-3 mr-1" /> : 
                    <ArrowDown className="h-3 w-3 mr-1" />
                  }
                  {change.value} {change.text}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Decorative progress bar with gradient */}
      <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 absolute bottom-0 left-0">
        <div 
          className={`h-full w-0 rounded-r-full bg-gradient-to-r from-${iconBgColor.split('-')[1]}-400 to-${iconBgColor.split('-')[1]}-600 transition-all duration-1000 ease-out`}
          style={{ 
            width: isVisible ? '100%' : '0%',
            transitionDelay: `${delay + 300}ms`
          }}
        ></div>
      </div>
    </Card>
  );
};

export default SummaryCard;
