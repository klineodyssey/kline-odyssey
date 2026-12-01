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
-- Additive: historical orders keep their original receipt and acquire no food entitlement.
CREATE TABLE IF NOT EXISTS restaurant_stock (
  mode TEXT NOT NULL, token TEXT NOT NULL, inventory TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(mode,token,inventory)
);
CREATE TABLE IF NOT EXISTS restaurant_items (
  intent_id TEXT PRIMARY KEY REFERENCES restaurant_intents(id),
  mode TEXT NOT NULL, token TEXT NOT NULL, inventory TEXT NOT NULL,
  approval_ref TEXT NOT NULL, item_id TEXT NOT NULL, name TEXT NOT NULL,
  units TEXT NOT NULL,
  stock_state TEXT NOT NULL CHECK(stock_state IN ('HELD','RELEASED','WAITING_STOCK','DELIVERED')),
  FOREIGN KEY(mode,token,inventory) REFERENCES restaurant_stock(mode,token,inventory)
);
CREATE INDEX IF NOT EXISTS restaurant_items_stock ON restaurant_items(mode,token,inventory,stock_state);
CREATE TABLE IF NOT EXISTS restaurant_food_requests (
  order_id TEXT NOT NULL REFERENCES restaurant_orders(intent_id),
  mode TEXT NOT NULL, inventory TEXT NOT NULL, nonce TEXT NOT NULL,
  anchor INTEGER NOT NULL, anchor_hash TEXT NOT NULL, closed_hash TEXT,
  PRIMARY KEY(mode,inventory,nonce)
);
CREATE UNIQUE INDEX IF NOT EXISTS restaurant_food_open_request ON restaurant_food_requests(order_id) WHERE closed_hash IS NULL;
CREATE TABLE IF NOT EXISTS restaurant_food_deliveries (
  order_id TEXT PRIMARY KEY REFERENCES restaurant_orders(intent_id), mode TEXT NOT NULL,
  tx_hash TEXT NOT NULL, block_number INTEGER NOT NULL, block_hash TEXT NOT NULL, log_index INTEGER NOT NULL,
  UNIQUE(mode,tx_hash)
);
CREATE TRIGGER IF NOT EXISTS restaurant_stock_created AFTER INSERT ON restaurant_items
BEGIN
  UPDATE restaurant_stock SET revision=revision+1 WHERE mode=NEW.mode AND token=NEW.token AND inventory=NEW.inventory;
END;
CREATE TRIGGER IF NOT EXISTS restaurant_stock_changed AFTER UPDATE OF stock_state ON restaurant_items
WHEN OLD.stock_state!=NEW.stock_state
BEGIN
  UPDATE restaurant_stock SET revision=revision+1 WHERE mode=NEW.mode AND token=NEW.token AND inventory=NEW.inventory;
END;
CREATE TRIGGER IF NOT EXISTS restaurant_release_food AFTER UPDATE OF state ON restaurant_intents
WHEN NEW.state IN ('CANCELLED','FAILED')
BEGIN
  UPDATE restaurant_items SET stock_state='RELEASED' WHERE intent_id=NEW.id AND stock_state='HELD';
END;
CREATE TRIGGER IF NOT EXISTS restaurant_paid_after_release AFTER UPDATE OF state ON restaurant_intents
WHEN NEW.state='PAID'
BEGIN
  UPDATE restaurant_items SET stock_state='WAITING_STOCK' WHERE intent_id=NEW.id AND stock_state='RELEASED';
END;
