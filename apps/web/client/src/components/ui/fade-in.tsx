import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface FadeInProps {
  show: boolean;
  duration?: number;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}

const FadeIn: React.FC<FadeInProps> = ({
  show,
  duration = 300,
  delay = 0,
  className,
  children,
}) => {
  const [shouldRender, setShouldRender] = useState(show);

  useEffect(() => {
    if (show) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration]);

  if (!shouldRender) return null;

  return (
    <div
      className={cn(
        "transition-opacity",
        show ? "opacity-100" : "opacity-0",
        className
      )}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: delay ? `${delay}ms` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export { FadeIn };
export default FadeIn;