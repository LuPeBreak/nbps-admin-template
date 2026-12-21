// @vitest-environment jsdom

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { DashboardShell } from "./dashboard-shell";

afterEach(() => {
  document.body.hidden = false;
  vi.unstubAllGlobals();
});

it("hides cached dashboard snapshots and reloads only on browser restoration", async () => {
  const reload = vi.fn();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "window",
    Object.create(window, { location: { value: { reload } } }),
  );
  const root = createRoot(document.createElement("div"));
  await act(() => root.render(createElement(DashboardShell, null, "Perfil")));

  window.dispatchEvent(new PageTransitionEvent("pageshow"));
  window.dispatchEvent(new PageTransitionEvent("pagehide"));
  expect(document.body.hidden).toBe(false);
  expect(reload).not.toHaveBeenCalled();

  window.dispatchEvent(
    new PageTransitionEvent("pagehide", { persisted: true }),
  );
  expect(document.body.hidden).toBe(true);
  window.dispatchEvent(
    new PageTransitionEvent("pageshow", { persisted: true }),
  );
  expect(reload).toHaveBeenCalledOnce();

  await act(() => root.unmount());
  document.body.hidden = false;
  window.dispatchEvent(
    new PageTransitionEvent("pagehide", { persisted: true }),
  );
  window.dispatchEvent(
    new PageTransitionEvent("pageshow", { persisted: true }),
  );
  expect(document.body.hidden).toBe(false);
  expect(reload).toHaveBeenCalledOnce();
});
