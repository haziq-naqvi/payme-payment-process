import { Router } from "express";
import {
  walletBalance,
  walletTransactions,
} from "./wallet.controller";

const router = Router();

router.get("/balance", walletBalance);
router.get("/transactions", walletTransactions);

export default router;
