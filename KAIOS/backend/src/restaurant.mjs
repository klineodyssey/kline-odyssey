import { address, id, requireThat, stmt } from "./primitives.mjs";

export const RESTAURANT_TOKEN = "0xd4e67b3a69e41524c424150e6b6e921b01d036db";
const transferTopic =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const zero = "0x" + "0".repeat(40);
const hashPattern = /^0x[0-9a-f]{64}$/i;
const lower = (v) => (typeof v === "string" ? v.toLowerCase() : "");
const wallet = (v) => address(v) && lower(v) !== zero;
const hex = (n) => "0x" + BigInt(n).toString(16);
const topic = (a) => "0x" + a.slice(2).padStart(64, "0");
const word = (v) => BigInt(v).toString(16).padStart(64, "0");
const dataFor = (p) =>
  "0xa9059cbb" + topic(p.recipient).slice(2) + word(p.price);
const amount = (v) =>
  typeof v === "string" && /^[1-9]\d{0,77}$/.test(v) && BigInt(v) < 2n ** 256n;
function quantity(v) {
  requireThat(
    typeof v === "string" && /^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(v),
    "INVALID_RPC_QUANTITY",
    502,
  );
  return BigInt(v);
}
function height(v) {
  const n = quantity(v);
  requireThat(
    n <= BigInt(Number.MAX_SAFE_INTEGER),
    "INVALID_BLOCK_HEIGHT",
    502,
  );
  return Number(n);
}
function blockHeader(block) {
  requireThat(block && hashPattern.test(block.hash), "BLOCK_UNAVAILABLE", 503);
  return { number: height(block.number), hash: lower(block.hash) };
}
function menuOf(entries) {
  if (!Array.isArray(entries) || !entries.length) return [];
  const menu = new Map();
  for (const row of entries) {
    if (
      !row ||
      typeof row.id !== "string" ||
      !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(row.id) ||
      typeof row.name !== "string" ||
      !row.name.trim() ||
      row.name.length > 120 ||
      !amount(row.mealPriceAtomic) ||
      !amount(row.kufoAmountAtomic) ||
      menu.has(row.id)
    )
      return [];
    menu.set(row.id, {
      id: row.id,
      name: row.name,
      mealPriceAtomic: row.mealPriceAtomic,
      kufoAmountAtomic: row.kufoAmountAtomic,
    });
  }
  return [...menu.values()];
}
function mealFields(item) {
  return {
    itemId: item?.item_id ?? null,
    itemName: item?.name ?? null,
    kufoAmountAtomic: item?.units ?? null,
    kufoToken: item?.token ?? null,
    inventoryWallet: item?.inventory ?? null,
    stockState: item?.stock_state ?? "LEGACY",
    legacy: !item?.item_id,
  };
}
function projection(i) {
  if (!i) return null;
  return {
    id: i.id,
    payer: i.payer,
    state: i.state,
    nonce: i.nonce,
    fromBlock: i.anchor,
    hash: i.tx_hash,
    recipient: i.recipient,
    mealPriceAtomic: i.price,
    courierWageAtomic: i.wage,
    wagePayer: i.wage_payer,
    ...mealFields(i),
    transaction: !i.item_id
      ? null
      : {
          from: i.payer,
          to: RESTAURANT_TOKEN,
          chainId: "0x38",
          value: "0x0",
          nonce: i.nonce,
          data: dataFor(i),
        },
  };
}

