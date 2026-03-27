import React from "react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "xs" | "sm" | "md" | "lg";
  color?: "primary" | "secondary" | "accent" | "white";
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  color = "primary",
  className,
}) => {
  const sizeClasses = {
    xs: "h-4 w-4 border-2",
    sm: "h-6 w-6 border-2",
    md: "h-8 w-8 border-3",
    lg: "h-12 w-12 border-4",
  };

  const colorClasses = {
    primary: "border-primary/30 border-t-primary",
    secondary: "border-secondary/30 border-t-secondary",
    accent: "border-accent/30 border-t-accent",
    white: "border-white/30 border-t-white",
  };

  return (
    <div 
      className={cn(
        "rounded-full animate-spin", 
        sizeClasses[size], 
        colorClasses[color],
        className
      )}
      role="status"
      aria-label="Loading"
    />
  );
};

export { LoadingSpinner };
export default LoadingSpinner;