import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { SQLiteDatabaseAdapter } from "../src/adapters/local.mjs";
import { makeRestaurant, RESTAURANT_TOKEN } from "../src/restaurant.mjs";
import { createBackend } from "../src/service.mjs";
import { hash, stmt } from "../src/primitives.mjs";
import { payRestaurantIntent } from "../web/restaurant-wallet.mjs";
import {
  makeFixtureChain,
  fixturePolicy,
  customerFor,
  KITCHEN,
  COURIER,
} from "./restaurant-preview.mjs";

const schema = await readFile(
  new URL("../deploy/0003_restaurant.sql", import.meta.url),
  "utf8",
);
const buyer = customerFor("customer-a");
const otherBuyer = customerFor("customer-b");
const fixedHash = "0x" + "b6".repeat(32);
const fixtureNow = () => 1735902000000;

async function setup(t, { disk = false, initialInventoryAtomic } = {}) {
  const dir = disk ? await mkdtemp(path.join(tmpdir(), "k20888-")) : null;
  const filename = dir ? path.join(dir, "orders.sqlite") : ":memory:";
  let db, chain;
  function open() {
    db = new SQLiteDatabaseAdapter(filename);
    db.migrate(schema);
    chain = makeFixtureChain(db, { initialInventoryAtomic });
  }
  open();
  t.after(async () => {
    db.close();
    if (dir) await rm(dir, { recursive: true, force: true });
  });
  function service(readChain = chain.readChain, policy = fixturePolicy) {
    return makeRestaurant({ database: db, policy, readChain, now: fixtureNow });
  }
  return {
    service,
    get db() {
      return db;
    },
    get chain() {
      return chain;
    },
    restart() {
      assert.ok(disk);
      db.close();
      open();
    },
  };
}

function intercept(f, method, replace) {
  return f.service(async (name, params) => {
    const result = await f.chain.readChain(name, params);
    return name === method ? replace(structuredClone(result), params) : result;
  });
}

async function count(db, table) {
  assert.ok(
    ["restaurant_orders", "restaurant_wages", "restaurant_intents"].includes(
      table,
    ),
  );
  return (await db.get("SELECT COUNT(*) AS n FROM " + table)).n;
}

test("no order before a finalized payment; reopening the same request does not create a second intent", async (t) => {
  const f = await setup(t);
  const restaurant = f.service();
  for (const actor of [buyer, KITCHEN, COURIER]) {
    const status = await restaurant.status(actor);
    assert.equal(status.intent, null);
    assert.deepEqual(status.orders, []);
  }
  const [a, b] = await Promise.all([
    restaurant.intent(buyer, "button-1"),
    restaurant.intent(buyer, "button-1"),
  ]);
  assert.equal(a.intent.id, b.intent.id);
  const stillOpen = await restaurant.intent(buyer, "reopen");
  assert.equal(a.intent.id, stillOpen.intent.id);
  assert.equal((await restaurant.verify(buyer)).reason, "PAYMENT_PENDING");
  assert.equal(await count(f.db, "restaurant_intents"), 1);
  assert.equal(await count(f.db, "restaurant_orders"), 0);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
});

test("payment succeeds only for the quoted transfer, matching canonical finalized receipt and exact event", async (t) => {
  const f = await setup(t);
  const { intent } = await f.service().intent(buyer, "order");
  const hash = await f.chain.recordPayment(intent.transaction);
  const wrong = otherBuyer.wallet;
  for (const [field, value] of [
    ["from", wrong],
    ["to", wrong],
    ["nonce", "0x24"],
    ["chainId", "0x1"],
    [
      "input",
      intent.transaction.data.slice(0, -1) +
        (intent.transaction.data.endsWith("1") ? "2" : "1"),
    ],
    ["value", "0x1"],
  ]) {
    const restaurant = f.service(async (method, params) => {
      if (method === "eth_getTransactionReceipt") return null;
      const result = await f.chain.readChain(method, params);
      return method === "eth_getTransactionByHash"
        ? { ...result, [field]: value }
        : result;
    });
    await assert.rejects(
      restaurant.verify(buyer, hash),
      { message: "PAYMENT_DETAILS_MISMATCH" },
      field,
    );
  }
  const wrongNetwork = intercept(f, "eth_chainId", () => "0x1");
  await assert.rejects(wrongNetwork.verify(buyer, hash), {
    message: "WRONG_CHAIN",
  });
  const receipt = await f.chain.readChain("eth_getTransactionReceipt", [hash]);
  const finality = intercept(f, "eth_getBlockByNumber", (block, [number]) =>
    number === "finalized" ? null : block,
  );
  assert.equal(
    (await finality.verify(buyer, hash)).reason,
    "PAYMENT_NOT_FINAL",
  );
  const missingReceipt = intercept(f, "eth_getTransactionReceipt", () => null);
  assert.equal(
    (await missingReceipt.verify(buyer, hash)).reason,
    "PAYMENT_PENDING",
  );
  const reorg = intercept(f, "eth_getBlockByNumber", (block, [number]) =>
    number === receipt.blockNumber ? { ...block, hash: fixedHash } : block,
  );
  await assert.rejects(reorg.verify(buyer, hash), {
    message: "NON_CANONICAL_PAYMENT",
  });
  for (const change of [
    (log) => ({ ...log, address: wrong }),
    (log) => ({
      ...log,
      topics: [log.topics[0], log.topics[2], log.topics[1]],
    }),
    (log) => ({ ...log, data: "0x" + "0".repeat(64) }),
    (log) => ({ ...log, removed: true }),
  ]) {
    const invalid = intercept(f, "eth_getTransactionReceipt", (r) => ({
      ...r,
      logs: r.logs.map(change),
    }));
    await assert.rejects(invalid.verify(buyer, hash), {
      message: "PAYMENT_TRANSFER_EVENT_MISMATCH",
    });
  }
  assert.equal(await count(f.db, "restaurant_orders"), 0);
  const [first, second] = await Promise.all([
    f.service().verify(buyer, hash),
    f.service().verify(buyer, hash),
  ]);
  assert.equal(first.orders[0].id, intent.id);
  assert.equal(second.orders[0].paymentHash, hash);
  assert.equal(await count(f.db, "restaurant_orders"), 1);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
  await assert.rejects(f.service().verify(otherBuyer, hash), {
    message: "PAYMENT_ALREADY_USED",
  });
});

