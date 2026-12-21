import { afterEach, expect, it, vi } from "vitest";
import { signOutAndRedirect } from "./sign-out";

const { signOut, error, replace } = vi.hoisted(() => ({
  signOut: vi.fn(),
  error: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ signOut }));
vi.mock("sonner", () => ({ toast: { error } }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("replaces the document only after Better Auth confirms sign-out", async () => {
  vi.stubGlobal("window", { location: { replace } });
  signOut.mockResolvedValue({ data: { success: true }, error: null });

  const pending = signOutAndRedirect();
  expect(replace).not.toHaveBeenCalled();
  await pending;

  expect(replace).toHaveBeenCalledExactlyOnceWith("/sign-in");
  expect(error).not.toHaveBeenCalled();
});

it.each(["http", "network"])("keeps the page on a %s failure", async (kind) => {
  vi.stubGlobal("window", { location: { replace } });
  if (kind === "http") {
    signOut.mockResolvedValue({ data: null, error: { status: 503 } });
  } else {
    signOut.mockRejectedValue(new TypeError("Network unavailable"));
  }

  await signOutAndRedirect();

  expect(replace).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalledOnce();
});
