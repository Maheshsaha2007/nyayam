import { NextResponse } from "next/server";
import { aadhaarAdapter } from "@/lib/adapters/aadhaar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { aadhaarNumber, consent } = body as {
      aadhaarNumber?: string;
      consent?: boolean;
    };

    if (!consent) {
      return NextResponse.json(
        { error: "Explicit Aadhaar e-KYC consent is required before verification." },
        { status: 400 }
      );
    }

    if (!aadhaarNumber) {
      return NextResponse.json(
        { error: "Please enter a valid 12-digit Aadhaar number." },
        { status: 400 }
      );
    }

    const result = await aadhaarAdapter.initiateOtp(aadhaarNumber);
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initiate Aadhaar OTP.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