test("finalized failed payment creates no order or wages, and a new request uses a new nonce", async (t) => {
  const f = await setup(t);
  const restaurant = f.service();
  const { intent } = await restaurant.intent(buyer, "first");
  const hash = await f.chain.recordPayment(intent.transaction, {
    status: "0x0",
  });
  const failed = await restaurant.verify(buyer, hash);
  assert.equal(failed.reason, "PAYMENT_FAILED");
  assert.equal(failed.intent, null);
  assert.deepEqual(failed.orders, []);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
  const retry = await restaurant.intent(buyer, "replacement");
  assert.notEqual(retry.intent.id, intent.id);
  assert.ok(BigInt(retry.intent.nonce) > BigInt(intent.nonce));
});

test("cancelling an unsent request permits the same customer to resume its exact original intent", async (t) => {
  const f = await setup(t);
  const restaurant = f.service();
  const { intent } = await restaurant.intent(buyer, "original");
  const cancelled = await restaurant.cancel(buyer, intent.id);
  assert.equal(cancelled.intent, null);
  assert.equal(cancelled.cancelledIntent.id, intent.id);
  assert.equal((await restaurant.intent(buyer, "original")).intent, null);
  await assert.rejects(restaurant.resume(otherBuyer, intent.id));
  const resumed = await restaurant.resume(buyer, intent.id);
  assert.equal(resumed.intent.id, intent.id);
  assert.deepEqual(resumed.intent.transaction, intent.transaction);
  assert.equal(await count(f.db, "restaurant_orders"), 0);
});

test("a different finalized transfer consuming the reserved nonce retires the request without creating an order", async (t) => {
  const f = await setup(t);
  const restaurant = f.service();
  const { intent } = await restaurant.intent(buyer, "old-quote");
  const wrong = {
    ...intent.transaction,
    data:
      "0xa9059cbb" +
      otherBuyer.wallet.slice(2).padStart(64, "0") +
      BigInt(fixturePolicy.menu[0].mealPriceAtomic)
        .toString(16)
        .padStart(64, "0"),
  };
  await f.chain.recordPayment(wrong);
  await assert.rejects(restaurant.verify(buyer), {
    message: "PAYMENT_DETAILS_MISMATCH",
  });
  assert.equal((await restaurant.status(buyer)).intent, null);
  const retry = await restaurant.intent(buyer, "new-quote");
  assert.notEqual(retry.intent.id, intent.id);
  assert.ok(BigInt(retry.intent.nonce) > BigInt(intent.nonce));
  assert.equal(await count(f.db, "restaurant_orders"), 0);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
});

test("payment discovered after cancelling can only fulfill the original quote with the original buyer's confirmation", async (t) => {
  const f = await setup(t);
  const restaurant = f.service();
  const { intent } = await restaurant.intent(buyer, "late-payment");
  await restaurant.cancel(buyer, intent.id);
  const lateHash = await f.chain.recordPayment(intent.transaction);
  assert.equal(await count(f.db, "restaurant_orders"), 0);
  await assert.rejects(restaurant.resume(otherBuyer, intent.id));
  const restored = await restaurant.resume(buyer, intent.id);
  assert.equal(restored.orders[0].id, intent.id);
  assert.equal(restored.orders[0].paymentHash, lateHash);
  assert.equal(restored.orders[0].state, "PAID");
  assert.equal((await restaurant.verify(buyer, lateHash)).orders.length, 1);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
});

