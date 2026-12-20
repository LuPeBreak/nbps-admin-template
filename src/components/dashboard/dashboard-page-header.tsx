import type { ReactNode } from "react";

export interface DashboardPageHeaderProps {
  title: string;
  subtitle: string;
  children?: ReactNode;
}

export function DashboardPageHeader({
  title,
  subtitle,
  children,
}: DashboardPageHeaderProps) {
  return (
    <div className="mb-5 md:mb-6">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground md:text-base">
        {subtitle}
      </p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
