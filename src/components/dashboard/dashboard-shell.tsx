"use client";

import type { ReactNode } from "react";
import { useSidebar } from "@/components/sidebar/sidebar-provider";

export function DashboardShell({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();

  return (
    <div
      className="group/shell flex min-h-dvh bg-background max-md:flex-col max-md:font-(family-name:--font-geist-sans)"
      data-collapsed={collapsed}
      style={
        {
          "--sidebar-width": collapsed ? "3.5rem" : "14rem",
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
