import { UserCog } from "lucide-react";
import { Suspense } from "react";
import { getAdminStatsAction } from "@/actions/get-admin-stats.action";
import { DashboardPageHeader, DashboardShortcut } from "@/components/dashboard";
import { hasPermission } from "@/lib/auth/permissions";
import { requireSession } from "@/lib/auth/require-session";

export default async function DashboardPage() {
  const session = await requireSession();
  const role = session.user.role;
  const canManageUsers = hasPermission(role, { user: ["list"] });

  return (
    <div>
      <DashboardPageHeader
        title="Visão Geral"
        subtitle={
          canManageUsers
            ? "Gerencie sua aplicação pelo painel administrativo."
            : "Gerencie as informações da sua conta."
        }
      />

      {canManageUsers && (
        <Suspense
          fallback={
            <div className="mb-5 grid overflow-hidden rounded-2xl sm:mb-8 sm:grid-cols-3 sm:gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse bg-muted sm:h-[104px] sm:rounded-2xl"
                />
              ))}
            </div>
          }
        >
          <StatsSection />
        </Suspense>
      )}

      <div className="grid gap-3 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {canManageUsers && (
          <DashboardShortcut
            href="/dashboard/admin/users"
            title="Gerenciar Usuários"
            description="Criar, editar e gerenciar contas de usuário"
            icon={
              <svg
                aria-hidden="true"
                className="h-5 w-5 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
                />
              </svg>
            }
          />
        )}
        <DashboardShortcut
          href="/dashboard/profile"
          title="Meu Perfil"
          description="Editar nome e alterar senha"
          icon={<UserCog className="size-5 text-primary" strokeWidth={1.5} />}
          className="md:hidden"
        />
      </div>
    </div>
  );
}

async function StatsSection() {
  const result = await getAdminStatsAction();
  if (!result.success || !result.data) return null;
  const { total, admins, users } = result.data;
  const stats = [
    { label: "Total de Usuários", value: total },
    { label: "Administradores", value: admins },
    { label: "Usuários", value: users },
  ];

  return (
    <dl className="mb-5 grid max-sm:divide-y max-sm:rounded-2xl max-sm:border max-sm:bg-card/50 sm:mb-8 sm:grid-cols-3 sm:gap-4">
      {stats.map(({ label, value }) => (
        <div
          key={label}
          className="px-4 py-3 max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-2 sm:rounded-2xl sm:border sm:bg-card/50 sm:p-5 sm:backdrop-blur-sm"
        >
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-2xl font-bold sm:mt-1 sm:text-3xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
