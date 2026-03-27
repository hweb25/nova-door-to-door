import React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

// Basic skeleton element
export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div className={cn("h-4 w-full rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse", className)} />
  );
};

// Card skeleton with common patterns
export const CardSkeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div className={cn("p-6 rounded-xl bg-white dark:bg-gray-800 shadow-md", className)}>
      <Skeleton className="h-6 w-2/5 mb-4" />
      <Skeleton className="h-20 mb-6" />
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
};

// Avatar skeleton
export const AvatarSkeleton: React.FC<SkeletonProps & { size?: "sm" | "md" | "lg" }> = ({ 
  className,
  size = "md" 
}) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  };

  return (
    <div className={cn("rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse", sizeClasses[size], className)} />
  );
};

// Row skeleton for tables
export const TableRowSkeleton: React.FC<SkeletonProps & { columns?: number }> = ({ 
  className,
  columns = 4
}) => {
  return (
    <div className={cn("w-full flex items-center space-x-4 py-3", className)}>
      <AvatarSkeleton size="sm" />
      <div className="flex-1 space-y-2">
        {Array(columns).fill(0).map((_, index) => (
          <Skeleton 
            key={index} 
            className={`h-3 ${index === 0 ? 'w-1/3' : index === columns - 1 ? 'w-1/4' : 'w-1/2'}`}
          />
        ))}
      </div>
    </div>
  );
};

// Data point skeleton for charts
export const DataPointSkeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Skeleton className="h-3 w-3 rounded-full" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
};

// Form field skeleton
export const FormFieldSkeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div className={cn("space-y-2", className)}>
      <Skeleton className="h-4 w-1/4" />
      <Skeleton className="h-10" />
    </div>
  );
};