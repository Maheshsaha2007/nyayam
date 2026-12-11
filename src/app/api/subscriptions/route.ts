import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { paymentAdapter } from "@/lib/adapters/payment";
import type { PaymentRecord, UserSubscription } from "@/lib/types";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in with Aadhaar e-KYC before subscribing." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { billingCycle, method, upiId } = body as {
      billingCycle?: "monthly" | "yearly";
      method?: "upi" | "card";
      upiId?: string;
    };

    const cycle = billingCycle === "yearly" ? "yearly" : "monthly";
    const amount = cycle === "yearly" ? 9999 : 999;

    const order = await paymentAdapter.createOrder(amount, `sub-${Date.now()}`);
    const verified = await paymentAdapter.verifyAndCapture({
      orderId: order.orderId,
      method: method || "upi",
      upiId: upiId || "citizen@okicici",
    });

    const subscription = await updateDb<UserSubscription>((db) => {
      const user = db.users.find((u) => u.id === session.userId);
      if (!user) throw new Error("User not found.");

      const dedicatedLawyer = db.lawyers[0];
      const now = new Date();
      const renews = new Date(now);
      if (cycle === "yearly") {
        renews.setFullYear(renews.getFullYear() + 1);
      } else {
        renews.setMonth(renews.getMonth() + 1);
      }

      const sub: UserSubscription = {
        planId: cycle === "yearly" ? "yearly-retainer" : "monthly-retainer",
        planName:
          cycle === "yearly"
            ? "Lawyer for You — Annual Retainer"
            : "Lawyer for You — Monthly Retainer",
        billingCycle: cycle,
        status: "active",
        assignedLawyerId: dedicatedLawyer.id,
        assignedLawyerName: dedicatedLawyer.name,
        freeConsultationsRemaining: cycle === "yearly" ? 12 : 1,
        startedAt: now.toISOString(),
        renewsAt: renews.toISOString(),
        amountPaid: amount,
      };

      user.subscription = sub;

      const payRecord: PaymentRecord = {
        id: verified.paymentId,
        userId: user.id,
        orderId: verified.orderId,
        gatewayRef: verified.paymentId,
        method: verified.method,
        amount,
        purpose: "subscription",
        description: sub.planName,
        status: "success",
        createdAt: now.toISOString(),
      };
      db.payments.push(payRecord);

      return sub;
    });

    return NextResponse.json({ subscription });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Subscription failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
