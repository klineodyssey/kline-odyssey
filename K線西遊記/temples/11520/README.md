# 11520 Universal Exchange

## 4.1.3 market / 12682 presentation publication candidate — 2026-11-17

11520 is the goods quotation entry. The game opens the existing
`game-5d.html?world=12682` runtime as **12682 阿斗起飛**, preserving historical
K11520 storage and player identities. No duplicate engine or directory migration.
88888 bookmarks remain a compatibility route to that same game.

Default MARKET presents Human's **八眼琉璃燈怪物 / CT+9** inquiry; #630 remains
the historical nine-eye/CT+1 reference, not the current specification. The form
only prepares/copies text: no automatic submission, storage, Order or payment.
Existing TOKENS KGEN/BNB AMM is not goods settlement. See
`docs/KGEN_11520_V2_ARCHITECTURE.md` for actual blockers and QA limitations.
Source is tracked in PR #672 under explicit Human publication approval. Merge,
Pages deployment and exact public-version verification remain separate receipts;
this is not a completed live trading product or real-money settlement approval.

## K11520 three-plane joystick filename (2026-10-19)

Human selected `joystick-xzxyyz.mjs` (option A) for PR #615. This migrates
an existing controller; its implementation, exported install function, saved mode,
and XZ+Y / XY+Z / YZ+X behavior remain unchanged. The unmerged mixed-case
`Joystic-xzxyyz.mjs` candidate is removed; it is not a second runtime.

| Repository path | Purpose |
|---|---|
| `K線西遊記/temples/11520/runtime/joystick-xzxyyz.mjs` | Single canonical implementation for XZ / XY / YZ joystick input. |
| `K線西遊記/temples/11520/runtime/joystick-xzxy.mjs` | Legacy import shim exporting the same install function from the canonical module. |
| `K線西遊記/temples/11520/runtime/game-5d-bootstrap.mjs` | Existing loader imports the canonical lowercase filename. |
| `K線西遊記/temples/11520/tests/11520-ui-static.test.mjs` | Real new/legacy ESM import identity and existing UI regressions. |
| `K線西遊記/temples/11520/tests/11520-browser-xzxy.mjs` | Real-browser module compatibility, three-plane input and portrait/landscape evidence. |
| `K線西遊記/temples/11520/tests/11520-browser-responsive.mjs` | Existing responsive/public QA checks both canonical and legacy source provenance. |
| `.github/workflows/11520-game-product-qa.yml` | Syntax checks both module paths and runs existing product QA. |

Boot navigation remains `PRIMEFORGE_GENESIS_BOOT_SEQUENCE.md` →
`KGEN_MASTER_LIBRARY_INDEX.md` → `docs/KGEN_MASTER_INDEX.md`, with frontend
registration in `docs/KGEN_FRONTEND_INDEX.md`. Boot CURRENT and its ancestors
remain unchanged. New combat/camera semantics in #608 are a separate work scope;
this filename migration does not implement them or authorize financial execution.


## Standard ATM receipt loop candidate — 2026-10-08

The existing Digital Ant ATM panel now exposes explicit simulation destination
acceptance after `ARRIVED_AWAITING_RECEIPT`. Receipt evidence is deterministic,
wrong destination/receipt requests fail closed, and replay returns the existing
receipt without repeating accounting. Uninsured delivery can start a fresh trip.
An insured delivery closes only when there is no eligible open claim: the local
policy evidence is archived, the simulation reserve is released without refund
or asset transfer, and a second trip can begin after state reload. An unresolved
eligible claim deliberately retains the policy and reserve, so the existing
`ACTIVE_CARGO_POLICY_REQUIRES_RESOLUTION` guard continues to block reassignment.
The versioned Digital Ant envelope restores receipt, policy, reserve, incidents
and resolution evidence after a real page reload. Invalid or mismatched storage
enters `PERSISTENCE_REVIEW_REQUIRED` and cannot dispatch a replacement mission.
This is local simulation lifecycle handling, not financial policy settlement.

## Cargo visual resource lifetime candidate — 2026-10-07

Existing `runtime/life-visual-runtime.mjs` records the geometry/material resources
owned by each procedural cargo visual at factory creation. A canonical identity
or custody-context rebuild disposes those resources once before replacing the
subtree. Shared cargo materials are deduplicated by identity; life-body/status
resources and borrowed resources attached later are outside that ownership set.
Unchanged cargo, quantity-only updates and temporarily hidden cargo retain the
existing cached visual. Item identity, physical-cash custody and domain state
remain governed by the existing world-item and logistics owners.

`tests/11520-living-world-visual.test.mjs` exercises the real production factories
and sync owner using THREE-compatible disposal spies, including 64 rebuilds and
32 unchanged updates. Both cleanup regressions failed against base `f7f6795`
with zero disposal calls. Focused item/life tests pass after the repair.
`FUNCTIONAL_QA: FOCUSED_PASS`; `VISUAL_QA: NOT_RUN` at this checkpoint.
These spies prove disposal ownership/calls, not GPU memory or FPS improvement.
No main merge, deployment, or human-playtest readiness is asserted.

The existing `tests/11520-browser-item-visual.mjs` now records the exact checkout
and served module hashes, renders 17 alternating cargo custody rebuilds in an
isolated THREE gallery, and captures both transit and the final ATM cassette.
The gallery-only cameras fit object bounds; production world/camera/player code
is unchanged. Its report distinguishes existing actual-world screenshots from
synthetic-gallery evidence and checks dispose events, stable per-context renderer
geometry counts, unchanged item/domain state and untouched body resources.
This follow-up harness is awaiting fresh Chromium CI and screenshot inspection.
Renderer counts do not establish GPU-memory/FPS acceptance, and camera-created
material clones remain outside the factory-owned cleanup boundary.

Follow-up capture diagnosis retains the original immediate ground-drop PNG and
records console/network/page errors, context events, actual world-canvas sizes
and framebuffer samples before capture. The additional ready-frame wait is
bounded to three seconds and fails after preserving the failure PNG/JSON if no
world renders. It requires varied, visibly nonblack RGB samples from the actual
WebGL framebuffer, not opaque alpha, HUD presence or a synthetic gallery. The
observed empty image has no world variation; the normal scene clear color alone
also cannot satisfy the gate. Existing production context/scene state is read
only, without context creation, restoration, camera changes or hidden overlays.
The black live-world image was observed at both initial `d024920e` (Game run
`37572849203`, checkout `c986c416`) and test-only `ba7cd3d` (Game run
`37574729237`, checkout `efe983f9`). Those captures alone do not distinguish a
renderer defect from capture timing/setup. Full product visual acceptance remains
**NOT_PASS**; cropped backpack previews and utility-tray overlap are not repaired
or concealed by the isolated gallery.
## Q15 3D frame-budget source audit — 2026-10-07

TASK_ID: Q15-3D-FRAME-BUDGET
STATUS: SOURCE_AUDIT / IMPLEMENTATION_PROPOSED / NOT_MEASURED
SOURCE_HEAD: `f7f67950418ebbb6f7a5a309a32d529232fcb3b6`
UPDATED_BY: dot / scoped external engineering documentation
SCOPE: existing 11520 world renderer; documentation only, no release approval.

### Preserved / partial / missing / tested

