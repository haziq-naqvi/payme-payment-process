import { Router } from "express";
import { createPaymeSale } from "./payment.controller";
import { db } from "../../config/db";
const router = Router();

router.post("/create", createPaymeSale);
router.get("/status", async (req, res) => {
  console.log("✅ /payments/status HIT", req.query);
  const { transaction_id } = req.query;

  if (!transaction_id) {
    return res.status(400).json({ error: "Missing transaction_id" });
  }

  const result = await db.query(
    `
    SELECT status
    FROM payments
    WHERE internal_reference = $1
    `,
    [transaction_id]
  );

  if ((result.rowCount ?? 0) === 0) {
    return res.status(404).json({ status: "not_found" });
  }

  return res.json({ status: result.rows[0].status });
});

export default router;
