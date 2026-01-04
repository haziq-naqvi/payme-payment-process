import { db } from "../config/db";
import fs from "fs";

const sql = fs.readFileSync(
  "src/db/migrations/001_initial_payments.sql",
  "utf8"
);

db.query(sql).then(() => {
  console.log("Database initialized");
  process.exit();
});
