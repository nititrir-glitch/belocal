"use server";

import { redirect } from "next/navigation";
import { settlePayment } from "@/server/booking/settle";

// Dev-only: simulates the 2C2P hosted page outcome by funnelling through the
// SAME settlePayment used by the real webhook.
export async function simulatePaymentAction(formData: FormData) {
  const orderNo = String(formData.get("orderNo") ?? "");
  const success = String(formData.get("outcome")) === "success";
  if (orderNo) {
    await settlePayment({
      providerRef: orderNo,
      success,
      rawPayload: { mock: true, respCode: success ? "0000" : "9999", invoiceNo: orderNo },
    });
  }
  redirect(`/checkout/result?order=${encodeURIComponent(orderNo)}`);
}
