import { test, expect } from "@playwright/test";

test.describe("NYAYAM E2E QA Suite", () => {
  test("Home page renders NYAYAM branding, valid CTAs, and full EN/HI switch", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(page).toHaveTitle(/NYAYAM/);

    // Verify Hero CTAs point to correct destinations
    const primaryCta = page.getByRole("link", { name: /Schedule a Meeting with a Lawyer/i });
    await expect(primaryCta).toHaveAttribute("href", "/lawyers");
    const secondaryCta = page.getByRole("link", { name: /Browse Practice Areas/i });
    await expect(secondaryCta).toHaveAttribute("href", "/practice-areas");

    // Switch to Hindi and verify Charter + Footer translate
    await page.getByRole("button", { name: "हिं" }).click();
    await expect(page.getByText("नागरिक कानूनी चार्टर")).toBeVisible();
    await expect(page.getByText("राष्ट्रीय आपातकालीन और कानूनी हेल्पलाइन")).toBeVisible();

    // Switch back to English
    await page.getByRole("button", { name: "EN" }).click();
    await expect(page.getByText("Citizen Legal Charter")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("Responsive layouts have no horizontal overflow on Desktop, Tablet, and Mobile", async ({ page }) => {
    const viewports = [
      { name: "desktop", width: 1440, height: 900 },
      { name: "tablet", width: 768, height: 1024 },
      { name: "mobile", width: 375, height: 812 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `Overflow detected on ${vp.name}`).toBe(false);
    }

    // Mobile hamburger menu toggle
    const menuBtn = page.getByRole("button", { name: "Toggle navigation menu" });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(menuBtn).toHaveAttribute("aria-expanded", "true");
    await menuBtn.click();
    await expect(menuBtn).toHaveAttribute("aria-expanded", "false");
  });

  test("Public pages and advocate directory filtering work cleanly", async ({ page }) => {
    for (const path of ["/practice-areas", "/lawyers", "/subscription", "/about", "/help"]) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
    }

    await page.goto("/lawyers");
    await page.getByLabel("Search advocates").fill("Pune");
    await expect(page.getByText("Adv. Anjali Kulkarni Deshpande")).toBeVisible();

    await page.getByLabel("Search advocates").fill("");
    await page.getByLabel("Filter by practice area").selectOption("cyber-crime");
    await expect(page.locator("article, [data-testid='lawyer-card'], a[href^='/book/']").first()).toBeVisible();
  });

  test("NYAY AI Chat provides structured guidance without literal markdown asterisks", async ({ page }) => {
    await page.goto("/ai-chat");
    const sendBtn = page.getByRole("button", { name: "Send" });
    await expect(sendBtn).toBeDisabled();

    await page.getByText(/cheque for ₹1,20,000 bounced/i).click();
    await expect(page.getByText(/Clarifying Questions/i)).toBeVisible();

    const chatInput = page.getByLabel("Legal query message");
    await chatInput.click();
    await chatInput.fill("Return memo was dated 5 days ago for ₹1,20,000.");
    if (await sendBtn.isDisabled()) {
      await chatInput.pressSequentially(" Return memo dated 5 days ago.");
    }
    await expect(sendBtn).toBeEnabled();
    await sendBtn.click();

    await expect(page.getByText(/Step-by-Step Guidance/i)).toBeVisible();
    await expect(page.getByText(/Applicable Indian Laws/i)).toBeVisible();
    const chatText = await page.locator("main").innerText();
    expect(chatText).not.toContain("**");
  });

  test("Authentication: Under-18 age gate blocks minor, Adult Aadhaar logs in, and Open Redirect is blocked", async ({ page }) => {
    // Open redirect guard check
    await page.goto("/login?next=https://evil.example.com");

    // Test Under-18 Age Gate
    await page.getByLabel("12-Digit Aadhaar Number").fill("111122220000");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
    await page.getByPlaceholder("123456").fill("123456");
    await page.getByRole("button", { name: /Verify & Sign In/i }).click();

    await expect(page.getByText(/Access Restricted — Under 18 Years/i)).toBeVisible();
    await page.getByRole("button", { name: /Return to verification/i }).click();

    // Test Adult Citizen Login
    await page.getByLabel("12-Digit Aadhaar Number").fill("987654327890");
    await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
    await page.getByPlaceholder("123456").fill("123456");
    await page.getByRole("button", { name: /Verify & Sign In/i }).click();

    // Should redirect to /profile (ignoring evil.example.com)
    await page.waitForURL("**/profile");
    await expect(page.getByText("Rajesh Kumar Verma")).toBeVisible();
  });

  test("End-to-end Consultation Booking, Consent, Completion & PDF Record", async ({ page }) => {
    // Sign in first
    await page.goto("/login");
    await page.getByLabel("12-Digit Aadhaar Number").fill("987654327890");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
    await page.getByPlaceholder("123456").fill("123456");
    await page.getByRole("button", { name: /Verify & Sign In/i }).click();
    await page.waitForURL("**/profile");

    // Navigate to lawyers and book first advocate
    await page.goto("/lawyers");
    await page.locator("a[href^='/book/']").first().click();
    await page.waitForURL("**/book/**");

    await page.locator("textarea").fill("Landlord is withholding my security deposit after vacating.");
    await page.getByRole("button", { name: /Pay/i }).click();
    await page.waitForURL("**/call/**");

    // Grant both recording consents
    await page.getByRole("button", { name: /I Consent to Recording/i }).click();
    await page.getByRole("button", { name: /Confirm Advocate Consent/i }).click();

    // End call & generate PDF record
    await page.getByRole("button", { name: /End Call/i }).click();
    await expect(page.getByText(/Consultation Completed & Recorded/i)).toBeVisible();

    const pdfLink = page.getByRole("link", { name: /Download Signed Consultation PDF/i });
    const pdfHref = await pdfLink.getAttribute("href");
    expect(pdfHref).toBeTruthy();

    const pdfRes = await page.request.get(pdfHref!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
  });

  test("Advocate Portal login, availability toggle, and logout", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /Advocate Login/i }).click();
    await page.getByRole("button", { name: /Enter Advocate Dashboard/i }).click();

    await page.waitForURL("**/lawyer-dashboard");
    await expect(page.getByText(/Advocate Dashboard/i)).toBeVisible();

    await page.getByRole("button", { name: "in-call" }).click();
    await expect(page.getByRole("button", { name: "in-call" })).toHaveClass(/bg-teal-900/);

    await page.getByRole("button", { name: /Sign Out/i }).click();
    await page.waitForURL("**/");
  });

  test("Citizen Profile document addition and Subscription Retainer activation", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("12-Digit Aadhaar Number").fill("987654327890");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
    await page.getByPlaceholder("123456").fill("123456");
    await page.getByRole("button", { name: /Verify & Sign In/i }).click();
    await page.waitForURL("**/profile");

    await page.getByLabel("Document title").fill("Lease Agreement 2026");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByText("Lease Agreement 2026")).toBeVisible();

    await page.goto("/subscription");
    await page.getByRole("button", { name: /Activate Monthly Retainer/i }).click();
    await expect(page.getByText(/Retainer Activated!/i)).toBeVisible();
  });
});