// The service supplies its authenticated player and wallet. RPC and policy are server-owned.
export function makeRestaurant({
  database: db,
  policy = {},
  readChain,
  now = Date.now,
}) {
  policy ??= {};
  const mode = policy.mode === "FIXTURE" ? "FIXTURE" : "BSC56";
  const recipient = lower(policy.recipient),
    kitchen = lower(policy.kitchenWallet),
    wagePayer = lower(policy.wagePayer);
  const couriers = new Set(
    Array.isArray(policy.courierWallets)
      ? policy.courierWallets.map(lower)
      : [],
  );
  const menu = menuOf(policy.menu);
  const kufo = lower(policy.kufoToken),
    inventory = lower(policy.inventoryWallet);
  const configured =
    policy.mode === mode &&
    typeof readChain === "function" &&
    wallet(recipient) &&
    recipient !== RESTAURANT_TOKEN &&
    wallet(kitchen) &&
    wallet(wagePayer) &&
    wagePayer !== RESTAURANT_TOKEN &&
    kitchen !== RESTAURANT_TOKEN &&
    couriers.size > 0 &&
    [...couriers].every(
      (a) =>
        wallet(a) && a !== kitchen && a !== recipient && a !== RESTAURANT_TOKEN,
    ) &&
    menu.length > 0 &&
    wallet(kufo) &&
    kufo !== RESTAURANT_TOKEN &&
    wallet(inventory) &&
    inventory !== kufo &&
    inventory !== RESTAURANT_TOKEN &&
    typeof policy.inventoryApprovalRef === "string" &&
    policy.inventoryApprovalRef.trim().length > 0 &&
    amount(policy.courierWageAtomic) &&
    typeof policy.approvalRef === "string" &&
    policy.approvalRef.trim().length > 0;
  function identity(actor) {
    const a = lower(typeof actor === "string" ? actor : actor?.wallet);
    const who = typeof actor === "object" ? actor?.playerId : null;
    requireThat(
      wallet(a) &&
        (mode === "FIXTURE" ||
          (typeof who === "string" && who.trim().length > 0)),
      "VERIFIED_RESTAURANT_IDENTITY_REQUIRED",
      403,
    );
    return {
      a,
      who: who || a,
      role:
        a === kitchen ? "KITCHEN" : couriers.has(a) ? "COURIER" : "CUSTOMER",
    };
  }
  function available() {
    requireThat(configured, "RESTAURANT_NOT_CONFIGURED", 503);
  }
  async function chain() {
    requireThat(
      quantity(await readChain("eth_chainId", [])) === 56n,
      "WRONG_CHAIN",
      409,
    );
  }
  const intentSelect = `SELECT i.*,m.item_id,m.name,m.units,m.token,m.inventory,m.stock_state
    FROM restaurant_intents i LEFT JOIN restaurant_items m ON m.intent_id=i.id`;
  const active = (a) =>
    db.get(intentSelect + " WHERE i.mode=? AND i.payer=? AND i.state='OPEN'", [
      mode,
      a,
    ]);
  const byId = (intentId) =>
    db.get(intentSelect + " WHERE i.mode=? AND i.id=?", [mode, intentId]);
  async function stockRevision(token, warehouse, units) {
    await db.atomic([
      stmt(
        "INSERT INTO restaurant_stock(mode,token,inventory) VALUES(?,?,?) ON CONFLICT DO NOTHING",
        mode,
        token,
        warehouse,
      ),
    ]);
    const { revision } = await db.get(
      "SELECT revision FROM restaurant_stock WHERE mode=? AND token=? AND inventory=?",
      [mode, token, warehouse],
    );
    const snapshot = blockHeader(
      await readChain("eth_getBlockByNumber", ["finalized", false]),
    );
    const block = hex(snapshot.number);
    const balance = await readChain("eth_call", [
      { to: token, data: "0x70a08231" + topic(warehouse).slice(2) },
      block,
    ]);
    requireThat(
      typeof balance === "string" && /^0x[0-9a-f]{64}$/i.test(balance),
      "KUFO_BALANCE_UNVERIFIED",
      503,
    );
    const canonical = blockHeader(
      await readChain("eth_getBlockByNumber", [block, false]),
    );
    requireThat(
      canonical.number === snapshot.number && canonical.hash === snapshot.hash,
      "NON_CANONICAL_STOCK",
      409,
    );
    // Transfers finalized after this balance observation must still be deducted.
    const holds = await db.all(
      `SELECT m.units FROM restaurant_items m
      LEFT JOIN restaurant_food_deliveries d ON d.order_id=m.intent_id
      WHERE m.mode=? AND m.token=? AND m.inventory=? AND (m.stock_state='HELD' OR d.block_number>?)`,
      [mode, token, warehouse, snapshot.number],
    );
    const reserved = holds.reduce(
      (total, row) => total + BigInt(row.units),
      0n,
    );
    requireThat(
      BigInt(balance) - reserved >= BigInt(units),
      "INSUFFICIENT_KUFO_STOCK",
      409,
    );
    return revision;
  }
  async function status(actor) {
    const { a, who, role } = identity(actor);
    const base = {
      configured,
      mode,
      preview: false,
      viewerWallet: a,
      chainId: 56,
      token: RESTAURANT_TOKEN,
      recipient: recipient || null,
      mealPriceAtomic: menu[0]?.mealPriceAtomic ?? null,
      menu,
      kufoToken: kufo || null,
      inventoryWallet: inventory || null,
      courierWageAtomic: policy.courierWageAtomic ?? null,
      wagePayer: wagePayer || null,
      role,
    };
    const rows = await db.all(
      `SELECT o.intent_id AS id,i.payer,o.courier,o.state,o.tx_hash AS paymentHash,
      i.price AS mealPriceAtomic,i.wage AS courierWageAtomic,i.wage_payer AS wagePayer,i.recipient,w.order_id AS wageId,
      m.item_id,m.name,m.units,m.token,m.inventory,m.stock_state,r.nonce,r.anchor,
      d.tx_hash,d.block_number,d.block_hash,d.log_index
      FROM restaurant_orders o JOIN restaurant_intents i ON i.id=o.intent_id
      LEFT JOIN restaurant_items m ON m.intent_id=o.intent_id
      LEFT JOIN restaurant_food_requests r ON r.order_id=o.intent_id AND r.closed_hash IS NULL
      LEFT JOIN restaurant_food_deliveries d ON d.order_id=o.intent_id
      LEFT JOIN restaurant_wages w ON w.order_id=o.intent_id WHERE o.mode=?
      AND ((i.payer=? AND i.customer=?) OR (i.kitchen=? AND ?='KITCHEN')
      OR m.inventory=?
      OR (?='COURIER' AND i.customer!=? AND o.cook_actor!=? AND
          (o.state='READY' OR (o.courier=? AND o.courier_actor=?))))
      ORDER BY o.created_at DESC,o.intent_id DESC`,
      [mode, a, who, a, role, a, role, who, who, a, who],
    );
    const open = await active(a);
    const last = await db.get(
      "SELECT * FROM restaurant_intents WHERE mode=? AND payer=? AND customer=? ORDER BY created_at DESC,rowid DESC LIMIT 1",
      [mode, a, who],
    );
    const cancelled = await db.get(
      "SELECT id,nonce FROM restaurant_intents WHERE mode=? AND payer=? AND customer=? AND state='CANCELLED' ORDER BY created_at DESC,rowid DESC LIMIT 1",
      [mode, a, who],
    );
    const own = open?.customer === who ? open : null;
    return {
      ...base,
      ...(!configured ? { reason: "RESTAURANT_NOT_CONFIGURED" } : {}),
      ...(own
        ? {
            recipient: own.recipient,
            mealPriceAtomic: own.price,
            courierWageAtomic: own.wage,
            wagePayer: own.wage_payer,
          }
        : {}),
      intent: projection(own),
      cancelledIntent: cancelled
        ? { id: cancelled.id, nonce: cancelled.nonce }
        : null,
      lastPayment: last
        ? { intentId: last.id, state: last.state, hash: last.tx_hash }
        : null,
      orders: rows.map((row) => ({
        id: row.id,
        payer: row.payer,
        courier: row.courier,
        state: row.state,
        paymentHash: row.paymentHash,
        mealPriceAtomic: row.mealPriceAtomic,
        courierWageAtomic: row.courierWageAtomic,
        wagePayer: row.wagePayer,
        recipient: row.recipient,
        wageAccrued: Boolean(row.wageId),
        ...mealFields(row),
        foodRequest: row.nonce
          ? {
              nonce: row.nonce,
              fromBlock: row.anchor,
              transaction: {
                from: row.inventory,
                to: row.token,
                nonce: row.nonce,
                value: "0x0",
                chainId: "0x38",
                data: dataFor({ recipient: row.payer, price: row.units }),
              },
            }
          : null,
        foodDelivery: row.tx_hash
          ? {
              hash: row.tx_hash,
              from: row.inventory,
              to: row.payer,
              kufoAmountAtomic: row.units,
              blockNumber: row.block_number,
              blockHash: row.block_hash,
              logIndex: row.log_index,
            }
          : null,
      })),
    };
  }
  async function intent(actor, requestKey = id(), itemId) {
    available();
    const { a, who, role } = identity(actor);
    requireThat(
      role === "CUSTOMER" && a !== recipient && a !== inventory,
      "CUSTOMER_ROLE_REQUIRED",
      403,
    );
    requireThat(
      typeof requestKey === "string" &&
        requestKey.length > 0 &&
        requestKey.length <= 128,
      "INVALID_REQUEST_KEY",
    );
    const selected = menu.find(
      (row) => row.id === (itemId ?? (menu.length === 1 ? menu[0].id : null)),
    );
    requireThat(selected, "INVALID_MENU_ITEM");
    const keyQuery = `SELECT m.item_id,i.customer FROM restaurant_requests k JOIN restaurant_intents i ON i.id=k.intent_id
      LEFT JOIN restaurant_items m ON m.intent_id=i.id WHERE k.mode=? AND k.payer=? AND k.request_key=?`;
    async function prior() {
      const known = await db.get(keyQuery, [mode, a, requestKey]);
      if (known) {
        requireThat(
          known.customer === who && known.item_id === selected.id,
          "REQUEST_ITEM_MISMATCH",
          409,
        );
        return true;
      }
      const open = await active(a);
      if (!open) return false;
      requireThat(
        open.customer === who && open.item_id === selected.id,
        "OPEN_INTENT_ITEM_MISMATCH",
        409,
      );
      await db.atomic([
        stmt(
          "INSERT INTO restaurant_requests VALUES(?,?,?,?) ON CONFLICT DO NOTHING",
          mode,
          a,
          requestKey,
          open.id,
        ),
      ]);
      const recorded = await db.get(keyQuery, [mode, a, requestKey]);
      requireThat(
        recorded?.customer === who && recorded?.item_id === selected.id,
        "REQUEST_ITEM_MISMATCH",
        409,
      );
      return true;
    }
    if (await prior()) return status(actor);
    await chain();
    const anchor = blockHeader(
      await readChain("eth_getBlockByNumber", ["latest", false]),
    );
    const nonce = hex(
      quantity(await readChain("eth_getTransactionCount", [a, "pending"])),
    );
    const intentId = id();
    for (let attempt = 0; attempt < 2; attempt++) {
      let revision;
      try {
        revision = await stockRevision(
          kufo,
          inventory,
          selected.kufoAmountAtomic,
        );
      } catch (error) {
        if (await prior()) return status(actor);
        throw error;
      }
      await db.atomic([
        stmt(
          `INSERT INTO restaurant_intents(id,mode,payer,customer,recipient,price,wage,wage_payer,approval_ref,kitchen,nonce,anchor,anchor_hash,state,created_at)
          SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,'OPEN',? FROM restaurant_stock WHERE mode=? AND token=? AND inventory=? AND revision=?
          AND NOT EXISTS(SELECT 1 FROM restaurant_requests WHERE mode=? AND payer=? AND request_key=?) ON CONFLICT DO NOTHING`,
          intentId,
          mode,
          a,
          who,
          recipient,
          selected.mealPriceAtomic,
          policy.courierWageAtomic,
          wagePayer,
          policy.approvalRef,
          kitchen,
          nonce,
          anchor.number,
          anchor.hash,
          now(),
          mode,
          kufo,
          inventory,
          revision,
          mode,
          a,
          requestKey,
        ),
        stmt(
          `INSERT INTO restaurant_items(intent_id,mode,token,inventory,approval_ref,item_id,name,units,stock_state)
          SELECT id,mode,?,?,?,?,?,?,'HELD' FROM restaurant_intents WHERE id=? ON CONFLICT DO NOTHING`,
          kufo,
          inventory,
          policy.inventoryApprovalRef,
          selected.id,
          selected.name,
          selected.kufoAmountAtomic,
          intentId,
        ),
        stmt(
          `INSERT INTO restaurant_requests(mode,payer,request_key,intent_id)
          SELECT mode,payer,?,id FROM restaurant_intents WHERE id=? ON CONFLICT DO NOTHING`,
          requestKey,
          intentId,
        ),
      ]);
      if (await prior()) return status(actor);
      const reservedNonce = await db.get(
        "SELECT id FROM restaurant_intents WHERE mode=? AND payer=? AND nonce=?",
        [mode, a, nonce],
      );
      requireThat(!reservedNonce, "NONCE_ALREADY_RESERVED", 409);
    }
    requireThat(false, "KUFO_STOCK_CHANGED", 409);
  }

  async function findHash(i) {
    const final = await readChain("eth_getBlockByNumber", ["finalized", false]);
    if (!final) return null;
    const head = blockHeader(final),
      nonce = BigInt(i.nonce);
    if (
      head.number <= i.anchor ||
      quantity(
        await readChain("eth_getTransactionCount", [i.payer, hex(head.number)]),
      ) <= nonce
    )
      return null;
    let lo = i.anchor,
      hi = head.number;
    while (hi - lo > 1) {
      const mid = lo + Math.floor((hi - lo) / 2);
      if (
        quantity(
          await readChain("eth_getTransactionCount", [i.payer, hex(mid)]),
        ) <= nonce
      )
        lo = mid;
      else hi = mid;
    }
    const block = await readChain("eth_getBlockByNumber", [hex(hi), true]);
    requireThat(
      blockHeader(block).number === hi && Array.isArray(block.transactions),
      "BLOCK_UNAVAILABLE",
      503,
    );
    const matches = block.transactions.filter(
      (tx) => lower(tx?.from) === i.payer && quantity(tx.nonce) === nonce,
    );
    requireThat(
      matches.length === 1 && hashPattern.test(matches[0].hash),
      "NONCE_TRANSACTION_NOT_RESOLVED",
      409,
    );
    return lower(matches[0].hash);
  }
  async function reviewIntent(actor, intentId) {
    available();
    const { a, who, role } = identity(actor);
    requireThat(
      typeof intentId === "string" && intentId.length > 0,
      "INTENT_NOT_AVAILABLE",
      409,
    );
    const item = await active(a);
    requireThat(
      role === "CUSTOMER" &&
        item &&
        item.id === intentId &&
        item.customer === who,
      "INTENT_NOT_AVAILABLE",
      409,
    );
    requireThat(item.item_id, "LEGACY_ORDER_NO_FOOD", 409);
    requireThat(
      !item.tx_hash && item.stock_state === "HELD",
      "PAYMENT_REVIEW_UNAVAILABLE",
      409,
    );
    requireThat(
      item.token === kufo && item.inventory === inventory,
      "INVENTORY_CONFIGURATION_CHANGED",
      409,
    );
    await chain();
    // Units for this intent are already included in HELD. Check all reservations against fresh stock.
    const revision = await stockRevision(item.token, item.inventory, "0");
    const answer = await status(actor);
    const latest = await db.get(
      "SELECT revision FROM restaurant_stock WHERE mode=? AND token=? AND inventory=?",
      [mode, item.token, item.inventory],
    );
    requireThat(
      latest?.revision === revision &&
        answer.intent?.id === item.id &&
        !answer.intent.hash &&
        answer.intent.stockState === "HELD",
      "PAYMENT_REVIEW_CHANGED",
      409,
    );
    return answer;
  }
  async function verifyWithIntent(actor, requestedHash, restoring) {
    requireThat(
      typeof readChain === "function",
      "RESTAURANT_NOT_CONFIGURED",
      503,
    );
    const { a, who } = identity(actor);
    if (requestedHash != null)
      requireThat(
        typeof requestedHash === "string" && hashPattern.test(requestedHash),
        "INVALID_PAYMENT_HASH",
      );
    const h = lower(requestedHash);
    if (h) {
      const existing = await db.get(
        `SELECT i.payer,i.customer FROM restaurant_orders o JOIN restaurant_intents i
        ON i.id=o.intent_id WHERE o.mode=? AND o.tx_hash=?`,
        [mode, h],
      );
      if (existing) {
        requireThat(
          existing.payer === a && existing.customer === who,
          "PAYMENT_ALREADY_USED",
          409,
        );
        return status(actor);
      }
    }
    const i = restoring ?? (await active(a));
    const requiredState = restoring ? "CANCELLED" : "OPEN";
    if (!i && !h) return status(actor);
    requireThat(i && i.customer === who, "NO_PENDING_INTENT", 409);
    await chain();
    const anchor = blockHeader(
      await readChain("eth_getBlockByNumber", [hex(i.anchor), false]),
    );
    requireThat(
      anchor.number === i.anchor && anchor.hash === i.anchor_hash,
      "PAYMENT_ANCHOR_CHANGED",
      409,
    );
    const payment = h || i.tx_hash || (await findHash(i));
    if (!payment)
      return { ...(await status(actor)), reason: "PAYMENT_PENDING" };
    // Persist the wallet's candidate hash even before inclusion; an unverified hash never creates an order.
    const tx = await readChain("eth_getTransactionByHash", [payment]);
    if (tx)
      requireThat(
        lower(tx.hash) === payment &&
          lower(tx.from) === a &&
          quantity(tx.chainId) === 56n &&
          quantity(tx.nonce) === BigInt(i.nonce),
        "PAYMENT_DETAILS_MISMATCH",
        409,
      );
    const matches = Boolean(
      tx &&
      lower(tx.to) === RESTAURANT_TOKEN &&
      lower(tx.input) === dataFor(i) &&
      quantity(tx.value) === 0n,
    );
    if (!restoring && (!tx || matches))
      await db.atomic([
        stmt(
          "UPDATE restaurant_intents SET tx_hash=? WHERE id=? AND state='OPEN'",
          payment,
          i.id,
        ),
      ]);
    const receipt = tx
      ? await readChain("eth_getTransactionReceipt", [payment])
      : null;
    if (!receipt) {
      if (!restoring && !h && i.tx_hash) {
        const replacement = await findHash(i);
        if (replacement && replacement !== payment)
          return verify(actor, replacement);
      }
      requireThat(!tx || matches, "PAYMENT_DETAILS_MISMATCH", 409);
      return { ...(await status(actor)), reason: "PAYMENT_PENDING" };
    }
    const number = height(receipt.blockNumber),
      blockHash = lower(receipt.blockHash);
    requireThat(
      number > i.anchor &&
        hashPattern.test(blockHash) &&
        lower(receipt.transactionHash) === payment &&
        lower(receipt.from) === a &&
        lower(receipt.to) === lower(tx.to) &&
        height(tx.blockNumber) === number &&
        lower(tx.blockHash) === blockHash,
      "INVALID_PAYMENT_RECEIPT",
      409,
    );
    const final = await readChain("eth_getBlockByNumber", ["finalized", false]);
    if (!final || blockHeader(final).number < number) {
      requireThat(matches, "PAYMENT_DETAILS_MISMATCH", 409);
      return { ...(await status(actor)), reason: "PAYMENT_NOT_FINAL" };
    }
    const canonical = blockHeader(
      await readChain("eth_getBlockByNumber", [hex(number), false]),
    );
    requireThat(
      canonical.number === number &&
        canonical.hash === blockHash &&
        (height(final.number) !== number || lower(final.hash) === blockHash),
      "NON_CANONICAL_PAYMENT",
      409,
    );
    const result = quantity(receipt.status);
    requireThat(result === 0n || result === 1n, "INVALID_PAYMENT_RECEIPT", 409);
    if (!matches) {
      // This finalized transaction consumed this payer's exact reserved nonce on a different call.
      await db.atomic([
        stmt(
          "UPDATE restaurant_intents SET state='FAILED',tx_hash=? WHERE id=? AND state=?",
          payment,
          i.id,
          requiredState,
        ),
      ]);
      requireThat(false, "PAYMENT_DETAILS_MISMATCH", 409);
    }
    if (result === 0n) {
      await db.atomic([
        stmt(
          "UPDATE restaurant_intents SET state='FAILED',tx_hash=? WHERE id=? AND state=?",
          payment,
          i.id,
          requiredState,
        ),
      ]);
      return { ...(await status(actor)), reason: "PAYMENT_FAILED" };
    }
    requireThat(
      result === 1n && Array.isArray(receipt.logs),
      "INVALID_PAYMENT_RECEIPT",
      409,
    );
    const logs = receipt.logs.filter(
      (l) =>
        lower(l.address) === RESTAURANT_TOKEN &&
        lower(l.topics?.[0]) === transferTopic,
    );
    requireThat(logs.length === 1, "PAYMENT_TRANSFER_EVENT_MISMATCH", 409);
    const log = logs[0];
    requireThat(
      (log.removed === undefined || log.removed === false) &&
        lower(log.transactionHash) === payment &&
        lower(log.blockHash) === blockHash &&
        (log.blockNumber === undefined || height(log.blockNumber) === number) &&
        log.topics.length === 3 &&
        lower(log.topics[1]) === topic(a) &&
        lower(log.topics[2]) === topic(i.recipient) &&
        lower(log.data) === "0x" + word(i.price),
      "PAYMENT_TRANSFER_EVENT_MISMATCH",
      409,
    );
    const index = height(log.logIndex);
    await db.atomic([
      stmt(
        `INSERT INTO restaurant_orders(intent_id,mode,tx_hash,block_number,block_hash,log_index,state,created_at)
        SELECT id,mode,?,?,?,?, 'PAID',? FROM restaurant_intents WHERE id=? AND state=?
        ON CONFLICT DO NOTHING`,
        payment,
        number,
        blockHash,
        index,
        now(),
        i.id,
        requiredState,
      ),
      stmt(
        `UPDATE restaurant_intents SET state='PAID',tx_hash=? WHERE id=? AND state=?
        AND EXISTS(SELECT 1 FROM restaurant_orders WHERE intent_id=? AND tx_hash=?)`,
        payment,
        i.id,
        requiredState,
        i.id,
        payment,
      ),
    ]);
    const order = await db.get(
      "SELECT tx_hash FROM restaurant_orders WHERE intent_id=?",
      [i.id],
    );
    requireThat(order?.tx_hash === payment, "INTENT_NOT_AVAILABLE", 409);
    return status(actor);
  }
  const verify = (actor, requestedHash) =>
    verifyWithIntent(actor, requestedHash, null);

  async function holdAgain(item, expectedState, extra = []) {
    const revision = await stockRevision(
      item.token,
      item.inventory,
      item.units,
    );
    await db.atomic([
      stmt(
        `UPDATE restaurant_items SET stock_state='HELD' WHERE intent_id=? AND stock_state=?
        AND EXISTS(SELECT 1 FROM restaurant_stock WHERE mode=? AND token=? AND inventory=? AND revision=?)
        AND (?!='RELEASED' OR (EXISTS(SELECT 1 FROM restaurant_intents WHERE id=? AND state='CANCELLED')
        AND NOT EXISTS(SELECT 1 FROM restaurant_intents WHERE mode=? AND payer=? AND state='OPEN')))`,
        item.id,
        expectedState,
        mode,
        item.token,
        item.inventory,
        revision,
        expectedState,
        item.id,
        mode,
        item.payer,
      ),
      ...extra,
    ]);
    const held = await byId(item.id);
    requireThat(held?.stock_state === "HELD", "KUFO_STOCK_CHANGED", 409);
  }
  async function prepareFood(order, actor) {
    const { who } = identity(actor);
    const item = await byId(order.intent_id);
    requireThat(item?.item_id, "LEGACY_ORDER_NO_FOOD", 409);
    await chain();
    if (item.stock_state === "WAITING_STOCK")
      await holdAgain(item, "WAITING_STOCK");
    else
      requireThat(item.stock_state === "HELD", "FOOD_ALREADY_DELIVERED", 409);
    const bound = await db.get(
      "SELECT nonce FROM restaurant_food_requests WHERE order_id=? AND closed_hash IS NULL",
      [order.intent_id],
    );
    if (bound) return status(actor);
    const anchor = blockHeader(
      await readChain("eth_getBlockByNumber", ["latest", false]),
    );
    requireThat(anchor.number >= order.block_number, "PAYMENT_NOT_FINAL", 409);
    const nonce = hex(
      quantity(
        await readChain("eth_getTransactionCount", [item.inventory, "pending"]),
      ),
    );
    await db.atomic([
      stmt(
        `INSERT INTO restaurant_food_requests(order_id,mode,inventory,nonce,anchor,anchor_hash)
        SELECT o.intent_id,o.mode,?,?,?,? FROM restaurant_orders o JOIN restaurant_items m ON m.intent_id=o.intent_id
        WHERE o.intent_id=? AND o.state IN ('PAID','READY','PICKED_UP','DELIVERED') AND m.stock_state='HELD'
        ON CONFLICT DO NOTHING`,
        item.inventory,
        nonce,
        anchor.number,
        anchor.hash,
        order.intent_id,
      ),
      stmt(
        `UPDATE restaurant_orders SET state='READY',cook_actor=? WHERE intent_id=? AND state='PAID'
        AND EXISTS(SELECT 1 FROM restaurant_food_requests WHERE order_id=? AND closed_hash IS NULL)`,
        who,
        order.intent_id,
        order.intent_id,
      ),
    ]);
    const current = await db.get(
      "SELECT nonce FROM restaurant_food_requests WHERE order_id=? AND closed_hash IS NULL",
      [order.intent_id],
    );
    requireThat(current, "INVENTORY_NONCE_BUSY", 409);
    return status(actor);
  }
  async function verifyFood(actor, orderId, hash) {
    requireThat(
      typeof orderId === "string" && orderId.length > 0,
      "ORDER_NOT_FOUND",
      404,
    );
    requireThat(
      typeof readChain === "function",
      "RESTAURANT_NOT_CONFIGURED",
      503,
    );
    requireThat(
      typeof hash === "string" && hashPattern.test(hash),
      "INVALID_FOOD_HASH",
    );
    const payment = lower(hash);
    const { a, who } = identity(actor);
    const order = await db.get(
      `SELECT o.*,i.customer,i.payer,i.kitchen,m.units,m.inventory,m.token
      FROM restaurant_orders o JOIN restaurant_intents i ON i.id=o.intent_id
      LEFT JOIN restaurant_items m ON m.intent_id=o.intent_id WHERE o.mode=? AND o.intent_id=?`,
      [mode, orderId],
    );
    requireThat(order, "ORDER_NOT_FOUND", 404);
    requireThat(order.units, "LEGACY_ORDER_NO_FOOD", 409);
    requireThat(
      (a === order.payer && who === order.customer) ||
        a === order.kitchen ||
        a === order.inventory ||
        (a === order.courier && who === order.courier_actor),
      "FOOD_RECEIPT_ACCESS_DENIED",
      403,
    );
    const existing = await db.get(
      "SELECT * FROM restaurant_food_deliveries WHERE order_id=? OR (mode=? AND tx_hash=?)",
      [orderId, mode, payment],
    );
    if (existing) {
      requireThat(
        existing.order_id === orderId && existing.tx_hash === payment,
        "FOOD_RECEIPT_ALREADY_USED",
        409,
      );
      return status(actor);
    }
    const request = await db.get(
      "SELECT * FROM restaurant_food_requests WHERE order_id=? AND closed_hash IS NULL",
      [orderId],
    );
    requireThat(request, "FOOD_REQUEST_REQUIRED", 409);
    await chain();
    const anchor = blockHeader(
      await readChain("eth_getBlockByNumber", [hex(request.anchor), false]),
    );
    requireThat(
      anchor.number === request.anchor && anchor.hash === request.anchor_hash,
      "FOOD_ANCHOR_CHANGED",
      409,
    );
    const tx = await readChain("eth_getTransactionByHash", [payment]);
    if (!tx) return { ...(await status(actor)), reason: "FOOD_PENDING" };
    requireThat(
      lower(tx.hash) === payment &&
        lower(tx.from) === order.inventory &&
        quantity(tx.chainId) === 56n &&
        quantity(tx.nonce) === BigInt(request.nonce),
      "FOOD_DETAILS_MISMATCH",
      409,
    );
    const receipt = await readChain("eth_getTransactionReceipt", [payment]);
    if (!receipt) return { ...(await status(actor)), reason: "FOOD_PENDING" };
    const number = height(receipt.blockNumber),
      blockHash = lower(receipt.blockHash);
    requireThat(
      number > request.anchor &&
        number > order.block_number &&
        hashPattern.test(blockHash) &&
        lower(receipt.transactionHash) === payment &&
        lower(receipt.from) === order.inventory &&
        lower(receipt.to) === lower(tx.to) &&
        height(tx.blockNumber) === number &&
        lower(tx.blockHash) === blockHash,
      "INVALID_FOOD_RECEIPT",
      409,
    );
    const final = await readChain("eth_getBlockByNumber", ["finalized", false]);
    if (!final || blockHeader(final).number < number)
      return { ...(await status(actor)), reason: "FOOD_NOT_FINAL" };
    const canonical = blockHeader(
      await readChain("eth_getBlockByNumber", [hex(number), false]),
    );
    requireThat(
      canonical.number === number &&
        canonical.hash === blockHash &&
        (height(final.number) !== number || lower(final.hash) === blockHash),
      "NON_CANONICAL_FOOD",
      409,
    );
    const success = quantity(receipt.status);
    requireThat(success === 0n || success === 1n, "INVALID_FOOD_RECEIPT", 409);
    const matches =
      lower(tx.to) === order.token &&
      lower(tx.input) ===
        dataFor({ recipient: order.payer, price: order.units }) &&
      quantity(tx.value) === 0n;
    if (!matches || success === 0n) {
      // A proven failed/replaced outbound nonce can be rebound by the kitchen. Never send from here.
      await db.atomic([
        stmt(
          `UPDATE restaurant_food_requests SET closed_hash=? WHERE mode=? AND inventory=? AND nonce=?
        AND closed_hash IS NULL`,
          payment,
          mode,
          order.inventory,
          request.nonce,
        ),
      ]);
      return { ...(await status(actor)), reason: "FOOD_FAILED" };
    }
    const transfers = Array.isArray(receipt.logs)
      ? receipt.logs.filter(
          (l) =>
            lower(l.address) === order.token &&
            lower(l.topics?.[0]) === transferTopic,
        )
      : [];
    requireThat(transfers.length === 1, "FOOD_TRANSFER_EVENT_MISMATCH", 409);
    const log = transfers[0];
    requireThat(
      (log.removed === undefined || log.removed === false) &&
        lower(log.transactionHash) === payment &&
        lower(log.blockHash) === blockHash &&
        (log.blockNumber === undefined || height(log.blockNumber) === number) &&
        log.topics.length === 3 &&
        lower(log.topics[1]) === topic(order.inventory) &&
        lower(log.topics[2]) === topic(order.payer) &&
        lower(log.data) === "0x" + word(order.units),
      "FOOD_TRANSFER_EVENT_MISMATCH",
      409,
    );
    const logIndex = height(log.logIndex);
    await db.atomic([
      stmt(
        `INSERT INTO restaurant_food_deliveries(order_id,mode,tx_hash,block_number,block_hash,log_index)
        SELECT order_id,mode,?,?,?,? FROM restaurant_food_requests WHERE mode=? AND inventory=? AND nonce=?
        AND order_id=? AND closed_hash IS NULL ON CONFLICT DO NOTHING`,
        payment,
        number,
        blockHash,
        logIndex,
        mode,
        order.inventory,
        request.nonce,
        orderId,
      ),
      stmt(
        `UPDATE restaurant_food_requests SET closed_hash=? WHERE mode=? AND inventory=? AND nonce=? AND closed_hash IS NULL
        AND EXISTS(SELECT 1 FROM restaurant_food_deliveries WHERE order_id=? AND tx_hash=?)`,
        payment,
        mode,
        order.inventory,
        request.nonce,
        orderId,
        payment,
      ),
      stmt(
        `UPDATE restaurant_items SET stock_state='DELIVERED' WHERE intent_id=? AND stock_state='HELD'
        AND EXISTS(SELECT 1 FROM restaurant_food_deliveries WHERE order_id=? AND tx_hash=?)`,
        orderId,
        orderId,
        payment,
      ),
    ]);
    const delivery = await db.get(
      "SELECT tx_hash FROM restaurant_food_deliveries WHERE order_id=?",
      [orderId],
    );
    requireThat(
      delivery?.tx_hash === payment,
      "FOOD_RECEIPT_ALREADY_USED",
      409,
    );
    return status(actor);
  }

  async function advance(actor, orderId, action) {
    requireThat(
      typeof orderId === "string" && orderId.length > 0,
      "ORDER_NOT_FOUND",
      404,
    );
    available();
    const { a, who, role } = identity(actor);
    const o = await db.get(
      `SELECT o.*,i.payer,i.customer,i.kitchen,i.recipient,m.item_id,d.tx_hash AS food_hash FROM restaurant_orders o
      JOIN restaurant_intents i ON i.id=o.intent_id LEFT JOIN restaurant_items m ON m.intent_id=o.intent_id
      LEFT JOIN restaurant_food_deliveries d ON d.order_id=o.intent_id WHERE o.intent_id=? AND o.mode=?`,
      [orderId, mode],
    );
    requireThat(o, "ORDER_NOT_FOUND", 404);
    requireThat(o.item_id, "LEGACY_ORDER_NO_FOOD", 409);
    const steps = {
      prepare: ["PAID", "READY"],
      pickup: ["READY", "PICKED_UP"],
      deliver: ["PICKED_UP", "DELIVERED"],
      confirm: ["DELIVERED", "CONFIRMED"],
    };
    requireThat(Object.hasOwn(steps, action), "INVALID_RESTAURANT_ACTION");
    const [from, to] = steps[action];
    if (action === "prepare") {
      requireThat(
        role === "KITCHEN" &&
          a === o.kitchen &&
          a !== o.payer &&
          who !== o.customer,
        "KITCHEN_REQUIRED",
        403,
      );
      if (o.food_hash) return status(actor);
      return prepareFood(o, actor);
    }
    if (action === "pickup" || action === "deliver")
      requireThat(
        role === "COURIER" &&
          a !== o.payer &&
          a !== o.kitchen &&
          a !== o.recipient &&
          who !== o.customer &&
          who !== o.cook_actor &&
          (action !== "deliver" ||
            (o.courier === a && o.courier_actor === who)),
        "INDEPENDENT_COURIER_REQUIRED",
        403,
      );
    if (action === "confirm")
      requireThat(
        a === o.payer &&
          who === o.customer &&
          who !== o.courier_actor &&
          who !== o.cook_actor,
        "ORIGINAL_CUSTOMER_REQUIRED",
        403,
      );
    if (
      o.state === to &&
      (action !== "pickup" || (o.courier === a && o.courier_actor === who))
    )
      return status(actor);
    requireThat(o.state === from, "WRONG_ORDER_STAGE", 409);
    if (action === "confirm")
      requireThat(o.food_hash, "FOOD_DELIVERY_REQUIRED", 409);
    const ops = [];
    if (action === "pickup")
      ops.push(
        stmt(
          "UPDATE restaurant_orders SET state=?,courier=?,courier_actor=? WHERE intent_id=? AND state=?",
          to,
          a,
          who,
          orderId,
          from,
        ),
      );
    else
      ops.push(
        stmt(
          "UPDATE restaurant_orders SET state=? WHERE intent_id=? AND state=?",
          to,
          orderId,
          from,
        ),
      );
    if (action === "confirm")
      ops.push(
        stmt(
          `INSERT INTO restaurant_wages(order_id,courier,wage_payer,amount,accrued_at)
      SELECT o.intent_id,o.courier,i.wage_payer,i.wage,? FROM restaurant_orders o JOIN restaurant_intents i ON i.id=o.intent_id
      WHERE o.intent_id=? AND o.state='CONFIRMED' ON CONFLICT DO NOTHING`,
          now(),
          orderId,
        ),
      );
    await db.atomic(ops);
    const fresh = await db.get(
      "SELECT state,courier,courier_actor FROM restaurant_orders WHERE intent_id=?",
      [orderId],
    );
    requireThat(
      fresh?.state === to &&
        (action !== "pickup" ||
          (fresh.courier === a && fresh.courier_actor === who)),
      "ORDER_CHANGED",
      409,
    );
    return status(actor);
  }
  async function cancel(actor, intentId) {
    available();
    const { a, who } = identity(actor);
    const i = await active(a);
    if (!i) return status(actor);
    requireThat(
      i.customer === who && i.id === intentId,
      "INTENT_NOT_AVAILABLE",
      409,
    );
    requireThat(!i.tx_hash, "PAYMENT_ALREADY_SUBMITTED", 409);
    await db.atomic([
      stmt(
        "UPDATE restaurant_intents SET state='CANCELLED' WHERE id=? AND state='OPEN' AND tx_hash IS NULL",
        i.id,
      ),
    ]);
    return status(actor);
  }
  async function resume(actor, intentId) {
    requireThat(
      typeof intentId === "string" && intentId.length > 0,
      "INTENT_NOT_AVAILABLE",
      409,
    );
    requireThat(
      typeof readChain === "function",
      "RESTAURANT_NOT_CONFIGURED",
      503,
    );
    const { a, who, role } = identity(actor);
    const i = await byId(intentId);
    requireThat(
      i && i.payer === a && i.customer === who && role === "CUSTOMER",
      "INTENT_NOT_AVAILABLE",
      409,
    );
    if (i.state === "OPEN" || i.state === "PAID") return status(actor);
    requireThat(
      i.state === "CANCELLED" && !i.tx_hash,
      "INTENT_NOT_AVAILABLE",
      409,
    );
    await chain();
    const nextNonce = quantity(
      await readChain("eth_getTransactionCount", [a, "pending"]),
    );
    if (nextNonce > BigInt(i.nonce)) {
      // An earlier wallet submission may have confirmed after cancellation. Only the original customer can reclaim it.
      const original = await findHash(i);
      if (!original)
        return {
          ...(await status(actor)),
          reason: "CANCELLED_PAYMENT_PENDING",
        };
      return verifyWithIntent(actor, original, i);
    }
    requireThat(nextNonce === BigInt(i.nonce), "NONCE_CHANGED", 409);
    requireThat(i.item_id, "LEGACY_ORDER_NO_FOOD", 409);
    available();
    const menuItem = menu.find((entry) => entry.id === i.item_id);
    requireThat(
      i.recipient === recipient &&
        menuItem?.mealPriceAtomic === i.price &&
        menuItem.kufoAmountAtomic === i.units &&
        i.inventory === inventory &&
        i.token === kufo &&
        i.wage === policy.courierWageAtomic &&
        i.wage_payer === wagePayer &&
        i.kitchen === kitchen,
      "ORIGINAL_QUOTE_CHANGED",
      409,
    );
    await holdAgain(i, "RELEASED", [
      stmt(
        `UPDATE restaurant_intents SET state='OPEN' WHERE id=? AND state='CANCELLED'
      AND EXISTS(SELECT 1 FROM restaurant_items WHERE intent_id=restaurant_intents.id AND stock_state='HELD')
      AND NOT EXISTS(SELECT 1 FROM restaurant_intents WHERE mode=? AND payer=? AND state='OPEN')`,
        i.id,
        mode,
        a,
      ),
    ]);
    requireThat((await active(a))?.id === i.id, "INTENT_NOT_AVAILABLE", 409);
    return status(actor);
  }
  return {
    status,
    intent,
    reviewIntent,
    verify,
    verifyFood,
    advance,
    cancel,
    resume,
  };
}
