import { describe, expect, it, vi } from "vitest";

// These assertions inspect calls made once at module initialization.
vi.setConfig({ clearMocks: false });

const mocks = vi.hoisted(() => ({
  adminClient: vi.fn((options: unknown) => ({ options })),
  betterAuth: vi.fn((options: unknown) => ({ options })),
  createAuthClient: vi.fn((_options: unknown) => ({
    signIn: vi.fn(),
    signOut: vi.fn(),
    signUp: vi.fn(),
    useSession: vi.fn(),
  })),
  prismaAdapter: vi.fn(() => ({ adapter: "prisma" })),
  renderEmail: vi.fn(),
  sendEmail: vi.fn(),
  serverAdmin: vi.fn((options: unknown) => ({ options })),
}));

vi.mock("better-auth", () => ({ betterAuth: mocks.betterAuth }));
vi.mock("better-auth/adapters/prisma", () => ({
  prismaAdapter: mocks.prismaAdapter,
}));
vi.mock("better-auth/plugins", () => ({ admin: mocks.serverAdmin }));
vi.mock("better-auth/client/plugins", () => ({
  adminClient: mocks.adminClient,
}));
vi.mock("better-auth/react", () => ({
  createAuthClient: mocks.createAuthClient,
}));
vi.mock("@/env", () => ({
  env: {
    EMAIL_FROM_NAME: "NBPS",
    BETTER_AUTH_URL: "https://nbps.lupe.dev.br",
  },
}));
vi.mock("@/lib/db", () => ({ prisma: {} }));
vi.mock("@/lib/email", () => ({
  ResetPasswordEmail: () => null,
  renderEmail: mocks.renderEmail,
  sendEmail: mocks.sendEmail,
}));

import { ac, admin as adminRole, roles, user as userRole } from "./permissions";
import "./auth";
import "./auth-client";

interface RoleWiring {
  ac?: unknown;
  roles?: {
    admin?: unknown;
    user?: unknown;
  };
}

interface PluginConfiguration {
  plugins?: unknown[];
}

function expectSharedRoleWiring(options: RoleWiring | undefined) {
  expect(options?.ac).toBe(ac);
  expect(options?.roles).toBe(roles);
  expect(options?.roles?.admin).toBe(adminRole);
  expect(options?.roles?.user).toBe(userRole);
}

describe("Better Auth role wiring contract", () => {
  it("uses the bounded dynamic URL policy without disabling origin or cookie protections", () => {
    expect(mocks.betterAuth.mock.calls[0]?.[0]).toMatchObject({
      baseURL: {
        allowedHosts: ["nbps.lupe.dev.br", "*.nbps.lupe.dev.br"],
        protocol: "https",
        fallback: "https://nbps.lupe.dev.br",
      },
      advanced: { trustedProxyHeaders: true },
    });
    const configuration = mocks.betterAuth.mock.calls[0]?.[0] as {
      advanced: Record<string, unknown>;
      trustedOrigins?: unknown;
    };
    expect(configuration.trustedOrigins).toBeUndefined();
    expect(configuration.advanced.disableCSRFCheck).toBeUndefined();
    expect(configuration.advanced.disableOriginCheck).toBeUndefined();
    expect(configuration.advanced.crossSubDomainCookies).toBeUndefined();
  });

  it("passes the shared access control and roles to the server admin plugin", () => {
    expect(mocks.serverAdmin).toHaveBeenCalledOnce();
    const options = mocks.serverAdmin.mock.calls[0]?.[0] as
      | RoleWiring
      | undefined;
    const configuration = mocks.betterAuth.mock.calls[0]?.[0] as
      | PluginConfiguration
      | undefined;
    const plugin = mocks.serverAdmin.mock.results[0]?.value;

    expectSharedRoleWiring(options);
    expect(options).toMatchObject({
      defaultRole: "user",
      adminRoles: ["admin"],
    });
    expect(configuration?.plugins).toContain(plugin);
  });

  it("passes the shared access control and roles to the client admin plugin", () => {
    expect(mocks.adminClient).toHaveBeenCalledOnce();
    const options = mocks.adminClient.mock.calls[0]?.[0] as
      | RoleWiring
      | undefined;
    const configuration = mocks.createAuthClient.mock.calls[0]?.[0] as
      | PluginConfiguration
      | undefined;
    const plugin = mocks.adminClient.mock.results[0]?.value;

    expectSharedRoleWiring(options);
    expect(configuration?.plugins).toContain(plugin);
  });
});
