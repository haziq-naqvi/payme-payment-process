import { Router } from "express";
import { handlePaymeWebhook } from "./payme.webhook";

const router = Router();

// PayMe IPN endpoint (PUBLIC)
router.post("/payme/ipn", handlePaymeWebhook);

export default router;