test("recovery without a hash finds original payment; roles, delivery order and one wage survive restart", async (t) => {
  const f = await setup(t, { disk: true });
  let restaurant = f.service();
  await assert.rejects(restaurant.intent(KITCHEN, "self"), {
    message: "CUSTOMER_ROLE_REQUIRED",
  });
  await assert.rejects(restaurant.intent(COURIER, "self"), {
    message: "CUSTOMER_ROLE_REQUIRED",
  });
  const { intent } = await restaurant.intent(buyer, "lunch");
  const hash = await f.chain.recordPayment(intent.transaction);
  f.restart();
  restaurant = f.service();
  const recovered = await restaurant.verify(buyer);
  assert.equal(recovered.orders[0].paymentHash, hash);
  assert.equal(recovered.orders[0].id, intent.id);
  assert.deepEqual((await restaurant.status(otherBuyer)).orders, []);
  const step = (actor, action) => restaurant.advance(actor, intent.id, action);
  await assert.rejects(step(buyer, "confirm"), {
    message: "WRONG_ORDER_STAGE",
  });
  await assert.rejects(step(buyer, "prepare"), { message: "KITCHEN_REQUIRED" });
  await assert.rejects(
    step({ ...KITCHEN, playerId: buyer.playerId }, "prepare"),
    { message: "KITCHEN_REQUIRED" },
  );
  await step(KITCHEN, "prepare");
  assert.equal((await step(KITCHEN, "prepare")).orders[0].state, "READY");
  await assert.rejects(
    step({ ...COURIER, playerId: buyer.playerId }, "pickup"),
    { message: "INDEPENDENT_COURIER_REQUIRED" },
  );
  await assert.rejects(
    step({ ...COURIER, playerId: KITCHEN.playerId }, "pickup"),
    { message: "INDEPENDENT_COURIER_REQUIRED" },
  );
  await step(COURIER, "pickup");
  await assert.rejects(
    step({ ...COURIER, playerId: otherBuyer.playerId }, "deliver"),
    { message: "INDEPENDENT_COURIER_REQUIRED" },
  );
  await step(COURIER, "deliver");
  await assert.rejects(step(otherBuyer, "confirm"), {
    message: "ORIGINAL_CUSTOMER_REQUIRED",
  });
  await assert.rejects(
    step({ ...buyer, playerId: otherBuyer.playerId }, "confirm"),
    { message: "ORIGINAL_CUSTOMER_REQUIRED" },
  );
  await assert.rejects(step(buyer, "confirm"), {
    message: "FOOD_DELIVERY_REQUIRED",
  });
  const preparedOrder = (await restaurant.status(buyer)).orders[0];
  assert.equal(preparedOrder.state, "DELIVERED");
  assert.equal(preparedOrder.foodDelivery, null);
  const foodHash = await f.chain.recordFood(
    preparedOrder.foodRequest.transaction,
  );
  await restaurant.verifyFood(buyer, intent.id, foodHash);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
  // Force the second statement of confirmation to fail after the stage update.
  f.db.migrate(
    "CREATE TEMP TRIGGER fail_wage BEFORE INSERT ON restaurant_wages BEGIN SELECT RAISE(ABORT,'TEST_WAGE_WRITE_FAILED'); END",
  );
  await assert.rejects(step(buyer, "confirm"), /TEST_WAGE_WRITE_FAILED/);
  assert.equal((await restaurant.status(buyer)).orders[0].state, "DELIVERED");
  assert.equal(await count(f.db, "restaurant_wages"), 0);
  f.db.migrate("DROP TRIGGER fail_wage");
  await Promise.all([step(buyer, "confirm"), step(buyer, "confirm")]);
  f.restart();
  restaurant = f.service();
  const [order] = (await step(buyer, "confirm")).orders;
  assert.equal(order.state, "CONFIRMED");
  assert.equal(order.wageAccrued, true);
  assert.equal(order.foodDelivery.hash, foodHash);
  assert.equal(
    (await restaurant.verify(buyer, hash)).orders[0].paymentHash,
    hash,
  );
  const wages = await f.db.all(
    "SELECT order_id,courier,wage_payer,amount FROM restaurant_wages",
  );
  assert.equal(wages.length, 1);
  assert.deepEqual(
    { ...wages[0] },
    {
      order_id: intent.id,
      courier: COURIER.wallet.toLowerCase(),
      wage_payer: fixturePolicy.wagePayer,
      amount: fixturePolicy.courierWageAtomic,
    },
  );
});

test("missing commercial fields block intent creation and an issued quote retains its original recipient, price and wage", async (t) => {
  const f = await setup(t);
  for (const key of [
    "recipient",
    "menu",
    "kufoToken",
    "inventoryWallet",
    "inventoryApprovalRef",
    "courierWageAtomic",
    "wagePayer",
    "approvalRef",
  ]) {
    const policy = { ...fixturePolicy, mode: "BSC56" };
    delete policy[key];
    const service = f.service(f.chain.readChain, policy);
    assert.equal((await service.status(buyer)).configured, false, key);
    await assert.rejects(service.intent(buyer, "missing-" + key), {
      message: "RESTAURANT_NOT_CONFIGURED",
    });
  }
  const { intent } = await f.service().intent(buyer, "quote");
  const changed = f.service(f.chain.readChain, {
    ...fixturePolicy,
    menu: fixturePolicy.menu.map((item) => ({
      ...item,
      mealPriceAtomic: "88",
      kufoAmountAtomic: "66",
    })),
    courierWageAtomic: "5",
    recipient: otherBuyer.wallet,
    wagePayer: otherBuyer.wallet,
  });
  const before = await changed.status(buyer);
  assert.deepEqual(before.intent.transaction, intent.transaction);
  for (const key of [
    "recipient",
    "mealPriceAtomic",
    "courierWageAtomic",
    "wagePayer",
  ])
    assert.equal(before[key], intent[key], key);
  const hash = await f.chain.recordPayment(intent.transaction);
  const paid = await changed.verify(buyer, hash);
  for (const key of [
    "recipient",
    "mealPriceAtomic",
    "courierWageAtomic",
    "wagePayer",
  ])
    assert.equal(paid.orders[0][key], intent[key], key);
});

