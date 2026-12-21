// @vitest-environment jsdom

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { ProfileForm } from "./profile-form";

const { changePassword, signOut } = vi.hoisted(() => ({
  changePassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));
vi.mock("@/lib/auth/auth-client", () => ({ authClient: { changePassword } }));
vi.mock("@/lib/auth", () => ({ signOut }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

it("clears passwords only on a confirmed change, before sign-out can fail", async ({
  onTestFinished,
}) => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.createElement("div");
  const root = createRoot(container);
  onTestFinished(async () => {
    await act(() => root.unmount());
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  await act(() =>
    root.render(
      createElement(ProfileForm, { name: "Ana", email: "ana@example.test" }),
    ),
  );

  const inputs = Array.from(
    container.querySelectorAll<HTMLInputElement>('input[type="password"]'),
  );
  const values = ["Old-Test1", "New-Test2", "New-Test2"];
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  await act(() => {
    inputs.forEach((input, index) => {
      setValue?.call(input, values[index]);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
  const submit = () => act(async () => inputs[0].form?.requestSubmit());
  const passwords = () => inputs.map((input) => input.value);

  changePassword.mockResolvedValueOnce({
    error: { code: "TOO_MANY_REQUESTS" },
  });
  await submit();
  expect(passwords()).toEqual(values);
  await vi.advanceTimersByTimeAsync(2000);
  expect(signOut).not.toHaveBeenCalled();

  changePassword.mockResolvedValueOnce({ error: null });
  signOut.mockResolvedValueOnce({ data: null, error: { status: 503 } });
  await submit();
  expect(changePassword).toHaveBeenCalledTimes(2);
  expect(passwords()).toEqual(["", "", ""]);
  await vi.advanceTimersByTimeAsync(2000);
  expect(signOut).toHaveBeenCalledOnce();
  expect(passwords()).toEqual(["", "", ""]);
});
