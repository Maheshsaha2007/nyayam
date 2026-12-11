/**
 * Payment Gateway Adapter (Razorpay-compatible interface)
 * ---------------------------------------------------------------------------
 * Replace MockPaymentAdapter with official Razorpay Node SDK orders.create
 * and crypto HMAC-SHA256 webhook/signature verification in production.
 */

import crypto from "crypto";

export interface PaymentOrder {
  orderId: string;
  amountInPaise: number;
  currency: "INR";
  gatewayKeyHint: string;
}

export interface PaymentVerificationInput {
  orderId: string;
  method: "upi" | "card";
  upiId?: string;
  cardLast4?: string;
}

export interface PaymentVerificationResult {
  paymentId: string;
  orderId: string;
  status: "success";
  method: "upi" | "card";
}

export interface PaymentAdapter {
  createOrder(amountInInr: number, receipt: string): Promise<PaymentOrder>;
  verifyAndCapture(input: PaymentVerificationInput): Promise<PaymentVerificationResult>;
}

export class MockRazorpayAdapter implements PaymentAdapter {
  async createOrder(amountInInr: number): Promise<PaymentOrder> {
    return {
      orderId: `order_NYAY_${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
      amountInPaise: Math.round(amountInInr * 100),
      currency: "INR",
      gatewayKeyHint: "rzp_test_nyaysakti_mock",
    };
  }

  async verifyAndCapture(input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    if (input.method === "upi" && (!input.upiId || !input.upiId.includes("@"))) {
      throw new Error("Please enter a valid UPI ID (e.g. name@okicici).");
    }
    return {
      paymentId: `pay_NYAY_${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
      orderId: input.orderId,
      status: "success",
      method: input.method,
    };
  }
}

export const paymentAdapter: PaymentAdapter = new MockRazorpayAdapter();