test("restaurant API binds the payment intent to the authenticated player's verified BSC56 wallet", async (t) => {
  const f = await setup(t);
  for (const filename of ["0001.sql", "0002_identity.sql"]) {
    f.db.migrate(
      await readFile(new URL("../deploy/" + filename, import.meta.url), "utf8"),
    );
  }
  // Seed one enrolled test session. The route itself must look up its BSC56 binding.
  const session = "restaurant-test-session";
  const account = "restaurant-test-account";
  const player = "KAIOS-P-" + "a".repeat(32);
  const now = fixtureNow();
  await f.db.atomic([
    stmt(
      "INSERT INTO players(player_id,life_id,created_at,updated_at) VALUES(?,?,?,?)",
      player,
      "test-life",
      now,
      now,
    ),
    stmt(
      "INSERT INTO accounts VALUES(?,?,?,?,?,?)",
      account,
      "test-lookup",
      "test-cipher",
      1,
      now,
      now,
    ),
    stmt("INSERT INTO account_lives VALUES(?,?,?)", account, player, now),
    stmt(
      "INSERT INTO account_sessions VALUES(?,?,?,?,?)",
      await hash(session),
      account,
      1,
      now,
      now + 3600000,
    ),
    stmt(
      "INSERT INTO wallet_bindings VALUES(?,?,?,?)",
      buyer.wallet,
      97,
      player,
      now,
    ),
  ]);
  const origin = "https://restaurant.example.test";
  const api = createBackend({
    database: f.db,
    restaurant: f.service(),
    config: { domain: origin, origins: [origin], maxRequestBytes: 8192 },
    now: fixtureNow,
  });
  const request = (
    method,
    wallet,
    token = session,
    endpoint = "/intents",
    body = {},
  ) =>
    api.fetch(
      new Request(
        origin + "/api/v1/restaurant" + (method === "POST" ? endpoint : ""),
        {
          method,
          headers: {
            origin,
            ...(token ? { authorization: "Bearer " + token } : {}),
            ...(wallet ? { "x-restaurant-wallet": wallet } : {}),
            ...(method === "POST"
              ? {
                  "content-type": "application/json",
                  "idempotency-key": "food-req-01",
                }
              : {}),
          },
          ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
        },
      ),
    );
  assert.equal((await request("GET", null, null)).status, 401);
  assert.equal((await request("POST", buyer.wallet)).status, 403);
  await f.db.atomic([
    stmt(
      "INSERT INTO wallet_bindings VALUES(?,?,?,?)",
      buyer.wallet,
      56,
      player,
      now,
    ),
  ]);
  assert.equal((await request("POST", otherBuyer.wallet)).status, 403);
  assert.equal(await count(f.db, "restaurant_intents"), 0);
  const response = await request("POST", buyer.wallet);
  assert.equal(response.status, 200);
  const status = await response.json();
  assert.equal(status.viewerWallet, buyer.wallet);
  assert.equal(status.intent.payer, buyer.wallet);
  const review = await request("POST", buyer.wallet, session, "/review", {
    intentId: status.intent.id,
  });
  assert.equal(review.status, 200);
  assert.equal((await review.json()).intent.id, status.intent.id);
  assert.equal(await count(f.db, "restaurant_orders"), 0);
});

test("two menu items keep separate fixed KAIOS prices and KUFO portions, including single atomic units", async (t) => {
  const f = await setup(t);
  const first = fixturePolicy.menu[0];
  const second = {
    id: "forest-bento",
    name: "Forest bento",
    mealPriceAtomic: "3000000000000000001",
    kufoAmountAtomic: "1000000000000000001",
  };
  const restaurant = f.service(f.chain.readChain, {
    ...fixturePolicy,
    menu: [first, second],
  });
  await assert.rejects(restaurant.intent(buyer, "unlisted", "missing-dish"));
  assert.equal(await count(f.db, "restaurant_intents"), 0);
  const a = (await restaurant.intent(buyer, "one", first.id)).intent;
  const b = (await restaurant.intent(otherBuyer, "two", second.id)).intent;
  for (const [intent, item] of [
    [a, first],
    [b, second],
  ]) {
    assert.equal(intent.mealPriceAtomic, item.mealPriceAtomic);
    assert.equal(intent.kufoAmountAtomic, item.kufoAmountAtomic);
    assert.equal(
      BigInt("0x" + intent.transaction.data.slice(-64)),
      BigInt(item.mealPriceAtomic),
    );
  }
  await assert.rejects(restaurant.intent(buyer, "one", second.id));
  await assert.rejects(restaurant.intent(buyer, "another-button", second.id));
  assert.equal((await restaurant.status(buyer)).intent.id, a.id);
  const payHash = await f.chain.recordPayment(b.transaction);
  const [bento] = (await restaurant.verify(otherBuyer, payHash)).orders;
  assert.equal(bento.id, b.id);
  assert.equal(bento.mealPriceAtomic, second.mealPriceAtomic);
  assert.equal(bento.kufoAmountAtomic, second.kufoAmountAtomic);
  assert.equal(bento.foodDelivery, null);
});

