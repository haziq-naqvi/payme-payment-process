import express from "express";
import bodyParser from "body-parser";
import paymeWebhookRoutes from "./modules/webhooks/webhook.routes";
import paymentRoutes from "./modules/payments/payment.routes";
import "dotenv/config";
import path from "path";
import walletRoutes from "./modules/wallet/wallet.routes";
import paymeSellerRoutes from "./modules/payme/paymeSeller.routes";
const app = express();

// PayMe uses x-www-form-urlencoded
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.use("/webhooks", paymeWebhookRoutes);
app.use("/payments", paymentRoutes);
app.get("/dev/payments", (_req, res) => {
  res.sendFile(
    path.join(__dirname, "dev-ui", "payment.html")
  );
});
app.use("/wallet", walletRoutes);
app.use("/payme", paymeSellerRoutes);
console.log("✅ PayMe seller routes registered");


app.get("/payment/return", async (req, res) => {
  const rawId = req.query.transaction_id;
const transactionId = Array.isArray(rawId)
  ? rawId[0]
  : rawId;
  if (!transactionId) {
    return res.send("<h2>Payment processing…</h2>");
  }

  res.send(`
    <h2>Payment processing…</h2>
    <p>Please wait while we confirm your payment.</p>

    <script>
      async function checkStatus() {
        const res = await fetch(
          "/payments/status?transaction_id=${transactionId}"
        );
        const data = await res.json();

        if (data.status === "success") {
          document.body.innerHTML =
            "<h2>✅ Payment Successful</h2>";
        } else {
          setTimeout(checkStatus, 2000);
        }
      }

      checkStatus();
    </script>
  `);
});


export default app;
