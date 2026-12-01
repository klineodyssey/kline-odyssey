import { verifyMessage } from "ethers";
import { createBackend } from "../src/service.mjs";
import { makeRestaurant } from "../src/restaurant.mjs";
import { Problem } from "../src/primitives.mjs";
import {
  D1DatabaseAdapter,
  R2ObjectStorageAdapter,
  DurableObjectRealtimeAdapter,
  CloudflareQueueAdapter,
  KAIOSWorldRoom,
} from "../src/adapters/cloudflare.mjs";
export { KAIOSWorldRoom };
const instances = new WeakMap();
const restaurantReads = new Set([
  "eth_chainId",
  "eth_getBlockByNumber",
  "eth_getTransactionCount",
  "eth_getTransactionByHash",
  "eth_getTransactionReceipt",
]);

function bindRestaurant(env, chainIds, database) {
  const rpc = env.KAIOS_RESTAURANT_RPC;
  if (!chainIds.includes(56) || typeof rpc?.fetch !== "function") return;
  let policy = env.KAIOS_RESTAURANT_POLICY;
  if (typeof policy === "string") {
    try {
      policy = JSON.parse(policy);
    } catch {
      return;
    }
  }
  if (policy?.mode !== "BSC56") return;
  async function readChain(method, params) {
    if (!restaurantReads.has(method))
      throw new Problem("RPC_METHOD_DENIED", 403);
    const id = crypto.randomUUID();
    try {
      const response = await rpc.fetch("https://restaurant-rpc.internal/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const reply = await response.json();
        if (
          reply?.jsonrpc === "2.0" &&
          reply.id === id &&
          !reply.error &&
          Object.hasOwn(reply, "result")
        )
          return reply.result;
      }
    } catch {
      // Keep upstream error details private and leave the original intent retryable.
    }
    throw new Problem("RESTAURANT_RPC_UNAVAILABLE", 503);
  }
  return makeRestaurant({ database, policy, readChain });
}

export default {
  async fetch(request, env) {
    if (!new URL(request.url).pathname.startsWith("/api/v1/"))
      return env.ASSETS.fetch(request);
    const config = {
      identityKey: env.KAIOS_IDENTITY_KEY,
      domain: env.KAIOS_DOMAIN,
      origins: JSON.parse(env.KAIOS_ALLOWED_ORIGINS),
      chainIds: JSON.parse(env.KAIOS_CHAIN_IDS ?? "[97]"),
      maxRequestBytes: 512000,
      secureCookies: true,
      localDemo: false,
    };
    let api = instances.get(env);
    if (!api) {
      const database = new D1DatabaseAdapter(env.DB);
      api = createBackend({
        database,
        restaurant: bindRestaurant(env, config.chainIds, database),
        objects: new R2ObjectStorageAdapter(env.BACKUPS),
        realtime: new DurableObjectRealtimeAdapter(env.WORLD_ROOMS),
        queue: new CloudflareQueueAdapter(env.JOBS),
        signatureVerifier: async (message, signature, wallet) => {
          try {
            return verifyMessage(message, signature).toLowerCase() === wallet;
          } catch {
            return false;
          }
        },
        config,
        logger: (r) => console.log(JSON.stringify(r)),
      });
      instances.set(env, api);
    }
    return api.fetch(request);
  },
  async queue(batch, env) {
    for (const message of batch.messages) {
      if (message.body.type === "DIAGNOSTIC_STAGING") {
        const rows = await env.DB.prepare(
          "SELECT phase,COUNT(*) AS count FROM staging_operations GROUP BY phase",
        ).all();
        console.log(
          JSON.stringify({ operation: "staging-health", result: rows.results }),
        );
        message.ack();
      } else message.retry();
    }
  },
};
