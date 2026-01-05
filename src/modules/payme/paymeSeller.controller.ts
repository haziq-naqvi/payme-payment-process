import { Request, Response } from "express";
import { createSandboxSeller } from "./paymeSeller.service";

export async function createSellerController(
  _req: Request,
  res: Response
) {
  try {
    const result = await createSandboxSeller();
    return res.json(result);
  } catch (err: any) {
    console.error("Seller creation failed:", err.response?.data || err);
    return res.status(500).json({
      error: "Seller creation failed",
      details: err.response?.data ?? null
    });
  }
}
