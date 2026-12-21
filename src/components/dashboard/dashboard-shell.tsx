"use client";

import { type ReactNode, useEffect } from "react";
import { useSidebar } from "@/components/sidebar/sidebar-provider";

export function DashboardShell({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();

  useEffect(() => {
    // Hide the whole document, including portaled menus, before a bfcache
    // snapshot. Let the server check the current session before showing it again.
    function onPageHide(event: PageTransitionEvent) {
      if (event.persisted) document.body.hidden = true;
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }

    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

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
