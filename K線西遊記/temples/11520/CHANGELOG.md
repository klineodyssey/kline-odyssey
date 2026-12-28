## 2026-12-20 — PR701 deployment review and Handbook v1.0

- Continue the same Draft #701 and original manifest; add `K11520-PR701-DEPLOYMENT-REVIEW-20261220.1` under the existing continuation section. Official new Brain/Position/Trigger/adapter addresses and receipts remain null; no execution approval is granted.
- Capture six existing oracle candidates and public role code presence at canonical BSC56 block 140463212. Explicitly separate dated USD source observations from an approved settlement oracle. RedStone ETH age was 576 seconds; constant-round/source-unit/independence and adapter gates remain open.
- Make the role graph, immutable Trigger deployer-admin choice, governance envelope gap, gas/capital caps, original buttons and same-order receipt reconciliation reviewable. Reuse the prior 0.0025 BNB aggregate fee proposal; propose a 2M-gas trade/observation ceiling because an existing local fill used 1,242,122 gas. Neither cap is spend authorization.
- Correct the existing offline Mainnet package builder to enforce V1 maximum 1C; add positive bounded-capability and high-C rejection checks in its existing test mode. Keep all historical chain97 and contract stress fixtures intact. The builder still cannot encode a contract-governance sender and never signs or broadcasts.
- Consolidate current status/reproduction/links/blockers in the original `HANDOFF_CURRENT.md` as Handbook v1.0. Higgsfield native PNG/failed trial video and 3D, chess integration, Android and #701 each retain separate acceptance states; no parallel journal or public game deployment.
- Exact-source validation and this revision's CI links are recorded in Handbook v1.0; historical results below are not relabeled as current mainnet/Android acceptance.

## 2026-12-20 — PR524 authorized draft submission

- Preserve candidate K11520-PR524-BINDING-QUOTE-20261220.1 runtime code and prior local evidence.
- Human authorized independent branch / Draft PR / same-source CI only. No merge, deployment or funds.
- Append purpose/version/source-hash/null-address/receipt checklist to the existing Mainnet manifest;
  separate formal USD INDEX settlement from reference USDT and exclude legacy/bank/token/predicted deposit targets.
- Bind every Trading Readiness checkout to the PR head or workflow commit for explicit evidence provenance.
- Original DOT branch, production entry, old saves and Higgsfield/chess work remain outside this patch.

# 11520 Changelog

## 2026-12-20 · PR524 contract and quote binding continuation (local candidate)

- Task: `K11520-PR524-BINDING-QUOTE-20261220`; author: ChatGPT / 自然1 / `chatgpt-01`.
  Human direct request: handle #524 contract binding and quotations. This is bounded local engineering,
  not an atomic workforce claim, remote push, main merge, deployment or wallet-owner transaction approval.
- Base: `48c1a35f43838a543f74aaf06128d9985cbada8b`. Original PR524 head
  `a678437d435e2b7f58704e81782b1db542716692` and DOT branch remain preserved.
  The old PR is 347 commits behind this main; its custody protections already exist in main.
- `runtime/real-trading-market-binding.mjs` now separates the preserved USDT reference/save IDs
  from `BTC_USD_INDEX`, `ETH_USD_INDEX`, `BNB_USD_INDEX`. Contract indices remain 0/1/2.
  Strict metadata checks reject zero/colliding addresses and truthy flags; metadata never enables execution.
- `runtime/real-trading-feed-provenance.mjs` derives explicit USD units and reference identities from
  that same binding. Original six feed settings and production-disabled quorum policy are unchanged.
- `runtime/real-trading-order-intent.mjs` and `runtime/real-trading-preflight-ui.mjs` require/carry
  explicit settlement identity into unsigned create/close reviews. Generic unsigned intent requires
  explicit USD/source metadata. Pending and completed review text distinguish USD INDEX from USDT reference.
  Wallet identity/chain mismatch stays blocked. No reference-to-USD conversion is introduced.
- Existing `tests/11520-real-trading-market-binding.test.mjs`,
  `tests/11520-real-trading-feed-provenance.test.mjs`,
  `tests/11520-real-trading-order-intent.test.mjs`,
  `tests/11520-real-trading-preflight-ui.test.mjs` cover the changed boundaries.
  `tests/11520-kgen-margin-wallet-foundation.test.mjs` retains main's ledger/withdrawal/recovery tests
  and adds the original PR524 identity-only probe plus a missing-source-pin rejection case.
- `.github/workflows/11520-trading-readiness.yml` restores exact-head BSC56 read-only KGEN identity
  evidence; public BSC97 becomes manual opt-in, default false. All original local EVM jobs and browser
  runners are preserved. `docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json` cumulatively records the
  original direction and token source pin. Brain/Position/Trigger remain null; approval remains NOT_GRANTED.
- `tests/11520-browser-settlement.mjs` checks both open/close USD-versus-reference text and saves
  a close-review screenshot when run. This browser test was syntax-checked but NOT EXECUTED here.
  `tests/11520-ui-static.test.mjs` pins this exact order-intent body and its actual candidate metadata.
- Functional evidence: six focused Node suites, 230 PASS / 0 FAIL / 1 explicit public-RPC SKIP;
  one existing LAN test excluded after base and candidate both failed at unavailable networkInterfaces().
  Exact source-pin test 1/1 PASS; independent scoped source/functional checks 7/7 PASS.
  These numbers are local/synthetic evidence, not mainnet or Android acceptance.
- FUNCTIONAL_QA: PASS_WITH_RECORDED_ENVIRONMENT_EXCLUSIONS. VISUAL_QA: NOT_TESTED / NOT_COMPLETE.
  Android Chrome: NOT_TESTED. Public BSC56 identity RPC, live quote freshness, deployed trading contracts,
  Solidity/EVM suites and GitHub Actions were not run in this session. No signing or broadcasting occurred.
