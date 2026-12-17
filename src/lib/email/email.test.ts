import { describe, expect, it, vi } from "vitest";
import { sendEmail } from "./mailer";
import { renderResetPasswordEmail } from "./templates/reset-password-email";
import { renderWelcomeEmail } from "./templates/welcome-email";

vi.mock("@/env", () => ({
  env: { EMAIL_FROM_NAME: "NBPS", SMTP_HOST: "" },
}));

const recipient = { appName: "NBPS", name: "Ana", email: "ana@example.test" };

describe("transactional email", () => {
  it("preserves the welcome link in HTML and plain text", async () => {
    const loginUrl = "https://app.example.test/sign-in";
    const { html, text } = await renderWelcomeEmail({ ...recipient, loginUrl });

    expect(html).toContain(`href="${loginUrl}"`);
    expect(text).toContain(loginUrl);
    expect(text).toContain(recipient.email);
  });

  it("renders the reset link without logging it in local delivery mode", async () => {
    const resetUrl = "https://app.example.test/reset-password?token=test-only";
    const { html, text } = await renderResetPasswordEmail({
      ...recipient,
      resetUrl,
    });
    expect(html).toContain(`href="${resetUrl}"`);
    expect(text).toContain(resetUrl);

    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      const result = await sendEmail({
        to: recipient.email,
        subject: "Redefinição de senha",
        html,
        text,
      });
      expect(result.transport).toBe("console");
      expect(log).toHaveBeenCalledOnce();
      expect(JSON.stringify(log.mock.calls)).not.toContain("test-only");
    } finally {
      log.mockRestore();
    }
  });
});
