import { Pool } from "pg";

export const db = new Pool({
  host: "localhost",
  user: "simplevaad_user",
  password: "strongpassword",
  database: "simplevaad",
  port: 5432,
});