test("reservations for distinct buyers cannot exceed the same finalized KUFO inventory", async (t) => {
  const item = fixturePolicy.menu[0];
  const f = await setup(t, { initialInventoryAtomic: item.kufoAmountAtomic });
  const shop = f.service();
  const buyers = [buyer, otherBuyer, customerFor("third-customer")];
  const attempts = await Promise.allSettled(
    buyers.map((actor, i) => shop.intent(actor, "lunch-" + i, item.id)),
  );
  assert.equal(attempts.filter((a) => a.status === "fulfilled").length, 1);
  for (const rejected of attempts.filter((a) => a.status === "rejected"))
    assert.match(rejected.reason.message, /INVENTORY|STOCK|CAPACITY/);
  const statuses = await Promise.all(buyers.map((actor) => shop.status(actor)));
  assert.equal(statuses.filter((s) => s.intent).length, 1);
  assert.equal(await count(f.db, "restaurant_intents"), 1);
  assert.equal(await count(f.db, "restaurant_orders"), 0);
});

function stockTransfer(from, to, amount, nonce = "0x0") {
  return {
    chainId: "0x38",
    from,
    to: fixturePolicy.kufoToken,
    nonce,
    value: "0x0",
    data:
      "0xa9059cbb" +
      to.slice(2).padStart(64, "0") +
      BigInt(amount).toString(16).padStart(64, "0"),
  };
}

test("pre-payment review catches inventory spent externally; a previously submitted payment remains recoverable", async (t) => {
  const { kufoAmountAtomic } = fixturePolicy.menu[0];
  const f = await setup(t, { initialInventoryAtomic: kufoAmountAtomic });
  const shop = f.service();
  const { intent } = await shop.intent(buyer, "stock-review");
  assert.equal(
    (await shop.reviewIntent(buyer, intent.id)).intent.id,
    intent.id,
  );
  await assert.rejects(shop.reviewIntent(otherBuyer, intent.id), {
    message: "INTENT_NOT_AVAILABLE",
  });
  // The customer's wallet already submitted its transaction; the site has not yet received that hash.
  const paid = await f.chain.recordPayment(intent.transaction);
  const inventoryHash = await f.chain.recordFood(
    stockTransfer(
      fixturePolicy.inventoryWallet,
      otherBuyer.wallet,
      kufoAmountAtomic,
    ),
  );
  await assert.rejects(shop.reviewIntent(buyer, intent.id), {
    message: "INSUFFICIENT_KUFO_STOCK",
  });
  assert.equal(await count(f.db, "restaurant_orders"), 0);
  const [order] = (await shop.verify(buyer, paid)).orders;
  assert.equal(order.paymentHash, paid);
  assert.equal(order.id, intent.id);
  assert.equal(order.foodDelivery, null);
  assert.notEqual(order.paymentHash, inventoryHash);
  assert.equal((await shop.verify(buyer, paid)).orders.length, 1);
});

test("a late cancelled payment waits for new stock while another customer's reservation remains intact", async (t) => {
  const { kufoAmountAtomic } = fixturePolicy.menu[0];
  const f = await setup(t, { initialInventoryAtomic: kufoAmountAtomic });
  const shop = f.service();
  const original = (await shop.intent(buyer, "late")).intent;
  await shop.cancel(buyer, original.id);
  const other = (await shop.intent(otherBuyer, "other")).intent;
  const lateHash = await f.chain.recordPayment(original.transaction);
  const [paid] = (await shop.resume(buyer, original.id)).orders;
  assert.equal(paid.paymentHash, lateHash);
  assert.equal(paid.stockState, "WAITING_STOCK");
  await assert.rejects(shop.advance(KITCHEN, original.id, "prepare"), {
    message: "INSUFFICIENT_KUFO_STOCK",
  });
  assert.equal((await shop.status(otherBuyer)).intent.id, other.id);
  const donor = customerFor("test-stock-replenishment");
  await f.chain.recordPayment(
    stockTransfer(
      donor.wallet,
      fixturePolicy.inventoryWallet,
      kufoAmountAtomic,
    ),
  );
  const restocked = (
    await shop.advance(KITCHEN, original.id, "prepare")
  ).orders.find((o) => o.id === original.id);
  assert.equal(restocked.stockState, "HELD");
  const food = await f.chain.recordFood(restocked.foodRequest.transaction);
  const [received] = (await shop.verifyFood(buyer, original.id, food)).orders;
  assert.equal(received.paymentHash, lateHash);
  assert.equal(received.foodDelivery.hash, food);
  assert.equal(
    (await shop.reviewIntent(otherBuyer, other.id)).intent.id,
    other.id,
  );
});

test("a missing or noncanonical KUFO stock reading cannot open a payable request", async (t) => {
  const f = await setup(t);
  const shop = intercept(f, "eth_call", () => "0x1");
  await assert.rejects(shop.intent(buyer, "no-balance"), {
    message: "KUFO_BALANCE_UNVERIFIED",
  });
  const reorg = intercept(f, "eth_getBlockByNumber", (block, [tag]) =>
    tag === "finalized" ? { ...block, hash: fixedHash } : block,
  );
  await assert.rejects(reorg.intent(buyer, "stale-stock"), {
    message: "NON_CANONICAL_STOCK",
  });
  assert.equal(await count(f.db, "restaurant_intents"), 0);
  assert.equal(await count(f.db, "restaurant_orders"), 0);
});

