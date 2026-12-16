# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.ts >> NYAYAM E2E QA Suite >> Home page renders NYAYAM branding, valid CTAs, and full EN/HI switch
- Location: tests\e2e.spec.ts:4:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 9

- Array []
+ Array [
+   "Failed to load resource: net::ERR_NAME_NOT_RESOLVED",
+   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
+   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
+   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
+   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
+   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
+   "Failed to load resource: the server responded with a status of 500 (Internal Server Error)",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - generic [ref=e4]:
      - paragraph [ref=e5]: Citizen Legal Access Portal — Bar Council Verified Advocates • Aadhaar e-KYC Protected
      - generic [ref=e6]:
        - generic [ref=e7]:
          - text: "NALSA:"
          - strong [ref=e8]: "15100"
          - text: "| Women:"
          - strong [ref=e9]: "181"
          - text: "| Police:"
          - strong [ref=e10]: "112"
        - group "Language selector" [ref=e11]:
          - button "EN" [active] [ref=e12] [cursor=pointer]
          - button "हिं" [ref=e13] [cursor=pointer]
    - generic [ref=e14]:
      - link "NYAYAM Justice Within Reach" [ref=e15] [cursor=pointer]:
        - /url: ""
        - generic [ref=e22]:
          - generic [ref=e23]: NYAYAM
          - generic [ref=e24]: Justice Within Reach
      - navigation "Main navigation" [ref=e25]:
        - link "Home" [ref=e26] [cursor=pointer]:
          - /url: ""
        - link "Find a Lawyer" [ref=e27] [cursor=pointer]:
          - /url: lawyers
        - link "How It Works" [ref=e28] [cursor=pointer]:
          - /url: how-it-works
        - link "About" [ref=e29] [cursor=pointer]:
          - /url: about
        - link "Help" [ref=e30] [cursor=pointer]:
          - /url: help
        - link "Lawyer Portal" [ref=e31] [cursor=pointer]:
          - /url: lawyer-dashboard
      - link "Login / Verify" [ref=e37] [cursor=pointer]:
        - /url: login
  - main [ref=e41]:
    - generic [ref=e42]:
      - generic [ref=e44]:
        - generic [ref=e45]:
          - generic [ref=e46]: Verified Legal Aid & Citizen Consultation
          - heading "Reliable Legal Counsel for Every Citizen of India." [level=1] [ref=e51]
          - paragraph [ref=e52]: Connect directly with Bar Council–verified advocates at transparent fixed fees, or receive structured preliminary guidance under Indian law before you take your next step.
          - generic [ref=e53]:
            - link "Schedule a Meeting with a Lawyer" [ref=e54] [cursor=pointer]:
              - /url: lawyers
            - link "Browse Practice Areas" [ref=e60] [cursor=pointer]:
              - /url: practice-areas
          - paragraph [ref=e61]: 12+ Practice Areas • Fixed Session Fees • Recorded Evidence & Signed Consultation PDF
        - generic [ref=e62]:
          - generic [ref=e70]:
            - heading "Citizen Legal Charter" [level=2] [ref=e71]
            - paragraph [ref=e72]: Transparent • Fixed Fee • Recorded
          - generic [ref=e73]:
            - generic [ref=e74]:
              - term [ref=e75]: Verification
              - definition [ref=e76]: Aadhaar e-KYC (18+)
            - generic [ref=e77]:
              - term [ref=e78]: Advocate Credential
              - definition [ref=e79]: State Bar Council ID
            - generic [ref=e80]:
              - term [ref=e81]: Session Policy
              - definition [ref=e82]: 1 Payment / Up to 60 min
            - generic [ref=e83]:
              - term [ref=e84]: Post-Call Output
              - definition [ref=e85]: Signed PDF + Recording
      - generic [ref=e87]:
        - generic [ref=e88]:
          - generic [ref=e89]: Immediate Preliminary Guidance
          - heading "In case of emergency, we've got you." [level=2] [ref=e90]
          - paragraph [ref=e91]: Unsure about your rights, an FIR, a legal notice, or an urgent dispute? Describe your situation to NYAY AI for step-by-step guidance under Indian statutes and required documents.
        - link "Talk to NYAY AI Now" [ref=e93] [cursor=pointer]:
          - /url: ai-chat
      - generic [ref=e97]:
        - heading "Institutional Standards of Trust" [level=2] [ref=e98]
        - generic [ref=e99]:
          - generic [ref=e100]:
            - heading "Bar Council Verified Advocates" [level=3] [ref=e104]
            - paragraph [ref=e105]: Every advocate's State Bar Council enrollment number and court affiliation are verified prior to listing.
          - generic [ref=e106]:
            - heading "Confidential & Consent-Driven" [level=3] [ref=e111]
            - paragraph [ref=e112]: Video consultations begin only after explicit recording consent from both citizen and advocate.
          - generic [ref=e113]:
            - heading "Zero Full-Aadhaar Storage" [level=3] [ref=e117]
            - paragraph [ref=e118]: We never store your 12-digit Aadhaar number. Only a salted SHA-256 reference and last 4 digits are retained.
      - generic [ref=e119]:
        - heading "Frequently Asked Questions" [level=2] [ref=e120]
        - generic [ref=e121]:
          - generic [ref=e122]:
            - button "Is my 12-digit Aadhaar number stored on NYAYAM?" [expanded] [ref=e123] [cursor=pointer]
            - generic [ref=e127]: No. Your full 12-digit Aadhaar number is never stored in our database. After OTP verification, we retain only an irreversible cryptographic hash and the last 4 digits for verification display.
          - button "What does 'One session = one payment' mean?" [ref=e130] [cursor=pointer]
          - button "Is NYAY AI a replacement for a human lawyer?" [ref=e135] [cursor=pointer]
          - button "Are consultation calls recorded?" [ref=e140] [cursor=pointer]
  - contentinfo [ref=e144]:
    - generic [ref=e146]:
      - paragraph [ref=e147]: National Emergency & Legal Helplines
      - generic [ref=e148]:
        - link "NALSA Legal Aid 15100" [ref=e149] [cursor=pointer]:
          - /url: tel:15100
          - generic [ref=e154]:
            - generic [ref=e155]: NALSA Legal Aid
            - generic [ref=e156]: "15100"
        - link "Women Helpline 181" [ref=e157] [cursor=pointer]:
          - /url: tel:181
          - generic [ref=e162]:
            - generic [ref=e163]: Women Helpline
            - generic [ref=e164]: "181"
        - link "Emergency Police 112" [ref=e165] [cursor=pointer]:
          - /url: tel:112
          - generic [ref=e170]:
            - generic [ref=e171]: Emergency Police
            - generic [ref=e172]: "112"
        - link "Cyber Crime 1930" [ref=e173] [cursor=pointer]:
          - /url: tel:1930
          - generic [ref=e178]:
            - generic [ref=e179]: Cyber Crime
            - generic [ref=e180]: "1930"
    - generic [ref=e181]:
      - generic [ref=e182]:
        - generic [ref=e183]: NYAYAM
        - paragraph [ref=e191]: NYAYAM facilitates access to independent Bar Council-enrolled advocates and informational AI guidance. Nothing on this portal constitutes solicitation or advertisement under Bar Council of India rules.
      - generic [ref=e192]:
        - heading "Platform" [level=3] [ref=e193]
        - list [ref=e194]:
          - listitem [ref=e195]:
            - link "Practice Areas" [ref=e196] [cursor=pointer]:
              - /url: practice-areas
          - listitem [ref=e197]:
            - link "Verified Advocates" [ref=e198] [cursor=pointer]:
              - /url: lawyers
          - listitem [ref=e199]:
            - link "NYAY AI Assistant" [ref=e200] [cursor=pointer]:
              - /url: ai-chat
          - listitem [ref=e201]:
            - link "How It Works" [ref=e202] [cursor=pointer]:
              - /url: how-it-works
      - generic [ref=e203]:
        - heading "Institutional" [level=3] [ref=e204]
        - list [ref=e205]:
          - listitem [ref=e206]:
            - link "About NYAYAM" [ref=e207] [cursor=pointer]:
              - /url: about
          - listitem [ref=e208]:
            - link "Citizen Help & FAQs" [ref=e209] [cursor=pointer]:
              - /url: help
          - listitem [ref=e210]:
            - link "Aadhaar e-KYC Login" [ref=e211] [cursor=pointer]:
              - /url: login
          - listitem [ref=e212]:
            - link "Advocate Portal" [ref=e213] [cursor=pointer]:
              - /url: lawyer-dashboard
    - generic [ref=e214]: © 2026 NYAYAM Citizen Legal Access Initiative. For informational & advocate consultation purposes.
  - alert [ref=e215]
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
> 28  |     expect(consoleErrors).toEqual([]);
      |                           ^ Error: expect(received).toEqual(expected) // deep equality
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
  74  |     await expect(sendBtn).toBeDisabled();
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
```