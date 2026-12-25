/**
 * Payment Gateway Adapter (Stateless, Circuit-Protected, Razorpay-Compatible)
 * ---------------------------------------------------------------------------
 * Replace MockRazorpayAdapter with official Razorpay Node SDK orders.create
 * and crypto HMAC-SHA256 webhook/signature verification in production.
 *
 * Pending payment orders live in the shared Redis/cache store so multi-replica
 * horizontal scaling works seamlessly without sticky sessions.
 */

import crypto from "crypto";
import { cacheDel, cacheGet, cacheSet } from "../cache";
import { withSpan } from "../observability/telemetry";
import { getCircuitBreaker } from "../resilience/circuit-breaker";
import { withTimeout } from "../resilience/timeout";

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
  verifyAndCapture(
    input: PaymentVerificationInput
  ): Promise<PaymentVerificationResult>;
}

interface PendingOrderRecord {
  amountInPaise: number;
  userId?: string;
  createdAt: number;
}

const ORDER_TTL_SECONDS = 60 * 30; // 30 minutes
const paymentBreaker = getCircuitBreaker("payment-gateway", {
  failureThreshold: 5,
  resetTimeoutMs: 15_000,
  callTimeoutMs: 5000,
});

export class MockRazorpayAdapter implements PaymentAdapter {
  async createOrder(
    amountInInr: number,
    _receipt: string,
    userId?: string
  ): Promise<PaymentOrder> {
    return withSpan(
      "payment.createOrder",
      { "payment.amount_inr": amountInInr },
      async () => {
        return paymentBreaker.execute(async () => {
          const orderId = `order_NYAYAM_${crypto
            .randomBytes(5)
            .toString("hex")
            .toUpperCase()}`;
          const amountInPaise = Math.round(amountInInr * 100);

          await withTimeout(
            cacheSet<PendingOrderRecord>(
              `payment:order:${orderId}`,
              {
                amountInPaise,
                userId,
                createdAt: Date.now(),
              },
              ORDER_TTL_SECONDS
            ),
            3000,
            "payment.order.store"
          );

          return {
            orderId,
            amountInPaise,
            currency: "INR",
            gatewayKeyHint: "rzp_test_nyayam_mock",
          };
        });
      }
    );
  }

  async verifyAndCapture(
    input: PaymentVerificationInput
  ): Promise<PaymentVerificationResult> {
    return withSpan(
      "payment.verifyAndCapture",
      { "payment.order_id": input.orderId, "payment.method": input.method },
      async () => {
        return paymentBreaker.execute(async () => {
          const cacheKey = `payment:order:${input.orderId}`;
          const order = await withTimeout(
            cacheGet<PendingOrderRecord>(cacheKey),
            3000,
            "payment.order.lookup"
          );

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
          if (
            input.method === "upi" &&
            (!input.upiId || !input.upiId.includes("@"))
          ) {
            throw new Error("Please enter a valid UPI ID (e.g. name@okicici).");
          }

          await cacheDel(cacheKey);
          return {
            paymentId: `pay_NYAYAM_${crypto
              .randomBytes(6)
              .toString("hex")
              .toUpperCase()}`,
            orderId: input.orderId,
            status: "success",
            method: input.method,
          };
        });
      }
    );
  }
}

export const paymentAdapter: PaymentAdapter = new MockRazorpayAdapter();
