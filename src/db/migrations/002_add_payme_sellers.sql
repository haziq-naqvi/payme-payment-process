BEGIN;

CREATE TABLE payme_sellers (
  id SERIAL PRIMARY KEY,

  seller_payme_id TEXT,
  status TEXT NOT NULL,          -- pending | approved | rejected
  environment TEXT NOT NULL,     -- sandbox | production

  payload JSONB NOT NULL,
  response JSONB,

  created_at TIMESTAMP DEFAULT NOW()
);

COMMIT;