- Rollback: revert only this candidate's existing-file diff against the stated base. No save schema,
  simulation ledger, financial formula, public quote generator or historical BSC97 adapter was migrated.


## V2.9.12 · 手機浮動搖桿與公開版號

- 預設遊戲畫面的空白處按下即顯示圓盤。拖曳超過 10 CSS px 開始移動，放手或取消收合。
  420 ms 內輕點依 XZ → XY → YZ → XZ 切換，短暫顯示平面。已開啟的操作面板保留固定圓盤與既有鏡頭操作。
- 左上角只顯示載入的公開版號。工程識別保留在 `data-k11520-ui-revision`（`HUD-R2-PREF1`）、
  `data-k11520-layout-revision` 及官網既有 `KGEN-KAIOS/dashboard/build-info.json`（`main_commit`、`game_release_id`）。
- 安裝入口沿用 `./game-5d.html?source=pwa`。遊戲資源快取更新時保留原存檔，
  重新開啟時才載入新版。官方發佈紀錄可觸發更新提示，提示不改動當前版號。

## PR672 continuation evidence — 2026-11-17 / Codex /root

- Exact mainline source and original 12345 cockpit entry are now used by the
  old fixture checks. Local UI-static suite: 72/72 PASS; original 311 focused
  portal/exchange/public-feed tests PASS. Exact-head Exchange CI became green.
- Real-browser C failure evidence showed an unsolicited Market sheet blocking
  touch input (no C pointer events), not a proven detent calculation defect.
  HUD context no longer auto-opens that sheet. Explicit Market/card access and
  read-only KGEN reference remain available. Financial/settlement rules unchanged.
- Information collapse no longer suppresses unrelated original control owners.
  Fine active-pointer release commits; cancellation/Settings/obsolete inputs do
  not. These changes still require same-source native browser screenshots.
- Existing offline QA fails the exact public reference's first eth_chainId read
  locally with HTTP503; it never forwards RPC or fabricates a price. Every other
  RPC/write remains a failure. Native scanner keyboard input and HTTP503 clearing
  passed in desktop/mobile CI. This does not validate forecasting accuracy.
- Source is committed/pushed under explicit Human approval in PR #672. As of
  this record, browser release gates are pending/failing; merge and public Pages
  deployment are NOT claimed. Physical phone and real-money actions NOT_TESTED.

## 2026-11-17 PR672 explicit order visibility follow-up — Codex /root

Human requested continuation after the exact-head browser gate found invisible
order controls. The existing HUD visibility owner now leaves the original
order/close buttons available when the original parameter controls are open.
An explicit click discloses trade information and continues through the original
action owner; hidden controls still reject clicks. Existing disabled/inert flags,
preview/confirmation, wallet/eligibility, simulation and settlement logic remain
unchanged. Focused VM admission regression passed; browser QA pending. This is
not deployment, signer, payment or real-trading authority and is not a release PASS.

## 4.1.3 local candidate — 2026-11-17 / Digital Ant /root

- Human corrected accidental 11529 to 11520; no 11529 entry created.
- Market homepage/header/cache/VERSION/MANIFEST aligned at 4.1.3.
- Game public presentation moves to 12682 阿斗起飛, preserving old source and
  save identity; not a global coordinate/account migration.
- Human corrected lamp scope to eight-eye monster / CT+9, ninth future candle;
  old #630 CT+1 preserved as history. Inquiry text is not an Order/payment.
- Existing BSC56 AMM preserved; no new mainnet route unlocked.
- Node suites 303/303 PASS; Chrome market desktop/mobile functional and reviewed
  screenshots PASS. Game visual NOT_COMPLETE (world not rendered in smoke).
  Physical phone, live trade and goods delivery NOT_TESTED. Not published.

## Metadata

| Field | Value |
|---|---|
| VERSION | CURRENT |
| REVISION | 2026-10-07.BNB-LIQUIDATION-STATUS-CONSISTENCY |
| PRODUCT_CONTEXT | V2.9.5 |
| STATUS | ACTIVE |
| LAST_UPDATED | 2026-10-07 |
| UPDATED_BY | dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER / HUMAN_AUTHORIZED_2026_10_05 |
| REVIEWED_BY | dot / independent scoped technical source review / 2026-10-07; no registered Reviewer role or release approval |
| SOURCE_COMMIT | 35e2a331b05140a33e1b86e6918304e3e36ff039 |
| TASK_ID | K11520-BNB-LIQUIDATION-STATUS-20261007 |
| CHANGE_REASON | Record the reviewed liquidation-status source and its strict executable-byte provenance checkpoint. |
| ANCESTOR | K線西遊記/temples/11520/CHANGELOG.md @ 35e2a331b05140a33e1b86e6918304e3e36ff039 |
| SOURCE_OF_TRUTH | TRUE |

## 2026-10-07 — V2.9.5 liquidation-status provenance checkpoint

| Date | Version / Revision | Task ID | Actor | Reviewer | Files | Reason | Compatibility | Rollback |
|---|---|---|---|---|---|---|---|---|
| 2026-10-07 | V2.9.5 / 2026-10-07.BNB-LIQUIDATION-STATUS-CONSISTENCY | K11520-BNB-LIQUIDATION-STATUS-20261007 | dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER | dot / independent scoped technical source review / 2026-10-07; no registered Reviewer role or release approval | `.github/workflows/11520-responsive-qa.yml`; `K線西遊記/temples/11520/runtime/kgen-margin-runtime.mjs`; `tests/11520-kgen-margin-wallet-foundation.test.mjs`; `K線西遊記/temples/11520/tests/11520-ui-static.test.mjs`; `K線西遊記/temples/11520/CHANGELOG.md` | Align the exported risk flag with the existing exact lifecycle liquidation boundary, serialize the existing responsive QA jobs, and accurately record the intentional source and workflow changes. | No accounting, margin, capital, fees, price precision, oracle, units, speed caps, storage or receipt behavior changes. The workflow keeps the existing triggers, commands, permissions, artifact routes and failure visibility. | Reverting only this provenance checkpoint returns to 35e2a331b05140a33e1b86e6918304e3e36ff039 and restores its recorded failing hash check. Reverting the complete liquidation-status increment to f7f67950418ebbb6f7a5a309a32d529232fcb3b6 restores the prior inconsistent boolean; no data reset or migration is required by this boolean-only change. |