test("a finalized direct transfer from the inventory supplies just the original paid order", async (t) => {
  const f = await setup(t, { disk: true });
  let shop = f.service();
  const item = fixturePolicy.menu[0];
  const { intent } = await shop.intent(buyer, "food-transfer", item.id);
  const payHash = await f.chain.recordPayment(intent.transaction);
  await shop.verify(buyer, payHash);
  const prepared = (
    await shop.advance(KITCHEN, intent.id, "prepare")
  ).orders.find((o) => o.id === intent.id);
  const transfer = prepared.foodRequest.transaction;
  assert.equal(
    transfer.from.toLowerCase(),
    fixturePolicy.inventoryWallet.toLowerCase(),
  );
  assert.equal(
    transfer.to.toLowerCase(),
    fixturePolicy.kufoToken.toLowerCase(),
  );
  assert.equal(
    transfer.data.toLowerCase(),
    "0xa9059cbb" +
      buyer.wallet.slice(2).padStart(64, "0") +
      BigInt(item.kufoAmountAtomic).toString(16).padStart(64, "0"),
  );
  const foodHash = await f.chain.recordFood(transfer);
  await assert.rejects(shop.verifyFood(otherBuyer, intent.id, foodHash));
  await assert.rejects(shop.verifyFood(buyer, intent.id, payHash));
  assert.equal((await shop.status(buyer)).orders[0].foodDelivery, null);
  const wrong = otherBuyer.wallet;
  const word = (value) => value.replace(/^0x/, "").padStart(64, "0");
  for (const mutate of [
    (log) => ({ ...log, address: RESTAURANT_TOKEN }),
    (log) => ({
      ...log,
      topics: [log.topics[0], "0x" + "0".repeat(64), log.topics[2]],
    }),
    (log) => ({
      ...log,
      topics: [log.topics[0], log.topics[1], "0x" + word(wrong)],
    }),
    (log) => ({ ...log, data: "0x" + word("1") }),
    (log) => ({ ...log, removed: true }),
  ]) {
    const rejected = intercept(f, "eth_getTransactionReceipt", (r) => ({
      ...r,
      logs: r.logs.map(mutate),
    }));
    await assert.rejects(rejected.verifyFood(buyer, intent.id, foodHash));
    assert.equal((await shop.status(buyer)).orders[0].foodDelivery, null);
  }
  for (const [field, value] of [
    ["to", RESTAURANT_TOKEN],
    ["from", wrong],
    ["nonce", "0x42"],
    ["chainId", "0x61"],
  ]) {
    const rejected = intercept(f, "eth_getTransactionByHash", (tx) => ({
      ...tx,
      [field]: value,
    }));
    await assert.rejects(
      rejected.verifyFood(buyer, intent.id, foodHash),
      undefined,
      field,
    );
  }
  const ambiguous = intercept(f, "eth_getTransactionReceipt", (r) => ({
    ...r,
    logs: [...r.logs, ...r.logs],
  }));
  await assert.rejects(ambiguous.verifyFood(buyer, intent.id, foodHash));
  const oldBlock = await f.chain.readChain("eth_getBlockByNumber", [
    "0x64",
    false,
  ]);
  const historical = f.service(async (method, params) => {
    const value = await f.chain.readChain(method, params);
    if (
      method !== "eth_getTransactionByHash" &&
      method !== "eth_getTransactionReceipt"
    )
      return value;
    const block = { blockNumber: oldBlock.number, blockHash: oldBlock.hash };
    return {
      ...value,
      ...block,
      ...(value.logs
        ? { logs: value.logs.map((l) => ({ ...l, ...block })) }
        : {}),
    };
  });
  await assert.rejects(historical.verifyFood(buyer, intent.id, foodHash));
  const unfinalized = intercept(f, "eth_getBlockByNumber", (block, [tag]) =>
    tag === "finalized" ? null : block,
  );
  assert.equal(
    (await unfinalized.verifyFood(buyer, intent.id, foodHash)).reason,
    "FOOD_NOT_FINAL",
  );
  assert.equal((await shop.status(buyer)).orders[0].foodDelivery, null);
  await Promise.all([
    shop.verifyFood(KITCHEN, intent.id, foodHash),
    shop.verifyFood(buyer, intent.id, foodHash),
  ]);
  f.restart();
  shop = f.service();
  const [delivered] = (await shop.verifyFood(buyer, intent.id, foodHash))
    .orders;
  assert.equal(delivered.foodDelivery.hash, foodHash);
  assert.equal(
    (await f.db.get("SELECT COUNT(*) AS n FROM restaurant_food_deliveries")).n,
    1,
  );
  assert.equal(delivered.foodDelivery.kufoAmountAtomic, item.kufoAmountAtomic);
  assert.equal(delivered.paymentHash, payHash);
  assert.equal(await count(f.db, "restaurant_orders"), 1);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
  // A new paid order for the same customer and same portion cannot reuse the earlier inventory transfer.
  const later = (await shop.intent(buyer, "next-lunch", item.id)).intent;
  const nextPay = await f.chain.recordPayment(later.transaction);
  await shop.verify(buyer, nextPay);
  const next = (await shop.advance(KITCHEN, later.id, "prepare")).orders.find(
    (o) => o.id === later.id,
  );
  assert.notEqual(next.foodRequest.nonce, prepared.foodRequest.nonce);
  await assert.rejects(shop.verifyFood(buyer, later.id, foodHash));
  assert.equal(
    (await shop.status(buyer)).orders.find((o) => o.id === later.id)
      .foodDelivery,
    null,
  );
});

