import express from "express";
import bodyParser from "body-parser";
import paymeWebhookRoutes from "./modules/webhooks/webhook.routes";
import "dotenv/config";

const app = express();

// PayMe uses x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: false }));

app.use("/webhooks", paymeWebhookRoutes);

export default app;
