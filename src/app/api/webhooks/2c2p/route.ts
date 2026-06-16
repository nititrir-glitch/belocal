// 2C2P backend webhook — the SOURCE OF TRUTH for payment outcome. 2C2P POSTs a
// signed JWT result here. We verify the signature, then settle idempotently.
import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { verifyPayload, isPaymentSuccess } from "@/server/payments/2c2p/client";
import { settlePayment } from "@/server/booking/settle";

export async function POST(req: NextRequest) {
  // 2C2P may send JSON {payload} or form-encoded payload=<jwt>.
  let payloadJwt: string | undefined;
  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = (await req.json().catch(() => ({}))) as { payload?: string };
    payloadJwt = body.payload;
  } else {
    const form = await req.formData().catch(() => null);
    payloadJwt = form?.get("payload")?.toString();
  }
  if (!payloadJwt) {
    return NextResponse.json({ error: "missing payload" }, { status: 400 });
  }

  let decoded: Record<string, unknown>;
  try {
    decoded = await verifyPayload(payloadJwt);
  } catch {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const invoiceNo = String(decoded.invoiceNo ?? "");
  if (!invoiceNo) {
    return NextResponse.json({ error: "missing invoiceNo" }, { status: 400 });
  }

  const result = await settlePayment({
    providerRef: invoiceNo,
    success: isPaymentSuccess(decoded.respCode),
    rawPayload: decoded as Prisma.InputJsonValue,
  });

  if (result === "not_found") {
    return NextResponse.json({ error: "unknown order" }, { status: 404 });
  }
  // 200 so 2C2P stops retrying once we've recorded a terminal state.
  return NextResponse.json({ status: result });
}
