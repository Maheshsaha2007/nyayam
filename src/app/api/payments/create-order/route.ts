import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { paymentAdapter } from "@/lib/adapters/payment";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const amount = Number(body.amount);
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid payment amount." }, { status: 400 });
    }
    const order = await paymentAdapter.createOrder(
      amount,
      `rcpt-${Date.now()}`,
      session.userId
    );
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Could not initialize payment order." }, { status: 500 });
  }
}
