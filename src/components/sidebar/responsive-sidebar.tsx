"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SidebarContext } from "./sidebar-provider";
import { SidebarToggle } from "./sidebar-toggle";

interface ResponsiveSidebarProps {
  brand: ReactNode;
  children: ReactNode;
}

export function ResponsiveSidebar({ brand, children }: ResponsiveSidebarProps) {
  // CSS selects the initial layout. After hydration, unmount inactive menus
  // so a portaled dropdown or drawer cannot outlive its trigger on resize.
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 48rem)");
    const sync = () => setDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return (
    <>
      {desktop !== false && (
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-[var(--sidebar-width)] flex-col border-r border-border/40 bg-card/70 backdrop-blur-xl transition-[width] duration-200 ease-linear motion-reduce:transition-none md:flex">
          <div className="flex h-16 items-center overflow-hidden border-b border-border/40 px-3">
            {brand}
          </div>
          {children}
          <SidebarToggle />
        </aside>
      )}
      {!desktop && <MobileSidebar brand={brand}>{children}</MobileSidebar>}
    </>
  );
}

function MobileSidebar({ brand, children }: ResponsiveSidebarProps) {
  const pathname = usePathname();
  const actions = useRef<Dialog.Root.Actions>(null);
  const close = () => actions.current?.close();

  return (
    <Dialog.Root key={pathname} actionsRef={actions}>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b bg-background px-4 md:hidden">
        {brand}
        <Dialog.Trigger
          aria-label="Abrir menu de navegação"
          render={<Button variant="ghost" className="-mr-2 h-11 gap-2" />}
        >
          <Menu className="size-5" />
          Menu
        </Dialog.Trigger>
      </header>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/30 motion-safe:transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-background/70" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[calc(100%-3rem)] flex-col bg-card pb-[env(safe-area-inset-bottom)] font-(family-name:--font-geist-sans) text-card-foreground shadow-xl outline-none motion-safe:transition-transform motion-safe:duration-200 data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
          <div className="flex h-14 shrink-0 items-center justify-between border-b px-4">
            <Dialog.Title className="text-base font-semibold">
              Menu de navegação
            </Dialog.Title>
            <Dialog.Close
              aria-label="Fechar menu"
              render={
                <Button variant="ghost" size="icon" className="-mr-2 size-11" />
              }
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <SidebarContext
            value={{ collapsed: false, toggle: close, onNavigate: close }}
          >
            {children}
          </SidebarContext>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
