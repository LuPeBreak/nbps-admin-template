import { hasPermission } from "@/lib/auth/permissions";
import type { Role } from "@/lib/db/generated/enums";
import { NavUser } from "./nav-user";
import { ResponsiveSidebar } from "./responsive-sidebar";
import { sidebarLinks } from "./sidebar-config";
import { SidebarLink } from "./sidebar-link";

interface DashboardSidebarProps {
  role: Role;
  name: string;
  email: string;
}

/**
 * Server Component: filters destination capabilities without additional queries.
 * Both layouts share the filtered navigation and account controls.
 */
export function DashboardSidebar({ role, name, email }: DashboardSidebarProps) {
  const visibleLinks = sidebarLinks.filter(
    (link) =>
      link.permission === undefined || hasPermission(role, link.permission),
  );

  const brand = (
    <div className="flex items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
      >
        N
      </span>
      <span className="max-w-32 truncate text-lg font-bold tracking-tight transition-[max-width,opacity] duration-200 ease-linear motion-reduce:transition-none md:group-data-[collapsed=true]/shell:max-w-0 md:group-data-[collapsed=true]/shell:opacity-0">
        NBPS
      </span>
    </div>
  );

  return (
    <ResponsiveSidebar brand={brand}>
      <nav
        aria-label="Principal"
        className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-4"
      >
        <ul className="flex w-full flex-col gap-1">
          {visibleLinks.map((link) => (
            <li key={link.href} className="w-full">
              <SidebarLink
                href={link.href}
                label={link.label}
                icon={<link.icon className="h-4 w-4" />}
                exact={link.href === "/dashboard"}
              />
            </li>
          ))}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-border/40 p-2">
        <NavUser name={name} email={email} />
      </div>
    </ResponsiveSidebar>
  );
}