test("a second paid meal cannot use the first meal's pending inventory nonce or its delivery receipt", async (t) => {
  const f = await setup(t);
  const shop = f.service();
  const orders = [];
  for (const [actor, key] of [
    [buyer, "alice"],
    [otherBuyer, "bob"],
  ]) {
    const { intent } = await shop.intent(actor, key);
    const hash = await f.chain.recordPayment(intent.transaction);
    await shop.verify(actor, hash);
    orders.push({ id: intent.id, hash });
  }
  const [a, b] = orders;
  const orderA = (await shop.advance(KITCHEN, a.id, "prepare")).orders.find(
    (o) => o.id === a.id,
  );
  await assert.rejects(shop.advance(KITCHEN, b.id, "prepare"), {
    message: "INVENTORY_NONCE_BUSY",
  });
  const [unchangedB] = (await shop.status(otherBuyer)).orders;
  assert.equal(unchangedB.paymentHash, b.hash);
  assert.equal(unchangedB.foodRequest, null);
  assert.equal(unchangedB.foodDelivery, null);
  const firstReceipt = await f.chain.recordFood(orderA.foodRequest.transaction);
  await shop.verifyFood(buyer, a.id, firstReceipt);
  const orderB = (await shop.advance(KITCHEN, b.id, "prepare")).orders.find(
    (o) => o.id === b.id,
  );
  await assert.rejects(shop.verifyFood(otherBuyer, b.id, firstReceipt), {
    message: "FOOD_RECEIPT_ALREADY_USED",
  });
  assert.notEqual(orderB.foodRequest.nonce, orderA.foodRequest.nonce);
  const secondReceipt = await f.chain.recordFood(
    orderB.foodRequest.transaction,
  );
  const [finishedB] = (await shop.verifyFood(otherBuyer, b.id, secondReceipt))
    .orders;
  assert.equal(finishedB.paymentHash, b.hash);
  assert.equal(finishedB.foodDelivery.to, otherBuyer.wallet);
  assert.equal(finishedB.foodDelivery.hash, secondReceipt);
  assert.notEqual(firstReceipt, secondReceipt);
  assert.equal(await count(f.db, "restaurant_orders"), 2);
});

test("a reverted inventory transfer leaves the original paid meal undelivered", async (t) => {
  const f = await setup(t);
  const shop = f.service();
  const { intent } = await shop.intent(buyer, "reverted-food");
  const paid = await f.chain.recordPayment(intent.transaction);
  await shop.verify(buyer, paid);
  const [prepared] = (await shop.advance(KITCHEN, intent.id, "prepare")).orders;
  const failed = await f.chain.recordFood(prepared.foodRequest.transaction, {
    status: "0x0",
  });
  assert.equal(
    (await shop.verifyFood(buyer, intent.id, failed)).reason,
    "FOOD_FAILED",
  );
  const [order] = (await shop.status(buyer)).orders;
  assert.equal(order.paymentHash, paid);
  assert.equal(order.foodDelivery, null);
  assert.equal(order.wageAccrued, false);
  assert.equal(
    (await f.db.get("SELECT COUNT(*) AS n FROM restaurant_food_deliveries")).n,
    0,
  );
});

test("upgrading an existing 442d011c3 order preserves its cash and wage receipts without a KUFO entitlement", async (t) => {
  const db = new SQLiteDatabaseAdapter(":memory:");
  t.after(() => db.close());
  // These are the four original tables, ending at the restaurant_wages definition.
  const original = schema.match(
    /^[\s\S]*?CREATE TABLE IF NOT EXISTS restaurant_wages\s*\([\s\S]*?\);/,
  );
  assert.ok(original);
  db.migrate(original[0]);
  assert.equal(
    await db.get(
      "SELECT name FROM sqlite_master WHERE name='restaurant_items'",
    ),
    null,
  );
  const time = fixtureNow(),
    id = "retained-pre-menu-order";
  await db.atomic([
    stmt(
      "INSERT INTO restaurant_intents VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      id,
      "FIXTURE",
      buyer.wallet,
      buyer.playerId,
      fixturePolicy.recipient,
      "20",
      "3",
      fixturePolicy.wagePayer,
      "HISTORICAL",
      KITCHEN.wallet,
      "0x0",
      100,
      fixedHash,
      "PAID",
      fixedHash,
      time,
    ),
    stmt(
      "INSERT INTO restaurant_orders VALUES (?,?,?,?,?,?,?,?,?,?,?)",
      id,
      "FIXTURE",
      fixedHash,
      101,
      fixedHash,
      0,
      "CONFIRMED",
      KITCHEN.playerId,
      COURIER.wallet,
      COURIER.playerId,
      time,
    ),
    stmt(
      "INSERT INTO restaurant_wages VALUES (?,?,?,?,?)",
      id,
      COURIER.wallet,
      fixturePolicy.wagePayer,
      "3",
      time,
    ),
  ]);
  const snapshot = async () =>
    Promise.all(
      ["restaurant_intents", "restaurant_orders", "restaurant_wages"].map(
        (table) => db.all("SELECT * FROM " + table),
      ),
    );
  const before = await snapshot();
  db.migrate(schema);
  db.migrate(schema);
  const shop = makeRestaurant({
    database: db,
    policy: fixturePolicy,
    now: fixtureNow,
    readChain: makeFixtureChain(db).readChain,
  });
  const [old] = (await shop.status(buyer)).orders;
  assert.equal(old.id, id);
  assert.equal(old.paymentHash, fixedHash);
  assert.equal(old.mealPriceAtomic, "20");
  assert.equal(old.wageAccrued, true);
  assert.equal(old.foodDelivery, null);
  assert.equal(old.foodRequest, null);
  assert.equal(old.legacy, true);
  await assert.rejects(shop.verifyFood(buyer, id, fixedHash));
  assert.equal(
    (await db.get("SELECT COUNT(*) AS n FROM restaurant_items")).n,
    0,
  );
  assert.equal(
    (await db.get("SELECT COUNT(*) AS n FROM restaurant_food_deliveries")).n,
    0,
  );
  assert.deepEqual(await snapshot(), before);
});

