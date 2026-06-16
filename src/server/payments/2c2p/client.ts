// 2C2P hosted payment (Redirect API + Payment Token).
//
// Flow: we POST a signed JWT "payment token" request to 2C2P; they return a JWT
// whose `webPaymentUrl` we redirect the buyer to. After payment 2C2P calls our
// backendReturnUrl (the webhook) with a signed JWT result.
// Docs: https://developer.2c2p.com/docs/redirect-api-how-it-works
//
// IMPORTANT — confirm against your 2C2P sandbox account before going live:
//   - VND amount format (this sends an integer; some setups expect 12.2 decimal)
//   - currencyCode (alpha "VND" vs ISO numeric "704")
//   - exact paymentToken API version path
// When credentials are absent we fall back to a built-in MOCK page so the full
// booking flow is testable locally without real 2C2P access.
import "server-only";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const MERCHANT_ID = process.env.PAYMENT_2C2P_MERCHANT_ID ?? "";
const SECRET = process.env.PAYMENT_2C2P_SECRET_KEY ?? "";
const API_BASE = process.env.PAYMENT_2C2P_API_BASE ?? "https://sandbox-pgw.2c2p.com";
const CURRENCY = process.env.PAYMENT_2C2P_CURRENCY ?? "VND";

export function isLiveGateway(): boolean {
  return Boolean(MERCHANT_ID && SECRET);
}

function secretKey(): Uint8Array {
  return new TextEncoder().encode(SECRET);
}

export interface HostedPaymentRequest {
  invoiceNo: string;
  amount: number; // integer VND
  description: string;
  frontendReturnUrl: string;
  backendReturnUrl: string;
}

export interface HostedPaymentResult {
  paymentUrl: string;
  mode: "2c2p" | "mock";
}

export async function createHostedPayment(req: HostedPaymentRequest): Promise<HostedPaymentResult> {
  if (!isLiveGateway()) {
    return { paymentUrl: `/checkout/mock/${encodeURIComponent(req.invoiceNo)}`, mode: "mock" };
  }

  const token = await new SignJWT({
    merchantID: MERCHANT_ID,
    invoiceNo: req.invoiceNo,
    description: req.description,
    amount: req.amount,
    currencyCode: CURRENCY,
    paymentChannel: ["ALL"],
    frontendReturnUrl: req.frontendReturnUrl,
    backendReturnUrl: req.backendReturnUrl,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .sign(secretKey());

  const res = await fetch(`${API_BASE}/payment/4.3/paymentToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload: token }),
  });
  if (!res.ok) throw new Error(`2C2P paymentToken HTTP ${res.status}`);
  const data = (await res.json()) as { payload?: string };
  if (!data.payload) throw new Error("2C2P paymentToken: missing payload");

  const decoded = await verifyPayload(data.payload);
  const respCode = String(decoded.respCode ?? "");
  const webPaymentUrl = decoded.webPaymentUrl as string | undefined;
  if (respCode !== "0000" || !webPaymentUrl) {
    throw new Error(`2C2P paymentToken error: ${respCode} ${String(decoded.respDesc ?? "")}`);
  }
  return { paymentUrl: webPaymentUrl, mode: "2c2p" };
}

/** Verify and decode a 2C2P JWT payload (used for token response + webhook). */
export async function verifyPayload(payloadJwt: string): Promise<JWTPayload & Record<string, unknown>> {
  const { payload } = await jwtVerify(payloadJwt, secretKey());
  return payload as JWTPayload & Record<string, unknown>;
}

/** Map a 2C2P result respCode to our success boolean. "0000" == success. */
export function isPaymentSuccess(respCode: unknown): boolean {
  return String(respCode) === "0000";
}
