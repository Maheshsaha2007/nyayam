# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.ts >> NYAYAM E2E QA Suite >> NYAY AI Chat provides structured guidance without literal markdown asterisks
- Location: tests\e2e.spec.ts:71:3

# Error details

```
Error: locator.click: Error: strict mode violation: getByText(/cheque for ₹1,20,000 bounced/i) resolved to 2 elements:
    1) <button type="button" class="text-left p-3.5 bg-white border border-graphite-200 hover:border-teal-600 rounded-sm text-xs sm:text-sm text-graphite-900 transition-colors duration-150">“A client's cheque for ₹1,20,000 bounced due to i…</button> aka getByRole('button', { name: '“A client\'s cheque for ₹1,20,' })
    2) <button type="button" class="text-left p-3.5 bg-white border border-graphite-200 hover:border-teal-600 rounded-sm text-xs sm:text-sm text-graphite-900 transition-colors duration-150">…</button> aka getByText('“A client\'s cheque for ₹1,20,').nth(1)

Call log:
  - waiting for getByText(/cheque for ₹1,20,000 bounced/i)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - generic [ref=e4]:
      - generic [ref=e5]:
        - link "Skip to main content" [ref=e6] [cursor=pointer]:
          - /url: "#main-content"
        - generic [aria-hidden] [ref=e7]: "|"
        - generic [ref=e8]: "Helplines: NALSA 15100 | Women 181 | Emergency 112"
      - generic [ref=e11]:
        - group "Text size" [ref=e12]:
          - button "Decrease text size" [ref=e13] [cursor=pointer]: A-
          - button "Default text size" [pressed] [ref=e14] [cursor=pointer]: A
          - button "Increase text size" [ref=e15] [cursor=pointer]: A+
        - group "Language selector" [ref=e16]:
          - button "EN" [pressed] [ref=e17] [cursor=pointer]
          - button "हिंदी" [ref=e18] [cursor=pointer]
    - generic [ref=e19]:
      - link "NyayShakti Legal aid, simplified." [ref=e20] [cursor=pointer]:
        - /url: /
        - generic [ref=e26]:
          - generic [ref=e27]: NyayShakti
          - generic [ref=e28]: Legal aid, simplified.
      - navigation "Main navigation" [ref=e29]:
        - link "Home" [ref=e30] [cursor=pointer]:
          - /url: /
        - link "Find an Advocate" [ref=e31] [cursor=pointer]:
          - /url: /lawyers
        - link "Practice Areas" [ref=e32] [cursor=pointer]:
          - /url: /practice-areas
        - link "NYAY AI" [ref=e33] [cursor=pointer]:
          - /url: ""
        - link "Help" [ref=e34] [cursor=pointer]:
          - /url: /help
        - link "Advocate Portal" [ref=e35] [cursor=pointer]:
          - /url: /lawyer-dashboard
      - generic [ref=e40]:
        - button "Quick search" [ref=e41] [cursor=pointer]:
          - generic [ref=e46]: Ctrl+K
        - link "Login / Verify" [ref=e47] [cursor=pointer]:
          - /url: /login
  - main [ref=e51]:
    - generic [ref=e52]:
      - navigation "Breadcrumb" [ref=e53]:
        - list [ref=e54]:
          - listitem [ref=e55]:
            - link "Home" [ref=e56] [cursor=pointer]:
              - /url: /
          - listitem [ref=e57]:
            - generic [ref=e60]: NYAY AI Orientation
      - note [ref=e61]:
        - paragraph [ref=e64]:
          - strong [ref=e65]: "Important notice:"
          - text: NYAY AI gives general legal orientation under Indian statutes (BNS, BNSS, BSA), not formal legal advice or representation. Consult a Bar Council–verified advocate before filing or acting on legal matters.
      - generic [ref=e66]:
        - complementary [ref=e67]:
          - button "New Legal Query" [ref=e68] [cursor=pointer]
          - generic [ref=e71]:
            - heading "Saved Consultation Chats" [level=2] [ref=e72]
            - generic [ref=e73]:
              - paragraph [ref=e74]: Sign in with Aadhaar e-KYC to save chat transcripts to your profile.
              - link "Login / Verify Now" [ref=e75] [cursor=pointer]:
                - /url: /login?next=/ai-chat
        - region "NYAY AI chat workspace" [ref=e76]:
          - generic [ref=e83]:
            - heading "NYAY AI — Preliminary Indian Legal Assistant" [level=1] [ref=e84]
            - paragraph [ref=e85]: BNS / BNSS / BSA • Civil & Consumer Law Orientation
          - generic [ref=e87]:
            - generic [ref=e88]:
              - heading "Describe your legal issue in plain words" [level=2] [ref=e89]
              - paragraph [ref=e90]: NYAY AI will ask brief clarifying questions, then outline step-by-step actions, applicable Indian laws, and required documents.
            - generic [ref=e91]:
              - button "“My landlord is refusing to return my ₹45,000 security deposit after I vacated.”" [ref=e92] [cursor=pointer]
              - button "“Someone defrauded ₹18,000 from my bank account via a fake UPI link.”" [ref=e93] [cursor=pointer]
              - button "“A client's cheque for ₹1,20,000 bounced due to insufficient funds.”" [ref=e94] [cursor=pointer]
              - button "“My former employer has withheld my last 2 months' salary and relieving letter.”" [ref=e95] [cursor=pointer]
          - generic [ref=e96]:
            - generic [ref=e97]: Legal query message
            - textbox "Legal query message" [ref=e98]:
              - /placeholder: Describe your legal problem or reply to the clarifying questions...
            - button "Send" [disabled] [ref=e99]
  - contentinfo [ref=e103]:
    - generic [ref=e105]:
      - paragraph [ref=e106]: Public Emergency & Legal Aid Helplines
      - generic [ref=e107]:
        - link "NALSA Legal Aid 15100" [ref=e108] [cursor=pointer]:
          - /url: tel:15100
          - generic [ref=e113]:
            - generic [ref=e114]: NALSA Legal Aid
            - generic [ref=e115]: "15100"
        - link "Women Helpline 181" [ref=e116] [cursor=pointer]:
          - /url: tel:181
          - generic [ref=e121]:
            - generic [ref=e122]: Women Helpline
            - generic [ref=e123]: "181"
        - link "Emergency Response 112" [ref=e124] [cursor=pointer]:
          - /url: tel:112
          - generic [ref=e129]:
            - generic [ref=e130]: Emergency Response
            - generic [ref=e131]: "112"
        - link "Cyber Crime Helpline 1930" [ref=e132] [cursor=pointer]:
          - /url: tel:1930
          - generic [ref=e137]:
            - generic [ref=e138]: Cyber Crime Helpline
            - generic [ref=e139]: "1930"
    - generic [ref=e140]:
      - generic [ref=e141]:
        - generic [ref=e148]:
          - generic [ref=e149]: NyayShakti
          - generic [ref=e150]: Legal aid, simplified.
        - paragraph [ref=e151]: NyayShakti facilitates access to independent Bar Council-enrolled advocates. Nothing on this portal constitutes solicitation or advertisement under Bar Council of India rules.
        - paragraph [ref=e152]: NYAY AI gives general legal orientation, not legal advice.
      - generic [ref=e153]:
        - heading "Sitemap" [level=3] [ref=e154]
        - list [ref=e155]:
          - listitem [ref=e156]:
            - link "Home" [ref=e157] [cursor=pointer]:
              - /url: /
          - listitem [ref=e158]:
            - link "Advocate Directory" [ref=e159] [cursor=pointer]:
              - /url: /lawyers
          - listitem [ref=e160]:
            - link "NYAY AI Orientation" [ref=e161] [cursor=pointer]:
              - /url: ""
          - listitem [ref=e162]:
            - link "Retainer Plans" [ref=e163] [cursor=pointer]:
              - /url: /subscription
          - listitem [ref=e164]:
            - link "About NyayShakti" [ref=e165] [cursor=pointer]:
              - /url: /about
      - generic [ref=e166]:
        - heading "Practice Areas" [level=3] [ref=e167]
        - list [ref=e168]:
          - listitem [ref=e169]:
            - link "Divorce & Family" [ref=e170] [cursor=pointer]:
              - /url: /lawyers?category=divorce-family
          - listitem [ref=e171]:
            - link "Criminal" [ref=e172] [cursor=pointer]:
              - /url: /lawyers?category=criminal
          - listitem [ref=e173]:
            - link "Property" [ref=e174] [cursor=pointer]:
              - /url: /lawyers?category=property
          - listitem [ref=e175]:
            - link "Consumer" [ref=e176] [cursor=pointer]:
              - /url: /lawyers?category=consumer
          - listitem [ref=e177]:
            - link "Cyber Crime" [ref=e178] [cursor=pointer]:
              - /url: /lawyers?category=cyber-crime
          - listitem [ref=e179]:
            - link "Labour & Employment" [ref=e180] [cursor=pointer]:
              - /url: /lawyers?category=labour-employment
          - listitem [ref=e181]:
            - link "All 12 Practice Areas →" [ref=e182] [cursor=pointer]:
              - /url: /practice-areas
      - generic [ref=e183]:
        - generic [ref=e184]:
          - heading "Help & Grievance Contact" [level=3] [ref=e185]
          - paragraph [ref=e186]:
            - generic [ref=e190]: "Grievance Officer: grievance@nyayshakti.in • Citizen Support: support@nyayshakti.in (Mon–Sat, 9 AM – 7 PM IST)"
        - generic [ref=e191]:
          - heading "Policies & Access" [level=3] [ref=e192]
          - list [ref=e193]:
            - listitem [ref=e194]:
              - link "Help & Grievance Redressal" [ref=e195] [cursor=pointer]:
                - /url: /help
            - listitem [ref=e196]:
              - link "Privacy & Aadhaar Data Policy" [ref=e197] [cursor=pointer]:
                - /url: /about#privacy
            - listitem [ref=e198]:
              - link "Terms of Use & Fee Charter" [ref=e199] [cursor=pointer]:
                - /url: /about#terms
            - listitem [ref=e200]:
              - link "Aadhaar e-KYC Login" [ref=e201] [cursor=pointer]:
                - /url: /login
            - listitem [ref=e202]:
              - link "Advocate Portal" [ref=e203] [cursor=pointer]:
                - /url: /lawyer-dashboard
    - generic [ref=e205]:
      - paragraph [ref=e206]: Independent platform, not affiliated with any government body.
      - paragraph [ref=e207]: © 2026 NyayShakti Citizen Legal Access Platform.
  - generic "Notifications"
  - alert [ref=e208]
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
  74  |     await expect(sendBtn).toBeDisabled();
  75  | 
> 76  |     await page.getByText(/cheque for ₹1,20,000 bounced/i).click();
      |                                                           ^ Error: locator.click: Error: strict mode violation: getByText(/cheque for ₹1,20,000 bounced/i) resolved to 2 elements:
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
  164 |     await expect(page.getByRole("button", { name: "in-call" })).toHaveClass(/bg-teal-900/);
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
  175 |     await page.getByPlaceholder("123456").fill("123456");
  176 |     await page.getByRole("button", { name: /Verify & Sign In/i }).click();
```