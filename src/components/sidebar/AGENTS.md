# Sidebar Module (src/components/sidebar/)

Main dashboard navigation. Filters links in the Server Component using the validated session role, with no additional DB or HTTP queries per link.

## Rules

- **Destination Capabilities**: Each link may declare a shared `PermissionRequirement`: a simple AND request or `anyOf` across complete AND alternatives. `DashboardSidebar` evaluates it with `hasPermission` and the shared role objects.
- **Optional Requirement**: Links without a requirement remain visible to all authenticated users. A declared empty or malformed requirement is denied.
- **User Management**: The users destination requires `{ user: ["list"] }`, matching its page and query action. There is no separate menu permission catalog or universal `list` requirement for links.
- **Server Authority**: Navigation filtering is UX. Destination pages and server operations must enforce their own authorization, including contextual domain rules where needed.
- **Stable Inputs**: Receive the validated role from the protected layout; keep filtering server-side and delegate interactive rendering to the existing Client Components.
- **Responsive Navigation**: Below Tailwind `md` (48rem), the mobile header opens a modal drawer. Reuse the same server-filtered navigation in both layouts. The drawer always shows labels and closes on navigation or a switch to desktop. Keep desktop collapse state independent and match the drawer's media query to the CSS breakpoint.

## Files

- `dashboard-sidebar.tsx` (server) — Filters links and composes shared navigation and account controls.
- `sidebar-config.ts` (shared) — Link configuration and optional capability requirements.
- `sidebar-provider.tsx` (client) — Desktop collapse state and shared navigation context.
- `responsive-sidebar.tsx` (client) — Desktop sidebar, mobile header and Base UI dialog. Unmount the inactive layout after hydration so portaled menus close on resize.
- `sidebar-link.tsx` (client) — Active link rendering and collapsed tooltip.
- `sidebar-toggle.tsx` (client) — Desktop collapse button.
- `nav-user.tsx` (client) — Profile settings and sign-out dropdown.

## Adding a Link

Register the route, Portuguese label and icon in `sidebarLinks`. If the destination requires a capability, reference that catalog-derived requirement directly, for example:

```typescript
{ href: "/dashboard/admin/users", label: "Usuários", icon: Users, permission: { user: ["list"] } }
```

Keep the destination page's gate aligned. Do not add a separate navigation permission or a database lookup per link.
