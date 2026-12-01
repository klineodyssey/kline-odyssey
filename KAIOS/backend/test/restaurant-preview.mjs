// Engineering fixtures only. This module implements synthetic RPC reads locally.
// No RPC endpoint or wallet provider is used by the preview.
import { makeRestaurant, RESTAURANT_TOKEN } from "../src/restaurant.mjs";

const addressFor = (n) => "0x" + BigInt(n).toString(16).padStart(40, "0");
export const KITCHEN = { wallet: addressFor(210), playerId: "preview-kitchen" };
export const COURIER = { wallet: addressFor(211), playerId: "preview-courier" };
// A synthetic recipe and stock allocation for the private demo only.
export const fixtureItem = Object.freeze({
  id: "flame-bento",
  name: "火焰山便當",
  mealPriceAtomic: "2000000000000000000",
  kufoAmountAtomic: "250000000000000000000",
});
export const fixturePolicy = Object.freeze({
  mode: "FIXTURE",
  recipient: addressFor(20888),
  wagePayer: addressFor(20888),
  kitchenWallet: KITCHEN.wallet,
  courierWallets: [COURIER.wallet],
  menu: Object.freeze([fixtureItem]),
  inventoryWallet: addressFor(213),
  kufoToken: addressFor(212),
  inventoryApprovalRef: "OFFLINE_INVENTORY_FIXTURE",
  courierWageAtomic: "500000000000000000",
  approvalRef: "ENGINEERING_SAMPLE_ONLY",
});
export function customerFor(id) {
  // Small, deterministic actor IDs reserved for isolated test runs.
  const key = String(id);
  let k = 17n;
  for (const ch of key) k = (k * 257n + BigInt(ch.codePointAt(0))) % 2n ** 152n;
  return { wallet: addressFor(k + 65536n), playerId: "preview-player-" + key };
}
const hex = (n) => "0x" + BigInt(n).toString(16);
const blockHash = (n) => "0x" + BigInt(n).toString(16).padStart(64, "0");
const word = (a) => "0x" + a.toLowerCase().slice(2).padStart(64, "0");
const topic =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export function makeFixtureChain(
  db,
  { initialInventoryAtomic = 1000n * 10n ** 18n } = {},
) {
  db.migrate(
    "CREATE TABLE IF NOT EXISTS preview_chain(height INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT UNIQUE, payer TEXT, nonce INTEGER, tx TEXT, receipt TEXT, UNIQUE(payer,nonce))",
  );
  const tip = async () =>
    100 + Number((await db.get("SELECT COUNT(*) AS n FROM preview_chain")).n);
  async function recordPayment(tx, options = {}) {
    const payer = tx.from.toLowerCase(),
      nonce = Number(BigInt(tx.nonce));
    const old = await db.get(
      "SELECT hash FROM preview_chain WHERE payer=? AND nonce=?",
      [payer, nonce],
    );
    if (old) return old.hash;
    const number = (await tip()) + 1;
    const hash = blockHash(999999n + BigInt(number));
    const mined = {
      ...tx,
      from: payer,
      hash,
      input: tx.data,
      nonce: hex(nonce),
      blockNumber: hex(number),
      blockHash: blockHash(number),
    };
    const log = {
      address: tx.to.toLowerCase(),
      topics: [topic, word(payer), "0x" + tx.data.slice(10, 74)],
      data: "0x" + tx.data.slice(74),
      blockNumber: mined.blockNumber,
      blockHash: mined.blockHash,
      transactionHash: hash,
      removed: false,
      logIndex: "0x0",
    };
    const receipt = {
      transactionHash: hash,
      from: payer,
      to: tx.to,
      status: options.status ?? "0x1",
      blockNumber: mined.blockNumber,
      blockHash: mined.blockHash,
      logs: options.status !== "0x0" && /^0xa9059cbb[0-9a-f]{128}$/i.test(tx.data) ? [log] : [],
    };
    await db.atomic([
      {
        sql: "INSERT INTO preview_chain(height,hash,payer,nonce,tx,receipt) VALUES(?,?,?,?,?,?)",
        params: [
          number,
          hash,
          payer,
          nonce,
          JSON.stringify(mined),
          JSON.stringify(receipt),
        ],
      },
    ]);
    return hash;
  }
  async function balanceAt(account, block) {
    const tipNumber = await tip();
    const n =
      block === "finalized" || block === "latest"
        ? tipNumber
        : Number(BigInt(block));
    if (n > tipNumber) throw new Error("UNKNOWN_FIXTURE_BLOCK");
    let balance =
      account === fixturePolicy.inventoryWallet
        ? BigInt(initialInventoryAtomic)
        : 0n;
    const rows = await db.all(
      "SELECT receipt FROM preview_chain WHERE height<=? ORDER BY height",
      [n],
    );
    for (const row of rows) {
      const receipt = JSON.parse(row.receipt);
      if (receipt.status !== "0x1") continue;
      for (const log of receipt.logs) {
        if (log.address !== fixturePolicy.kufoToken || log.topics[0] !== topic)
          continue;
        if (log.topics[1] === word(account)) balance -= BigInt(log.data);
        if (log.topics[2] === word(account)) balance += BigInt(log.data);
      }
    }
    return balance;
  }
  async function recordFood(tx, options = {}) {
    if (
      tx.to.toLowerCase() !== fixturePolicy.kufoToken ||
      tx.from.toLowerCase() !== fixturePolicy.inventoryWallet ||
      !/^0xa9059cbb[0-9a-f]{128}$/i.test(tx.data)
    )
      throw new Error("INVALID_FIXTURE_FOOD_TRANSFER");
    // Re-delivering the exact synthetic transaction is harmless, even after the stock is exhausted.
    const previous = await db.get(
      "SELECT hash,tx FROM preview_chain WHERE payer=? AND nonce=?",
      [tx.from.toLowerCase(), Number(BigInt(tx.nonce))],
    );
    if (previous) {
      const prior = JSON.parse(previous.tx);
      if (prior.input !== tx.data || prior.to !== tx.to)
        throw new Error("FIXTURE_NONCE_USED");
      return previous.hash;
    }
    const units = BigInt("0x" + tx.data.slice(74));
    if (
      options.status !== "0x0" &&
      (await balanceAt(fixturePolicy.inventoryWallet, "latest")) < units
    )
      throw new Error("INSUFFICIENT_FIXTURE_STOCK");
    return recordPayment(tx, options);
  }
  async function readChain(method, params) {
    if (method === "eth_call") {
      const [call, block] = params;
      if (call.to.toLowerCase() !== fixturePolicy.kufoToken)
        throw new Error("UNKNOWN_FIXTURE_TOKEN");
      if (call.data === "0x313ce567")
        return "0x" + 18n.toString(16).padStart(64, "0");
      if (!/^0x70a082310{24}[0-9a-f]{40}$/i.test(call.data))
        throw new Error("UNKNOWN_FIXTURE_READ");
      const value = await balanceAt(
        "0x" + call.data.slice(-40).toLowerCase(),
        block,
      );
      return "0x" + value.toString(16).padStart(64, "0");
    }
    if (method === "eth_chainId") return "0x38";
    if (method === "eth_getBlockByNumber") {
      const [tag, full] = params;
      const latest = await tip();
      const n = ["latest", "finalized", "pending"].includes(tag)
        ? latest
        : Number(BigInt(tag));
      if (n > latest) return null;
      const row = await db.get(
        "SELECT hash,tx FROM preview_chain WHERE height=?",
        [n],
      );
      return {
        number: hex(n),
        hash: blockHash(n),
        transactions: row ? [full ? JSON.parse(row.tx) : row.hash] : [],
      };
    }
    if (method === "eth_getTransactionCount") {
      const [wallet, tag] = params;
      const n = ["latest", "pending", "finalized"].includes(tag)
        ? await tip()
        : Number(BigInt(tag));
      const row = await db.get(
        "SELECT MAX(nonce) AS n FROM preview_chain WHERE payer=? AND height<=?",
        [wallet.toLowerCase(), n],
      );
      return hex(row?.n == null ? 0 : Number(row.n) + 1);
    }
    if (
      method === "eth_getTransactionByHash" ||
      method === "eth_getTransactionReceipt"
    ) {
      const row = await db.get(
        "SELECT tx,receipt FROM preview_chain WHERE hash=?",
        [params[0]],
      );
      return row
        ? JSON.parse(
            method === "eth_getTransactionByHash" ? row.tx : row.receipt,
          )
        : null;
    }
    throw new Error("UNSUPPORTED_FIXTURE_RPC");
  }
  return { recordPayment, recordFood, readChain };
}
export function fixtureEndpoint(db, actor) {
  const chain = makeFixtureChain(db);
  const shop = makeRestaurant({
    database: db,
    policy: fixturePolicy,
    readChain: chain.readChain,
  });
  return async function route(path, method, body = {}, key) {
    let state;
    if (!path && method === "GET") state = await shop.status(actor);
    else if (method !== "POST") throw new Error("METHOD_NOT_ALLOWED");
    else if (path === "/intents")
      state = await shop.intent(actor, key, body.itemId);
    else if (path === "/cancel") {
      const { intent } = await shop.status(actor);
      state = await shop.cancel(actor, body.intentId);
      // Only the local fixture controls every transaction. Retire the unused old
      // nonce on explicit cancellation so the migrated player can order again.
      if (intent?.legacy && intent.id === body.intentId && !intent.hash &&
          state.lastPayment?.state === "CANCELLED" &&
          BigInt(await chain.readChain("eth_getTransactionCount", [actor.wallet, "latest"])) === BigInt(intent.nonce)) {
        await chain.recordPayment({ from: actor.wallet, to: actor.wallet,
          chainId: "0x38", value: "0x0", data: "0x", nonce: intent.nonce });
      }
    } else if (path === "/resume")
      state = await shop.resume(actor, body.intentId);
    else if (path === "/review")
      state = await shop.reviewIntent(actor, body.intentId);
    else if (path === "/fixture-payment") {
      const { intent } = await shop.status(actor);
      if (!intent)
        return {
          ...(await shop.status(actor)),
          preview: true,
          viewerWallet: actor.wallet,
        };
      const reviewed = await shop.reviewIntent(actor, intent.id);
      const hash = await chain.recordPayment(reviewed.intent.transaction);
      state = await shop.verify(actor, hash);
    } else if (path === "/food-receipt")
      state = await shop.verifyFood(actor, body.orderId, body.hash);
    else if (path === "/verify") state = await shop.verify(actor, body.hash);
    else if (path === "/advance" && body.action === "confirm")
      state = await shop.advance(actor, body.orderId, "confirm");
    else if (path === "/fixture-step") {
      const order = (await shop.status(actor)).orders.find(
        (o) => o.id === body.orderId,
      );
      if (!order || order.payer !== actor.wallet)
        throw new Error("OWN_ORDER_REQUIRED");
      const action = { PAID: "prepare", READY: "pickup", PICKED_UP: "deliver" }[
        order.state
      ];
      if (action && body.expectedState === order.state) {
        if (action === "deliver" && order.itemId && !order.foodDelivery) {
          if (!order.foodRequest?.transaction)
            throw new Error("FOOD_DISPATCH_NOT_PREPARED");
          const hash = await chain.recordFood(order.foodRequest.transaction);
          await shop.verifyFood(KITCHEN, order.id, hash);
        }
        await shop.advance(
          action === "prepare" ? KITCHEN : COURIER,
          order.id,
          action,
        );
      }
      state = await shop.status(actor);
    } else throw new Error("NOT_FOUND");
    return { ...state, preview: true, viewerWallet: actor.wallet };
  };
}
