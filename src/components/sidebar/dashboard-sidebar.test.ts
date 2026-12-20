// @vitest-environment jsdom

import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DashboardSidebar } from "./dashboard-sidebar";
import { SidebarProvider } from "./sidebar-provider";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/lib/auth", () => ({ signOut: vi.fn() }));

let root: Root;
let container: HTMLDivElement;
let desktop: EventTarget & { matches: boolean };

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  desktop = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => desktop);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function clickButton(label: string) {
  const button = container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
  expect(button).toBeTruthy();
  await act(() => button?.click());
}

async function renderSidebar(role: "admin" | "user") {
  await act(() =>
    root.render(
      createElement(
        SidebarProvider,
        null,
        createElement(DashboardSidebar, {
          role,
          name: "Maria",
          email: "maria@example.test",
        }),
      ),
    ),
  );
}

async function setDesktop(matches: boolean) {
  await act(() => {
    desktop.matches = matches;
    desktop.dispatchEvent(new Event("change"));
  });
}

function destinations(selector: string) {
  return Array.from(document.querySelectorAll(`${selector} nav a`), (link) =>
    link.getAttribute("href"),
  );
}

it.each(["admin", "user"] as const)(
  "uses the same allowed destinations in the drawer and desktop sidebar for %s",
  async (role) => {
    await renderSidebar(role);
    await clickButton("Abrir menu de navegação");
    const mobile = destinations('[role="dialog"]');
    await setDesktop(true);
    expect(mobile).toEqual(destinations("aside"));
    expect(mobile).toContain("/dashboard");
    expect(mobile.includes("/dashboard/admin/users")).toBe(role === "admin");
  },
);

it("closes the drawer when returning to the collapsed desktop sidebar", async () => {
  await renderSidebar("user");
  await setDesktop(true);
  await clickButton("Recolher menu");
  await setDesktop(false);
  await clickButton("Abrir menu de navegação");
  expect(document.querySelector('[role="dialog"]')).toBeTruthy();

  await setDesktop(true);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(container.querySelector('[aria-label="Expandir menu"]')).toBeTruthy();
});

it("dismisses the drawer on the first Escape from a focused link", async () => {
  await renderSidebar("user");
  await clickButton("Abrir menu de navegação");
  const current = document.querySelector<HTMLAnchorElement>(
    '[role="dialog"] a[aria-current="page"]',
  );
  expect(current).toBeTruthy();
  await act(() => current?.focus());
  await act(() => {
    current?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
  });
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});
