import { Request, Response } from "express";
import { createSale } from "./payment.service";

export async function createPaymeSale(req: Request, res: Response) {
  try {
    const result = await createSale(req.body);
    return res.status(200).json(result);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
