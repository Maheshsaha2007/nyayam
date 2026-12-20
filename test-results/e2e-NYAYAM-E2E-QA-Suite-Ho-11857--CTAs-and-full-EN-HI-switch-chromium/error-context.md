# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.ts >> NYAYAM E2E QA Suite >> Home page renders NYAYAM branding, valid CTAs, and full EN/HI switch
- Location: tests\e2e.spec.ts:4:3

# Error details

```
Error: expect(page).toHaveTitle(expected) failed

Expected pattern: /NYAYAM/
Received string:  "NyayShakti — Legal aid, simplified."
Timeout: 5000ms

Call log:
  - Expect "toHaveTitle" with timeout 5000ms
    13 × locator resolved to <html lang="en" data-text-size="md" class="__variable_7c7bf3 __variable_e97526 __variable_2aea7c">…</html>
       - unexpected value "NyayShakti — Legal aid, simplified."

```

```yaml
- banner:
  - link "Skip to main content":
    - /url: "#main-content"
  - text: "Helplines: NALSA 15100 | Women 181 | Emergency 112"
  - group "Text size":
    - button "Decrease text size": A-
    - button "Default text size" [pressed]: A
    - button "Increase text size": A+
  - group "Language selector":
    - button "EN" [pressed]
    - button "हिंदी"
  - link "NyayShakti Legal aid, simplified.":
    - /url: /
  - navigation "Main navigation":
    - link "Home":
      - /url: /
    - link "Find an Advocate":
      - /url: /lawyers
    - link "Practice Areas":
      - /url: /practice-areas
    - link "NYAY AI":
      - /url: /ai-chat
    - link "Help":
      - /url: /help
    - link "Advocate Portal":
      - /url: /lawyer-dashboard
  - button "Quick search": Quick search Ctrl+K
  - link "Login / Verify":
    - /url: /login
- main:
  - text: Independent Legal Access Platform
  - heading "Reliable Legal Counsel for Every Citizen of India." [level=1]
  - paragraph: Connect with Bar Council–verified advocates at transparent fixed session fees, or get structured preliminary legal orientation from NYAY AI.
  - link "Find an Advocate":
    - /url: /lawyers
  - link "Ask NYAY AI":
    - /url: /ai-chat
  - link "Browse all 12 practice areas":
    - /url: /practice-areas
  - text: Bar Council Verified Enrollment ID checked Fixed Session Fees Transparent upfront pricing Aadhaar e-KYC 18+ privacy-preserving hash Signed PDF Records Downloadable call summary
  - complementary:
    - heading "Citizen Service Charter" [level=2]
    - paragraph: Transparent • Fixed Fee • Consent-Recorded
    - term: Identity Check
    - definition: Aadhaar e-KYC (18+)
    - term: Advocate Credential
    - definition: State Bar Council ID
    - term: Session Policy
    - definition: 1 Payment / Up to 60 min
    - term: Post-Call Record
    - definition: Signed PDF + Recording
  - text: Preliminary Legal Orientation (BNS, BNSS, BSA)
  - heading "Need immediate clarity on your legal position?" [level=2]
  - paragraph: Describe an FIR, legal notice, consumer dispute, or urgent family matter to NYAY AI for structured preliminary orientation and a checklist of documents before consulting an advocate.
  - link "Ask NYAY AI":
    - /url: /ai-chat
  - heading "Standards of Trust" [level=2]
  - heading "Bar Council Verified Advocates" [level=3]
  - paragraph: Every advocate's State Bar Council enrollment number and court affiliation are verified prior to listing.
  - heading "Confidential & Consent-Driven" [level=3]
  - paragraph: Video consultations begin only after explicit recording consent from both citizen and advocate.
  - heading "Zero Full-Aadhaar Storage" [level=3]
  - paragraph: We never store your 12-digit Aadhaar number. Only a salted SHA-256 reference and last 4 digits are retained.
  - heading "Practice Areas" [level=2]
  - link "Browse all 12 practice areas →":
    - /url: /practice-areas
  - link "Divorce & Family Fixed fee from ₹599":
    - /url: /lawyers?category=divorce-family
    - heading "Divorce & Family" [level=3]
    - paragraph: Fixed fee from ₹599
  - link "Criminal Fixed fee from ₹799":
    - /url: /lawyers?category=criminal
    - heading "Criminal" [level=3]
    - paragraph: Fixed fee from ₹799
  - link "Property Fixed fee from ₹699":
    - /url: /lawyers?category=property
    - heading "Property" [level=3]
    - paragraph: Fixed fee from ₹699
  - link "Consumer Fixed fee from ₹499":
    - /url: /lawyers?category=consumer
    - heading "Consumer" [level=3]
    - paragraph: Fixed fee from ₹499
  - link "Cyber Crime Fixed fee from ₹599":
    - /url: /lawyers?category=cyber-crime
    - heading "Cyber Crime" [level=3]
    - paragraph: Fixed fee from ₹599
  - link "Labour & Employment Fixed fee from ₹499":
    - /url: /lawyers?category=labour-employment
    - heading "Labour & Employment" [level=3]
    - paragraph: Fixed fee from ₹499
  - complementary:
    - text: Retainer Plan
    - heading "Lawyer for You — Continuous Legal Protection" [level=2]
    - paragraph: Keep a dedicated advocate on retainer for priority calls, legal chat, document review, and one monthly consultation.
    - list:
      - listitem: Transparent monthly or annual retainer
      - listitem: Dedicated Bar-verified advocate
    - link "View Retainer Plans":
      - /url: /subscription
  - heading "Frequently Asked Questions" [level=2]
  - button "Is my 12-digit Aadhaar number stored on NyayShakti?" [expanded]
  - text: No. Your full 12-digit Aadhaar number is never stored in our database. After OTP verification, we retain only an irreversible cryptographic hash and the last 4 digits for verification display.
  - button "What does 'One session = one payment' mean?"
  - button "Is NYAY AI a replacement for a human lawyer?"
  - button "Are consultation calls recorded?"
- contentinfo:
  - paragraph: Public Emergency & Legal Aid Helplines
  - link "NALSA Legal Aid 15100":
    - /url: tel:15100
  - link "Women Helpline 181":
    - /url: tel:181
  - link "Emergency Response 112":
    - /url: tel:112
  - link "Cyber Crime Helpline 1930":
    - /url: tel:1930
  - text: NyayShakti Legal aid, simplified.
  - paragraph: NyayShakti facilitates access to independent Bar Council-enrolled advocates. Nothing on this portal constitutes solicitation or advertisement under Bar Council of India rules.
  - paragraph: NYAY AI gives general legal orientation, not legal advice.
  - heading "Sitemap" [level=3]
  - list:
    - listitem:
      - link "Home":
        - /url: /
    - listitem:
      - link "Advocate Directory":
        - /url: /lawyers
    - listitem:
      - link "NYAY AI Orientation":
        - /url: /ai-chat
    - listitem:
      - link "Retainer Plans":
        - /url: /subscription
    - listitem:
      - link "About NyayShakti":
        - /url: /about
  - heading "Practice Areas" [level=3]
  - list:
    - listitem:
      - link "Divorce & Family":
        - /url: /lawyers?category=divorce-family
    - listitem:
      - link "Criminal":
        - /url: /lawyers?category=criminal
    - listitem:
      - link "Property":
        - /url: /lawyers?category=property
    - listitem:
      - link "Consumer":
        - /url: /lawyers?category=consumer
    - listitem:
      - link "Cyber Crime":
        - /url: /lawyers?category=cyber-crime
    - listitem:
      - link "Labour & Employment":
        - /url: /lawyers?category=labour-employment
    - listitem:
      - link "All 12 Practice Areas →":
        - /url: /practice-areas
  - heading "Help & Grievance Contact" [level=3]
  - paragraph: "Grievance Officer: grievance@nyayshakti.in • Citizen Support: support@nyayshakti.in (Mon–Sat, 9 AM – 7 PM IST)"
  - heading "Policies & Access" [level=3]
  - list:
    - listitem:
      - link "Help & Grievance Redressal":
        - /url: /help
    - listitem:
      - link "Privacy & Aadhaar Data Policy":
        - /url: /about#privacy
    - listitem:
      - link "Terms of Use & Fee Charter":
        - /url: /about#terms
    - listitem:
      - link "Aadhaar e-KYC Login":
        - /url: /login
    - listitem:
      - link "Advocate Portal":
        - /url: /lawyer-dashboard
  - paragraph: Independent platform, not affiliated with any government body.
  - paragraph: © 2026 NyayShakti Citizen Legal Access Platform.
- alert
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
> 11  |     await expect(page).toHaveTitle(/NYAYAM/);
      |                        ^ Error: expect(page).toHaveTitle(expected) failed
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
```