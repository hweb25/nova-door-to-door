import React from "react";
import { cn } from "@/lib/utils";
import { Check, AlertCircle, Clock, X } from "lucide-react";

type StatusType = "success" | "error" | "warning" | "info" | "loading" | "pending";

interface StatusIndicatorProps {
  status: StatusType;
  text?: string;
  animate?: boolean;
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  text,
  animate = true,
  className,
  iconOnly = false,
  size = "md"
}) => {
  const sizeClasses = {
    sm: "text-xs p-1",
    md: "text-sm p-1.5",
    lg: "text-base p-2",
  };

  const iconSizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const renderIcon = () => {
    switch (status) {
      case "success":
        return <Check className={cn(iconSizeClasses[size])} />;
      case "error":
        return <X className={cn(iconSizeClasses[size])} />;
      case "warning":
        return <AlertCircle className={cn(iconSizeClasses[size])} />;
      case "info":
        return <AlertCircle className={cn(iconSizeClasses[size])} />;
      case "loading":
        return (
          <svg 
            className={cn("animate-spin", iconSizeClasses[size])} 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24"
          >
            <circle 
              className="opacity-25" 
              cx="12" 
              cy="12" 
              r="10" 
              stroke="currentColor" 
              strokeWidth="4"
            ></circle>
            <path 
              className="opacity-75" 
              fill="currentColor" 
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        );
      case "pending":
        return <Clock className={cn(iconSizeClasses[size])} />;
      default:
        return null;
    }
  };
  
  const statusColors = {
    success: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    error: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    loading: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    pending: "bg-gray-100 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300",
  };

  // Special animation for different states
  const animationClasses = animate ? 
    status === "loading" ? "animate-pulse" : 
    status === "success" ? "animate-fadeIn" : 
    status === "error" ? "animate-shake" : "" 
    : "";

  if (iconOnly) {
    return (
      <span 
        className={cn(
          "inline-flex items-center justify-center rounded-full", 
          statusColors[status], 
          animationClasses, 
          iconSizeClasses[size], 
          className
        )}
      >
        {renderIcon()}
      </span>
    );
  }

  return (
    <span 
      className={cn(
        "inline-flex items-center rounded-full", 
        statusColors[status], 
        sizeClasses[size], 
        animationClasses, 
        className
      )}
    >
      {renderIcon()}
      {text && <span className={`ml-1.5 font-medium`}>{text}</span>}
    </span>
  );
};

export { StatusIndicator };
export default StatusIndicator;