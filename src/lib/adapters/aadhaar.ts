/**
 * Aadhaar e-KYC / OTP Verification Adapter
 * ---------------------------------------------------------------------------
 * Replace MockAadhaarAdapter with a licensed UIDAI KUA / ASA or DigiLocker
 * OAuth2 e-KYC integration in production.
 *
 * Security invariant: Full 12-digit Aadhaar numbers are NEVER persisted.
 * Only an irreversible HMAC-SHA256 hash and the last 4 digits are returned.
 */

import crypto from "crypto";
import { hashAadhaar } from "../auth";

export interface AadhaarOtpInitResult {
  txnId: string;
  maskedMobile: string;
  demoOtpHint?: string;
}

export interface AadhaarVerifiedIdentity {
  verified: boolean;
  name: string;
  dob: string; // YYYY-MM-DD
  city: string;
  state: string;
  aadhaarHash: string;
  aadhaarLast4: string;
}

export interface AadhaarAdapter {
  initiateOtp(aadhaarNumber: string): Promise<AadhaarOtpInitResult>;
  verifyOtp(txnId: string, otp: string): Promise<AadhaarVerifiedIdentity>;
}

interface PendingOtpTxn {
  aadhaarNumber: string;
  otp: string;
  createdAt: number;
}

// Global-persisted store for mock OTP transactions across Next.js route bundles
const globalForOtp = globalThis as unknown as {
  __nyaysaktiPendingTxns?: Map<string, PendingOtpTxn>;
};
const pendingTxns =
  globalForOtp.__nyaysaktiPendingTxns ??
  (globalForOtp.__nyaysaktiPendingTxns = new Map<string, PendingOtpTxn>());

export class MockAadhaarAdapter implements AadhaarAdapter {
  async initiateOtp(aadhaarNumber: string): Promise<AadhaarOtpInitResult> {
    const clean = aadhaarNumber.replace(/\s+/g, "");
    if (!/^\d{12}$/.test(clean)) {
      throw new Error("Aadhaar number must be exactly 12 digits.");
    }

    const txnId = `UIDAI-MOCK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const otp = "123456"; // Fixed mock OTP for reliable testing

    pendingTxns.set(txnId, {
      aadhaarNumber: clean,
      otp,
      createdAt: Date.now(),
    });

    return {
      txnId,
      maskedMobile: "XXXXXX4829",
      demoOtpHint: otp,
    };
  }

  async verifyOtp(txnId: string, otp: string): Promise<AadhaarVerifiedIdentity> {
    const record = pendingTxns.get(txnId);
    if (!record) {
      throw new Error("OTP session expired or invalid. Please request a new OTP.");
    }

    if (Date.now() - record.createdAt > 1000 * 60 * 10) {
      pendingTxns.delete(txnId);
      throw new Error("OTP has expired. Please request a new OTP.");
    }

    if (otp.trim() !== record.otp) {
      throw new Error("Invalid OTP entered. Please enter 123456 for mock verification.");
    }

    pendingTxns.delete(txnId);

    const last4 = record.aadhaarNumber.slice(-4);
    const aadhaarHash = hashAadhaar(record.aadhaarNumber);

    // Deterministic demo profiles based on last 4 digits:
    // Any Aadhaar ending in "0000" or "2011" simulates a minor (<18 years old)
    const isMinorTest = last4 === "0000" || last4 === "2011";

    if (isMinorTest) {
      return {
        verified: true,
        name: "Aarav Sharma",
        dob: "2011-06-15",
        city: "Jaipur",
        state: "Rajasthan",
        aadhaarHash,
        aadhaarLast4: last4,
      };
    }

    if (last4 === "4321") {
      return {
        verified: true,
        name: "Priya Deshmukh",
        dob: "1992-08-19",
        city: "Pune",
        state: "Maharashtra",
        aadhaarHash,
        aadhaarLast4: last4,
      };
    }

    return {
      verified: true,
      name: "Rajesh Kumar Verma",
      dob: "1989-03-14",
      city: "New Delhi",
      state: "Delhi",
      aadhaarHash,
      aadhaarLast4: last4,
    };
  }
}

export const aadhaarAdapter: AadhaarAdapter = new MockAadhaarAdapter();
