import { Request, Response } from "express";
import {
  getWalletBalance,
  getWalletTransactions,
} from "./wallet.service";

export async function walletBalance(req: Request, res: Response) {
  const committeeId = Number(req.query.committee_id);

  if (!committeeId) {
    return res.status(400).json({ error: "committee_id is required" });
  }

  const balance = await getWalletBalance(committeeId);

  return res.json({
    committee_id: committeeId,
    balance,
  });
}

export async function walletTransactions(req: Request, res: Response) {
  const committeeId = Number(req.query.committee_id);

  if (!committeeId) {
    return res.status(400).json({ error: "committee_id is required" });
  }

  const transactions = await getWalletTransactions(committeeId);

  return res.json(transactions);
}
