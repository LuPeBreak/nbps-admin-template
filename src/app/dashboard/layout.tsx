import { DashboardShell, ImpersonationBanner } from "@/components/dashboard";
import { DashboardSidebar } from "@/components/sidebar/dashboard-sidebar";
import { SidebarProvider } from "@/components/sidebar/sidebar-provider";
import { requireSession } from "@/lib/auth/require-session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const role = session.user.role;

  return (
    <SidebarProvider>
      <DashboardShell>
        <DashboardSidebar
          role={role}
          name={session.user.name}
          email={session.user.email}
        />

        <div className="flex min-w-0 flex-1 flex-col md:pl-(--sidebar-width) md:transition-[padding-left] md:duration-200 md:ease-linear motion-reduce:transition-none">
          <ImpersonationBanner />
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </DashboardShell>
    </SidebarProvider>
  );
}
