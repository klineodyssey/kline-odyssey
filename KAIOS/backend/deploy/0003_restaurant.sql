CREATE TABLE IF NOT EXISTS restaurant_intents (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL CHECK (mode IN ('BSC56','FIXTURE')),
  payer TEXT NOT NULL,
  customer TEXT NOT NULL,
  recipient TEXT NOT NULL,
  price TEXT NOT NULL,
  wage TEXT NOT NULL,
  wage_payer TEXT NOT NULL,
  approval_ref TEXT NOT NULL,
  kitchen TEXT NOT NULL,
  nonce TEXT NOT NULL,
  anchor INTEGER NOT NULL,
  anchor_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('OPEN','PAID','FAILED','CANCELLED')),
  tx_hash TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (mode,payer,nonce)
);
CREATE UNIQUE INDEX IF NOT EXISTS restaurant_one_open
  ON restaurant_intents(mode,payer) WHERE state='OPEN';
CREATE TABLE IF NOT EXISTS restaurant_requests (
  mode TEXT NOT NULL,
  payer TEXT NOT NULL,
  request_key TEXT NOT NULL,
  intent_id TEXT NOT NULL REFERENCES restaurant_intents(id),
  PRIMARY KEY (mode,payer,request_key)
);
CREATE TABLE IF NOT EXISTS restaurant_orders (
  intent_id TEXT PRIMARY KEY REFERENCES restaurant_intents(id),
  mode TEXT NOT NULL,
  tx_hash TEXT NOT NULL,
  block_number INTEGER NOT NULL,
  block_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('PAID','READY','PICKED_UP','DELIVERED','CONFIRMED')),
  cook_actor TEXT,
  courier TEXT,
  courier_actor TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (mode,tx_hash)
);
CREATE TABLE IF NOT EXISTS restaurant_wages (
  order_id TEXT PRIMARY KEY REFERENCES restaurant_orders(intent_id),
  courier TEXT NOT NULL,
  wage_payer TEXT NOT NULL,
  amount TEXT NOT NULL,
  accrued_at INTEGER NOT NULL
);
