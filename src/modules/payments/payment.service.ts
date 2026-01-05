import axios from "axios";
import crypto from "crypto";
import { db } from "../../config/db";
import { getPaymeMode } from "./paymeMode";
import { getActiveSeller } from "../payme/paymeSeller.repo";
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL!;
export async function createSale(data: any) {
  const { amount, committee_id, payer_type = "resident" } = data;

  if (!amount || !committee_id) {
    throw new Error("amount and committee_id are required");
  }

  const internalRef = crypto.randomUUID();

  // 1️⃣ Save payment intent (ALWAYS)
  await db.query(
    `INSERT INTO payments
     (internal_reference, payer_type, payee_committee_id, amount, payment_type, status)
     VALUES ($1, $2, $3, $4, 'b2b', 'pending')`,
    [internalRef, payer_type, committee_id, amount]
  );

  const mode = getPaymeMode();

  // 2️⃣ MOCK MODE (local only)
  if (mode === "mock") {
    return {
      mode,
      payment_reference: internalRef,
      payment_url: `http://localhost:3000/mock/payme/checkout?ref=${internalRef}`,
    };
  }
if (
  process.env.PAYME_MODE === "real" &&
  process.env.PAYME_BASE_URL === "https://api.payme.io" &&
  !process.env.PAYME_SIGNATURE_SECRET
) {
  console.warn(
    "⚠️ PayMe PRODUCTION active with DEMO seller (safe test mode – no webhook finalization)"
  );
}
const sellerPaymeId = await getActiveSeller();
  // 3️⃣ DEMO + REAL MODE (PayMe)
  const paymePayload = {
    seller_payme_id: sellerPaymeId,
    sale_price: amount,
    currency: "ILS",
    product_name: "Committee Payment",
    transaction_id: internalRef,
    installments: "1",
    market_fee: 0.5,
    sale_send_notification: false,
    sale_callback_url: `${PUBLIC_BASE_URL}/webhooks/payme/ipn`,
    sale_return_url: `${PUBLIC_BASE_URL}/payment/return?transaction_id=${internalRef}`,
    sale_type: "sale",
    sale_payment_method: "credit-card",
    language: "he",
  };

  try {
    const response = await axios.post(
      `${process.env.PAYME_BASE_URL}/generate-sale`,
      paymePayload,
      { headers: { "Content-Type": "application/json" } }
    );

    return {
      mode,
      payment_reference: internalRef,
      payme_response: response.data,
    };
  } catch (err: any) {
    // IMPORTANT: keep payment pending
    return {
      mode,
      payment_reference: internalRef,
      error: "PayMe rejected demo seller (expected)",
      payme_error: err.response?.data ?? null,
    };
  }
}
