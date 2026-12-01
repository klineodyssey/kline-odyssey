# KAIOS Backend / Recovery V1

Review candidate; no production deployment. Begin with [Local development](LOCAL_DEVELOPMENT.md).

- [Architecture and canon ownership](KAIOS_BACKEND_ARCHITECTURE.md)
- [Backup / restore specification](KAIOS_BACKUP_RECOVERY_SPEC.md)
- [Security and financial boundary](KAIOS_BACKEND_SECURITY_BOUNDARY.md)

File inventory: `src/primitives.mjs` (ports/policy/hash), `src/model.mjs` (canonical
projection/migration), `src/service.mjs` (versioned authenticated API), `src/rooms.mjs`
(room owner), `src/adapters/local.mjs`, `src/adapters/cloudflare.mjs`,
`src/local-server.mjs`; `web/index.html`, `web/style.css`, `web/app.mjs`;
`deploy/0001.sql`, `deploy/worker.mjs`, `deploy/wrangler.example.toml`,
`deploy/build.mjs`; `test/backend.test.mjs`, `test/browser.mjs`, `test/syntax.mjs`;
`package.json`, `package-lock.json`, `.gitignore`.

Integration: existing `player-life-runtime.mjs` adds explicit game-only local recovery;
`player-cloud-sync.mjs` holds the optional local-first outbox; `player-life-ui.mjs`
adds one Recovery Center link. Default `createCloudPlayerStore()` still fails closed
until configured; no game/camera/trading authority is replaced.


PR489 P1 remediation inventory:
- `KAIOS/backend/KAIOS_IDENTITY_AUTH_RESEARCH.md`: official-source comparison,
  architecture decision, assurance gates and attack matrix.
- `KAIOS/backend/src/identity.mjs`: Account/session/email/recovery and fail-closed
  Life enrollment, TestEmailProvider and KYC adapter boundary.
- `KAIOS/backend/deploy/0002_identity.sql`: additive private identity migration.
- `KAIOS/backend/test/identity.test.mjs`: adversarial identity/coordinate tests.

Schema 2 preserves legacy local XYZ and adds explicit unresolved Universe XYZ.
Account login replaces wallet-first Life claims. Passkey/asset assurance is deferred
and disabled, not simulated as production authentication. Read current security and
local-development additions before applying old V1 examples.


## K20888 restaurant acceptance

The restaurant uses the existing authenticated backend and the original `K線西遊記/temples/20888/index.html`. A confirmed identity and verified BSC 56 wallet supply the player and role. A finalized successful direct transfer of the quoted amount of official KAIOS to the quoted recipient creates an order. The receipt verifier pins the transaction to the original payer, nonce and intent. Signed or possibly submitted payments are read back before any retry. Courier wages accrue once when the original customer confirms delivery.

From the repository root, run `node --test KAIOS/backend/test/restaurant.test.mjs` with Node 24. With backend development dependencies installed, run `node KAIOS/backend/test/restaurant-mobile.mjs <extracted-sql.js-1.13.0> <new-output.html>` for a portable phone preview. The generator checks the exact SHA-256 of the asm.js distribution. The single HTML runs the actual order engine and SQLite against synthetic receipts. Progress is local to the browser profile. The fixture uses a test meal price of 2 and a test courier wage of 0.5. Neither authorizes production pricing.

Production activation requires a reviewed merchant address, meal price and wage in 18-decimal atomic units, wage payer, kitchen and courier wallet assignments, and the approval reference. Bind a trusted private BSC 56 reader that supports finalized blocks and historical nonce queries. The service must allow verified wallet bindings on chain 56. Apply the additive `0003_restaurant.sql` migration to the intended database and rehearse the hosted transaction, restart and replay checks there before opening the shop. The release owner separately confirms activation. No signing key is required on the server.
