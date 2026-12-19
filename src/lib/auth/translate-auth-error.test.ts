import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { expect, it } from "vitest";
import { translateAuthError } from "./translate-auth-error";

it("explains the native password length limit on sign-in", async () => {
  const auth = betterAuth({
    baseURL: "https://app.example.test",
    secret: "isolated-password-length-test-secret",
    database: memoryAdapter({ user: [], account: [], session: [] }),
    emailAndPassword: { enabled: true },
    logger: { disabled: true },
  });
  const response = await auth.api.signInEmail({
    body: { email: "ana@example.test", password: "a".repeat(129) },
    asResponse: true,
  });

  expect(response.status).toBe(400);
  expect(translateAuthError(await response.json())).toBe(
    "A senha deve ter no máximo 128 caracteres.",
  );
});
