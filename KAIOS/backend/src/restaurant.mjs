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
    transaction: {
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
    amount(policy.mealPriceAtomic) &&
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
  const active = (a) =>
    db.get(
      "SELECT * FROM restaurant_intents WHERE mode=? AND payer=? AND state='OPEN'",
      [mode, a],
    );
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
      mealPriceAtomic: policy.mealPriceAtomic ?? null,
      courierWageAtomic: policy.courierWageAtomic ?? null,
      wagePayer: wagePayer || null,
      role,
    };
    if (!configured)
      return {
        ...base,
        reason: "RESTAURANT_NOT_CONFIGURED",
        orders: [],
        intent: null,
      };
    const rows = await db.all(
      `SELECT o.intent_id AS id,i.payer,o.courier,o.state,o.tx_hash AS paymentHash,
      i.price AS mealPriceAtomic,i.wage AS courierWageAtomic,i.wage_payer AS wagePayer,i.recipient,w.order_id AS wageId
      FROM restaurant_orders o JOIN restaurant_intents i ON i.id=o.intent_id
      LEFT JOIN restaurant_wages w ON w.order_id=o.intent_id WHERE o.mode=?
      AND ((i.payer=? AND i.customer=?) OR (i.kitchen=? AND ?='KITCHEN')
      OR (?='COURIER' AND i.customer!=? AND o.cook_actor!=? AND
          (o.state='READY' OR (o.courier=? AND o.courier_actor=?))))
      ORDER BY o.created_at DESC,o.intent_id DESC`,
      [mode, a, who, a, role, role, who, who, a, who],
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
      orders: rows.map(({ wageId, ...o }) => ({
        ...o,
        wageAccrued: Boolean(wageId),
      })),
    };
  }
  async function intent(actor, requestKey = id()) {
    available();
    const { a, who, role } = identity(actor);
    requireThat(
      role === "CUSTOMER" && a !== recipient,
      "CUSTOMER_ROLE_REQUIRED",
      403,
    );
    requireThat(
      typeof requestKey === "string" &&
        requestKey.length > 0 &&
        requestKey.length <= 128,
      "INVALID_REQUEST_KEY",
    );
    const known = await db.get(
      "SELECT intent_id FROM restaurant_requests WHERE mode=? AND payer=? AND request_key=?",
      [mode, a, requestKey],
    );
    if (known) return status(actor);
    let item = await active(a);
    if (!item) {
      await chain();
      const anchor = blockHeader(
        await readChain("eth_getBlockByNumber", ["latest", false]),
      );
      const nonce = hex(
        quantity(await readChain("eth_getTransactionCount", [a, "pending"])),
      );
      const intentId = id();
      await db.atomic([
        stmt(
          `INSERT INTO restaurant_intents(id,mode,payer,customer,recipient,price,wage,wage_payer,approval_ref,kitchen,nonce,anchor,anchor_hash,state,created_at)
          SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,'OPEN',? WHERE NOT EXISTS
          (SELECT 1 FROM restaurant_requests WHERE mode=? AND payer=? AND request_key=?)
          ON CONFLICT DO NOTHING`,
          intentId,
          mode,
          a,
          who,
          recipient,
          policy.mealPriceAtomic,
          policy.courierWageAtomic,
          wagePayer,
          policy.approvalRef,
          kitchen,
          nonce,
          anchor.number,
          anchor.hash,
          now(),
          mode,
          a,
          requestKey,
        ),
        stmt(
          `INSERT INTO restaurant_requests(mode,payer,request_key,intent_id)
          SELECT mode,payer,?,id FROM restaurant_intents WHERE mode=? AND payer=? AND customer=? AND state='OPEN'
          ON CONFLICT DO NOTHING`,
          requestKey,
          mode,
          a,
          who,
        ),
      ]);
      const saved = await db.get(
        "SELECT intent_id FROM restaurant_requests WHERE mode=? AND payer=? AND request_key=?",
        [mode, a, requestKey],
      );
      requireThat(saved, "NONCE_ALREADY_RESERVED", 409);
    } else {
      requireThat(item.customer === who, "CUSTOMER_IDENTITY_MISMATCH", 403);
      await db.atomic([
        stmt(
          "INSERT INTO restaurant_requests VALUES(?,?,?,?) ON CONFLICT DO NOTHING",
          mode,
          a,
          requestKey,
          item.id,
        ),
      ]);
    }
    return status(actor);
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
  async function verifyWithIntent(actor, requestedHash, restoring) {
    available();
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

  async function advance(actor, orderId, action) {
    available();
    const { a, who, role } = identity(actor);
    const o = await db.get(
      `SELECT o.*,i.payer,i.customer,i.kitchen,i.recipient FROM restaurant_orders o
      JOIN restaurant_intents i ON i.id=o.intent_id WHERE o.intent_id=? AND o.mode=?`,
      [orderId, mode],
    );
    requireThat(o, "ORDER_NOT_FOUND", 404);
    const steps = {
      prepare: ["PAID", "READY"],
      pickup: ["READY", "PICKED_UP"],
      deliver: ["PICKED_UP", "DELIVERED"],
      confirm: ["DELIVERED", "CONFIRMED"],
    };
    requireThat(Object.hasOwn(steps, action), "INVALID_RESTAURANT_ACTION");
    const [from, to] = steps[action];
    if (action === "prepare")
      requireThat(
        role === "KITCHEN" &&
          a === o.kitchen &&
          a !== o.payer &&
          who !== o.customer,
        "KITCHEN_REQUIRED",
        403,
      );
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
    const ops = [];
    if (action === "prepare")
      ops.push(
        stmt(
          "UPDATE restaurant_orders SET state=?,cook_actor=? WHERE intent_id=? AND state=?",
          to,
          who,
          orderId,
          from,
        ),
      );
    else if (action === "pickup")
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
    available();
    const { a, who, role } = identity(actor);
    const i = await db.get(
      "SELECT * FROM restaurant_intents WHERE id=? AND mode=? AND payer=? AND customer=?",
      [intentId, mode, a, who],
    );
    requireThat(i && role === "CUSTOMER", "INTENT_NOT_AVAILABLE", 409);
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
    requireThat(
      i.recipient === recipient &&
        i.price === policy.mealPriceAtomic &&
        i.wage === policy.courierWageAtomic &&
        i.wage_payer === wagePayer &&
        i.kitchen === kitchen,
      "ORIGINAL_QUOTE_CHANGED",
      409,
    );
    await db.atomic([
      stmt(
        `UPDATE restaurant_intents SET state='OPEN' WHERE id=? AND state='CANCELLED'
      AND NOT EXISTS(SELECT 1 FROM restaurant_intents WHERE mode=? AND payer=? AND state='OPEN')`,
        i.id,
        mode,
        a,
      ),
    ]);
    requireThat((await active(a))?.id === i.id, "INTENT_NOT_AVAILABLE", 409);
    return status(actor);
  }
  return { status, intent, verify, advance, cancel, resume };
}
