// Build the engineering-only mobile HTML from the actual temple, SQL and order engine.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
const root = path.resolve(import.meta.dirname, "../../..");
const [sqlPackage, output, builderRoot] = process.argv.slice(2);
if (!sqlPackage || !output)
  throw Error(
    "Usage: node restaurant-mobile.mjs <sql.js-1.13.0 package directory> <new html file> [existing esbuild package root]",
  );
const esbuild = createRequire(
  path.resolve(builderRoot || path.join(root, "KAIOS/backend"), "package.json"),
)("esbuild");
const sqlite = fs.readFileSync(
  path.join(sqlPackage, "dist/sql-asm.js"),
  "utf8",
);
if (
  createHash("sha256").update(sqlite).digest("hex") !==
  "c83beac167ae9c1af075449555b1db68b24b5280d0fc65c1f7ac4d1cd103459d"
)
  throw Error("Wrong sql.js distribution");
const license = fs.readFileSync(path.join(sqlPackage, "LICENSE"), "utf8");
const migration = fs.readFileSync(
  path.join(root, "KAIOS/backend/deploy/0003_restaurant.sql"),
  "utf8",
);

function installPreview(SQL, fixtureEndpoint, customerFor, migration) {
  // One IndexedDB read-write transaction serializes tabs and commits the SQL
  // snapshot before responding. This store exists only in the engineering preview.
  const open = new Promise((resolve, reject) => {
    const req = indexedDB.open("K20888-bento-engineering-v1", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("state");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  async function operation(path, options) {
    const [storage, sqlite] = await Promise.all([open, SQL]);
    return new Promise((resolve, reject) => {
      const transaction = storage.transaction("state", "readwrite");
      const store = transaction.objectStore("state");
      const get = store.get("game");
      let response, problem;
      transaction.onabort = () =>
        reject(problem || transaction.error || Error("PREVIEW_SAVE_FAILED"));
      transaction.oncomplete = () =>
        problem ? reject(problem) : resolve(response);
      get.onsuccess = async () => {
        let db;
        try {
          db = new sqlite.Database(get.result || undefined);
          db.run("PRAGMA foreign_keys=ON");
          const query = (sql, params) => {
            const statement = db.prepare(sql);
            try {
              statement.bind(params || []);
              const rows = [];
              while (statement.step()) rows.push(statement.getAsObject());
              return rows;
            } finally {
              statement.free();
            }
          };
          const adapter = {
            migrate(sql) {
              db.run(sql);
            },
            async get(sql, params) {
              return query(sql, params)[0] ?? null;
            },
            async all(sql, params) {
              return query(sql, params);
            },
            async atomic(statements) {
              db.run("BEGIN IMMEDIATE");
              try {
                for (const q of statements) db.run(q.sql, q.params);
                db.run("COMMIT");
              } catch (e) {
                db.run("ROLLBACK");
                throw e;
              }
            },
          };
          adapter.migrate(migration);
          const route = fixtureEndpoint(adapter, customerFor("phone"));
          const body = JSON.parse(options.body || "{}");
          const key = new Headers(options.headers).get("idempotency-key");
          try {
            response = await route(path, options.method || "GET", body, key);
          } catch (error) {
            // Keep SQL transactions that committed before a domain error such as a finalized replacement.
            if (!Number.isInteger(error.status)) throw error;
            problem = error;
          }
          store.put(db.export(), "game");
        } catch (e) {
          problem = e;
          transaction.abort();
        } finally {
          db?.close();
        }
      };
    });
  }
  // Keep the original temple's navigation useful in a single-file preview.
  document.addEventListener("DOMContentLoaded", () => {
    const official =
      "https://klineodyssey.github.io/kline-odyssey/K線西遊記/temples/20888/index.html";
    for (const link of document.querySelectorAll(
      "#hud-nav a, #universe-nodes a",
    )) {
      const target = link.getAttribute("href");
      if (target && !target.startsWith("#"))
        link.href = new URL(target, official).href;
    }
  });
  window.fetch = async (input, options = {}) => {
    const prefix = "/api/v1/restaurant";
    if (
      typeof input !== "string" ||
      !(input === prefix || input.startsWith(prefix + "/"))
    )
      throw Error("OFFLINE_FIXTURE_ONLY");
    try {
      return Response.json(
        await operation(input.slice(prefix.length), options),
      );
    } catch (e) {
      return Response.json(
        { code: e.message || "PREVIEW_ERROR" },
        { status: e.status || 409 },
      );
    }
  };
}
const bundled = await esbuild.build({
  stdin: {
    contents:
      "import {fixtureEndpoint,customerFor} from './restaurant-preview.mjs';\n(" +
      installPreview.toString() +
      ")(initSqlJs(),fixtureEndpoint,customerFor," +
      JSON.stringify(migration) +
      ");",
    resolveDir: import.meta.dirname,
  },
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  target: "es2022",
  legalComments: "inline",
});
const entry = path.join(root, "K線西遊記/temples/20888/index.html");
let html = fs.readFileSync(entry, "utf8");
const escapeScript = (js) => js.replace(/<\/script/gi, "<\\/script");
html = html.replace(
  /<link rel="stylesheet" href="([^"]+)">/g,
  (_match, href) =>
    "<style>" +
    fs.readFileSync(path.resolve(path.dirname(entry), href), "utf8") +
    "</style>",
);
html = html.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_m, src) =>
    "<script>" +
    escapeScript(
      fs.readFileSync(path.resolve(path.dirname(entry), src), "utf8"),
    ) +
    "</script>",
);
const prefix =
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; connect-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'\">";
const payload =
  prefix +
  "\n<!-- Engineering receipt fixtures only; SQLite distribution license:\n" +
  license.replaceAll("-->", "--&gt;") +
  "\n-->\n<script>" +
  escapeScript(sqlite) +
  "</script>\n<script>" +
  escapeScript(bundled.outputFiles[0].text) +
  "</script>";
html = html.replace('<meta charset="utf-8">', (tag) => tag + "\n" + payload);
fs.writeFileSync(output, html, { flag: "wx" });
console.log(createHash("sha256").update(html).digest("hex"), output);
