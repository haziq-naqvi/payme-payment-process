BEGIN;

-- Payments
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  payme_sale_id TEXT UNIQUE,
  internal_reference TEXT UNIQUE NOT NULL,

  payer_type TEXT NOT NULL,
  payer_id INTEGER,

  payee_committee_id INTEGER,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'ILS',

  payment_type TEXT NOT NULL,
  status TEXT DEFAULT 'pending',

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Subscriptions
CREATE TABLE subscriptions (
  id SERIAL PRIMARY KEY,
  user_type TEXT NOT NULL,
  user_id INTEGER NOT NULL,

  payme_subscription_id TEXT UNIQUE,
  amount INTEGER NOT NULL,

  status TEXT DEFAULT 'active',
  started_at TIMESTAMP,
  ended_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW()
);

-- Wallet ledger
CREATE TABLE wallet_transactions (
  id SERIAL PRIMARY KEY,
  committee_id INTEGER NOT NULL,

  source_type TEXT NOT NULL,
  source_id INTEGER NOT NULL,

  direction TEXT NOT NULL,
  amount INTEGER NOT NULL,

  created_at TIMESTAMP DEFAULT NOW()
);

-- Withdrawals
CREATE TABLE withdrawals (
  id SERIAL PRIMARY KEY,
  committee_id INTEGER NOT NULL,

  payme_payout_id TEXT,
  amount INTEGER NOT NULL,

  status TEXT DEFAULT 'requested',
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Webhook logs
CREATE TABLE webhook_logs (
  id SERIAL PRIMARY KEY,
  payme_event_id TEXT UNIQUE,
  event_type TEXT,
  payload JSONB NOT NULL,
  received_at TIMESTAMP DEFAULT NOW()
);


COMMIT;