- Source parent: `35e2a331b05140a33e1b86e6918304e3e36ff039`; clean pre-fix main: `f7f67950418ebbb6f7a5a309a32d529232fcb3b6`.
- Reproduction: BNB/KZ SHORT, -0.001C, entry 600.0004, 1 lot and
  mark 1600.0004 returned `risk.liquidated=false` although the existing
  lifecycle correctly emitted LIQUIDATED with realized PnL -1. The reviewed
  change uses the lifecycle's existing exact price comparison, without an
  epsilon or any change to numeric PnL, remaining principal or receipts.
- Independent scoped technical source review passed for runtime SHA-256
  `3bd55973da2dbb920934a06a8c2bf463427b371b00560e5954f29df254a24160`
  and foundation test SHA-256
  `a3f74b92ec9f967121c789fc1b07409fd0832cc2cd34f24c23a5522637dbb1fc`.
  That review grants no canonical Reviewer authority or release approval.
  This successor provenance checkpoint still requires its own review and CI.
- Fresh deterministic checks covered the exact boundary and adjacent IEEE-754
  prices across BTC/ETH/BNB LONG/SHORT; the existing foundation fixture suite
  passed. Differential checks preserved all numeric fields in 1,152 risk
  outputs and all ledger/receipt fields in 1,152 lifecycle snapshots. Counts
  describe overlapping check matrices, not unique product tests.