function fakeWallet(intent, replies = {}) {
  const calls = [];
  const defaults = {
    eth_chainId: "0x38",
    eth_accounts: [intent.payer],
    eth_getTransactionCount: intent.nonce,
    eth_sendTransaction: fixedHash,
  };
  return {
    calls,
    request: async (call) => {
      calls.push(call);
      assert.ok(Object.hasOwn(defaults, call.method), call.method);
      const reply = Object.hasOwn(replies, call.method)
        ? replies[call.method]
        : defaults[call.method];
      if (reply instanceof Error) throw reply;
      return reply;
    },
  };
}

async function prepareMockWalletPayment(t) {
  const f = await setup(t);
  // The BSC56 validation path is exercised with synthetic policy and offline RPC only.
  const restaurant = f.service(f.chain.readChain, {
    ...fixturePolicy,
    mode: "BSC56",
    approvalRef: "TEST-ONLY-MOCK-POLICY",
  });
  const status = await restaurant.intent(buyer, "wallet");
  assert.equal(status.viewerWallet, buyer.wallet);
  return { f, restaurant, status };
}

test("wallet receives exactly one ERC-20 transfer on explicit approval; no token allowance is requested", async (t) => {
  const { status } = await prepareMockWalletPayment(t);
  const provider = fakeWallet(status.intent);
  assert.deepEqual(provider.calls, []);
  const received = [];
  await payRestaurantIntent({
    provider,
    status,
    onWalletResult: async (h) => {
      received.push(h);
    },
  });
  assert.deepEqual(received, [fixedHash]);
  const writes = provider.calls.filter(
    (c) => c.method === "eth_sendTransaction",
  );
  assert.equal(writes.length, 1);
  assert.deepEqual(writes[0].params, [status.intent.transaction]);
  assert.equal(writes[0].params[0].to, RESTAURANT_TOKEN);
  assert.equal(writes[0].params[0].data.slice(0, 10), "0xa9059cbb");
});

test("preview, pending hash, switched account/network, changed nonce or calldata cannot open a wallet transfer", async (t) => {
  const { f, restaurant, status } = await prepareMockWalletPayment(t);
  for (const [change, replies, code] of [
    [{ preview: true }, {}, "RESTAURANT_NOT_READY"],
    [{ mode: "FIXTURE" }, {}, "RESTAURANT_NOT_READY"],
    [{ configured: false }, {}, "RESTAURANT_NOT_READY"],
    [
      { intent: { ...status.intent, hash: fixedHash } },
      {},
      "PAYMENT_INTENT_MISMATCH",
    ],
    [
      {
        intent: {
          ...status.intent,
          transaction: { ...status.intent.transaction, data: "0x095ea7b3" },
        },
      },
      {},
      "PAYMENT_INTENT_MISMATCH",
    ],
    [{}, { eth_accounts: [otherBuyer.wallet] }, "WALLET_OR_NETWORK_CHANGED"],
    [{}, { eth_chainId: "0x1" }, "WALLET_OR_NETWORK_CHANGED"],
    [{}, { eth_getTransactionCount: "0xff" }, "CHECK_ORIGINAL_PAYMENT"],
  ]) {
    const provider = fakeWallet(status.intent, replies);
    await assert.rejects(
      payRestaurantIntent({
        provider,
        status: { ...status, ...change },
        onWalletResult: assert.fail,
      }),
      { message: code },
    );
    assert.equal(
      provider.calls.filter((c) => c.method === "eth_sendTransaction").length,
      0,
    );
  }
  const rejected = fakeWallet(status.intent, {
    eth_sendTransaction: Object.assign(new Error("User rejected"), {
      code: 4001,
    }),
  });
  await assert.rejects(
    payRestaurantIntent({
      provider: rejected,
      status,
      onWalletResult: assert.fail,
    }),
    { code: 4001 },
  );
  assert.equal(await count(f.db, "restaurant_orders"), 0);
  assert.equal(await count(f.db, "restaurant_wages"), 0);
  assert.equal(
    (await restaurant.intent(buyer, "retry-after-rejection")).intent.id,
    status.intent.id,
  );
});
