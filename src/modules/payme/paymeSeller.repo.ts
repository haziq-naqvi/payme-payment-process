import { db } from "../../config/db";

export async function getActiveSeller() {
  const result = await db.query(
    `
    SELECT seller_payme_id
    FROM payme_sellers
    WHERE status IN ('approved', 'pending')
    ORDER BY created_at DESC
    LIMIT 1
    `
  );

  if ((result.rowCount ?? 0) === 0) {
    throw new Error("No approved PayMe seller found");
  }

  return result.rows[0].seller_payme_id as string;
}
