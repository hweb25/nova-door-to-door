import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageTitleProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  className?: string;
}

export function PageTitle({ title, subtitle, children, className }: PageTitleProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6", className)}>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {children && <div className="mt-4 sm:mt-0">{children}</div>}
    </div>
  );
}