- **Preserved owner:** [game-5d.html:26,117](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/game-5d.html#L26)
  imports Three 0.180.0 and the bootstrap;
  [game-5d-bootstrap.mjs:44](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/runtime/game-5d-bootstrap.mjs#L44)
  loads the existing [game-5d-main.mjs:590–797](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/runtime/game-5d-main.mjs#L590),
  which owns the Three scene, camera, WebGL renderer and RAF loop.
  `world-runtime.mjs` is its simulation dependency, not a second renderer.
- **Preserved safeguards:** fixed DPR cap 2 and antialiasing at main:590;
  12-second avatar fallback with late-success fallback disposal at main:593;
  per-entity visual records/pending guards at main:605–606; species silhouettes
  and identity metadata in
  [life-visual-runtime.mjs:174–207](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/runtime/life-visual-runtime.mjs#L174).
- **Partial efficiency:** main:591 allocates separate geometry/materials for
  each procedural tree; main:608–615 builds individual phase spheres/sprites.
  The main:787 loop performs simulation, visual synchronization, camera, FX,
  HUD/maps and rendering each RAF. Its clamped 40ms animation delta is not a
  frame-time measurement. Source structure identifies candidates to measure,
  not a measured bottleneck. Existing obstruction fading at main:767–783 is
  not an occlusion-culling system and is outside this implementation proposal.
- **Missing in inspected owners:** no instancing, explicit distance LOD/culling
  policy, `renderer.info` sampling, frame-time percentiles or over-budget
  counters in the complete main, life-visual and combat-FX modules inspected.
  No assertion here that Three's built-in renderer culling is disabled.
  [mobile-ui-settings.mjs:26,64,81–82](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/runtime/mobile-ui-settings.mjs#L26)
  defines HUD disclosure profiles, not graphics-quality tiers.
- **Separate existing 2D owner:** do not copy or count
  [KGEN-KAIOS/world-viewer/lod/lod-controller.js:1–18](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/KGEN-KAIOS/world-viewer/lod/lod-controller.js#L1)
  as 11520 Three LOD. Its EARTH-to-ROOM levels are semantic navigation.
  [renderer/map-renderer.js:21,48–89](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/KGEN-KAIOS/world-viewer/renderer/map-renderer.js#L21)
  uses Canvas2D, bounds culling, item caps and its own render/estimated-FPS
  metrics. These do not establish this 3D scene's performance.
- **Test inventory, not a new PASS:** existing
  [11520-living-world-visual.test.mjs:6–52](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/tests/11520-living-world-visual.test.mjs#L6)
  checks lifestyle/cargo, archetypes and silhouette scale. Existing
  [11520-browser-responsive.mjs:543–557,595–623](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/tests/11520-browser-responsive.mjs#L543)
  times geometry/input acquisition, not sustained 3D throughput.
  This audit ran no browser, GPU benchmark or functional suite:
  FUNCTIONAL_QA=NOT_RUN; VISUAL_QA=NOT_RUN; mobile FPS=NOT_MEASURED.
  Absence findings are bounded to inspected owners, not repository-wide proof.

### Asset provenance caveats

Three and GLTFLoader imports are pinned to 0.180.0 (entry:26; main:16–17).
The Knight model URL at main:593 identifies KayKit-Game-Assets /
KayKit-Character-Pack-Adventures-1.0 but uses mutable `main`; an immutable
asset digest and license were not independently verified here. Scenery and
species bodies are procedural repository source. The older
[assets/resource-manifest.json:7–9](https://github.com/klineodyssey/kline-odyssey/blob/f7f67950418ebbb6f7a5a309a32d529232fcb3b6/K線西遊記/temples/11520/assets/resource-manifest.json#L7)
lists Three 0.166.1, so it is insufficient provenance for the actual entry's
0.180.0 renderer. No assets or dependency versions changed in this audit.

### Smallest proposed measurement slice — not implemented

Reuse `runtime/game-5d-main.mjs`; no new renderer, bootstrap or runtime file.
At its existing `frame(now)` (source main:787), place opt-in timestamp reads
at callback entry and immediately before/after the existing render call.
Record raw RAF delta independently of the existing clamped animation delta,
CPU callback/render-call duration, and post-render `renderer.info` calls,
triangles and memory geometry/texture counters. CPU render-call duration is
not GPU time. Keep game statement order, dt, movement, camera and state writes
unchanged. Expose only a copied, bounded diagnostics snapshot.

Default off; use a fixed-capacity sample buffer, explicit warmup and
visible-document sampling. Reset the interval baseline on visibility changes
rather than treating a hidden-tab pause as a slow gameplay frame. Summaries:
sample count/window, viewport/DPR, p50/p95/p99 raw frame interval and counts
over declared 16.67ms/33.33ms reference budgets. Budgets are reporting references,
not current acceptance claims. No network export, persistence, automatic
quality changes or financial/player data in the report.

After separate implementation approval, add a small opt-in scenario to the
existing `tests/11520-browser-responsive.mjs`, retaining current assertions
and default test budgets. Verify disabled mode, bounded/reset sampling and
snapshot-copy behavior, then capture an exact-SHA mobile-viewport report and
inspect the rendered screenshot. Record browser/device/DPR, warmup, scene
and FX state; label emulation separately from physical-device evidence.
A source audit or synthetic timing fixture cannot certify mobile FPS.

**Overlap boundary:** main:787 shares a file with stopped Navigator movement
and camera work. Any later patch must be confined to observational frame hooks,
with an exact diff proving no edits to movement/camera functions, timing inputs
or their invocation order. The responsive runner is also a shared file, so its
candidate changes must be reconciled before a scoped test edit. The stopped
backpack-preview WebGL remediation, Player Life backup guard and Customer
journal are excluded; no hooks or changes there. This README-only proposal
does not authorize any runtime/test implementation or reopening stopped work.

## P1 inventory preview lifetime candidate — 2026-10-07

Task `K11520-INVENTORY-PREVIEW-LIFETIME-20261007` is a Human-authorized temporary
engineering subtask, not a formal employee/registry claim. BOOT/MUST READ:
Boot CURRENT and V1.4, Physics CURRENT, root/local AGENTS, Company OS Boot,
worker/lease/workspace/protected-path policy and this product's CURRENT handoff
were re-read from main `f7f6795`. The separate cargo-cleanup PR is not its base.
PROTECTED PATH CHECK: only the existing item-preview owner, backpack preview
caller, existing tests and this README are changed. Camera, navigation, Player,
inventory ledger/custody, financial and protected governance owners are untouched.

TASK PLAN/EXECUTION: `runtime/item-visual-runtime.mjs` owns one private offscreen
WebGL preview renderer and copies completed frames to the visible 2D canvases.
Temporary scene geometry/materials and render lists are released after success
or render/copy failure. Same-canvas requests and `runtime/backpack-ui.mjs` batch
generations prevent superseded asynchronous paints; hidden bags do not render
previews. The only production caller ignored the old returned resource handles.
The public canvas ready/shape/label and descriptor contract remains; returned
`renderer`/`root` are explicitly null because resources are now owner-managed.

EARLY CHECKPOINT: 10 focused item tests PASS, including 100 preview canvases with
one renderer, one-time cleanup, stale requests and failure cleanup. All four new
regressions failed on base; its repeated-preview test created 100 renderers.
Runtime syntax checks PASS. `FUNCTIONAL_QA=FOCUSED_PASS`, `VISUAL_QA=NOT_RUN`;
fresh source-bound Chromium, mobile screenshots and independent review remain.
No full GPU/FPS improvement, merge, deployment or playtest readiness is claimed.

Independent review identified a retained-Three-render-stack failure case. The
same preview owner now retires/disposes its private renderer and loses only that
private context after render/setup/context failure; the next request may create
a fresh one. Constructor failure also releases its already-created private
context. Ordinary bitmap-copy errors retain the healthy renderer. Twelve focused
tests pass, including constructor/lost-context recovery and actual backpack-batch
close/reopen fencing. The existing browser item harness now binds served owner
hashes, counts real WebGL contexts/buffers/programs/VAOs through observer-only
forwarding, and requires 24 native inventory cycles across 360/390/412/432/480
portrait plus 844x390 with no world-context loss. Preview resources must be
released and per-context retained texture counts stable before any synthetic
gallery starts. Screenshots and fresh CI remain pending at this checkpoint.

The first extended run (`37585640016`, tree-identical checkout `dcab0e44`)
reached all six viewport screenshot pairs but timed out at the existing 90-second
cap during landscape pickup. Its open utility tray covers the pickup control;
this known layout issue is outside the preview-resource repair. The harness now
preserves that screenshot and uses the normal native utility toggle before
landscape pickup, reopening it normally for the next inventory cycle. It does
not force clicks, hide UI or change production layout. Short action timeouts and
per-cycle JSON checkpoints preserve partial evidence on failure. No earlier run
is treated as a completed 24-cycle or full visual PASS.

## V2.9.4 M1 read-only wallet candidate

The existing wallet panel has an explicit 1C Testnet read-only view. It reads
chain97 identity, native tBNB and testKGEN; it cannot approve, deposit, trade,
claim or withdraw. The legacy deployment remains a separate EXIT-ONLY context
for existing principal, with no new risk or funding. Root addresses, saved
legacy preferences, transaction leases and receipt caches are preserved.

The view uses injected EIP-1193. Ordinary mobile browsers without a provider
remain disconnected; use MetaMask Mobile's Explore browser as described in the
[official guide](https://support.metamask.io/configure/wallet/how-to-use-the-metamask-mobile-browser/).
Synthetic browser providers and actual BSC97 reads do not establish physical
MetaMask/Android acceptance. Full M2–M5 financial activation remains on HOLD.
See `HANDOFF_CURRENT.md` for exact evidence, limitations and release gates.

## World-first / market-life candidate — 2026-10-04

Independent Human-requested candidate, **not a released or QA-passed build**.
Existing `runtime/mobile-ui-settings.mjs` owns MINIMAL (default), STANDARD and
FULL preferences. Markets disclose on demand and close after 15 idle seconds;
held pointers defer closing. Existing `mobile-control-layout.mjs` owns compact
missile/delivery, market row and camera/follow controls. No second HUD manager.

`runtime/plane-map-runtime.mjs` defaults to local XYZ navigation again. The
explicit K button still opens the canonical signed market address map. Camera
pan/pinch in `runtime/game-5d-main.mjs` changes camera offsets only, not Player
XYZ, market coordinates, navigation ownership or order authority. Reset returns
to the player. Camera/follow selections are intentionally session-only.

Existing `runtime/market-life-runtime.mjs` growth/memory and travel behavior
power local training observations in `runtime/world-runtime.mjs`. Fresh public
quotes select a simulated momentum/countertrend market direction; a prospective
60-second observation produces correct/wrong/flat outcomes. Stale/gapped data
and reload discard unfinished predictions. Completed growth is saved through the
existing player-scoped storage, never accepted as financial or identity proof.
No second performance balance or reward ledger is created. Full GA600 remains
**NOT_INTEGRATED**; displayed confidence/fitness is the observed game hit-rate,
not a validated predictive probability, backtest, or investment performance.
Following is observation and a direction cue: it does not move the player,
open positions, sign, pay, or change leverage. Source-managed Life is untouched.

Focused six-profile Chromium QA:
`K11520_WORLD_FIRST_QA=1 node K線西遊記/temples/11520/tests/11520-browser-responsive.mjs`.
Use `K11520_BASE_URL` for the local HTTP server. Screenshots and functional
evidence are generated under `artifacts/11520-responsive-qa/`; visual review
remains required. The existing full-information regression suite separately
selects the FULL preference. Canonical Physics/UniverseMap and other worlds
are not modified. See `HANDOFF_CURRENT.md` for lineage and current gates.

## K11520 V2.8 Player Life

Guest-first local game candidate implementation; no cloud provisioning, Mainnet
transaction, NFT or payout authority. Canonical specification and cloud comparison:
`docs/K11520_PLAYER_LIFE.md`.

| Path | Purpose |
|---|---|
| `K線西遊記/temples/11520/runtime/player-life-runtime.mjs` | Provider-neutral schema, random Player ID, local store, validated progression/home and wallet proofs. |
| `K線西遊記/temples/11520/runtime/player-life-ui.mjs` | Contextual profile, starter home, privacy, local switching and backup UI. |
| `K線西遊記/temples/11520/tests/11520-player-life.test.mjs` | Storage, isolation, ownership, replay, privacy and wallet-proof security regressions. |
| `K線西遊記/temples/11520/tests/11520-browser-player-life.mjs` | Real Chromium mobile, recovery, account-switch and backup evidence. |

Existing `evm-wallet-runtime.mjs` and `backpack-runtime.mjs` / `backpack-ui.mjs`
retain simulation-wallet and captured-item authority with Player ID namespaces.
Cloud identity and authoritative economics remain NOT_CONFIGURED.


## V1 journey / free-reference product — 2026-09-30

Human V1 decision supersedes the paid-Oracle/100C launch target, not historical
contract evidence. The sole C-mode resolver is in
`controls/nonlinear-controls.mjs`: magnitude below0.001 is MONSTER_MODE,
0.001–1 is FREE_TRADING_MODE, above1 is LOCKED_HIGH_SPEED_MODE.
The sign still supplies LONG/SHORT; canonical detents and positive1–100 lots
remain unchanged. Zero is the initial journey mode; ordinary XYZ movement never
depends on trading eligibility.

The public page remains **SIMULATION**, not real-money trading. Its existing
execution adapter uses the V1 ceiling and zero fee. The unsigned Mainnet intent
also rejects above1C, even if other gates are satisfied. The100C engine and
explicit BSC97 rehearsal remain historical simulation/test infrastructure, not
permission for production liquidation.

Free Binance aggregate-trade references carry provider event time and sequence.
The game polls every5s with the existing15s stale limit, no credential, paid
subscription, synthetic fresh timestamp or stale fallback. Invalid/stale data
cannot fill/liquidate; existing positions remain. World exploration/combat
continues offline with a clearly waiting simulation reference frame.
USDT public reference quotes are **not** the USD production settlement index;
there is no implicit USD/USDT parity or on-chain Oracle activation.

The existing practice guardian now supports a repeatable0C journey encounter:
approach, attack surviving parts, defeat, earn local-only fragments/+5 local
KAIOS, then a new encounter after6s. Manual practice reset suppresses rewards.
No registered Life is killed for funds, and no chain asset is minted.

The existing simulation ledger is saved per lowercase connected address (guest
separate), restored only after read-only wallet identity confirmation, and kept
separate from on-chain balances/claimable. Same-account stale-tab writes fail
closed; this is not cross-device authenticated multiplayer. Local receipts and
progress can be edited/cleared by the device owner and are never financial proof.
The stats organ shows local sessions, play time, kills, drops and trading events;
they are **not** verified human-player, retention or real-volume analytics.
The backpack shows local journey fragments alongside its existing inventory.

Chainlink450USD purchase HOLD; paid Data Streams not required for this candidate.
Mainnet broadcast, real KGEN movement and production Oracle activation remain
unauthorized. Real-volume release still requires a reviewed free on-chain
settlement source/configuration, exact deployment approval and real receipts.

## Capital and complete-wallet candidate — 2026-09-29

Human COMPLETE_PRODUCT_HANDOFF V1 + CONTINUE_TO_COMPLETE governs this cumulative
update. Existing Brain/Position/Trigger, wallet adapter and simulation ledger
remain the only organs. Candidate C-order math is `ΔIndex * signed C * lots`,
not percentage return. Details: `KGEN_TRADING_SPEC.md`, `GAME_UI_SPEC.md` and
repository path `docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json`.

Actual-received Settlement Capital and Insurance are separate from player
principal. New positions atomically reserve maximum favorable PnL within fixed
oracle bounds; opposing trades do not offset admission liabilities. Settled
unfunded profit remains Claimable and can be repaid after funding. Available
principal withdrawal remains independent of unfunded claim debt.

Wallet UI auto-reads allowance; maximum approval is explicit and still requires
wallet confirmation. No approval occurs on Connect. Deposit once, trade multiple
times, and withdraw only Available. Candidate claims and index-delta liquidation
ABI require manifest capability `ISOLATED_V1`; the already deployed historical
BSC97 rehearsal is still `NOTIONAL_RETURN_V1`, not this candidate deployment.

Mainnet broadcast remains disabled pending a populated, explicitly approved
execution manifest. Local Ganache receipts/screenshots are not public Testnet or
Mainnet receipts. Earlier sections below are retained as historical lineage.

## C detents and physical distance — V2.6.23 / 2026-09-25

Human-approved K11520 simulation calibration: **1 local spatial unit = 1 meter**.
This is not a new universe Canon. Existing `runtime/spatial-coordinate-runtime.mjs`
is the sole conversion authority: CURRENT Physics §161 Moon anchor gives
`kmPerK=384400/16888`. Local positions/radii remain the same gameplay size;
UI converts them to sufficient-precision K with optional meter details.

Market price → `100*(P/P0-1)` → named KX/KY/KZ normalized market coordinates
remains independent. Market ΔK is explicitly normalized, not physical K.
No market-to-physical calibration has been approved: `marketToPhysicalK` rejects
an absent explicitly dimensioned transform, and composition accepts only a
`PHYSICAL_K` origin plus converted local XYZ. The practice guardian stays at its
existing rendered 7-meter location; its separate market KZ+1 does not supply a
physical meter. Local range tests cannot be altered by a market tick.
This supersedes earlier K+local arbitrary-unit wording below without removing
the historical record. Market maps/markers and current public quotes remain.

Canonical C: 0, signed 0.001/0.01/0.1/1, and signed 5..100 in steps of 5.
Existing `controls/nonlinear-controls.mjs` owns detents, nearest snap, formatting
and nonlinear travel. Controls snap; executable intent/ledger boundaries reject
non-detents. RiskKernel enforces the same exact fixed-point set. No chain is
deployed or activated. Lots remain 1..100 positive integers. Wallet balance is
read-only; orders/positions/receipts remain simulation. Cache v277 network-first.

## Wallet → order → settlement — V2.6.22 / 2026-09-25

The existing EIP-1193 wallet organ is now a single shared read-only session:
explicit Connect Wallet, full public address, network/chain, exact decimal KGEN
balance, bounded errors, account/chain/disconnect synchronization, no page reload.
Retained public identity is explicitly unverified until a fresh connection.
No seed/private key, chain switch, signing or broadcast is requested.

The existing `runtime/real-trading-order-intent.mjs` now supplies one common
intent and execution adapter for the existing `runtime/kgen-margin-runtime.mjs`
ledger. SIMULATION preview → pending → touch/cross → fill → mark/PnL →
close/liquidation → receipts shares that ledger, not the read-only chain balance.
Future EVM adapter is a disabled, fail-closed seam: deployment flags cannot
activate a transaction, fake success, or fall back to debiting simulation.

Wallet panel, readable orders/positions/receipt history and the preview retain
portrait/landscape controls. Simulation is session-only, reset on reload;
wallet identity changes do not reload or reset it. Shell cache v274 is network-first.
The existing browser settlement test covers both orientations with clearly
identified synthetic wallet/quote fixtures, including rejection, account/chain
changes, disconnection, one-shot fill, isolated liquidation and profitable close.
Those fixtures are not evidence of a Human wallet balance or a chain transaction.

## Settlement simulation / candidate contracts — V2.6.21 / 2026-09-25

Existing Game ledger now presents PENDING → TOUCH/CROSS → FILLED → position →
close/SL/TP/liquidation → receipt. C sign alone supplies direction, abs(C)≤100,
lots1..100 are principal. Available/locked/equity/unrealized/realized are explicitly
**SIMULATION WALLET**, session-only; readonly chain balance remains separate.
Public quote ticks never authorize real-funds settlement. Original HUD positions,
K-space semantics, movement, portrait and landscape are preserved. Shellv273 is
still same-origin/temple-scoped network-first, orientation any.

`KGEN/contracts/KGEN_OrderTriggerEngine.sol` connects to existing Position/Brain;
see `docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json` for unapproved Testnet/Mainnet
inputs. No deployed address or signer is invented. Browser test entry:
`K線西遊記/temples/11520/tests/11520-browser-settlement.mjs` (both orientations).


## Public market K-space — V2.6.20 / 2026-09-21

The shared validated BTCUSDT/ETHUSDT/BNBUSDT public quote batch now drives both market cards and simulation K coordinates. `Ki=100*(Pi/P0i-1)` retains the existing anchors (100000/4000/600); these anchors define units, not substitute prices. The production encounter waits for a complete valid batch. Missing/invalid updates retain last-good values visibly marked STALE; no initial `(1,-0.5,1)` is presented as current market data.

The existing K minimap shows three colored market intercepts, Player P, Monster M and their relative vector. Tap to inspect prices, K values, three market distances, player/monster/ΔK tuples, phase and separate LOCAL XYZ. Expand the near-distance projection when a one-Ku vector is small at the market-wide scale. Each scalar price is plotted on its own axis, not as three invented independent coordinates. Plane changes update the oblique projection and normal axis.

Quote updates translate the shared market frame without changing local XYZ, relative K, rendered encounter location, HP, cooldown or attack range. Market cards remain informational; plane plus sign(C) retain authority. Existing decimal-order floor calculations are unchanged; their small card badge yields its space to normalized K to avoid landscape overflow. Shell cache v272 remains network-first, temple-scoped; orientation is any. This is public reference data for simulation, never a real-funds oracle.

## K-space coordinate map — V2.6.19 / 2026-09-21

The existing minimap defaults to **K圖**: blue P = Player K, gold M = Monster K, arrow = relative K vector. The current plane supplies the two graph axes; the right depth rail supplies the third K axis. Coincident projected points share a circle/diamond, with depth shown separately. Active phase and ΔK distance use normalized simulation Ku, not raw prices or local attack range.

Tap K圖 or the K canvas to expand player/monster KX/KY/KZ values, ΔK, distance and phase in the existing sheet. **XYZ** restores the local waypoint map. LOCAL XYZ and K-space remain separate: movement does not silently change K; market-card clicks do not change plane authority. No giant permanent HUD was added.

## K-space practice combat — V2.6.18 / 2026-09-21

Walk toward the visible **K-Guardian · 模擬** with the XYZ joystick. Tap the plane control to choose XZ→KY, XY→KZ or YZ→KX; set C positive/negative to choose that body's phase. Zero C is neutral; lots remain positive position size, never direction. Market cards remain info-only.

The reference transform in existing `runtime/world-runtime.mjs` is `Ki=100*(Pi/P0i-1)` with traceable inverse and explicit simulation anchors. V2.6.18's default fixture K was approximately `(1,-0.5,1)`; V2.6.20 supersedes that production source with validated public quotes as described above. The practice guardian retains K offset `(0,0,1)` and local XYZ `(0,0,6)`. World position is K+local; gameplay distance includes all three dimensions. These are game units, not physical meters, canonical prices or a real-funds oracle. Display text is never parsed as coordinate authority.

Slash attacks one selected body within 2.2 units; Golden Rain attacks the two tangent-plane axes of the same phase within 6; Phantom Axe sweeps the three same-phase bodies within 4 and in front of the avatar. Six independent HP pools, exposed/guarded/resistant multipliers and cooldowns determine actual results. The target card shows HP/range and opens source/coordinate details plus an explicit practice reset. Damage feedback explains neutral, range, resistance and weak points. No reward, token, custody or source-managed Life settlement is created.

Actual movement/phase/skill regression and screenshots extend `tests/11520-browser-responsive.mjs`; existing runtime tests cover normalization, inverse, range/height, cooldown, dead parts and source-slot isolation. Review the exact SHA's CI artifacts before declaring Visual QA. Existing PWA/BGM and all protected-action gates remain unchanged; cache v270 is still network-first and orientation is `any`.

## Landscape game finalization — 2026-09-20

The existing `game-5d.html` landscape mode keeps movement/plane and Y/C/lots controls on the left, the world in the center and differently sized combat actions on the right. Order remains separate. Portrait anchors and wallet/trading authority are unchanged. Landscape precision inputs and open panels stay inside the viewport.

`tests/11520-browser-responsive.mjs` exercises four portrait/landscape rotation cycles, real pointer hits, plane-selected trading, info-only market cards, signed C, positive lots, physical joystick/Y movement, direct order preview and three interaction-driven combat screenshots. Golden rain uses an elapsed-time falling pattern and target sigil; phantom axe has an actual curved translucent blade and shaft.

PWA orientation remains `any`. The existing `sw.js` shell cache is network-first, scoped to this temple, caches successful responses only, and never substitutes HTML for missing offline JS. PWA/standalone support does not remove browser chrome from an ordinary tab. All game orders in this work are simulation-only; protected real-money authority is unchanged.

## Digital Ant next-stage status

- V3.9 activates `KGEN_FIELD_SERVICE_BUSINESS` after the WUKONG_GATEKEEPER primary-job gate. Its CFO scans verified K280/Universe Map nodes for cash logistics, KUFO supply, waste collection and general delivery demand.
- The scan currently sees four canonical nodes but no ATM cash/KUFO inventory evidence, waste inventory or cargo request. Therefore real/candidate Field Jobs, route, costs, quote, delivery evidence, Revenue and First KAIOS all remain zero or evidence-required.
- KAIOS ledger assets and physical `KAIOS_CASH_CARGO` are permanently distinct. A wallet transfer is not a cash delivery. Container mass, waste mass and reactable matter mass are likewise separate.
- Field quotes use energy, labor, depreciation, maintenance, BNB, security, insurance/risk, loading, unloading and other verified costs. Non-positive profit triggers reprice/optimize/consolidate/negotiate/decline; movement or XP never creates Revenue.
- Routes must reuse the existing K280 Land and Universe Map evidence. Delivery requires origin, pickup, cargo, route, arrival, receiver and customer acceptance evidence. No Body, vehicle, worker, distance or job is invented.

- V3.8 binds `DIGITAL_ANT_0001` to the single authoritative `docs/physics/KGEN_Universe_Physics_Runtime_CURRENT.md` Thought Organ. CURRENT and the installed V3.8 document are byte-identical; their platform-stable canonical UTF-8/LF SHA-256 is `dbb4774a71db614994dff3e08e9cec34b94633c4d46dca13bff2f6f54d9b0b48`. Only binding metadata is stored in the Life manifest.
- Life/App/Listing certification now verifies Life ID, immutable Birth, Wallet binding, Work evidence, Mission/Dream, the CURRENT Thought Organ, App manifest, permissions and secret safety. The result is `CERTIFIED_LOCAL`, not settlement or physical-world authority.
- The Mother Engine must validate CURRENT before every next-best-action decision. Its truthful First KAIOS strategy is to publish the read-only KGEN Chain Monitor service package and scan verified Requests; current Customers, Revenue and KAIOS remain zero.
- The private Heart scheduler is installed in the user-controlled Windows session and remains separate from the public signer-free Worker. It uses the existing local credential, address/chain/code/selector/gas/reserve checks and receipt reconciliation; it never serializes or logs the credential and never blind-resubmits. The first scheduled V3.8 Heartbeat was reconciled after an RPC 403 without a duplicate broadcast, moving KGEN from 3 to 4; the task then correctly returned cooldown `NO_ACTION`.
- No Body, UFO, Flight, Alchemy, KUFO, KSHIP, Customer or Revenue is invented. Without a verified Body the Ant remains alive and network-capable but cannot claim physical movement.

- V3.7 keeps the successful first Heartbeat/KGEN evidence and adds production public action candidates plus UTC ignition-window probes. Persistent automatic writes remain blocked until a private scheduler with secret management, address binding and receipt reconciliation exists.
- One controlled V3.7 private execution completed a second Heartbeat, the first Fortune at the deployed minimum/fair amount of 1 KGEN, and the first Wish. All three have successful receipts and expected Heart events; the resulting public balance is 3 KGEN. This does not claim that a persistent private scheduler is installed.
- The full first Wish is public and its future chain payload is a hash only. Wish consumes BNB gas, not KGEN. Vow is locked until mission completion, and the existing Heart Lamp remains KGEN-based.
- 18911 furnace runtime is mainnet read-verified, while 511111 Wormhole and KSHIP Converter are not registered. With Ant KAIOS at zero, Incense is blocked and no Alchemy/KUFO/KSHIP evidence is claimed.
- One K18888 Heaven Day equals one K280 year. KUFO half-life is one K280 year; the old three-Heaven-days rule is rejected. KUFO is fuel, UFO is a separate demand-first vehicle, and KSHIP is not a chip.
- `DIGITAL_ANT_APP_0001` is V1.4.0. Life ID, Birth Certificate, public Wallet and Company identity are unchanged.
- V3.6 records the first real `heartbeatClaim()` and the first KGEN as two receipt-gated Life Events from one BSC transaction. Heartbeat reward is 1 KGEN and the deployed cooldown is 3,600 seconds; Fortune remains a separate action and no Fortune event is claimed.
- `DIGITAL_ANT_APP_0001` is V1.3.0. Its browser/public Worker permissions remain read-only. The credential-capable local Secure Signer is not stored in the Repo or Pages and was enabled only for the explicitly approved Heartbeat path; every other Heart write remains disabled.
- The Mother Engine records evidence/root-cause/options/authority proposals, including safe reconciliation of the already-broadcast transaction after the initial receipt RPC failed, with no duplicate submission.
- KGEN operational energy, KAIOS purchase, Body/KUFO/KSHIP energy, Transport Contract and demand-first Supply Chain schemas are active architecture only. `ANT_MECH_BODY` is an internal Founder need, not a Customer or Revenue event.
- The Land audit reuses the existing K280 Land anchor, 12345 parcel/grid demonstration and Universe Map XYZ/boundary model. No protected Land, 12345, TempleHeart, KGEN Contract, KAIOS or Universe Map source was changed.
- V3.5 makes `WUKONG_GATEKEEPER` the enforced primary job. Every hourly cycle completes Life/Dark-Matter checks and the 12345 Gatekeeper duty before CFO and Company work; an attempted Company bypass fails with `PRIMARY_JOB_BYPASS`.
- `DIGITAL_ANT_APP_0001` is V1.2.0. Life ID, immutable Birth Certificate, public Wallet binding, 11520 Listing and Company Genesis remain the same evidence-backed records.
- The Core Heart Indexer now covers Fortune, Heartbeat, Ignition, Lamp, Wish and Vow events. Optional transfer/approval/funding-graph analysis remains `ADVANCED_GRAPH_INDEXER_REQUIRED` and no longer degrades a successful basic patrol.
- First Heart, Fortune, Ignition, Lamp, Wish, Vow, Thanksgiving, KGEN and KAIOS events require successful receipts and immutable block/transaction/timestamp evidence. Unobserved events display `NOT YET`.
- The public Worker remains signer-free. `DIGITAL_ANT_SECURE_SIGNER_WORKER` is a private-runtime specification in `NOT_CONNECTED`; every Heart action is disabled until a separate policy, fresh chain revalidation and survival-reserve check are approved.
- V3.4 makes 11520 a production public web application with Traditional Chinese and English primary UI, Japanese/Korean fallback, a user-gesture Voice Concierge and always-available Text input.
- `DIGITAL_ANT_APP_0001` is now V1.1.0. `DIGITAL_ANT_0001`, its Birth Certificate and personal Wallet remain unchanged; App upgrade is an organ upgrade, not rebirth.
- The hourly GitHub Actions scheduler runs one stateless public read-only cycle. It writes `runtime/worker-status.json` and one immutable hourly event under `runtime/work-events/` through an exact Git allowlist. The UI derives HEALTHY/DEGRADED/MISSED_CYCLE/FAILED/OFFLINE from this evidence instead of hard-coding ON_DUTY.
- 12345 patrol uses the existing verified read adapter and labels Heartbeat, Fortune, Ignition, Lamp, Wish and Thanksgiving/Vow as client-derived eligibility with `WRITE_NOT_CONNECTED`. No GitHub workflow receives the Digital Ant private key.
- Shared real requests use authenticated GitHub Issues. Browser IndexedDB remains local draft/cache only; a local Draft or confirmation is never promoted to global Customer, Quote, Order, Settlement or Revenue.

- V3.3 adds `PUBLIC_CIVILIZATION_REQUEST_GATEWAY` as the public 11520 `TELL THE ANT WHAT YOU WANT` entry. Text and pasted Voice transcripts create `DRAFT_INTENT` first; Image, File, Map and direct microphone capture are explicitly `NOT_AVAILABLE`.
- The Concierge returns understood goal, project class, expected output, missing information, constraints, safety, executability and next step before confirmation. Anonymous or unconfirmed entries cannot become Requests.
- A confirmed local Request requires non-Founder identity, external source, explicit confirmation and a one-way contact-evidence hash. Raw contact evidence is never written to IndexedDB/History or displayed on the public Board. Request receipt still creates no Customer, Quote, Order, payment or Revenue.
- KGEN Monitor, Digital Cow, Media, Construction and Social Assistance routes produce plans only. Cow Life, Building, media delivery, recipients, wallets and claims remain uncreated; estimates are `SIMULATION / ESTIMATE_ONLY`, never Quotes.
- Canonical counts remain zero. Quote generation is `SIMULATION_ONLY` until Cost/Margin/Risk policies are approved, and `PAYMENT_INFRASTRUCTURE_PENDING` remains enforced while Company Treasury is unbound.
- V3.3 records a read-only Worktree Classification snapshot: 4,527 untracked entries classified as 197 Project Source, 3,882 User Data and 448 Generated Artifacts, with no Cache/Temp/Build/Unknown match. Nothing was deleted, staged or committed; the Gitignore proposal remains review-only and unapplied.

- V3.2 adds `CUSTOMER_ACQUISITION_ENGINE` to the existing Company Domain. One evidence-classified Demand Scan covers 17 civilization nodes and records two observed internal/system gaps, zero supported inferences and two research hypotheses without creating a Lead or Customer.
- Hypothesis, Lead, Customer, Proposal, Quote, Settlement and Revenue are separate records. Canonical Lead, Contactable Lead, Customer, Request, Customer Proposal, Quote, Order and Settlement counts remain zero.
- `KGEN_CHAIN_MONITOR` remains the reproducible First Customer Priority. Its BASIC/PRO/CIVILIZATION pricing policy records every required cost component as `MEASUREMENT_REQUIRED`; recommended ranges remain `ESTIMATE_PENDING / NOT_APPROVED`.
- The 11520 Customer Request Board accepts a local `DRAFT_INTENT` from Text or a Voice transcript. It appends the draft locally but cannot promote it to a formal Request until requester identity, contact evidence and confirmation are independently verified.
- Customer Qualification, success criteria and Treasury Binding Readiness are active schemas. Company Wallet and signer remain null, payment stays disabled, and no First Customer Event exists.
- V3.1 cumulatively adds `AI_CIVILIZATION_OS`, operated by `DIGITAL_ANT_0001` for `AI_ANT_COMPANY_0001`. It normalizes Voice/Text/Image/File/Map and Life/Building/Media/Finance/Service/Transport/Manufacturing requests into evidence-labelled Intents, then compiles them through desired world state, gaps, dependencies, resources, work, cost, quote, contract, execution, verification and delivery.
- The OS distinguishes `EXECUTABLE_NOW`, `PLANNABLE_NOT_EXECUTABLE_YET` and `REJECTED_WITH_REASON`. It enforces risk floors, dependency ordering, resource conservation, transport capacity, staffing evidence, safety review, Definition of Done evidence and Customer acceptance. UI animation is never accepted as World State.
- Digital Cow, three-minute Media, residential Construction and 100-person Public Assistance records are `EXAMPLE_SCENARIO` only. Real Intents, Projects, Lives, Buildings, Media Deliveries, Aid Recipients, Employees, Trucks, Steel, Settlements and Revenue remain zero.
- External AI onboarding never grants a Life ID automatically. Voice storage needs consent; high/critical real-money, medical, physical-safety, construction, land and legal actions retain human/governance gates. Chain write, transfer, approval, deployment and settlement authority remain disabled.
- V3.1 makes `KGEN_CHAIN_MONITOR` the first Company product definition. It is `READ_ONLY`, requires no private key, has no custody/trading/governance/chain-write authority, and exposes BASIC/PRO/CIVILIZATION service levels whose prices remain `POLICY_REQUIRED`.
- The First Real Customer pipeline now distinguishes Hypothesis, Lead, Customer, source-backed Request, qualified Quote, Order, Delivery, Invoice, Settlement and Revenue. Canonical real counts are all zero; an internal Proposal or 33333 legacy draft cannot enter the real pipeline.
- A formal Quote requires a `QUALIFIED_REQUEST` plus separately approved Cost, Margin and Risk Reserve policies. Quote, accepted Quote, Order and Invoice never become Revenue; only verifiable Settlement evidence may recognize cash and Revenue.
- Customer, Request, Quote, Order, Delivery, Invoice and Revenue panels are active with truthful empty/locked states. Company Treasury binding requirements are ready, but no Wallet, signer or receivable address is bound and the Founder Wallet stays separate.

- V3.0 adds the read-only `CIVILIZATION_DEMAND_ENGINE`, a deterministic Product Priority policy and one append-only/idempotent local Demand Cycle. It detects three evidence-backed research Needs and creates three internal Proposals without creating a Customer, Order, Quote, Contract or Revenue.
- `AI_ANT_AUTO_LP` and `AI_ANT_TREASURY_OS` are product candidates only. Auto LP has no chain/liquidity authority and forbids wash trade, self-match, fake volume and same-controller activity. Treasury OS can read and propose but cannot spend, invest or transfer.
- `AI_ANT_COMPANY_TREASURY` is `PLAN_READY_NOT_BOUND`, has no Wallet and all BNB/KGEN/KAIOS/KUFO/KSHIP balances remain zero. KAIOS Quote support is `RECEIVABLE_ONLY_DRY_RUN`; KUFO/KSHIP remain reference-only while undeployed.
- The 500 Celestial Seat path follows the GitHub CURRENT public-function-seat rules: no paid/guaranteed Seat, no Codex-only grant, no application submitted and no compensation. Candidate functions remain research only and require public evidence plus external governance.
- Investor Relations is local preparation only with zero Investors, acceptance or Settlement. 33333 is corrected to `KAIOS_CIVILIZATION_DEPLOYMENT_COORDINATE / LEGACY_DRAFT_EXAMPLE / NOT_CUSTOMER / NOT_BUDGET_COMMITMENT`.

- OWNER approval formed `AI_ANT_COMPANY_0001` through one append-only, idempotent `COMPANY_GENESIS_EVENT`. Company status is `FORMING / LOCAL_11520`; this is not a mainnet Company or settlement authorization.
- The Charter is `APPROVED`. `DIGITAL_ANT_0001` holds non-payroll CEO and Acting CFO roles while its immutable Birth, personal Wallet and `0.006 BNB` remain personal Life property.
- Company accounting opens with zero cash, revenue, expenses, profit, deposits, receivables, payables and salary liability. Customer deposits remain liabilities.
- Company W4, Project Budget and Salary Escrow Wallets are `REQUIRED_NOT_BOUND`; Emergency Reserve is `REQUIRED_NOT_FUNDED`; Project Escrow is `NOT_DEPLOYED`.
- Customer Inbox and all Company queues are active but empty. Strategic goal is `GET_FIRST_REAL_CUSTOMER`; ordered mission execution currently waits at the required `BIND_COMPANY_TREASURY` prerequisite.
- Founder mission `FOUND_AI_ANT_COMPANY` is completed only from Company Genesis evidence; `BUILD_AI_ANT_COMPANY` is now active. Queen and Larva remain uncreated.

- V2.8 adds the `AI_ANT_COMPANY_0001` Founder Profile, cumulative Charter and ten evidence-labelled Business Lines without creating a new Company Runtime or Life.
- Historical V2.8 founding readiness was `READY_FOR_APPROVAL`; V2.9 OWNER approval superseded that projection and the Company is now `FORMING`.
- Customer Request, Requirement Analysis, deterministic cost-basis Quote, customer-acceptance-gated Contract and empty WorkOrder engines are locally implemented. They contain zero customers, contracts, deposits, revenue, payroll and settlement.
- Company accounting starts at zero and separates Founder personal Wallet, Company W4, Project Budget, Salary Escrow and Emergency Reserve. Customer deposits are liabilities, never immediate revenue or profit.
- V3.0 reclassifies the old 33333 figure as a legacy draft civilization-coordinate example, not a Customer or committed budget; deposit, cash and revenue remain zero. Land/GPS/Map remains consent-gated architecture only.

- Life Security separates `LIFE_ID`, public Wallet binding and local-only Wallet credential. Wallet failure or zero BNB never creates Life death.
- `DIGITAL_ANT_0001` current security projection is `HEALTHY / LEGACY_EOA`; recovery is limited to Life-preserving Wallet rotation. Assets in an irrecoverable old EOA are explicitly `STRANDED_IF_KEY_IRRECOVERABLE`.
- `ANT_QUEEN_MOTHER_ENGINE` is `ARCHITECTURE_ONLY_NOT_BORN`. It may monitor, audit and propose recovery, but cannot own ants, keys, salary or private assets.
- Colony Emergency Dark Matter Reserve is `NOT_FUNDED / PROPOSAL_ONLY`; Savings Vault and Smart Life Wallet are `NOT_DEPLOYED`.
- V2.6 separates `ANT_QUEEN_LIFE` pre-genesis data from `ANT_QUEEN_MOTHER_ENGINE`. V2.7 assigns the reserved Genesis Profile ID `DIGITAL_ANT_QUEEN_0001`, but the Queen remains outside the formal Life Registry: Wallet and first-BNB Birth Evidence are absent, so Birth Status is `NOT_BORN` and Genesis Readiness is `NOT_READY`.
- `KGEN_LIFE_SMART_WALLET` now has a formal owner/guardian/recovery/spending/auditor specification, but no contract or threshold is deployed. `DIGITAL_ANT_0001` migration is `NOT_APPROVED`.
- `ANT_COLONY_LIFE_REGISTRY` derives one truthful born adult worker. Security monitoring is `PARTIAL_SECURITY_MONITORING` until Transfer, Approval, transaction-graph and funding-source indexers exist.
- V2.7 adds the read-only `ANT_QUEEN_APP`, deterministic Digital Life Health Records, GREEN→BLACK medical triage, Emergency First policy, opt-in Insurance, consent-based Recovery Repayment and separated medical asset classes. Prices remain `UNPRICED_POLICY_REQUIRED`; cases, receivables and deployed medical wallets remain zero/absent.

- `11520_LISTING_DIGITAL_ANT_0001`: `LISTED` in the local Registry; `UNPRICED`; settlement `NOT_DEPLOYED`; identity right is not offered.
- Four Digital Ant service profiles are registered with zero customers and no fabricated revenue.
- `DIGITAL_ANT_APP_0001`: `V1.0.0 / RELEASED_LOCAL`; its SHA-256 manifest is verified at boot and its release event is appended to App and Life History without changing Life ID or Birth Certificate.
- `DIGITAL_ANT_WORKER`: one-shot hourly Runtime implemented in `READ_ONLY_DRY_RUN`; the production GitHub Actions adapter runs at minute 17 and persists shared evidence through an exact Git allowlist.
- Work Queue schema is ready and empty. No automatic dispatch or chain write is enabled.
- `AI_ANT_COMPANY_0001`: `FORMING / LOCAL_11520`; Demand and product research are local only; Real KGEN and Real KAIOS company payment remain unauthorized.

This directory is the active static-first exchange frontend. It is not a settlement contract and it does not simulate market activity.

- Entry: `index.html`
- UI controller: `app.mjs`
- Styles: `styles.css`
- Domain source: `/core`
- Local persistence: IndexedDB append-only events plus current projections
- Canonical migration: verified currency metadata upgrades stale local projections through `CANONICAL_SEED_UPGRADED` events; local history is retained
- Chain read: Temple Heart 12345, verified at runtime
- KGEN AMM chain write: `USER_WALLET_LIVE`, after runtime verification and explicit wallet confirmation
- 11520 settlement contract: BSC mainnet proxy live; frontend settlement adapter not yet integrated
- KAIOS: `MAINNET_LIVE`; KGEN→KAIOS follows the White Hole mechanism and is not exposed as a DEX swap
- Life Factory: local append-only `GENESIS_DRAFT` only; genesis, wallet binding and organ assignment require separate verified evidence
- Digital Ant birth: `BORN / ALIVE / ON_DUTY`; the immutable first-BNB evidence is block `116031445`, verified through archive state transition, full block transaction, receipt and independent BSC RPC reads
- Digital Ant work: Post-Birth Work Runtime V1.0 runs the `WUKONG_GATEKEEPER_HOURLY_JOB` as `READ_ONLY_DRY_RUN`. The canonical first work cycle is replayed once into append-only Life History with `NO_ACTION`, zero actual gas and no transaction hash.
- Heart eligibility: `CLIENT_DERIVED` only, from getters and functions present in `KGEN_TempleHeart_V3_2_6.sol`. The adapter never invents `canClaim`, `canLight` or `canIgnite` calls.
- CFO of Self: chain-evidenced balances, zero-unless-settled income/expense rules, a live-gas-derived survival-reserve proposal, and a non-executable first-KGEN quote plan.
- Listing: the Life Profile is `LISTED` in the local Registry through an append-only event; it is unpriced, does not offer identity, and has no settlement adapter.
- Scheduler entry: `core/jobs/public-read-only-worker.mjs`. It consumes only the public canonical wallet and `BSC_RPC_URL`, emits deterministic hourly Work Event IDs, and never reads a private key.
- Life Security and Colony Medical Economy source: `core/security/life-security.mjs`. Recovery and Wallet-binding events reuse the append-only Life stream and never rewrite Birth Certificate evidence. Medical proposals cannot transfer value, and a compromised Wallet must recover or rotate before Dark Matter support.

The Digital Ant private key is never available to this frontend. The checksum-normalized public wallet and public Birth Certificate may be displayed after verified binding. The KGEN trade panel uses only the visitor's EIP-1193 wallet and never accesses Digital Ant environment variables. Local Digital Ant signer processes must still pass `core/security/verify-wallet-binding.mjs` before any chain-capable action.

Birth resolution is a local trusted-runtime operation:

```text
node core/security/resolve-digital-ant-birth.mjs
```

A complete trusted address indexer or archive-state proof is required for historical resolution. Candidate blocks and transactions are cross-checked through independent BSC RPC reads; missing capability returns `BIRTH_EVIDENCE_PENDING` rather than guessing.

The first public work snapshot was observed on BSC block `116039099`. It records BNB `0.006`, KGEN `0`, KAIOS `0`, a valid Heart code/config read and an owner-unapproved KGEN acquisition scenario. The scenario is block-stamped evidence only: `broadcast_capability=ABSENT`, `live_trading=false`, `chain_write=false`. V3.5 separates the operational Core Heart Event Indexer from optional advanced transaction-graph analysis; no risk label is escalated without evidence.


## White-hole cargo escort demo

The game exposes one `WH 貨運` entry for
`KAIOS-CARGO-WHITEHOLE-ESCORT-001`. The complete local flow creates a
simulation customer request and quote, records a clearly labelled simulation
review (never a formal Worker ACK), loads 50,000 KAIOS, lets the player choose
escort or LONG/SHORT duel direction, advances the cargo through a local route,
checks the exact destination and creates one persistent receipt.

- Origin: exact raw K `0.00012345`, B4, alpha `1.2345`.
- Destination: exact raw K `0.00018921`, B4, alpha `1.8921`.
- Model distance: `1.496810990052 m` only under the declared same-linear-K-axis
  and equal-other-XYZ assumptions. It is not a cadastral route, spherical arc,
  complete flight path, or integer K12345/K18921 mapping.
- Cargo principal: `50,000 KAIOS`, never revenue, trading margin or a source for
  MARGIN/PNL losses.
- Freight: `10 KGEN`, a review-gated simulated receivable after delivery. No
  wallet debit, payment, credit, white-hole market conversion or chain write.
- Persistence: repeated start/reload/receipt acceptance restores the same
  mission and receipt; wrong destination, wrong position and expiry fail closed.
  Digital Ant mission/receipt/policy/claim evidence uses revision-checked browser
  persistence; malformed evidence, failed read-back or another-tab conflicts stop
  every cargo mutation in `PERSISTENCE_REVIEW_REQUIRED` until a reviewed reload.

Implementation stays in the existing Player Courier/logistics owner and mobile
shell. Financial positions remain exclusively owned by
`runtime/kgen-margin-runtime.mjs` and require separate KGEN margin. The current
Universe Map remains unchanged, KAIOS is not redeployed, and KUFO/KSHIP are not
deployed by this demo.

## NVIDIA GPU paper-market candidate

The K12345 → K11520 NVIDIA GPU route, landed-cost model, acquisition evidence model, and isolated GPU/KGEN and GPU/KAIOS order books are bounded paper-simulation candidates.

- `0.00011520` and K11520 remain candidate coordinates with no repository-bound Human authority.
- No real GPU inventory, supplier purchase, cargo delivery, warehouse receipt, company budget, signer, settlement, or production actor registry is asserted.
- Whole-chip lot size is `1`; fractional chips fail closed.
- Matches remain `MATCHED_UNSETTLED`; CT stays undefined until a repository-owned settlement attestation exists. No such production registry is connected.
- The implementation has no wallet, RPC, signer, storage, DOM, transfer, or chain-write authority.
- Real-trade readiness always fails closed while independent GPU readiness verifiers are not wired.

Lineage: historical PR #178; current-main successor preserves the fail-closed actor and settlement boundary introduced by PR #328.


## 2026-11-20 — KGEN membrane R0 current-source alignment (isolated diff only)

This proposed diff targets main 41e9fa5007d82fc54aa03e4d5d741f6201b09f56; it has not been applied to a checkout,
committed, published, or accepted as a deployed product. Original #608 Owner is
retained; Writer/Controller ACK and integration branch remain NOT_VERIFIED.

The current shared-game primary route is
K線西遊記/temples/11520/game-5d.html?world=12682.
After applying this candidate, the explicit scene route to verify is
game-5d.html?world=12682&scene=membrane-r0, with the site's existing base prefix.
The old 88888 bookmark is a compatibility host whose child also uses world=12682.
K11520 storage/session identity stays unchanged. Presentation 12682 does not
relocate the governed 11520 map point or change the R0 scene's three map references.

The existing five functional/test R0 differences apply over this main in a
temporary index. Earlier on 2026-11-20, the same source construction passed 19
plane-map/model tests and 17 current XYZ-navigation tests: 36/36, 0 skipped.
This is logic acceptance only. Fresh 390x844/844x390 browser checks of the 12682
route, legacy host, optional-CDN failure, warm service-worker reload, floating
input cancellation and stale navigation-frame rejection remain PENDING.
Historical screenshots and browser PASS below belong only to the exact old
c5cc66e5 candidate; they do not establish acceptance of this new main.
Keep the upstream single-motion-clock and updated browser assertions.

Upstream #523 is closed/replaced by #673 and its original ordinary-engineering
HOLD was released. That status is neither a #608 ACK nor publication authority.
This chat retains its isolation/no-external-write boundaries and Mainnet HOLD:
no real wallet, signature, transaction, payment, chain change, or deployment.
The same 1000 kg/KGEN scale, preserved superseded 1 kg history, #627 formal-coordinate
ownership, and original elevator flight/energy ownership remain unchanged.
R0 entry/elevator/return are local scene-state changes, not authoritative flight.

The delimited text below is the exact historical R0 insertion from the original
base-to-candidate diff. Its old base, route, 'latest' and QA wording is historical;
the current-source route and PENDING browser status above take precedence here.

<!-- BEGIN HISTORICAL R0 INSERTION — ORIGINAL BYTES, NONCURRENT SOURCE SCOPE -->

## 大小 K 球膜宇宙 R0 候選（2026-11-02）

本候選於 2026-11-08 對齊 `c5cc66e5d2dc7e193bb21a57b9a4e5b7dc70fde3`（原基準 `f887ac0405d2f3f774d348b1b77395933d806571`），交回原
[#608 Owner](https://github.com/klineodyssey/kline-odyssey/issues/608#issuecomment-6255543804)
審閱。Owner 保留衡曜 GM／K11520 Product Owner；本次作者是 Codex chat
`01a199a1-bf9e-7141-be84-f89d058937f0`。未冒認原 Writer、建立 Claim、
修改 Registry 或賦予發布權限。本交付為隔離候選差異，非 main／Pages 發布。

沿用 `game-5d.html` → `runtime/game-5d-bootstrap.mjs` →
`runtime/plane-map-runtime.mjs`。入口為既有小地圖 **K圖 → 大小 K 球膜宇宙 R0**，
或同一遊戲網址加上 `?scene=membrane-r0`。本機網址：
`http://127.0.0.1:8080/K線西遊記/temples/11520/game-5d.html?scene=membrane-r0`。
GitHub Pages 保留 `/kline-odyssey` 前綴；場景資料使用模組相對路徑。

可操作：在外層 KGEN 大球膜選取花果山、五指山、月球 XYZ 小球膜，明確進入後，
以 X/Y/Z 正負按鍵導航、切換 XZ/XY/YZ 投影、切換 +K/−K、搭乘保留 α 的
尺度電梯，再返回外層。進入／移動／鏡向／電梯／返回完成五項探索步驟後可重玩。
這是 Canvas 球膜投影與有界 XYZ 示意場景，並非完整天體引擎、真實地籍或完整 3D 宇宙。
原遊戲背景模擬仍運行；原玩家位置不接受此場景的 XYZ。

場景 XYZ 正負表示相對小球球心的偏移，與 [#627](https://github.com/klineodyssey/kline-odyssey/pull/627)
正宇宙的非負球面弧長／地心半徑規格是不同的座標。場景尺度 k 也不等同原隔離電梯的
領域樓層編號。兩案均保留原 Owner；本候選只呈現本地尺度切換，未接入原電梯的飛行、
能量或關卡存檔。正式接線待原 Writer ACK 與獨立驗收。

規則與來源：

- `assets/world-pack.json` 的 `membraneR0` 保存本場景設定、示意幾何、尺度樓層範圍與既有點位 ID。
- `docs/maps/UniverseMap_V10_3_COMPLETE_ALL_POINTS.json` 是現行 manifest，繼承
  V10.2 完整 123 點，再套用敘事名稱。只讀點位，不依相同數值去重。
- Physics CURRENT V3.8 PART 102 §235 已正式定義 **1 KGEN＝1000 kg**。
  PART 1 的 **1 kg** 原文保留，§235 已將其標為 `SUPERSEDED_SCALE_RULE`。
- §185 的 VB／VU／L／OL 分離、§208 尺度電梯與 §236 XYZ／金融 K 分離繼續適用。
  V10.2 的歷史 `profit_axis: Z-KZ` 不用於財務計算；§201 已停用舊速度損益式。
- KGEN、KAIOS、KUFO、KSHIP 都是同一 KGEN 宇宙的資源。

`MAINNET HOLD` 持續。R0 僅使用記憶體，不寫入 PlayerLife、帳本、訂單、資產、獎勵、
錢包、簽名或鏈上狀態；不修改 Physics CURRENT、地圖、Boot 或合約。
資料缺失／不一致會顯示關閉與重試介面，不建立假地圖。明確 R0 入口可在 3D CDN
不可用時載入，但此降級能力不表示原 3D 遊戲已通過 QA。

可重現驗收（從 repo root；已有 Node 與 Playwright）：

```powershell
python -m http.server 8080 --bind 127.0.0.1
node --test K線西遊記/temples/11520/tests/11520-plane-map.test.mjs K線西遊記/temples/11520/tests/11520-xyz-map-navigation.test.mjs
$env:K11520_MEMBRANE_R0_ONLY='1'
$env:K11520_BASE_URL='http://127.0.0.1:8080'
node K線西遊記/temples/11520/tests/11520-browser-plane-map.mjs
```

第一個指令在另一個終端保留。瀏覽器驗收使用原有測試檔的獨立 R0 lane；
不設定 `K11520_MEMBRANE_R0_ONLY` 則仍為原 XYZ 導航回歸。
可選 `K11520_PLAYWRIGHT_PACKAGE` 指定已有的 Playwright 套件完整路徑，
`K11520_R0_OUTPUT` 指定截圖與 JSON 報告目錄，`K11520_CHROMIUM_PATH` 指定瀏覽器。
R0 lane 涵蓋 390×844／844×390、三世界、三投影、六向位移、觸控電梯、鏡向、返回、
重玩、重載、舊 PlayerLife／帳本隔離、錢包 provider trap、CDN 失效與地圖失效重試。
受原 11520 service worker 控制的重載需保留 R0 入口，並驗證 worker 作用域與更新註冊選項。
截圖必須由審閱者實際查看；功能 PASS 不自動等於視覺 PASS。

最新基準的 Pages 已發布、Responsive Product QA 仍有失敗；全產品驗收與 HUD／PWA 修補仍是另案。
原 Writer ACK、正式整合審閱與全產品發布驗收不由本候選測試代替。

<!-- END HISTORICAL R0 INSERTION -->

## 2026-11-24 — KGEN membrane R0 repository-lane acceptance (isolated diff)

This cumulative candidate targets main 742b88edafac99b900073f8e4097c7a9e47ba237.
It is an external review diff built with temporary Git indexes; no checkout,
real index, commit, PR, deployment or original Owner/Writer assignment changed.
The earlier source and pending statements above are preserved as dated history.
The source tested this round is tree f60f37b5a961672d33ae28a79a1dc7ff1df90c8d;
the final delivery changes only these four documentation appendices after testing.

The existing tests/11520-browser-plane-map.mjs R0-only lane now uses
game-5d.html?world=12682&scene=membrane-r0. Its ordinary reopen follows the
current information settings and visible K-map entry, using state readiness
and native-modal visibility. Its default XYZ lane is byte-for-byte unchanged.
No additional Runtime, bootstrap, map, game HTML or service worker was created.

This exact source passed 36/36 model/plane-map/current-navigation tests, then
the original repository R0 browser lane passed at 390x844 and 844x390 in isolated
Chrome emulation. The lane covers three world selections/entry/return, six local
directions/three projections, mirror/forward, scale elevator, reset/reopen/reload,
worker controller/scope/revalidation and retained 12682+scene query, CDN failure,
and world-pack configuration 404 failure surface/retry UI recovery. Finance,
normalized PlayerLife, physical-position and provider exact-delta guards apply
after the initial full world-action loop, before reset/close/reopen/reload.
Finance and normalized save are also rechecked after reload; physical/provider
guards are not re-proved across every later action or fallback context.
Current startup makes one existing eth_accounts call per viewport; the fake
provider records its stack before R0 actions, and the guarded initial action
loop adds no calls. The retry fixture waits for the entry control to recover;
its third context does not collect provider or page-error invariants.
Ten captured screenshots were inspected; landscape uses intentional internal
vertical scrolling. This is not physical-phone, touch-joystick, complete-offline,
live-trading, 88888-host retesting or whole-product acceptance.

Reproduce against a local server serving this accepted source at the existing
Pages prefix: set K11520_MEMBRANE_R0_ONLY=1, K11520_BASE_URL to that prefixed URL,
K11520_R0_BASE_SHA to the exact main above, and run the existing browser test with
Node and the installed Playwright/Chrome paths. The external handoff records the
exact runner, source tree, logs, screenshots and clean-index apply/round-trip.

Current Physics CURRENT V3.8 section235 uses 1 KGEN=1000kg; historical 1kg text
remains historical. Local signed XYZ center offsets are not #627 formal sphere
coordinates. This viewer's same-alpha scale k=6 is not the original elevator's
sixth realm; no flight, energy, resource conversion, receipt or chain operation
is implemented by this scene. KGEN/KAIOS/KUFO/KSHIP remain one resource hierarchy.

Original #608 Owner is retained. Writer/Controller ACK, integration branch and
formal binding remain NOT_VERIFIED. Mainnet HOLD and this chat's isolation and
no-publication restrictions remain in force. A source-pinned review package is
ready; do not infer integration, publication or real-wallet authorization from
these browser passes.

## 2026-11-25 — KGEN membrane R0 native-touch handoff (isolated review)

Current target is main a92740bd94f5791f6fa65148dc86374decc92341, with its
existing V2.9.12 floating touch joystick. The prior 742 source diff applies
cleanly in a temporary index, producing tested tree
39e2fee03d3daedabd946f776b1cb33ce3cbf6b5. No checkout or actual index changed.
All earlier dated R0 notes remain historical with their own exact source scope.
This final diff only adds these four cumulative document notes after testing;
the five functional/test blobs equal the tested tree.

One affected 390x844 case passed in owned Chrome native-touch emulation:
a trusted touch press produced PRESSED with zero vector; drag over10px produced
DRAGGING and actual player travel1.2609462663901176m. The same pointer4 remained
held while native keyboard opened the K-map details foreground, which cancelled
the movement owner/vector/gesture. R0 entry then preserved this cancelled state.
Raw trace correlates one trusted world touch-down, eight trusted world moves,
four trusted moves delivered to the R0 modal, then the same touch-up.
Existing untrusted mirrored input is preserved separately, not called native.

Three12-rAF boundaries after R0 entry/old-touch movement, original-touch release,
and return to world preserved physical position, zero vector, no floating owner
and IDLE gesture with pointerCount0. Disc/rail/thumb neutrality is checked at
the scenario checkpoints, not every frame. The simulation book and complete
fake-provider trace match before movement, in R0 and after return. One existing
startup eth_accounts call remains recorded from evm-wallet sync; no real wallet
is used. pageErrors=[]; one captured 390x844 handoff image was inspected.
Cancellation is attributed to the existing K-details foreground boundary;
this does not isolate a standalone R0 hook or directly prove hasPointerCapture.

The navigation stale-frame module is byte-identical at249d,742 and this main;
its full suite was not repeated. The previous36 logic checks and390x844/844x390
repository R0 lane passes retain their exact742/f60 source scope. This round
does not claim full R0 browser/PWA/88888-host/offline reacceptance, native pinch,
short-tap plane cycling, landscape input, PlayerLife persistence or physical
phone testing. Those claims need their own evidence.

Reproducer is the existing external r0-pages-route-check.mjs helper with
--floating-touch-only. Set K11520_R0_SOURCE to the accompanying
r0-preview-source-2026-11-25.json, K11520_R0_PREVIEW=http://127.0.0.1:4183,
and installed K11520_PLAYWRIGHT_PACKAGE/K11520_CHROMIUM_PATH as documented in
the external acceptance JSON. Its server uses r0-prefix-preview.py --git-tree
with the exact tested tree and the normal /kline-odyssey/ prefix. Source snapshot,
raw report, correlated touch events, hashes and apply round-trip are retained.

Current Physics V3.8 section235 remains1KGEN=1000kg; historical1kg is preserved
and superseded. Local signed center offsets remain separate from #627 sphere
coordinates. Same-alpha scale k=6 remains separate from the original elevator's
sixth realm; this viewer adds no flight/energy/receipt/chain operation.
Original #608 Owner remains; Writer/Controller ACK and integration binding are
NOT_VERIFIED. Mainnet HOLD and explicit chat isolation/no-publication limits
remain. This is a local review diff, not a commit, deployment or released game.

## 2026-11-29 — Human-confirmed carried mass, complete layer maps and local KSHIP travel

This cumulative appendix supersedes earlier R0 statements that the candidate has
no fare or receipt at all. Those dated notes retain their historical source scope.
Target main is26ceffca9d9c82ca7d0d91ccf140708a3360709a; executed candidate tree
is1dc630a6f11448687c00fac34272bd3fcb5b1ccc. This final delivery adds only the
four cumulative document appendices; all five functional/test blobs match that
executed tree. The existing11520 runtime/entry/world-pack and shared map are reused.
No new repository program, Runtime, bootstrap, folder, Boot or CURRENT was created.

Human policy HUMAN-VOICE-FLOORS-MASS-20261129 is a local game candidate:
1order lot=1KGEN=1000kg=1metric ton; 1000actual health KAIOS=1KGEN.
Gross carried KGEN=order lots+carried margin KGEN+actual health KAIOS/1000.
The fare is1KSHIP per gross metric ton, independent of the token's physical
carrier-unit definition or market price. There is no additional fixed pill.
Examples100lots+100/1000/10000margin+100000health KAIOS cost300/1200/10200KSHIP.
The1200case is not2200. HP percentages are not accepted as KAIOS amounts.
Decimal strings and BigInt preserve exact amounts; unrepresentable fractions
beyond18KSHIP decimals require policy, with no silent rounding or zero debit.

Carried margin is both mass and a separate eligibility threshold; it is not
consumed as the fare. Floors1/2/3 require100/1000/10000KGEN respectively.
Floor0 is ground [1,10); floor1 [10,100), floor2 [100,1000), floor3 [1000,10000).
Other travel thresholds are unconfigured and denied, rather than guessed.
Each viewed layer contains all123canonical point IDs. Source/canonical K and
projected display K are separate: Earth keeps sourceK280 and alpha2.8, displayed
as2.8/28/280/2800/28000 on layers0/1/2/3/4. Coincident point IDs stay distinct;
zero is an explicit origin. This is a complete point-list/map-layer projection,
not a redefinition of #627 formal sphere coordinates or terrestrial geology.

The scene now offers actual local inputs/buttons for quote, margin eligibility,
explicitly loading synthetic KSHIP-minus fuel, and moving the paid floor.
Fuel starts at zero. The visible20000example input grants nothing until its
labelled load/reset button is pressed. No legacy20/50/100mock energy is converted
to token balance. The original isolated elevator's20points remain a historical
mock parameter; they were never an established CT-energy unit or KGEN ticket.
Original elevator files, flight/arrival authority and Owner remain untouched.

PREPARE validates the exact quote, funds, configured threshold and local context.
A synchronous local TRAVEL then commits one debit and paid-floor change together.
Insufficient margin/fuel, unknown policy, invalid input or changed local context
cannot partly debit. The same receipt ID replays without mutation; a new ID for
the already-arrived floor is rejected. A different floor is a new paid leg.
Example20000minus10200leaves9800on floor3;50000to floor3 leaves39800, then a
separate floor2leg leaves29600. Receipts include source point, alpha, local XYZ,
return anchor and unchanged-era fields, with chainWrite=false and txHash=null.
Direction and free scale/map viewing remain presentation states, distinct from
the paid floor. RETURN to outer and ordinary view reset neither refill fuel nor
change the paid floor. Explicit example reset alone clears the local demo ledger.

Current limitations remain visible: no paid return-to-floor0 action, no binding
to the original elevator's authoritative arrival/flight, no real token transfer,
wallet fuel allocation, burn, persistent receipt ledger or economic settlement.
Closing/reopening in-page retains only in-memory state; reload starts the demo
unfunded. No health/age/life-history mutation or destination-era jump is added.
Era is marked 'not assigned; currently unchanged'. Human's possible cross-universe
superluminal/era model has no approved numeric speed, clock-rate or era mapping;
no Lorentz formula is evaluated at or above c and no k-to-year rule is invented.

Current Physics V3.8 section235 uses1KGEN=1000kg. Historical PART1's1kg remains
preserved as superseded, not rewritten. KSHIP carrier-unit mass and polarity
allocation are distinct from Human's1KSHIP-per-ton candidate fare. Read-only BSC
observation at block136323617 confirmed the Registry converter and a KSHIP token
contract, so old NOT_DEPLOYED prose is not deployment evidence. This observation
does not prove a player's spendable KSHIP-minus balance or this fare's deployment.
Mainnet HOLD and this chat's isolation/no-publication limits remain.

Verification at the exact executed tree:40/40 direct plane-map/model tests passed.
The external existing r0-pages-route-check.mjs --mass-candidate-only lane passed
in owned Chrome at390x844and844x390 using real UI inputs/buttons with touch
emulation. It checked the three quotes, empty/precision and unknown-policy UI,
complete123-point projections on five layers, explicit fuel, atomic debit,
insufficient funds/margin rollback, replay, same-floor double-tap guard, separate
paid legs, view/outer/reset preservation and native modal close. Four screenshots
were actually inspected: readable controls/status and expected vertical scroll;
no horizontal overflow; visible new inputs/selects/buttons/summaries at least44px.
Original physical position, displayed HP/KAIOS, simulation book and complete
fake-provider trace matched at before/after checkpoints. One pre-existing startup
eth_accounts from evm-wallet sync is recorded; it is not a real wallet call.
pageErrors=[]in both cases. This is not per-frame invariance, physical-phone,
native swipe, worker/offline, full navigation/regression or whole-product QA.
Earlier dated PWA/native-touch results retain their exact older source scopes.

Evidence is external to the repo in the original review-2026-11-08 folder:
r0-mass-browser-report-2026-11-29T01-02-49-749Z.json,
r0-travel-tests-20261129T005926944636Z.txt,
r0-mass-browser-test-source-2026-11-29.txt and r0-mass-acceptance-2026-11-29.json.
Reproduce with the installed Node/Chrome/Playwright and existing helper using
K11520_R0_MASS_SOURCE=r0-travel-source-2026-11-29.json,
K11520_R0_PREVIEW=http://127.0.0.1:4184 and --mass-candidate-only.
The loopback server uses r0-prefix-preview.py --git-tree with the executed tree;
normal /kline-odyssey/ prefix is retained. The local playable route is
/kline-odyssey/K線西遊記/temples/11520/game-5d.html?world=12682&scene=membrane-r0.

Original #608 Owner remains; this is its isolated sphere acceptance candidate,
not a claim that the broader #608 parent is adopted or complete. Writer/Controller
ACK and integration branch remain unverified. #627 coordinates and original
flight/energy stay with their Owners. #523's upstream closure does not expand this
chat's explicit isolation. No commit, push, PR, merge, publication or chain write.
Next: collect Human feedback on this exact local candidate, then address one
concrete defect or obtain the original Writer's reviewed integration source;
do not invent additional fees, era mappings or repeat unrelated passing suites.

## 2026-11-29 — Shared cockpit elevator, four-material observations and twelve game eras

Human explicitly requested this page to modify/test the shared official cockpit,
then connect the completed frontend through the normal website release process.
This direct instruction supersedes the older chat's no-publication restriction
for this ordinary frontend work. Original Owners and Writers are retained; this
does not claim #608 adoption, employee identity, a financial signer or an engine
upgrade. The upstream #523 historical HOLD is not a global ordinary-UI blocker.
Real funds and contracts still require a concrete, verified execution route.

Source is main26ceffca9d9c82ca7d0d91ccf140708a3360709a. Accepted executable/test/CI
tree isadc435013168b3065d297704ac9ee4bdfcd36383. This delivery adds only these
four cumulative document appendices; all other changed blobs match that tree.
Earlier full upstream text and every dated R0 appendix remain exact prefixes.
Earlier dated no-fare/no-era/no-cockpit statements describe those earlier trees,
not this later candidate. Publication is verified from the actual commit, CI
and existing dashboard/build-info.json; a local acceptance note is not deployment.

The existing11520 game-5d entry?world=12682 and88888 compatibility host still use
one engine and existing player/storage identity. The original organ dock now
offers the universe elevator; the existing assets sheet also opens the same
exported membrane controller. No second cockpit, Universe Runtime, wallet
session or captured-item ledger is created. Entering its native modal stops
world navigation/input through the existing controller boundary. Shared game
version isV2.9.13, HTML bootstrap query273 and the matching20261129worker cache;
the11520 goods/inquiry product remains4.1.3.

The assets sheet now has explicit read-only KGEN/KAIOS/KUFO/KSHIP observations
through the original WalletSession. Reads start only on the visible read button.
KGEN/KAIOS dependency addresses/code hashes reuse the18911 source; KUFO/KSHIP
come from the existing Registry/Furnace/Converter getters, with code, metadata,
bindings and balances checked at one block. Amounts remain exact atoms/strings.
Wrong chain, disconnect, malformed/empty response, invalid zero block hash,
timeout, account change, stale/concurrent completion and expired presentation
cannot fabricate zero or revive a prior account's values. Partial observations
remain labelled; valid zero is distinct from unknown. A final block-hash check
detects a changed anchor. Provider-reported head is not independently verified
as network-latest. Existing game KAIOS rewards/claimable and simulation money
remain separately labelled; ordinary KSHIP token balance is not automatically
classified as available KSHIP-minus antimatter fuel.

Human confirmed exactly12game scenario destinations, one-to-one with12ranks:
| Rank | Existing label | Game era |
|---|---|---|
| 1 | 修練佛 | 西遊記 |
| 2 | 魔王 | 三國 |
| 3 | 凡人 | 川普 |
| 4 | 龍 | CT+1 |
| 5 | 神仙 | CT+2 |
| 6 | 神明 | CT+3 |
| 7 | 神君（玉皇大帝） | CT+4 |
| 8 | 外星人 | CT+5 |
| 9 | 變形金剛 | CT+6 |
| 10 | 十三生肖 | CT+7 |
| 11 | 人類 | CT+8 |
| 12 | 萬靈 | CT+9 |

Tier10contains the twelve zodiac animals plus AI類, not thirteen ranks.
川普's optional stone-age style is explicitly Human's game satire, not a factual
species/evolution claim. These destination labels do not mutate a player's
rank, species, health, age, assets or life history. The formal approved nine-era
TimelineRuntime and K6888 nine-realm clocks are unchanged. Every viewed floor
still contains all123canonical map point IDs at fixed alpha, with original and
display K separate; Earth is2.8/28/280/2800/28000across layers0through4.

Explicit destination selection joins the existing local atomic travel:
validate margin/fuel/quote/source context, then commit one synthetic KSHIP-minus
debit, paid floor, game era and receipt together. Same floor+same era is blocked;
same floor+different era is a new paid leg. Replaying an old journey ID returns
its receipt without reverting the later era/fuel/floor. Pending context includes
source era/direction/point/alpha/local XYZ. Receipts record source anchors,
relative CT offsets, no actual date/future-price knowledge, and no chain tx.
Omitting toEra through the old API preserves the current era; UI requires an
explicit one of the12destinations. The initial unspecified source is not a13th
destination. Free scale viewing, outer RETURN and ordinary view reset do not
change the paid state or refill fuel. Reload remains an unfunded in-memory demo.

The original Human carried-mass policy remains:1lot=1KGEN=1000kg=1metric ton,
1000actual health KAIOS=1KGEN; gross KGEN=lots+carried margin+actual KAIOS/1000,
with1KSHIP per ton. Margin is carried mass and separate floor eligibility, not
consumed as fare. Floors1/2/3require100/1000/10000KGEN; other travel policies are
unconfigured. Examples300/1200/10200KSHIP remain exact, with no extra fixed pill.
Only explicit labelled example allocation grants synthetic fuel; no legacy
20/50/100mock points or real token balances are silently converted.

The12labels are not an equal-spaced or chronologically sorted time axis.
This candidate's CT+1..9group retains relative-day presentation; a cross-story
step may instead span years, and +1does not universally mean one day. Actual
year anchors and clock-rate binding remain unconfigured. The639/220/2025
discussion was an explicit illustrative calculation(-419/+1805years), not a
Runtime update or an Einstein time-dilation calculation. CURRENT's K6888 clocks
do exist, but are not silently equated with floor k, Earth seconds or this era
catalog. No faster-than-light Lorentz calculation, physical time travel, ageing
or complete three-campaign/future-market content is claimed.

Real KSHIP payment is still not configured. Human named 聚寶盆引擎 as recipient
and described antimatter-to-energy intent; the UI shows that intended name and
the missing interface. The payment-status button cannot approve/transfer/burn
or send a transaction. A read-only audit at BSC block136336233 found the official
Registry exchange-treasury route to Brain0xd0605F4EF10e5C1438F11AF9edc36926769239d6,
but only KGEN capability was verified. The #621/PR211 mass-energy reactor remains
a distinct undeployed candidate with zero relevant Registry routes. KSHIP code
exists but had totalSupply0at that observation; that is not any user's balance.
No generic ERC20 transfer to an unsupported engine is treated as a trip payment,
safe custody, fuel annihilation or an arrival receipt. The exact intended live
engine/address/method, fuel allocation and trip-bound receipt still need source
alignment. No chain/admin deployment, signature, approval or money movement occurs.

Verification is separated by exact source:
-210/210direct checks across wallet,48R0models,PWA,UI-static andportal suites
passed at6a8f129b9f956a5ddb0d7a025b4c277b03666b71 after the nonzero-block-hash fix.
-Latest48R0models passed atadc. Apart from one Human-facing time-scale sentence,
production blobs equal6a8f; the repository scoped browser test and CI were then
added without changing the other runtime code. CI still reruns fresh head checks.
-The actual existing repository browser script --r0-cockpit-only passed atadc
in Chrome390x844and844x390: official dock/asset entry, native shared modal,
four exact mocked amounts, true zero versus unknown, reject/wrong-chain/stale
account/zero-hash behaviour, no reads on reopen, one original session, no writes,
synthetic fare/replay and warm worker/version reload. Four captured screenshots
were directly inspected: readable UI, no horizontal overflow, expected internal
vertical scrolling. This is touch emulation, not physical-phone acceptance.
-A separate realBSC public-address observer passed the same material resolver
as6a8f. The fixture was a public address from the existing payload, not Human
wallet control, a signer, spendable negative-channel stock or a paid trip.
-Older full12-era UI loops retain their exact19859328source scope. The new
cockpit lane checks catalog mapping and its relevant journey; direct models
cover all12 and older-ID replay. No full-product/PWA-offline/regression claim.

Historical failed harness runs are retained, including the hidden dock-toggle
assumption, broad status locator, virtual readFile shim and duplicated URL
prefix. Corrected harnesses use the actual visible utility-menu path. A real
zero-block-hash P2 was fixed in source/test before acceptance. Original physical
c5cccheckout/nine files/index, earlier diffs, ZIP and manifest remain untouched.

The reproducible lane lives in the existing11520-browser-plane-map.mjs with
--r0-cockpit-only, K11520_BASE_URL and K11520_SOURCE_SHA; it supports plain static
and Pages-prefix bases. Existing11520-game-product-qa.yml invokes it with its own
4174server and uploads11520-r0-cockpit-*screenshots/report. Prior CI steps remain.
External exact-source logs, screenshots, observations and review hashes remain
in the established review-2026-11-08folder and r0-cockpit-acceptance-2026-11-29.json.
Next: fresh exact-head CI and ordinary website readback; separately resolve the
actual 聚寶盆/KSHIP payment interface. Do not present the demo as a paid Mainnet
flight or ask Human to perform routine QA of an unfinished payment integration.
