# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.ts >> NYAYAM E2E QA Suite >> Advocate Portal login, availability toggle, and logout
- Location: tests\e2e.spec.ts:155:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Advocate Login/i })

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
          - /url: /ai-chat
        - link "Help" [ref=e34] [cursor=pointer]:
          - /url: /help
        - link "Advocate Portal" [ref=e35] [cursor=pointer]:
          - /url: /lawyer-dashboard
      - generic [ref=e40]:
        - button "Quick search" [ref=e41] [cursor=pointer]:
          - generic [ref=e46]: Ctrl+K
        - link "Login / Verify" [ref=e47] [cursor=pointer]:
          - /url: ""
  - main [ref=e51]:
    - generic [ref=e52]:
      - navigation "Breadcrumb" [ref=e53]:
        - list [ref=e54]:
          - listitem [ref=e55]:
            - link "Home" [ref=e56] [cursor=pointer]:
              - /url: /
          - listitem [ref=e57]:
            - generic [ref=e60]: Citizen & Advocate Login
      - generic [ref=e62]:
        - tablist "Account login mode" [ref=e63]:
          - tab "Citizen Aadhaar e-KYC" [selected] [ref=e64] [cursor=pointer]
          - tab "Advocate Login" [ref=e68] [cursor=pointer]
        - generic [ref=e73]:
          - heading "Verify Identity to Continue" [level=1] [ref=e74]
          - paragraph [ref=e75]: Aadhaar OTP verification confirms your identity and 18+ age eligibility. Your full 12-digit number is never stored.
          - generic [ref=e76]:
            - generic [ref=e77]:
              - generic [ref=e78]: 12-Digit Aadhaar Number
              - textbox "12-Digit Aadhaar Number" [ref=e79]:
                - /placeholder: 1234 5678 9012
              - paragraph [ref=e80]:
                - text: "Demo tip: Any 12 digits (e.g."
                - code [ref=e81]: 9876 5432 7890
                - text: ) signs in as 18+ adult. Ending in
                - code [ref=e82]: "0000"
                - text: tests the under-18 age block.
            - generic [ref=e84] [cursor=pointer]:
              - 'checkbox "e-KYC Consent: I voluntarily consent to verify my identity and date of birth via Aadhaar-based OTP authentication in accordance with the Aadhaar Act, 2016. I understand NyayShakti stores only a salted SHA-256 reference and the last 4 digits." [ref=e85]'
              - generic [ref=e86]:
                - strong [ref=e87]: "e-KYC Consent:"
                - text: I voluntarily consent to verify my identity and date of birth via Aadhaar-based OTP authentication in accordance with the Aadhaar Act, 2016. I understand NyayShakti stores only a salted SHA-256 reference and the last 4 digits.
            - button "Send Aadhaar OTP" [ref=e88] [cursor=pointer]
  - contentinfo [ref=e92]:
    - generic [ref=e94]:
      - paragraph [ref=e95]: Public Emergency & Legal Aid Helplines
      - generic [ref=e96]:
        - link "NALSA Legal Aid 15100" [ref=e97] [cursor=pointer]:
          - /url: tel:15100
          - generic [ref=e102]:
            - generic [ref=e103]: NALSA Legal Aid
            - generic [ref=e104]: "15100"
        - link "Women Helpline 181" [ref=e105] [cursor=pointer]:
          - /url: tel:181
          - generic [ref=e110]:
            - generic [ref=e111]: Women Helpline
            - generic [ref=e112]: "181"
        - link "Emergency Response 112" [ref=e113] [cursor=pointer]:
          - /url: tel:112
          - generic [ref=e118]:
            - generic [ref=e119]: Emergency Response
            - generic [ref=e120]: "112"
        - link "Cyber Crime Helpline 1930" [ref=e121] [cursor=pointer]:
          - /url: tel:1930
          - generic [ref=e126]:
            - generic [ref=e127]: Cyber Crime Helpline
            - generic [ref=e128]: "1930"
    - generic [ref=e129]:
      - generic [ref=e130]:
        - generic [ref=e137]:
          - generic [ref=e138]: NyayShakti
          - generic [ref=e139]: Legal aid, simplified.
        - paragraph [ref=e140]: NyayShakti facilitates access to independent Bar Council-enrolled advocates. Nothing on this portal constitutes solicitation or advertisement under Bar Council of India rules.
        - paragraph [ref=e141]: NYAY AI gives general legal orientation, not legal advice.
      - generic [ref=e142]:
        - heading "Sitemap" [level=3] [ref=e143]
        - list [ref=e144]:
          - listitem [ref=e145]:
            - link "Home" [ref=e146] [cursor=pointer]:
              - /url: /
          - listitem [ref=e147]:
            - link "Advocate Directory" [ref=e148] [cursor=pointer]:
              - /url: /lawyers
          - listitem [ref=e149]:
            - link "NYAY AI Orientation" [ref=e150] [cursor=pointer]:
              - /url: /ai-chat
          - listitem [ref=e151]:
            - link "Retainer Plans" [ref=e152] [cursor=pointer]:
              - /url: /subscription
          - listitem [ref=e153]:
            - link "About NyayShakti" [ref=e154] [cursor=pointer]:
              - /url: /about
      - generic [ref=e155]:
        - heading "Practice Areas" [level=3] [ref=e156]
        - list [ref=e157]:
          - listitem [ref=e158]:
            - link "Divorce & Family" [ref=e159] [cursor=pointer]:
              - /url: /lawyers?category=divorce-family
          - listitem [ref=e160]:
            - link "Criminal" [ref=e161] [cursor=pointer]:
              - /url: /lawyers?category=criminal
          - listitem [ref=e162]:
            - link "Property" [ref=e163] [cursor=pointer]:
              - /url: /lawyers?category=property
          - listitem [ref=e164]:
            - link "Consumer" [ref=e165] [cursor=pointer]:
              - /url: /lawyers?category=consumer
          - listitem [ref=e166]:
            - link "Cyber Crime" [ref=e167] [cursor=pointer]:
              - /url: /lawyers?category=cyber-crime
          - listitem [ref=e168]:
            - link "Labour & Employment" [ref=e169] [cursor=pointer]:
              - /url: /lawyers?category=labour-employment
          - listitem [ref=e170]:
            - link "All 12 Practice Areas →" [ref=e171] [cursor=pointer]:
              - /url: /practice-areas
      - generic [ref=e172]:
        - generic [ref=e173]:
          - heading "Help & Grievance Contact" [level=3] [ref=e174]
          - paragraph [ref=e175]:
            - generic [ref=e179]: "Grievance Officer: grievance@nyayshakti.in • Citizen Support: support@nyayshakti.in (Mon–Sat, 9 AM – 7 PM IST)"
        - generic [ref=e180]:
          - heading "Policies & Access" [level=3] [ref=e181]
          - list [ref=e182]:
            - listitem [ref=e183]:
              - link "Help & Grievance Redressal" [ref=e184] [cursor=pointer]:
                - /url: /help
            - listitem [ref=e185]:
              - link "Privacy & Aadhaar Data Policy" [ref=e186] [cursor=pointer]:
                - /url: /about#privacy
            - listitem [ref=e187]:
              - link "Terms of Use & Fee Charter" [ref=e188] [cursor=pointer]:
                - /url: /about#terms
            - listitem [ref=e189]:
              - link "Aadhaar e-KYC Login" [ref=e190] [cursor=pointer]:
                - /url: ""
            - listitem [ref=e191]:
              - link "Advocate Portal" [ref=e192] [cursor=pointer]:
                - /url: /lawyer-dashboard
    - generic [ref=e194]:
      - paragraph [ref=e195]: Independent platform, not affiliated with any government body.
      - paragraph [ref=e196]: © 2026 NyayShakti Citizen Legal Access Platform.
  - generic "Notifications"
  - alert [ref=e197]
```

# Test source

```ts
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
> 157 |     await page.getByRole("button", { name: /Advocate Login/i }).click();
      |                                                                 ^ Error: locator.click: Test timeout of 30000ms exceeded.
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
  177 |     await page.waitForURL("**/profile");
  178 | 
  179 |     await page.getByLabel("Document title").fill("Lease Agreement 2026");
  180 |     await page.getByRole("button", { name: "Add" }).click();
  181 |     await expect(page.getByText("Lease Agreement 2026")).toBeVisible();
  182 | 
  183 |     await page.goto("/subscription");
  184 |     await page.getByRole("button", { name: /Activate Monthly Retainer/i }).click();
  185 |     await expect(page.getByText(/Retainer Activated!/i)).toBeVisible();
  186 |   });
  187 | });
  188 | 
```