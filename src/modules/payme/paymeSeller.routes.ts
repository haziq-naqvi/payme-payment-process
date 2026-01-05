import { Router } from "express";
import { createSellerController } from "./paymeSeller.controller";

const router = Router();

// internal use only
router.post("/seller/create", createSellerController);

export default router;
