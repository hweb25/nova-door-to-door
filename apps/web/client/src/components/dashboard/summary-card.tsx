import React, { useState, useEffect } from "react";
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

// Mini sparkline SVG component
const MiniSparkline: React.FC<{ positive: boolean; delay: number }> = ({ positive, delay }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay + 600);
    return () => clearTimeout(t);
  }, [delay]);

  const points = positive
    ? "0,24 8,20 16,22 24,16 32,18 40,12 48,14 56,8 64,10 72,4"
    : "0,8 8,10 16,6 24,14 32,12 40,18 48,16 56,20 64,22 72,24";

  const gradientId = `sparkGrad-${positive ? 'up' : 'down'}-${delay}`;

  return (
    <svg
      width="72"
      height="28"
      viewBox="0 0 72 28"
      className={`transition-opacity duration-700 ${visible ? 'opacity-50' : 'opacity-0'}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={positive ? '#10B981' : '#EF4444'} stopOpacity="0.8" />
          <stop offset="100%" stopColor={positive ? '#06B6D4' : '#F59E0B'} stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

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

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (isLoading || !isVisible) return;

    let start = 0;
    const end = typeof value === 'number' ? value : parseFloat(value.replace(/[^0-9.]/g, '')) || 0;
    const duration = 1200;
    const increment = end / (duration / 16);

    if (isNaN(end) || end < 10) {
      setLoadedValue(value);
      setIsValueLoaded(true);
      return;
    }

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

  // Determine gradient colors based on iconBgColor
  const getGradient = () => {
    if (iconBgColor.includes('emerald')) return { from: '#10B981', to: '#06B6D4' };
    if (iconBgColor.includes('green')) return { from: '#059669', to: '#10B981' };
    if (iconBgColor.includes('indigo')) return { from: '#6366F1', to: '#8B5CF6' };
    if (iconBgColor.includes('slate')) return { from: '#475569', to: '#64748B' };
    return { from: '#10B981', to: '#06B6D4' };
  };

  const gradient = getGradient();

  return (
    <div
      className={`
        relative group overflow-hidden rounded-2xl
        ${isVisible ? 'animate-slideUpFade' : 'opacity-0'}
        ${isLoading ? 'animate-pulse-custom' : ''}
        transition-all duration-500
      `}
      style={{
        animationDelay: `${delay}ms`,
        background: 'rgba(26, 31, 46, 0.8)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.03)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px) scale(1.01)';
        e.currentTarget.style.boxShadow = `0 20px 50px rgba(0, 0, 0, 0.3), 0 0 30px ${gradient.from}15, inset 0 1px 0 rgba(255, 255, 255, 0.06)`;
        e.currentTarget.style.borderColor = `${gradient.from}25`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.03)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
      }}
    >
      {/* Top glass reflection */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }}
      />

      {/* Gradient accent line at top */}
      <div className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`,
          opacity: 0.6,
        }}
      />

      <div className="p-5 relative z-10">
        <div className="flex items-start justify-between mb-3">
          {/* Icon with gradient background */}
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
            style={{
              background: `linear-gradient(135deg, ${gradient.from}20, ${gradient.to}20)`,
              border: `1px solid ${gradient.from}20`,
              boxShadow: `0 0 15px ${gradient.from}10`,
            }}
          >
            <span style={{ color: gradient.from }}>{icon}</span>
          </div>

          {/* Mini sparkline */}
          <MiniSparkline positive={change.isPositive} delay={delay} />
        </div>

        <p className="text-xs font-medium text-slate-400 mb-1">{title}</p>

        {isLoading ? (
          <div className="mt-2 mb-3 flex items-center space-x-2">
            <LoadingSpinner size="sm" color="primary" />
            <span className="text-slate-500 text-xs">Chargement...</span>
          </div>
        ) : (
          <>
            <h3 className="nova-stat-value text-white mb-2 animate-counter-up">
              {loadedValue}
            </h3>

            <div
              className={`
                inline-flex items-center px-2 py-1 text-[11px] font-semibold rounded-lg
                transition-all duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}
              `}
              style={{
                transitionDelay: '300ms',
                background: change.isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: change.isPositive ? '#34D399' : '#F87171',
                border: `1px solid ${change.isPositive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'}`,
              }}
            >
              {change.isPositive ?
                <ArrowUp className="h-3 w-3 mr-1" /> :
                <ArrowDown className="h-3 w-3 mr-1" />
              }
              {change.value} {change.text}
            </div>
          </>
        )}
      </div>

      {/* Bottom gradient progress bar */}
      <div className="h-[3px] w-full absolute bottom-0 left-0" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div
          className="h-full w-0 rounded-r-full transition-all duration-1500 ease-out"
          style={{
            width: isVisible ? '100%' : '0%',
            transitionDelay: `${delay + 300}ms`,
            transitionDuration: '1.5s',
            background: `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`,
            boxShadow: `0 0 8px ${gradient.from}40`,
          }}
        />
      </div>
    </div>
  );
};

export default SummaryCard;
