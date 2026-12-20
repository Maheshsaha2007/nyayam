# NyayShakti — Citizen Legal Aid & Advocate Consultation Platform

NyayShakti is a Next.js (App Router) + React 19 + Tailwind CSS platform connecting citizens across India to Bar Council–verified advocates at transparent fixed session fees, alongside preliminary AI legal orientation (**NYAY AI**), Aadhaar-based 18+ identity verification, mutual-consent recorded video consultations, and auto-generated signed PDF consultation records.

NyayShakti is an independent platform and is not affiliated with any government body.

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To create a production build:

```bash
npm run build
npm start
```

Data is persisted automatically in `data/db.json` (auto-seeded with 13 Bar Council–verified advocates across 12 practice areas on first run).

---

## Demo Testing Credentials (Development Only)

### 1. Citizen Login (Aadhaar e-KYC + 18+ Age Gate)
- **18+ Adult Flow:** Enter any 12-digit Aadhaar (e.g. `9876 5432 7890`), check the consent box, and enter OTP **`123456`**.
- **Under-18 Age Gate Test:** Enter any 12-digit Aadhaar ending in **`0000`** (e.g. `1111 2222 0000`) and OTP **`123456`**. Access is politely blocked and no account is created.
- **Privacy Guarantee:** Full 12-digit Aadhaar numbers are never stored—only an HMAC-SHA256 hash and the last 4 digits (`XXXX-XXXX-7890`) are persisted.

### 2. Advocate Portal Login
- Go to **Login → Advocate Login**
- **Bar Council ID:** `D/1842/2013` (or `D/3109/2010`, `MAH/4418/2014`)
- **Passcode:** `123456`

---

## Plugging in Real Production Providers

Every external integration is isolated behind a clean adapter interface:

| Capability | Mock Adapter File | How to Swap in Production |
|---|---|---|
| **Aadhaar / DigiLocker e-KYC** | `src/lib/adapters/aadhaar.ts` | Implement `AadhaarAdapter` with a licensed UIDAI KUA/ASA or DigiLocker OAuth2 API to fetch DOB/name and derive the salted hash. |
| **Payments (Razorpay)** | `src/lib/adapters/payment.ts` | Implement `PaymentAdapter` using the official `razorpay` Node SDK (`orders.create`) and HMAC-SHA256 signature verification. |
| **Video Calls & Recording** | `src/lib/adapters/webrtc.ts` | Replace `createCallSessionConfig` and `src/app/call/[bookingId]/page.tsx` media stream with LiveKit, Daily.co, or Agora room tokens + cloud recording webhooks. |
| **Session Fair-Use Cap** | `src/lib/adapters/webrtc.ts` | Set `SESSION_FAIR_USE_MINUTES` in `.env` (defaults to `60` minutes). |
| **NYAY AI Legal Engine** | `src/lib/ai-legal-engine.ts` | Replace `generateAiLegalResponse()` with an LLM call grounded in BNS, BNSS, BSA, and Indian civil statutes. |
