# Components Module (src/components/)

Reusable UI components (Shadcn UI style + Tailwind CSS v4). Uses Base UI primitives instead of Radix (no `asChild` prop).

---

## 💎 Golden Rules

- **Use CSS Variables**: Style via semantic CSS variables in `globals.css` (e.g., `bg-background`, `text-foreground`). No hardcoded hex colors.
- **Use Dialog Helpers**: Modals + admin dialogs executing server mutations → use `useDialogAction` hook. Manages loading, toasts, refresh, modal dismiss.
- **Entity Form Lifecycle**: Edit forms must reset to current entity values on opening or when the entity ID/editable persisted fields change. Depend on those scalar values so an unchanged DTO object recreated by the server does not discard an active draft.
- **User Mutation Convergence**: User edit/ban/unban dialogs use `useDialogAction` to refresh the current server-rendered list after successful Better Auth mutations. Edit performs independent name and role requests; if the name persists but the role fails, refresh the list while retaining the failure UX. Do not reset Nuqs query state or copy the server list into optimistic client state.
- **Named Exports**: Named exports for all helper components.
- **Keep Pages Clean**: Components → `src/components/`. `src/app/` strictly Next.js routing.
- **Sign-out and history**: Use `signOutAndRedirect()` from `auth/sign-out.ts` for client sign-out flows. A full document replacement drops the App Router's in-memory state. `DashboardShell` hides the document before a browser back/forward cache snapshot and reloads it on restoration for a fresh server session check.
- **Client-Side Permission Checks**: Action buttons and row actions use synchronous `authClient.admin.checkRolePermission` with a simple catalog-derived AND request. Compose OR only when needed with separate native calls per alternative; `anyOf` is not a native client payload. Hide/disable unauthorized controls and hide the entire dropdown cell if all actions are restricted. These checks are UX only; pages, custom actions and native Better Auth endpoints keep server authority. `Novo Usuário` requires `user: ["create", "set-role"]` because its form submits a role; row actions retain individual capability checks.
- **Hydration-Stable Permission Inputs**: When a protected Server Component already has the validated session, pass the validated role (a single role in the current NBPS baseline) and current user ID to SSR-rendered Client Components as serializable props. Use those stable inputs for the initial permission-gated tree; do not make the first render depend on an asynchronously hydrated `useSession()` result. Role-model evolution is governed by `src/lib/auth/AGENTS.md`.
- **Base UI Menu Labels**: `DropdownMenuLabel` wraps `Menu.GroupLabel` and must be nested inside `DropdownMenuGroup` (or the corresponding radio group) together with the items it labels.

---

## 📂 Directories

- `ui/` — Low-level primitive components via Shadcn UI (excluded from Biome checks).
- `auth/` — Auth forms (e.g., `SignInForm`, `ForgotPasswordForm`).
- `dashboard/` — Server-side dashboard shell, headers, banners.
- `data-table/` — Core DataTable, pagination, URL sync.
- `sidebar/` — Sidebar with server-side in-memory permission filtering.
- `users/` — Admin components (edit/delete/ban dialogs, row actions, columns).

---

## 🛠️ Implementation Patterns

### 1. Dialog Orchestration with `useDialogAction`
Simple buttons or confirmation dialogs invoking Server Actions → use `useDialogAction`:

```typescript
import { deleteUserAction } from "@/actions/delete-user.action";
import { useDialogAction } from "@/lib/use-dialog-action";

interface DeleteUserDialogProps {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteUserDialog({
  userId,
  open,
  onOpenChange,
  onSuccess,
}: DeleteUserDialogProps) {
  const { loading, execute } = useDialogAction({
    successMessage: "Usuário excluído.",
    onSuccess,
  });

  async function handleDelete() {
    const ok = await execute(() => deleteUserAction({ userId }));
    if (ok) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Button onClick={handleDelete} disabled={loading}>
        {loading ? "Excluindo..." : "Excluir"}
      </Button>
    </Dialog>
  );
}
```

### 2. Identity Check helper
```typescript
import { useSession } from "@/lib/auth";
import { isCurrentUser } from "@/lib/user-helpers";

const { data: session } = useSession();
const isMe = isCurrentUser(session, user.id);
```

### 3. Client-Side Permission Checks (UX Toggle)
Actions requiring specific resource permissions → sync client check:

```typescript
import { authClient } from "@/lib/auth";
import type { Role } from "@/lib/db/generated/enums";

export function CreateItemButton({ role }: { role: Role }) {
  const canCreate = authClient.admin.checkRolePermission({
    role,
    permissions: { item: ["create"] },
  });

  if (!canCreate) return null;

  return <Button>Criar Item</Button>;
}
```

Table actions (row actions): check individual actions, hide dropdown trigger entirely if user has no permissions:

```typescript
import { authClient } from "@/lib/auth";
import type { Role } from "@/lib/db/generated/enums";

interface Item {
  id: string;
}

export function ItemRowActions({ item, role }: { item: Item; role: Role }) {
  const canEdit = authClient.admin.checkRolePermission({ role, permissions: { item: ["update"] } });
  const canDelete = authClient.admin.checkRolePermission({ role, permissions: { item: ["delete"] } });

  if (!canEdit && !canDelete) return null; // Hide dropdown trigger completely

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Ações</DropdownMenuTrigger>
      <DropdownMenuContent>
        {canEdit && <DropdownMenuItem>Editar</DropdownMenuItem>}
        {canDelete && <DropdownMenuItem>Excluir</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

---

## 🚫 Common AI Anti-Patterns to Avoid
1. **Prisma in UI**: Never `prisma.*` in UI components. Use Server Actions.
2. **Hardcoding Colors**: Avoid `bg-[#001122]`. Use Tailwind theme tokens.
3. **Slow / Async Client Permissions**: Never `authClient.admin.hasPermission` or async network in client components for layout permissions. Always sync in-memory `authClient.admin.checkRolePermission({ role, permissions })`.