- Exact-source [Game Product run 37655022698](https://github.com/klineodyssey/kline-odyssey/actions/runs/37655022698)
  checked out `35e2a331b05140a33e1b86e6918304e3e36ff039`. Its
  [product-qa job 112907825715](https://github.com/klineodyssey/kline-odyssey/actions/runs/37655022698/job/112907825715)
  passed 39 Player Life tests, then failed one of 204 product-group checks:
  the strict executable-byte provenance check still expected the old body hash.
  The later missing Playwright/screenshots/uploads followed that early failure.
  This record preserves that failure and makes no successor CI or visual claim.
- Old executable-body SHA-256:
  `4add666842ff5b418ae9be0147cc86b240c4ba48159c08413b64598c4ad892ed`.
  Current reviewed executable-body SHA-256:
  `cbbb60fead493a081252f92b222caa6951b8d0cf7dd6e24669f839dd40bc0341`.
  Pre-fix main full runtime SHA-256:
  `03063c4c323826fb3a74275884aac060c9267e7dc7b9db9750298f3ef2787631`.
- This checkpoint changes the existing runtime metadata, its one strict
  provenance record, this cumulative changelog and the existing responsive QA
  job ordering. The workflow keeps its triggers, commands, permissions,
  artifact routes and failure visibility while serializing the browser jobs.
  Other assets retain their existing expected hashes and metadata. No held
  BSC/backpack/persistence hunk, general product version change, live
  transaction, canonical role change or release approval is included.

### Previous checkpoint metadata (historical, preserved verbatim)

| Field | Value |
|---|---|
| VERSION | CURRENT |
| REVISION | 2026-10-06.MARKET-CARD-NODE-RETENTION |
| PRODUCT_CONTEXT | V2.9.5 |
| STATUS | ACTIVE |
| LAST_UPDATED | 2026-10-06 |
| UPDATED_BY | dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER / HUMAN_AUTHORIZED_2026_10_05 |
| REVIEWED_BY | dot / independent scoped metadata and provenance review / 2026-10-06; no registered Reviewer role or release approval |
| SOURCE_COMMIT | cf2ffb47c3e71e444935ef6151adc7f9d6208ca4 |
| TASK_ID | K11520-SIMULATION-TRADING-P0-20261006 |
| CHANGE_REASON | Record retained market-card presentation and preserve the measured HUD-stability gate. |
| ANCESTOR | K線西遊記/temples/11520/CHANGELOG.md @ cf2ffb47c3e71e444935ef6151adc7f9d6208ca4 |
| SOURCE_OF_TRUTH | TRUE |

## 2026-10-06 — V2.9.5 retained market-card presentation revision

| Date | Version / Revision | Task ID | Actor | Reviewer | Files | Reason | Compatibility | Rollback |
|---|---|---|---|---|---|---|---|---|
| 2026-10-06 | V2.9.5 / 2026-10-06.MARKET-CARD-NODE-RETENTION | K11520-SIMULATION-TRADING-P0-20261006 | dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER | dot / independent scoped metadata and provenance review / 2026-10-06; no registered Reviewer role or release approval | `K線西遊記/temples/11520/runtime/game-5d-main.mjs`; `K線西遊記/temples/11520/tests/11520-ui-static.test.mjs`; `K線西遊記/temples/11520/tests/11520-browser-responsive.mjs`; `K線西遊記/temples/11520/CHANGELOG.md` | Preserve the three canonical card nodes and existing normal-axis decorations across quote and simulation refreshes. | Same market selectors, leaf values, labels, aria state and click routing; financial/source algorithms and simulation storage are unchanged. | Revert this four-file increment to cf2ffb47c3e71e444935ef6151adc7f9d6208ca4 if required. It preserves the earlier toast-dismissal repair and simulation ledger support, but restores the measured missing-decoration interval. |

- Candidate `cf2ffb47c3e71e444935ef6151adc7f9d6208ca4` passed all six
  recorded toast-fade trajectories (zero visible rectangle drift, final opacity
  zero), but Responsive job `112381925094` failed landscape expanded cycle 1.
  Artifact `11428985611`, SHA-256
  `dd277860ec776e42fb055f13baca643eecc6f0a3421da343dafa5b2da7bae358`,
  records ten frames over 535.6 ms with card heights 81.890625 / 75.6875 and
  status top 144 / 138. Later settled screenshots do not erase that failure.
- Executing the actual render, simulation-tick and normal-presentation owners
  in a deterministic DOM fixture proved that an unchanged-data tick replaced
  all cards and detached their badges until the existing 120 ms decorator
  callback. Under the tested timer phase, the gap was 117 ms. No CSS or pixel
  heights were assigned in that model; exact browser attribution remains
  pending card/badge diagnostics on the next candidate.
- The existing renderAxes owner now creates missing canonical cards, then
  updates their leaves, active state, accessibility and handlers in place.
  It does not rebuild the header span or duplicate the normal-axis decorator.
- The actual-owner regression checks identity and badge retention, current
  price/position/read-only output, labels, aria state, click routing and
  unchanged game/trade state. Browser stability frames now additionally record
  card/badge identity, presence and header geometry; the existing geometry
  signature, three consecutive frames, 500 ms limit and hit tests remain.
- Fresh exact-head CI, runtime screenshots and direct inspection remain
  required. No CI timeout, Courier presentation, financial function, source
  authority, signing, token transfer or general product version is changed.

## 2026-10-06 — V2.9.5 toast-dismissal placement revision

| Date | Version / Revision | Task ID | Actor | Reviewer | Files | Reason | Compatibility | Rollback |
|---|---|---|---|---|---|---|---|---|
| 2026-10-06 | V2.9.5 / 2026-10-06.TOAST-DISMISSAL-PLACEMENT | K11520-SIMULATION-TRADING-P0-20261006 | dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER | dot / independent scoped metadata and provenance review / 2026-10-06; no registered Reviewer role or release approval | `K線西遊記/temples/11520/runtime/game-ui-product-fixes-v23.mjs`; `K線西遊記/temples/11520/tests/11520-ui-static.test.mjs`; `K線西遊記/temples/11520/CHANGELOG.md` | Keep the same toast stationary during dismissal without weakening its visible-fade assertion. | Presentation-only observer admission; same DOM node, timer, accessibility, local simulation storage and financial behavior. | Revert this three-file successor to de5c876bb713b0d4bbd7b6de4c84c11d27b4e9e9 if required; that restores the observed dismissal-shift defect but does not remove the simulation source/ledger support introduced by #519. |

- Post-merge main `de5c876bb713b0d4bbd7b6de4c84c11d27b4e9e9`
  failed the local responsive fade assertion in job `112369037365`, run
  `37492641953`. Artifact `11427520499`, SHA-256
  `2d80e07ad4084b26c92a8ba9c3ed1e06c0a75faad426938a60a5a015a32ec914`,
  records a cold-360 toast at y=440.75, then y=432.75 after dismissal while
  opacity remained 1. The later failure screenshot does not capture that instant.
- The existing observer re-ran world placement on the toast's class removal.
  An executed regression using the actual owner callback and a changed guide
  rectangle reproduced the exact 8 px shift. The original browser record did
  not record the guide rectangle, so that specific movement remains inferred.
- Ignore toast-only dismissal notifications; a new direct message still reads
  current geometry, and actual panel-context mutations still move the same node.
  Preserve the existing browser fade/geometry assertions and all time budgets.
- Exact-head source review, fresh browser evidence and successor release remain
  separate gates. #519's public preview/M1 results do not validate this change.
  Public contextual job `112369454296` is separately CANCELLED after its
  functional test and artifact upload succeeded; this source change does not
  relabel or repair that job result. No workflow or timeout is changed here.

## 2026-10-06 — V2.9.5 simulation-playability component revision

| Date | Version / Revision | Task ID | Actor | Reviewer | Files | Reason | Compatibility | Rollback |
|---|---|---|---|---|---|---|---|---|
| 2026-10-06 | V2.9.5 / 2026-10-06.SIMULATION-ORDER-PLAYABILITY | K11520-SIMULATION-TRADING-P0-20261006 | dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER | dot / independent scoped metadata and provenance review / 2026-10-06; no registered Reviewer role or release approval | `.github/workflows/11520-game-product-qa.yml`; `K線西遊記/temples/11520/CHANGELOG.md`; `K線西遊記/temples/11520/HANDOFF_CURRENT.md`; `K線西遊記/temples/11520/game-5d.html`; `K線西遊記/temples/11520/runtime/game-5d-main.mjs`; `K線西遊記/temples/11520/runtime/game-ui-product-fixes-v23.mjs`; `K線西遊記/temples/11520/runtime/kgen-margin-runtime.mjs`; `K線西遊記/temples/11520/runtime/public-market-quotes.mjs`; `K線西遊記/temples/11520/runtime/real-trading-order-intent.mjs`; `K線西遊記/temples/11520/tests/11520-browser-responsive.mjs`; `K線西遊記/temples/11520/tests/11520-browser-settlement.mjs`; `K線西遊記/temples/11520/tests/11520-browser-signed-c-immersive.mjs`; `K線西遊記/temples/11520/tests/11520-ui-static.test.mjs`; `tests/11520-order-route.test.mjs`; `tests/11520-real-trading-order-intent.test.mjs` | Restore offline simulation lifecycle, retain REAL gates, expose complete component provenance and prevent panel feedback overlap. | Additive source metadata stays in existing local simulation storage; no automatic storage/model migration. Active deterministic-source books retain their source and recovery guard. | The final metadata-only commit can be reverted without changing executable behavior. A functional rollback before this repair removes support for persisted deterministic observations: preserve/export the local simulation data and do not load the old runtime against active synthetic-source books without a separately validated recovery/migration plan; prefer a forward fix. No destructive reset or safe automatic migration is claimed. |

- Component REVISION: `2026-10-06.SIMULATION-ORDER-PLAYABILITY`. This is a
  revision within the existing V2.9.5 product context, not a new product-number
  release or a second version authority. Existing component versions remain;
  the previously unversioned margin owner is marked CURRENT.
- Prior revisions of these same stable paths at e26 are ANCESTOR; no parallel
  active file is promoted, renamed or archived.
- Record the P0 repair in the existing game main, public quote, execution
  adapter, margin ledger, toast owner and `game-5d.html` metadata. The provenance
  base is validated candidate `0ad0cffe33d23d1104baa963fedef25ad149a0ac`;
  pre-repair lineage is main `e26f3a76ef0be7f43058225f46def3fbe123371e`.
  The separately reviewed local functional toast parent is
  `e1d7efc4f132259993bc71558cba7ec9c613cc81`, exact tree
  `2861266d5ad8b38fce9fb127d3cffbe6518c83c1`; its new behavior is not
  included in the prior 0ad browser acceptance.
- Explicit SIMULATION can preview, submit, trigger, fill, mark PnL, close,
  liquidate and retain history during public WAIT/STALE/INVALID states, using
  clearly labeled deterministic local observations in the existing engine.
  Active source corruption fails closed and public/REAL observations stay separate.
- Preserve financial formulas, the current simulation 1C cap, REAL eligibility,
  wallet/chain/receipt/withdraw gates and all signer/Mainnet boundaries. No
  second engine, registry identity, transfer or finance activation is introduced.
- Keep Cancel/Submit outside the scrolling preview. Route the one existing
  toast into the active trading panel header so provenance and receipt headings
  are not covered; preserve direct writers, accessible status, timers and errors.
- The preceding 0ad candidate passed both 36-case six-size offline lifecycle
  suites and required CI. Direct screenshot review nevertheless found toast
  overlap: its full VISUAL_QA/release gate remained FAIL despite footer PASS.
  This toast successor needs its own exact-head Chromium and direct screenshot
  acceptance; prior green results are not substituted for that evidence.
- The final provenance-only layer is checked against exact non-metadata byte
  hashes. HTML retains its UTF-8 BOM. Formal filenames, bootstrap/brand, the
  separate Navigator payload, general VERSION/MANIFEST and physics are unchanged.
- Physical C movement, software-keyboard offset behavior and Player body mass
  are not established by this repair. No merge or deployment is recorded here.

## 2026-10-04 — Canonical signed market address candidate

- Restore the existing price-floor lineage with shared `(k, alpha, theta)`
  display, a common alpha map and Prime Gate 5.11111; distinguish USDT reference
  quotes, WORLD 11520 land address and local physical XYZ.
- Preserve PR421 relative-percent simulation values, monster translation,
  combat ranges/phase and all trading math. Relative indicators are advanced
  information, not canonical K coordinates or physical distances.
- Reuse the existing spatial organ and skin floor function; CURRENT zero is
  K0/ORIGIN. No canonical documents/data, new runtime or second coordinate
  authority. Lineage and dependency matrix are in HANDOFF_CURRENT.md.
- Release remains Draft-only pending exact-head functional and visual QA.
- Browser coverage includes market decade boundaries/shared Gate without
  movement or combat changes, and map captures at all six viewport sizes.
  Existing toast fade QA now observes completion with a 2s bound instead of
  sampling only an arbitrary 800ms frame; exact-zero/geometry checks remain.

## 2026-10-03 — Player Courier public bandit and insurance completion

- Wired the existing Player Courier `BANDIT_MODE`, `CARGO_RAID_ACTION`, `raid()` and one-shot loot receipt into the public game shell without creating another logistics engine.
- Added a compact cash-target chip that appears only for a different eligible local Player Life; the expanded panel reports attack-window, distance, cooldown, insurance and exact rejection reasons.
- Kept ordinary PvE/PvP separate from robbery. Cargo ownership changes only through the explicit raid action, and a claimed loot crate cannot be claimed twice.
- Exposed both uninsured zero-payout and exact-premium `QUOTE_ONLY -> ACTIVE` insured robbery paths in real Chromium QA at 390×844 and 844×390.
- Made proximity fail closed when either Life position is unavailable, and enforced the 8 m local raid limit inside the canonical courier runtime rather than only in UI.
- Made loot delivery two-phase: the backpack must persist the exact reward receipt before the courier journal transfers the single cargo ownership state.
- Made insured robbery create an `APPROVED` entitlement first; only the original courier's replay-protected local-ledger credit can advance it to `PAID`, and the same receipt cannot add KAIOS twice.
- Added a durable pending-premium recovery record and mutually exclusive expanded courier/bandit panels so interrupted activation and compact HUD layout remain visible and recoverable.
- Labeled the feature `LOCAL GAMEPLAY`: no cross-device realtime multiplayer, TempleHeart change, token transfer, custody or Mainnet write is claimed.

## 2026-10-03 — Player Courier background delivery and explicit bandit raids

- Extended the existing Digital Ant logistics runtime with `PLAYER_COURIER`, preserving the autonomous ATM UFO path and creating no second delivery system.
- Attached one canonical cargo to the accepting Player Life while a timestamp-authoritative background timer runs; movement, combat, exploration, home actions and the normal HUD remain available.
- Added durable local mission journals, reload/background resume, clock-rollback review, stale-tab conflict detection and one-shot terminal receipts for delivery, robbery, salary and loot.
- Added explicit `BANDIT_MODE` plus `CARGO_RAID_ACTION`; ordinary combat can reduce cargo durability but cannot transfer ownership. A successful eligible raid moves the single cargo into one loot crate without minting or transferring tokens.
- Reused the existing Cargo Risk Desk for insured and uninsured robbery accounting. An underwriting-ready quote stays `QUOTE_ONLY` until exact local premium evidence activates it; coverage examples remain insurance math and are not the future Lamp 500/800 policy.
- Added compact collapsible portrait/landscape courier HUD and local player reward posting after a verified delivered receipt. Everything remains `LOCAL_GAME_ONLY`: no TempleHeart change, custody, physical delivery, KGEN/KAIOS transfer or Mainnet transaction.

## 2026-10-03 — Player-requested cash and goods delivery to the canonical home

- Added a first-viewport “鈔票／貨物外送到家” action. A delivery now begins with an actual player action and targets that Player Life’s existing home-plot XYZ instead of an invented destination.
- Reused the existing Digital Ant ATM UFO and authoritative `ASCEND -> CRUISE_5D -> DESCEND` route. No second exchange, delivery engine, coordinate system or Life was created.
- Added receiver identity, home proximity and runtime-generated receipt gates. Arrival alone remains unpaid; only the requesting player at the home can accept the cargo.
- Separated restricted cargo principal, freight revenue, worker salary, operating cost and company net. Digital Ant’s local-game salary is recognized only after acceptance; cargo principal never becomes revenue.
- Kept the entire first release in `LOCAL_SIMULATION_ONLY`: the player’s local KAIOS pays the freight fee, while no wallet transfer, Mainnet write or real salary claim is performed.

## 2026-10-03 — Visible KAIOS missile interception and ATM UFO crash loop

- Promoted the Digital Ant interception action from the bottom of a long ATM sheet to a persistent, pointer-reachable mobile HUD button.
- Added local-game KAIOS missile mass accounting at the CURRENT `1 KAIOS = 1 kg` scale, opposite signed-C targeting, relative-velocity kinetic energy, a separate atmospheric-drag work term and a public gameplay-energy normalization.
- Added ATM UFO operational energy, propulsion shutdown, Y-axis crash motion and ground-impact-gated loot. Energy reaching zero means loss of propulsion, never disappearance of mass.
- Added exact local KAIOS ammunition spending and bounded, replay-protected crash rewards: mission risk-pool KAIOS plus local-game KUFO, KSHIP and UFO technology fragments. Restricted cargo principal and chain balances remain unchanged.
- Kept KX/KY/KZ orders exclusively in the hedge domain; XYZ/C missile combat does not place or settle a market order and does not perform a Mainnet write.

## 2026-10-03 — Digital Ant XYZ cargo raid and Cargo Risk Desk

- Added a playable XYZ cargo interception gate for `DIGITAL_ANT_0001`: the player must be within range, provide recent opposing physical movement, spend local game energy, use a distinct Life ID and pass replay/cooldown checks.
- Added a bounded mission-declared local game risk pool. A successful robbery awards only from that pool; restricted KAIOS custody principal and chain balances are never mutated by browser combat.
- Added the AI Ant Company Cargo Risk Desk to the existing logistics runtime with integer KAIOS/basis-point quotes, deductible, independent reserve gate, covered causes and evidence-gated local-simulation claims.
- Kept KX/KY/KZ as independent hedging axes and XYZ as actual movement/combat. No market order, token transfer, Mainnet write, insurer company, exchange or settlement engine was created.
- Removed the `V1` suffix from the public Digital Ant logistics runtime identifier; version history remains in metadata/changelog rather than the formal program identity.

## 2026-10-03 — Digital Ant 5D ATM UFO cash delivery

- Connected `DIGITAL_ANT_0001` to the live 11520 Market Life source loop instead of updating only a text HUD.
- Added a visible procedural ATM UFO with cash vault and four drive units; this is a vehicle/equipment projection, not a second Life.
- Added authoritative `ASCEND -> CRUISE_5D -> DESCEND -> LANDED_AWAITING_RECEIPT` XYZ delivery phases.
- Calibrated movement speed from `abs(C) * 0.001 K/sec` and kept C sign as the movement long/short battle side.
- Kept KX/KY/KZ orders isolated as separately authorized cargo-cost hedges; physical motion cannot create a hedge order.
- Kept cargo principal non-lootable and receipt-gated; arrival alone is not chain delivery or revenue.

## 2026-10-03 · Digital Ant armored courier / Market Guardian policy

- Kept the existing Digital Ant Market Life source and 11520 world; no second exchange or settlement engine was created.
- Defined source-managed Digital Ant as an armored cash courier / Market Guardian: aligned positions escort, opposing positions wait for market settlement, and high route threat causes defend-and-reroute.
- Prohibited player-asset theft, cargo-principal loot, intentional feeder death and unfunded rewards. Ordinary combat still cannot settle or kill a source-managed Life.
- Separated physical XYZ routing from K-space orders. A logistics event now defaults to neutral K-space instead of fabricating a `KY+` position.
- Added fail-closed cargo hedge planning: matched KAIOS cargo/liability needs no hedge; verified variable-cost exposure needs a market, authority and separate operating risk reserve, with no cargo principal used as margin.

## 2026-09-29 · Settlement capital candidate and wallet account integration

- Human COMPLETE_PRODUCT_HANDOFF V1 and CONTINUE_TO_COMPLETE supersede percentage-return C-order math with `ΔIndex × signed C × lots`; fixed principal and canonical detents remain. Historical public Testnet bytecode keeps explicitly labeled legacy semantics.
- Brain appends isolated actual-received capital, aggregate position liability reservations and per-player claims; preserves existing 24-hour upgrade change. Custody and unfunded debt are distinct; claim repayment never consumes another player's principal.
- Position atomically reserves gross maximum favorable PnL within configured bounds, rejects insufficient capital, and freezes market/oracle reconfiguration while positions are open. Maintenance liquidation preview uses the same integer predicate as settlement.
- Existing wallet adapter reads allowance, supports explicit maximum approval/deposit/available-only withdrawal and capability-gated claims. No connect-triggered approval, Mainnet activation or second settlement engine.
- Added actual ancestor UUPS upgrade/storage validation, A/B/C isolation, signed detent/lot matrix, capital stress and local-EVM Chromium wallet QA. CI/visual/publication evidence, not this entry, establishes completion.

## 2026-09-21 · V2.6.20 public market K-space

- Replaced fixed production K reference values with atomic validated public BTC/ETH/BNB batches, using existing deterministic/invertible anchors. WAIT and STALE are explicit; no partial/fabricated current K.
- Added three color-coded market intercepts, prices/normalized values/distances, shared map/card/target updates and expandable near-range relative projection in the existing map footprint.
- Common-frame translation preserves local movement, monster relative position, HP/cooldown and combat radius. Plane/sign/lots authority, wallet, PWA and BGM unchanged; v272 cache remains scoped/network-first.
- Added batch update/failure/recovery tests and real-browser screenshots; bounded card-label repair prevents landscape overflow without relocating controls.

## 2026-09-21 · V2.6.19 K-space map visualization

- Extended the existing map with Player/Monster K markers, relative vector, three-axis projection/depth, signed active phase, Ku distance and expandable K/ΔK/local XYZ values.
- Preserved XYZ waypoint navigation behind an explicit XYZ tab; K taps only inspect. Removed display-quote-as-coordinate behavior from this map organ. #421 combat and normalization are unchanged.
- Added projection, target-change/no-target and real-browser plane/sign/map regression evidence; cache v271 remains scoped/network-first and orientation remains any.

## 2026-09-21 · V2.6.18 K-space practice combat

- Added traceable normalized reference K coordinates and local XYZ composition, six phase bodies, real radius/height/cooldown gates and distinct slash/plane/sweep tactics without live settlement or rewards.
- Added compact target feedback/details/reset and six in-world body markers. Plane and signed C remain the only phase authorities; market cards stay informational and lots stay positive.
- Fixed negative-C joystick reversal, mirrored body text, target occlusion and unbounded avatar-load waiting. Existing scenery is procedural; no new external asset or copyrighted music was introduced.
- Added actual approach/positive-negative hit/three-skill browser captures and source-slot isolation tests. Worker cache v270 is still scoped and network-first; PWA orientation remains any.

## 2026-09-20 · Landscape finalization

- Repaired only the existing landscape mode: bounded top/status/map layout, left movement/parameter rails, visible 44px precision inputs, distinct right combat targets, separate order and bounded utility panels.
- Preserved portrait controls, market-info-only cards, plane trading authority, signed C/positive lots and immediate combat/direct simulation order.
- Added elapsed-time golden rain with concentric target/runes and a curved translucent phantom axe with shaft/sweep; slash remains the smaller quick cyan effect.
- Added four real-browser rotation cycles, touch-target/overlap checks, interaction screenshots and worker cache failure tests. Cache v269 is temple-scoped and fails closed for missing offline modules.

## 2026-09-04 · KGEN / KAIOS Market Life AI Civilization Canon

- Added `MARKET_LIFE_AI_SPEC.md` as the authoritative product concept for living markets in 11520.
- Locked the civilization principle that monsters are Market Life themselves, not passive NPC targets waiting for HP depletion.
- Defined Market Life identity, profit motive, fear/survival pressure, capital/risk, vitality, memory and autonomous strategy.
- Small Market Life may operate a single market; increasingly intelligent/grown AI life may unlock more KX/KY/KZ market dimensions.
- High-tier life such as a Bull Demon King class may perceive multi-market player exposure, follow, oppose, hedge, reallocate, retreat or re-enter according to its own survival/profit decision.
- Explicitly prohibited fixed `player long => monster short` behavior and AI that intentionally dies merely to reward the player.
- Separated market action, KGEN capital/PnL, Life vitality and KAIOS world/reward results.
- Defined Naihe / Mengpo as a post-death life-cycle boundary; the historical 8-second respawn is test fallback only and is not the full life-cycle canon.
- Added future tamable/tradable Life concept for fish/cattle/duck-type AI while preserving independent Life IDs and forbidding unverified real-asset transfer.
- Locked static Pages / real-wallet / real-settlement safety boundaries and a modular runtime architecture for later implementation.

## 2026-09-03 · Canonical Trading / Vehicle / Regression Lock

- Added `KGEN_TRADING_SPEC.md` as the authoritative KGEN trading mathematics source: `1 KGEN = 1 lot`; order principal/margin equals absolute lots; `PnL = price difference × direction × lots × C`; C never reduces principal.
- Human-rejected models are now explicitly `REJECTED / SUPERSEDED`: `margin = lots / leverage`, `margin = lots / C`, and any model where increasing C automatically lowers required KGEN principal.
- Defined per-position loss boundary: the position's allocated KGEN principal is its risk pool; when exhausted, the position liquidates. No automatic recourse to unrelated Free wallet KGEN without a new canonical rule.
- Locked KGEN account separation: verified wallet balance, Free, Locked Principal/Margin, Reserved Orders, Unrealized PnL and Realized PnL are distinct states.
- Added `VEHICLE_C_SPEC.md`: ordinary characters/objects cannot arbitrarily exceed light speed; high-C capability requires a capable vehicle such as a transforming vehicle/UFO. Vehicle organs may include navigation, map, communications/audio, telemetry, memory, vision, warp and structural organs.
- Vehicle organ failure degrades only corresponding capability. Vehicle disassembly never deletes the player Life; the player falls back to ordinary walking/XYZ gameplay (走路取經).
- The proposed extra `100×` fuel/capability reserve remains `UNRESOLVED`; it is not a production formula until a later explicit Human Decision.
- Updated `GAME_UI_SPEC.md` to restore the historical MOBA control invariant: joystick inner zone controls XZ movement; outer ring circular drag controls avatar heading; right-hand camera orbit remains independent.
- Locked the historical KayKit Adventurers CC0 Knight GLB + `GLTFLoader` + `AnimationMixer` pipeline as a capability that must not be silently removed. Primitive/capsule character is fallback-only.
- KX/KY/KZ are locked as independent market axes with independent market/side/lots/C/order/position state.
- Updated `JIEYAO_HANDOFF_CURRENT.md` so future construction pages read GAME_UI_SPEC + KGEN_TRADING_SPEC + VEHICLE_C_SPEC before modifying runtime and do not require the human to repeat these definitions.
- Change-control law: `CODE MUST IMPLEMENT SPEC; CODE DOES NOT REDEFINE SPEC`. A code/spec conflict is a regression unless a new explicit Human Decision changes the canon.

## 2026-09-03 · P0-A Formal Gameplay Runtime Integration

- Continued the existing 11520 mother-image product on `latest main` without redefining the locked XYZ / KX-KY-KZ / C / L / firepower / KGEN / KAIOS rules.
- Reused the existing formal `runtime/world-runtime.mjs` instead of creating a duplicate `world/gameplay-runtime.mjs` organ.
- Removed the `Math.random()` button-combat path from `game-5d.html`; attacks use the formal runtime and KAIOS reward is kill-gated.
- Wired monster HP, aggro, chase, attack range/cooldown, death and 8-second respawn into the playable world.
- Routed XZ/Y movement through `resolvePlayerMove()` so world bounds and collision objects can block movement.
- Kept the cumulative organ inventory reachable; no Mainnet/payment/treasury/governance/chain authority is introduced.

## 2026-09-03 · Playable 5D Mother-Image Construction

- Rebuilt `game-5d.html` from the approved 11520 construction mother image instead of continuing a reduced prototype.
- Restored cumulative organs: 5D world, K-market, positions, orders, history, assets, statistics, market information, backpack, character, world map, ATM, settings and contextual AI/help.
- Added desktop rail and mobile/right-bottom dock.
- Preserved XYZ/KAIOS and K-market/KGEN economy separation.
- Order-fire opens a preview; only explicit confirmation may submit; cancel leaves state unchanged.
- Added third-person Three.js world, runtime combat/collision integration and internal 5D map distinct from real address/navigation layers.
- GitHub Pages remains static frontend/local-offchain where stated; it is not represented as a deployed multiplayer backend or real-money settlement service.

## Historical 4.0.0 and earlier
Earlier entries remain available in Git history. Current behavior is governed by the CURRENT canonical files above; historical code or text that conflicts with them must not be resurrected as active rules.
# 2026-11-17 local acceptance addendum (unpublished)

The existing public-market quote organ now validates UTC closed daily candles,
computes Wilder ATR(14), and exposes CT+1..9 research projections with exactly
1001 scan points across +/-ATR14 (step ATR14/500). The market page provides
market/day selection, refresh, scan slider, chart, provider timestamps and stale
labels. Chang'e is CT+8, not day seven. No forecast accuracy, character ownership,
order execution, payment or settlement is asserted. Linear trend is explicitly
an unvalidated research baseline; historical candle pressure is not an order book.

Acceptance: 303 existing portal/exchange/security tests plus 8 public-market tests
passed. Chrome desktop 1440x1000 and mobile emulation 390x844 fetched real public
BTC data, changed CT+8 and index +500, rendered without horizontal overflow;
screenshots inspected. Physical mobile and full 3D game remain NOT_TESTED / not
accepted respectively. No commit, push, deployment or financial transaction.

## 2026-11-24 · Player Life build feedback placement

- The open Player Life panel uses its existing header row for the shared build notification. The previous runtime body from bab36c546c2643c2462d987d59ee70e0b1552896 is pinned as ea364a05c794f635d0c03eb267fdd5dfa390428e5c15f01eb0f31757579a51d4.
- The existing Player Life browser checks capture the actual build notice on both viewports and check header placement, close-control reachability, and restored home ownership.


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

## 2026-11-08 · 大小 K 球膜 R0 候選對齊 main

- 保留原 #608 Owner，對齊 `c5cc66e5d2dc7e193bb21a57b9a4e5b7dc70fde3`，延續原 11 月 2 日的候選。
- 明確標示球心偏移 XYZ，與 #627 的正式球面座標及原隔離電梯的飛行領域分工。
- 加驗既有 11520 service worker 控制下的 R0 入口重載；Mainnet HOLD。

## 2026-11-02 · 大小 K 球膜 R0 隔離候選

- 原 #608 Owner 保留；base `f887ac0405d2f3f774d348b1b77395933d806571`。
- 既有 K 地圖器官增加一個外層 KGEN 球膜、三個共用地圖 XYZ 小世界、
  六向導航／三投影／方向／尺度電梯／返回／重玩；僅記憶體狀態。
- world-pack 保存示意規則；沿用 V10.3＋V10.2、Physics CURRENT V3.8 的
  1000 kg 與歷史 superseded 註記。沒有改寫正典或新增 Runtime。
- 既有邏輯與瀏覽器測試擴充獨立 R0 lane；手機與橫向截圖另行檢視。
- Owner review candidate only；Mainnet HOLD；無 commit、push、發布或交易。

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
