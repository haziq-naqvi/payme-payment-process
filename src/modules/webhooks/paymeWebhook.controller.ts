import { Request, Response } from "express";
import { db } from "../../config/db";

export async function handlePaymeWebhook(
  req: Request,
  res: Response
) {
  try {
    const payload = req.body;

    const transactionId = payload.transaction_id;
    const paymeSaleId = payload.payme_sale_id;
    const statusCode = String(payload.status_code);

    if (!transactionId) {
      return res.status(400).send("Missing transaction_id");
    }

    // 1️⃣ Idempotency check
    const existing = await db.query(
      `
      SELECT 1
      FROM webhook_logs
      WHERE payme_event_id = $1
      `,
      [transactionId]
    );

    if ((existing.rowCount ?? 0) > 0) {
      return res.status(200).send("Already processed");
    }

    // 2️⃣ Log webhook FIRST (important)
    await db.query(
      `
      INSERT INTO webhook_logs
        (payme_event_id, event_type, payload)
      VALUES
        ($1, 'payment', $2)
      `,
      [transactionId, payload]
    );

    // 3️⃣ Only handle SUCCESS payments
    if (statusCode !== "0") {
      return res.status(200).send("Payment not successful");
    }

    // 4️⃣ Finalize payment
    const paymentResult = await db.query(
      `
      UPDATE payments
      SET
        status = 'success',
        payme_sale_id = $1,
        updated_at = NOW()
      WHERE internal_reference = $2
        AND status = 'pending'
      RETURNING id, amount, payee_committee_id
      `,
      [paymeSaleId, transactionId]
    );

    if ((paymentResult.rowCount ?? 0) === 0) {
      return res.status(200).send("Payment not found or already finalized");
    }

    const payment = paymentResult.rows[0];

    // 5️⃣ Credit committee wallet
    await db.query(
      `
      INSERT INTO wallet_transactions
        (committee_id, source_type, source_id, direction, amount)
      VALUES
        ($1, 'payment', $2, 'credit', $3)
      `,
      [
        payment.payee_committee_id,
        payment.id,
        payment.amount
      ]
    );

    return res.status(200).send("OK");
  } catch (err) {
    console.error("PayMe webhook error:", err);
    return res.status(500).send("Internal error");
  }
}
