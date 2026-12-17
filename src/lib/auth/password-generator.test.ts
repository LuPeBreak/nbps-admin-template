import { expect, it } from "vitest";
import { generatePassword } from "./password-generator";

it("keeps both name parts intact when the password fits exactly", () => {
  const first = `A${"a".repeat(119)}`;
  const password = generatePassword(`${first} Li`);

  expect(password).toHaveLength(128);
  expect(password.slice(0, -5)).toBe(`${first}.Li`);
});

it.each(["A".repeat(62), `Ana ${"B".repeat(150)}`, `${"C".repeat(150)} Li`])(
  "keeps long names within the Better Auth limit and preserves the random suffix (%#)",
  (name) => {
    const password = generatePassword(name);

    expect(password.length).toBeLessThanOrEqual(128);
    expect(password).toMatch(/^[A-Z][a-z]+\.[A-Z][a-z]+\d{4}[!@#$%&*]$/);
  },
);
