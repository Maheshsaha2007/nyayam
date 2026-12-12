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
  expectedAmountInInr?: number;
  userId?: string;
}

export interface PaymentVerificationResult {
  paymentId: string;
  orderId: string;
  status: "success";
  method: "upi" | "card";
}

export interface PaymentAdapter {
  createOrder(
    amountInInr: number,
    receipt: string,
    userId?: string
  ): Promise<PaymentOrder>;
  verifyAndCapture(input: PaymentVerificationInput): Promise<PaymentVerificationResult>;
}

interface PendingOrderRecord {
  amountInPaise: number;
  userId?: string;
  createdAt: number;
}

const globalForOrders = globalThis as unknown as {
  __nyayamPendingOrders?: Map<string, PendingOrderRecord>;
};
const pendingOrders =
  globalForOrders.__nyayamPendingOrders ??
  (globalForOrders.__nyayamPendingOrders = new Map<string, PendingOrderRecord>());

export class MockRazorpayAdapter implements PaymentAdapter {
  async createOrder(
    amountInInr: number,
    _receipt: string,
    userId?: string
  ): Promise<PaymentOrder> {
    const orderId = `order_NYAYAM_${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
    const amountInPaise = Math.round(amountInInr * 100);
    pendingOrders.set(orderId, {
      amountInPaise,
      userId,
      createdAt: Date.now(),
    });
    return {
      orderId,
      amountInPaise,
      currency: "INR",
      gatewayKeyHint: "rzp_test_nyayam_mock",
    };
  }

  async verifyAndCapture(input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    const order = pendingOrders.get(input.orderId);
    if (!order) {
      throw new Error("Invalid or expired payment order.");
    }
    if (input.userId && order.userId && order.userId !== input.userId) {
      throw new Error("Payment order does not belong to the signed-in user.");
    }
    if (
      typeof input.expectedAmountInInr === "number" &&
      order.amountInPaise !== Math.round(input.expectedAmountInInr * 100)
    ) {
      throw new Error("Payment amount mismatch.");
    }
    if (input.method === "upi" && (!input.upiId || !input.upiId.includes("@"))) {
      throw new Error("Please enter a valid UPI ID (e.g. name@okicici).");
    }
    pendingOrders.delete(input.orderId);
    return {
      paymentId: `pay_NYAYAM_${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
      orderId: input.orderId,
      status: "success",
      method: input.method,
    };
  }
}

export const paymentAdapter: PaymentAdapter = new MockRazorpayAdapter();
