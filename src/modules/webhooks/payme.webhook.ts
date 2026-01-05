import { Request, Response } from "express";
import crypto from "crypto";
import { db } from "../../config/db";

/**
 * Verify PayMe signature
 * (Exact algorithm depends on PayMe account settings,
 * but this follows PayMe docs standard HMAC verification)
 */
function verifyPaymeSignature(payload: any, signature: string) {
  const secret = process.env.PAYME_SIGNATURE_SECRET!;
  const sortedKeys = Object.keys(payload).sort();

  const signingString = sortedKeys
    .map((key) => `${key}=${payload[key]}`)
    .join("&");

  const calculatedSignature = crypto
    .createHmac("sha256", secret)
    .update(signingString)
    .digest("hex");

  return calculatedSignature === signature;
}

export async function handlePaymeWebhook(req: Request, res: Response) {
  try {
    
    // PayMe sends x-www-form-urlencoded
    const payload = req.body;
    const isLocal = process.env.NODE_ENV !== "production";

if (!isLocal) {
  const signature =
    payload.payme_signature || payload.signature;

  if (!verifyPaymeSignature(payload, signature)) {
    return res.status(401).send("Invalid signature");
  }
}
    const paymeEventId =
      payload.transaction_id || payload.sale_id;

    if (!paymeEventId) {
      return res.status(400).send("Missing event id");
    }

    // 1️⃣ Idempotency check
    const existing = await db.query(
      `SELECT 1 FROM webhook_logs WHERE payme_event_id = $1`,
      [paymeEventId]
    );

    if ((existing.rowCount ?? 0) > 0) {
  return res.status(200).send("OK");
}

    // 2️⃣ Signature verification
    const signature =
      payload.payme_signature || payload.signature;

    if (!verifyPaymeSignature(payload, signature)) {
      return res.status(401).send("Invalid signature");
    }

    // 3️⃣ Store raw webhook payload
    await db.query(
      `INSERT INTO webhook_logs (payme_event_id, event_type, payload)
       VALUES ($1, $2, $3)`,
      [
        paymeEventId,
        payload.sale_type || "unknown",
        payload,
      ]
    );

    // 4️⃣ Process ONLY successful payments
    if (String(payload.status_code) !== "0") {
      return res.status(200).send("Payment not successful");
    }

    // 5️⃣ Update payment record
    const paymentRes = await db.query(
      `UPDATE payments
       SET status = 'success',
           payme_sale_id = $1,
           updated_at = NOW()
       WHERE internal_reference = $2
       RETURNING id, payee_committee_id, amount`,
      [
        payload.sale_id,
        payload.transaction_id,
      ]
    );

    if (paymentRes.rowCount === 0) {
      // Payment not found (still OK, logged)
      return res.status(200).send("Payment not found");
    }

    const payment = paymentRes.rows[0];

    // 6️⃣ Credit committee wallet (ONLY for B2B)
    if (payment.payee_committee_id) {
      await db.query(
        `INSERT INTO wallet_transactions
         (committee_id, source_type, source_id, direction, amount)
         VALUES ($1, 'payment', $2, 'credit', $3)`,
        [
          payment.payee_committee_id,
          payment.id,
          payment.amount,
        ]
      );
    }

    return res.status(200).send("OK");
  } catch (err) {
    console.error("PayMe webhook error:", err);
    return res.status(500).send("Internal error");
  }
}
