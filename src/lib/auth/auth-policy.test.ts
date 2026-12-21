import { beforeEach, expect, it, vi } from "vitest";
import { auth } from "./auth";

const db = vi.hoisted(() => ({
  user: [],
  account: [],
  session: [],
  verification: [],
}));

vi.mock("@/env", () => ({
  env: {
    BETTER_AUTH_URL: "https://app.example.test",
    EMAIL_FROM_NAME: "NBPS",
  },
}));
vi.mock("@/lib/db", () => ({ prisma: {} }));
vi.mock("better-auth/adapters/prisma", async () => {
  const { memoryAdapter } = await import("better-auth/adapters/memory");
  return { prismaAdapter: () => memoryAdapter(db) };
});

beforeEach(() => {
  for (const rows of Object.values(db)) rows.length = 0;
});

const member = {
  email: "ana@example.test",
  name: "Ana Silva",
  password: "Test-only-password-123!",
};

function post(
  path: string,
  body: object,
  headers: Record<string, string> = {},
) {
  const origin = "https://app.example.test";
  return auth.handler(
    new Request(`${origin}/api/auth${path}`, {
      method: "POST",
      headers: {
        origin,
        "content-type": "application/json",
        "x-forwarded-for": "192.0.2.1",
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  );
}

async function signIn(email: string, ip = "192.0.2.1") {
  const response = await post(
    "/sign-in/email",
    { email, password: member.password },
    { "x-forwarded-for": ip },
  );
  expect(response.status).toBe(200);
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  return { cookie };
}

it("rejects the previous session cookie after signing out", async () => {
  await auth.api.createUser({ body: member });
  const sessionHeaders = await signIn(member.email, "192.0.2.4");
  const headers = new Headers(sessionHeaders);
  expect(await auth.api.getSession({ headers })).toBeTruthy();

  const response = await post("/sign-out", {}, sessionHeaders);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ success: true });
  expect(await auth.api.getSession({ headers })).toBeNull();
});

it("rejects public email signup without creating an account or session", async () => {
  const response = await post("/sign-up/email", member);

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    code: "EMAIL_PASSWORD_SIGN_UP_DISABLED",
  });
  expect(db).toMatchObject({ user: [], account: [], session: [] });
});

it("allows trusted bootstrap and restricts HTTP user creation to admins", async () => {
  const admin = {
    ...member,
    email: "admin@example.test",
    role: "admin" as const,
  };
  await auth.api.createUser({ body: admin });
  const adminHeaders = await signIn(admin.email);
  const path = "/admin/create-user";

  expect((await post(path, member)).status).toBe(401);
  expect((await post(path, member, adminHeaders)).status).toBe(200);
  const userHeaders = await signIn(member.email);
  const other = { ...member, email: "other@example.test" };
  expect((await post(path, other, userHeaders)).status).toBe(403);
  expect(db.user).toHaveLength(2);
});

it.each(["/sign-in/email", "/request-password-reset"])(
  "keeps the native per-IP limit on %s",
  async (path) => {
    const client = { "x-forwarded-for": "192.0.2.2" };
    const other = { "x-forwarded-for": "192.0.2.3" };
    // Empty forms exercise HTTP throttling without issuing sessions or emails.
    for (let i = 0; i < 3; i++) {
      expect((await post(path, {}, client)).status).toBe(400);
    }
    const limited = await post(path, {}, client);
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("x-retry-after"))).toBeGreaterThan(0);
    expect((await post(path, {}, other)).status).toBe(400);
  },
);
