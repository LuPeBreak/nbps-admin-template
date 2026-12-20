"use client";

import { ChevronsUpDown, LogOut, Moon, Sun, UserCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useSidebar } from "@/components/sidebar/sidebar-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils/get-initials";

interface NavUserProps {
  name: string;
  email: string;
}

export function NavUser({ name, email }: NavUserProps) {
  const { collapsed, onNavigate } = useSidebar();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none max-md:p-3"
        aria-label={collapsed ? `Abrir menu de ${name}` : undefined}
        title={collapsed ? name : undefined}
      >
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>
        <div
          className={cn(
            "min-w-0 max-w-48 flex-1 truncate text-left transition-[max-width,opacity] duration-200 ease-linear motion-reduce:transition-none",
            collapsed ? "pointer-events-none max-w-0 opacity-0" : "opacity-100",
          )}
        >
          <p className="truncate text-xs font-medium max-md:text-sm">{name}</p>
          <p className="truncate text-[10px] text-muted-foreground max-md:text-xs">
            {email}
          </p>
        </div>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground md:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="top"
        className="w-48 max-md:w-60 max-md:font-(family-name:--font-geist-sans) max-md:[&_[role=menuitem]]:min-h-11"
      >
        <div className="px-2 py-1.5">
          <p className="truncate text-xs font-medium max-md:text-sm">{name}</p>
          <p className="truncate text-[10px] text-muted-foreground max-md:text-xs">
            {email}
          </p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            onNavigate?.();
            router.push("/dashboard/profile");
          }}
        >
          <UserCog className="mr-2 h-4 w-4" />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme(isDark ? "light" : "dark")}>
          {isDark ? (
            <>
              <Sun className="mr-2 h-4 w-4" />
              Modo Claro
            </>
          ) : (
            <>
              <Moon className="mr-2 h-4 w-4" />
              Modo Escuro
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={async () => {
            await signOut();
            router.push("/sign-in");
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
