# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.ts >> NYAYAM E2E QA Suite >> NYAY AI Chat provides structured guidance without literal markdown asterisks
- Location: tests\e2e.spec.ts:71:3

# Error details

```
Error: expect(locator).toBeDisabled() failed

Locator: getByRole('button', { name: 'Send' })
Expected: disabled
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeDisabled" getByRole('button', { name: 'Send' }) with timeout 5000ms
  - waiting for getByRole('button', { name: 'Send' })

```

```yaml
- text: Internal Server Error
```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | 
  3   | test.describe("NYAYAM E2E QA Suite", () => {
  4   |   test("Home page renders NYAYAM branding, valid CTAs, and full EN/HI switch", async ({ page }) => {
  5   |     const consoleErrors: string[] = [];
  6   |     page.on("console", (msg) => {
  7   |       if (msg.type() === "error") consoleErrors.push(msg.text());
  8   |     });
  9   | 
  10  |     await page.goto("/");
  11  |     await expect(page).toHaveTitle(/NYAYAM/);
  12  | 
  13  |     // Verify Hero CTAs point to correct destinations
  14  |     const primaryCta = page.getByRole("link", { name: /Schedule a Meeting with a Lawyer/i });
  15  |     await expect(primaryCta).toHaveAttribute("href", "/lawyers");
  16  |     const secondaryCta = page.getByRole("link", { name: /Browse Practice Areas/i });
  17  |     await expect(secondaryCta).toHaveAttribute("href", "/practice-areas");
  18  | 
  19  |     // Switch to Hindi and verify Charter + Footer translate
  20  |     await page.getByRole("button", { name: "हिं" }).click();
  21  |     await expect(page.getByText("नागरिक कानूनी चार्टर")).toBeVisible();
  22  |     await expect(page.getByText("राष्ट्रीय आपातकालीन और कानूनी हेल्पलाइन")).toBeVisible();
  23  | 
  24  |     // Switch back to English
  25  |     await page.getByRole("button", { name: "EN" }).click();
  26  |     await expect(page.getByText("Citizen Legal Charter")).toBeVisible();
  27  | 
  28  |     expect(consoleErrors).toEqual([]);
  29  |   });
  30  | 
  31  |   test("Responsive layouts have no horizontal overflow on Desktop, Tablet, and Mobile", async ({ page }) => {
  32  |     const viewports = [
  33  |       { name: "desktop", width: 1440, height: 900 },
  34  |       { name: "tablet", width: 768, height: 1024 },
  35  |       { name: "mobile", width: 375, height: 812 },
  36  |     ];
  37  | 
  38  |     for (const vp of viewports) {
  39  |       await page.setViewportSize({ width: vp.width, height: vp.height });
  40  |       await page.goto("/");
  41  |       const overflow = await page.evaluate(
  42  |         () => document.documentElement.scrollWidth > window.innerWidth
  43  |       );
  44  |       expect(overflow, `Overflow detected on ${vp.name}`).toBe(false);
  45  |     }
  46  | 
  47  |     // Mobile hamburger menu toggle
  48  |     const menuBtn = page.getByRole("button", { name: "Toggle navigation menu" });
  49  |     await expect(menuBtn).toBeVisible();
  50  |     await menuBtn.click();
  51  |     await expect(menuBtn).toHaveAttribute("aria-expanded", "true");
  52  |     await menuBtn.click();
  53  |     await expect(menuBtn).toHaveAttribute("aria-expanded", "false");
  54  |   });
  55  | 
  56  |   test("Public pages and advocate directory filtering work cleanly", async ({ page }) => {
  57  |     for (const path of ["/practice-areas", "/lawyers", "/subscription", "/about", "/help"]) {
  58  |       const res = await page.goto(path);
  59  |       expect(res?.status()).toBe(200);
  60  |     }
  61  | 
  62  |     await page.goto("/lawyers");
  63  |     await page.getByLabel("Search advocates").fill("Pune");
  64  |     await expect(page.getByText("Adv. Anjali Kulkarni Deshpande")).toBeVisible();
  65  | 
  66  |     await page.getByLabel("Search advocates").fill("");
  67  |     await page.getByLabel("Filter by practice area").selectOption("cyber-crime");
  68  |     await expect(page.locator("article, [data-testid='lawyer-card'], a[href^='/book/']").first()).toBeVisible();
  69  |   });
  70  | 
  71  |   test("NYAY AI Chat provides structured guidance without literal markdown asterisks", async ({ page }) => {
  72  |     await page.goto("/ai-chat");
  73  |     const sendBtn = page.getByRole("button", { name: "Send" });
> 74  |     await expect(sendBtn).toBeDisabled();
      |                           ^ Error: expect(locator).toBeDisabled() failed
  75  | 
  76  |     await page.getByText(/cheque for ₹1,20,000 bounced/i).click();
  77  |     await expect(page.getByText(/Clarifying Questions/i)).toBeVisible();
  78  | 
  79  |     const chatInput = page.getByLabel("Legal query message");
  80  |     await chatInput.click();
  81  |     await chatInput.fill("Return memo was dated 5 days ago for ₹1,20,000.");
  82  |     if (await sendBtn.isDisabled()) {
  83  |       await chatInput.pressSequentially(" Return memo dated 5 days ago.");
  84  |     }
  85  |     await expect(sendBtn).toBeEnabled();
  86  |     await sendBtn.click();
  87  | 
  88  |     await expect(page.getByText(/Step-by-Step Guidance/i)).toBeVisible();
  89  |     await expect(page.getByText(/Applicable Indian Laws/i)).toBeVisible();
  90  |     const chatText = await page.locator("main").innerText();
  91  |     expect(chatText).not.toContain("**");
  92  |   });
  93  | 
  94  |   test("Authentication: Under-18 age gate blocks minor, Adult Aadhaar logs in, and Open Redirect is blocked", async ({ page }) => {
  95  |     // Open redirect guard check
  96  |     await page.goto("/login?next=https://evil.example.com");
  97  | 
  98  |     // Test Under-18 Age Gate
  99  |     await page.getByLabel("12-Digit Aadhaar Number").fill("111122220000");
  100 |     await page.getByRole("checkbox").check();
  101 |     await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
  102 |     await page.getByPlaceholder("123456").fill("123456");
  103 |     await page.getByRole("button", { name: /Verify & Sign In/i }).click();
  104 | 
  105 |     await expect(page.getByText(/Access Restricted — Under 18 Years/i)).toBeVisible();
  106 |     await page.getByRole("button", { name: /Return to verification/i }).click();
  107 | 
  108 |     // Test Adult Citizen Login
  109 |     await page.getByLabel("12-Digit Aadhaar Number").fill("987654327890");
  110 |     await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
  111 |     await page.getByPlaceholder("123456").fill("123456");
  112 |     await page.getByRole("button", { name: /Verify & Sign In/i }).click();
  113 | 
  114 |     // Should redirect to /profile (ignoring evil.example.com)
  115 |     await page.waitForURL("**/profile");
  116 |     await expect(page.getByText("Rajesh Kumar Verma")).toBeVisible();
  117 |   });
  118 | 
  119 |   test("End-to-end Consultation Booking, Consent, Completion & PDF Record", async ({ page }) => {
  120 |     // Sign in first
  121 |     await page.goto("/login");
  122 |     await page.getByLabel("12-Digit Aadhaar Number").fill("987654327890");
  123 |     await page.getByRole("checkbox").check();
  124 |     await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
  125 |     await page.getByPlaceholder("123456").fill("123456");
  126 |     await page.getByRole("button", { name: /Verify & Sign In/i }).click();
  127 |     await page.waitForURL("**/profile");
  128 | 
  129 |     // Navigate to lawyers and book first advocate
  130 |     await page.goto("/lawyers");
  131 |     await page.locator("a[href^='/book/']").first().click();
  132 |     await page.waitForURL("**/book/**");
  133 | 
  134 |     await page.locator("textarea").fill("Landlord is withholding my security deposit after vacating.");
  135 |     await page.getByRole("button", { name: /Pay/i }).click();
  136 |     await page.waitForURL("**/call/**");
  137 | 
  138 |     // Grant both recording consents
  139 |     await page.getByRole("button", { name: /I Consent to Recording/i }).click();
  140 |     await page.getByRole("button", { name: /Confirm Advocate Consent/i }).click();
  141 | 
  142 |     // End call & generate PDF record
  143 |     await page.getByRole("button", { name: /End Call/i }).click();
  144 |     await expect(page.getByText(/Consultation Completed & Recorded/i)).toBeVisible();
  145 | 
  146 |     const pdfLink = page.getByRole("link", { name: /Download Signed Consultation PDF/i });
  147 |     const pdfHref = await pdfLink.getAttribute("href");
  148 |     expect(pdfHref).toBeTruthy();
  149 | 
  150 |     const pdfRes = await page.request.get(pdfHref!);
  151 |     expect(pdfRes.status()).toBe(200);
  152 |     expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
  153 |   });
  154 | 
  155 |   test("Advocate Portal login, availability toggle, and logout", async ({ page }) => {
  156 |     await page.goto("/login");
  157 |     await page.getByRole("button", { name: /Advocate Login/i }).click();
  158 |     await page.getByRole("button", { name: /Enter Advocate Dashboard/i }).click();
  159 | 
  160 |     await page.waitForURL("**/lawyer-dashboard");
  161 |     await expect(page.getByText(/Advocate Dashboard/i)).toBeVisible();
  162 | 
  163 |     await page.getByRole("button", { name: "in-call" }).click();
  164 |     await expect(page.getByRole("button", { name: "in-call" })).toHaveClass(/bg-navy-900/);
  165 | 
  166 |     await page.getByRole("button", { name: /Sign Out/i }).click();
  167 |     await page.waitForURL("**/");
  168 |   });
  169 | 
  170 |   test("Citizen Profile document addition and Subscription Retainer activation", async ({ page }) => {
  171 |     await page.goto("/login");
  172 |     await page.getByLabel("12-Digit Aadhaar Number").fill("987654327890");
  173 |     await page.getByRole("checkbox").check();
  174 |     await page.getByRole("button", { name: /Send Aadhaar OTP/i }).click();
```