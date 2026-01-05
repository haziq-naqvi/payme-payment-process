import { Router } from "express";
import { handlePaymeWebhook } from "./paymeWebhook.controller";

const router = Router();

router.post("/payme/ipn", handlePaymeWebhook);

export default router;
