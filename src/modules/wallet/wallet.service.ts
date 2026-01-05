import { db } from "../../config/db";

export async function getWalletBalance(committeeId: number) {
  const result = await db.query(
    `
    SELECT
      COALESCE(
        SUM(
          CASE
            WHEN direction = 'credit' THEN amount
            ELSE -amount
          END
        ),
        0
      ) AS balance
    FROM wallet_transactions
    WHERE committee_id = $1
    `,
    [committeeId]
  );

  return Number(result.rows[0].balance);
}

export async function getWalletTransactions(committeeId: number) {
  const result = await db.query(
    `
    SELECT
      direction,
      amount,
      source_type,
      created_at
    FROM wallet_transactions
    WHERE committee_id = $1
    ORDER BY created_at DESC
    `,
    [committeeId]
  );

  return result.rows;
}
