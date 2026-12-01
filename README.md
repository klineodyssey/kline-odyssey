<!-- =========================================================
KLINE ODYSSEY ｜ KGEN OFFICIAL HOMEPAGE
Purpose: Official project homepage for GitHub Pages, BscScan, CMC, CoinGecko, GeckoTerminal review.
Last optimized: 2026-06-11
========================================================= -->

# KLINE ODYSSEY

### 11520 three-market navigation and simulation autopilot candidate — 2026-11-18

The existing `K線西遊記/temples/11520/runtime/real-trading-order-intent.mjs`
exports `createSimulationAutopilot` over its existing simulation adapter. It
requires explicit strategy/risk settings and confirms a closed position's
settlement receipt before submitting the opposite side. Usage and limitations:
[11520 trading specification](K線西遊記/temples/11520/KGEN_TRADING_SPEC.md#9-模擬自動操盤核心候選2026-11-18).
The existing game world-map sheet now hosts explicit BTC/ETH/BNB selection,
local XYZ destination/distance/ETA, a separate target-price PnL scenario, and
simulation autopilot controls. Changing the market does not change the physical
control plane. Draft/pending orders do not ignite movement; filled positions
supply engine C. Stopping decisions preserves existing orders and positions.

Human explicitly released #523's ordinary engineering HOLD. Its needed motion
clock, collision and navigation delta is carried into the current original
files through [PR673](https://github.com/klineodyssey/kline-odyssey/pull/673).
The old conflicting draft was closed at 2026-11-17T21:51:57Z after replacement
source b58e850a2 was pushed; its branch and history are retained. Earlier #523 HOLD text below is historical for
this scope. Exact-head CI/visual acceptance and Pages delivery are still
pending; cross-world arrival at 18911 and live automatic trading are not
implemented by this candidate. Other specific HOLDs and holder-wallet
confirmation requirements remain in force.

The original BSC97 exit-only wallet can recover pinned, verified principal and
available funds without scanning more than the existing two-million-block
history limit. Orders, positions, PnL, claims and complete history remain
explicitly unknown when an indexer is required. Only available-principal
withdrawal remains available, with the original wallet confirmation and fee
checks. A confirmed withdrawal remains confirmed if its balance reread fails;
the UI retains its attributed receipt and pauses withdrawals until rechecked.
This is a testnet recovery path, not evidence of mainnet trading or funding.

### K11520 three-plane joystick filename — 2026-10-19

`K線西遊記/temples/11520/runtime/joystick-xzxyyz.mjs` is the single canonical
XZ / XY / YZ controller. `K線西遊記/temples/11520/runtime/joystick-xzxy.mjs`
remains an import compatibility shim. The implementation and axes are unchanged.
Full file purposes and QA routes: [11520 README](K線西遊記/temples/11520/README.md),
[repository index](docs/KGEN_MASTER_INDEX.md), [frontend index](docs/KGEN_FRONTEND_INDEX.md).

### KAIOS Backend / Recovery V1 review candidate

Portable authenticated Player Life sync, immutable backups and a Traditional Chinese
Recovery Center: [local development](KAIOS/backend/LOCAL_DEVELOPMENT.md),
[architecture](KAIOS/backend/KAIOS_BACKEND_ARCHITECTURE.md).
SQLite/file adapters run without a paid cloud account; Cloudflare configuration is
an undeployed candidate. Blockchain remains the financial authority; no settlement
or token changes. Full file inventory: [backend index](KAIOS/backend/README.md).

### K11520 V2.9 gameplay candidate

Player/GA600 game progression, Boss encounters, rarity loot and Daily Journey
extend the existing Player Life and World runtimes. Dynamic original music
uses the shared audio authority; no extra wallet/settlement engine is created.
Specification and boundaries: `docs/K11520_PLAYER_LIFE.md`.
GA600 is game training only; the full research engine is not integrated.
No progression unlock changes production leverage or financial authority.

## KAIOS World Portal

The single public entry is [KAIOS 世界入口](https://klineodyssey.github.io/kline-odyssey/):
play K11520, K12345 Heart or K16888 Universe; research and unfinished worlds are
labelled separately. Audio starts only after a player gesture and shares mute,
music, SFX and voice preferences. No wallet is needed to start a journey.

Implementation paths: `index.html`, compatibility `K線西遊記/index.html`,
`assets/kaios-world-registry.mjs`, `assets/kaios-portal.mjs`,
`assets/kaios-portal.css`, `assets/kaios-audio.mjs`,
`assets/kaios-audio-ui.mjs`, `assets/kaios-audio.css`.
`assets/kaios-world-audio.mjs` integrates the Heart/Universe legacy controls.
Specification: `docs/KAIOS_WORLD_PORTAL.md`;
provenance: `docs/KAIOS_AUDIO_PROVENANCE.md`.
QA: `tests/kaios-portal.test.mjs`, `tests/kaios-audio.test.mjs`,
`tests/kaios-portal-browser.mjs`, `tests/kaios-portal-link-audit.mjs`,
`.github/workflows/kaios-portal-product-qa.yml`.
World QA: `tests/kaios-world-audio-browser.mjs` and
`K線西遊記/temples/11520/tests/11520-browser-audio-world.mjs`.
These are frontend organs, not Mainnet activation or reward-payment authority.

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


### K11520 offline Mainnet preparation (2026-09-29; no broadcast)

`KGEN/contracts/KGEN_OracleSourceAdapter.sol` is a read-only candidate adapter
for timestamp aggregators and Pyth. Explicit immutable freshness/confidence
parameters preserve source identity and existing replay guards. USD remains
USD; this is not approval of any production provider or conversion policy.

The existing `KGEN/scripts/rehearse_bsc_testnet.mjs` accepts
`--build-mainnet-unsigned=<public-input.json>` to create an unsigned chain56
package without provider, signer or broadcast. Missing input produces a blocked
package, not guessed defaults. `--test-mainnet-package` uses synthetic fixtures
only. Direct-EOA envelopes do not substitute for a reviewed multisig/Safe route.
Live activation and real asset transactions still require exact Human approval.

### K11520 BSC Testnet rehearsal (2026-09-26)

`KGEN/scripts/rehearse_bsc_testnet.mjs` prepares the existing settlement organs,
checks them locally (`--local`), and supports explicit chain97-only deployment
(`--deploy97`). Read `docs/K11520_BSC_TESTNET_DEPLOYMENT_MANIFEST.json` for actual
status/addresses/receipts. All assets/oracles are TEST ONLY, NO REAL VALUE; this
does not authorize or certify Mainnet execution or production oracle readiness.

### K11520 settlement candidate (2026-09-25; no chain activation)

`KGEN/contracts/KGEN_OrderTriggerEngine.sol` extends the existing Brain/Position
organs with pending, touch/cross and one-shot fills. Read
`docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json` for the blocked execution package;
no Testnet/Mainnet deployment is implied. Browser simulation evidence is generated
by `K線西遊記/temples/11520/tests/11520-browser-settlement.mjs`.


<div style="text-align:center; margin:18px 0 22px 0;">
  <img src="https://klineodyssey.github.io/kline-odyssey/assets/kgen/kgen-logo-256.png"
       alt="KGEN Genesis Logo"
       style="width:140px;height:140px;border-radius:28px;display:block;margin:0 auto 14px auto;">

  <p style="font-size:18px;font-weight:900;margin:8px 0;">
    KLINE GENESIS (KGEN)<br/>Official Project of KLINE ODYSSEY
  </p>

  <p style="font-weight:700;margin:8px 0;">
    KGEN is a verifiable on-chain token deployed on BNB Smart Chain with transparent smart contract, public liquidity, and official project records.
  </p>
</div>

---

## Official Project Information

| Item | Official Information |
|---|---|
| Project Name | KLINE GENESIS (KGEN) |
| Project Ecosystem | KLINE ODYSSEY |
| Official Website | https://klineodyssey.github.io/kline-odyssey/ |
| KGEN Operating Center | https://klineodyssey.github.io/kline-odyssey/operating-center/ |
| Evolution Governance | https://klineodyssey.github.io/kline-odyssey/evolution-governance/ |
| Workforce Governance | https://klineodyssey.github.io/kline-odyssey/workforce/ |
| Official Video Library | https://klineodyssey.github.io/kline-odyssey/video/ |
| KAIOS Constitution | [KGEN-KAIOS/constitution/KAIOS_CONSTITUTION.md](KGEN-KAIOS/constitution/KAIOS_CONSTITUTION.md) |
| KAIOS 2026-08-09 Mass and Planck CURRENT | [docs/physics/KGEN_KAIOS_SCALE_AND_PLANCK_RUNTIME_CURRENT.md](docs/physics/KGEN_KAIOS_SCALE_AND_PLANCK_RUNTIME_CURRENT.md) |
| KAIOS Token Lineage Integration Review | [KGEN-KAIOS/reports/KAIOS_TOKEN_LINEAGE_INTEGRATION_REVIEW_2026-08-09.md](KGEN-KAIOS/reports/KAIOS_TOKEN_LINEAGE_INTEGRATION_REVIEW_2026-08-09.md) |
| TempleHeart V3.4 BSC Testnet Rehearsal | [KGEN-KAIOS/reports/BSC_TESTNET_TEMPLEHEART_V3_4_REHEARSAL.md](KGEN-KAIOS/reports/BSC_TESTNET_TEMPLEHEART_V3_4_REHEARSAL.md) |
| TempleHeart V3.4 BSC Testnet Machine Evidence | [KGEN-KAIOS/reports/BSC_TESTNET_TEMPLEHEART_V3_4_REHEARSAL.json](KGEN-KAIOS/reports/BSC_TESTNET_TEMPLEHEART_V3_4_REHEARSAL.json) |
| KAIOS Kernel V1 Design | [KGEN-KAIOS/kernel/KERNEL_V1.md](KGEN-KAIOS/kernel/KERNEL_V1.md) |
| Architecture Governance Board | [KGEN-KAIOS/governance/ARCHITECTURE_GOVERNANCE_BOARD.md](KGEN-KAIOS/governance/ARCHITECTURE_GOVERNANCE_BOARD.md) |
| KAIOS V11.0 Architecture Baseline | [KGEN-KAIOS/V11/ARCHITECTURE_BASELINE.md](KGEN-KAIOS/V11/ARCHITECTURE_BASELINE.md) |
| LAND RUNTIME V1 Architecture Baseline | [KGEN-KAIOS/land/LAND_RUNTIME_ARCHITECTURE_BASELINE.md](KGEN-KAIOS/land/LAND_RUNTIME_ARCHITECTURE_BASELINE.md) |
| Civilization Economy Runtime V1 Baseline | [KGEN-KAIOS/civilization/CIVILIZATION_ECONOMY_ARCHITECTURE_BASELINE.md](KGEN-KAIOS/civilization/CIVILIZATION_ECONOMY_ARCHITECTURE_BASELINE.md) |
| UI Governor Architecture | [KGEN-KAIOS/ui-governor/README.md](KGEN-KAIOS/ui-governor/README.md) |
| KAIOS World Viewer | [Full World Viewer](https://klineodyssey.github.io/kline-odyssey/world-viewer/) |
| KAIOS Player Genesis | [Player, AI Household and Work Simulation](https://klineodyssey.github.io/kline-odyssey/world-viewer/player-genesis/) |
| KAIOS Real Causal World | [Terrain, Route, Transport and Construction Simulation](https://klineodyssey.github.io/kline-odyssey/world-viewer/causal-runtime/) |
| KAIOS Fishpond Aquaculture Runtime V1 | [Causal fishpond industry simulation](https://klineodyssey.github.io/kline-odyssey/world-viewer/aquaculture-v1/) |
| KAIOS AI Company Runtime V1 | [Order, project, inspection and delivery simulation](https://klineodyssey.github.io/kline-odyssey/world-viewer/ai-company-v1/) |
| Causal World Specification | [Runtime rules and authority boundaries](KAIOS_REAL_CAUSAL_WORLD_RUNTIME_SPEC.md) |
| Causal World Report | [Implementation and scenario evidence](KAIOS_REAL_CAUSAL_WORLD_RUNTIME_REPORT.md) |
| Causal World Closeout | [PR #63 merge, deployment and recovery evidence](KAIOS_REAL_CAUSAL_WORLD_RUNTIME_CLOSEOUT.md) |
| K280 Digital Life Genesis MVP | [K280 World Viewer](https://klineodyssey.github.io/kline-odyssey/world-viewer/k280/) |
| PrimeForge Boot CURRENT | https://klineodyssey.github.io/kline-odyssey/boot/ |
| Official Contact Email | klineodyssey.io@gmail.com |
| BNB Smart Chain Token Contract | `0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be` |
| BscScan Token Page | https://bscscan.com/token/0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be |
| PancakeSwap Trade | https://pancakeswap.finance/swap?outputCurrency=0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be |
| KGEN / WBNB LP Pair | `0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2` |
| LP Pair on BscScan | https://bscscan.com/address/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2 |
| GeckoTerminal | https://www.geckoterminal.com/bsc/pools/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2 |
| CoinMarketCap DexScan | https://coinmarketcap.com/dexscan/bsc/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2/ |
| 32×32 SVG Logo | https://raw.githubusercontent.com/klineodyssey/kline-odyssey/refs/heads/main/kgen32.svg |
| CoinMarketCap 200×200 PNG Logo | https://klineodyssey.github.io/kline-odyssey/assets/kgen/kgen-logo-200.png |
| CoinGecko 1360x430 Project Banner | https://klineodyssey.github.io/kline-odyssey/assets/kgen/kgen-coingecko-banner-1360x430.png |
| GitHub Repository | https://github.com/klineodyssey/kline-odyssey |
| Official Whitepaper | https://klineodyssey.github.io/kline-odyssey/KGEN/whitepaper/ |
| Formal Whitepaper V7.5.2 | https://klineodyssey.github.io/kline-odyssey/KGEN/whitepaper/KGEN_Whitepaper_GalacticBank_500Y_Epoch_V7.5.2.html |

---

## Official Public Information Center

Root `index.html` is the public website. `README.md` is the GitHub project and review index. Public links are governed by the machine-readable single source:

- Official Links Manifest: [OfficialLinks.json](OfficialLinks.json)
- Compatibility Mirror: [KGEN-OFFICIAL-LINKS.json](KGEN-OFFICIAL-LINKS.json)
- Official Information Route: https://klineodyssey.github.io/kline-odyssey/official/
- Markets and Contract Route: https://klineodyssey.github.io/kline-odyssey/markets/
- Security Notice Route: https://klineodyssey.github.io/kline-odyssey/security/
- Liquidity Lock Route: https://klineodyssey.github.io/kline-odyssey/liquidity-lock/
- Community Route: https://klineodyssey.github.io/kline-odyssey/community/
- Public Information Audit: [KGEN_PUBLIC_INFORMATION_AUDIT.md](KGEN_PUBLIC_INFORMATION_AUDIT.md)
- LP Lock Public Proof: [KGEN_LP_LOCK_PUBLIC_PROOF.md](KGEN_LP_LOCK_PUBLIC_PROOF.md)

X and Telegram are official canonical entries and are rendered on the website from `OfficialLinks.json`.

---

## KGEN Genesis Library

KGEN Genesis Library V1.0 is the official canonical publication set for KLINE ODYSSEY / KLINE GENESIS.

| Item | Path |
|---|---|
| Genesis Library | [KGEN-Genesis/README.md](KGEN-Genesis/README.md) |
| Genesis Document Index (sub-index) | [KGEN-Genesis/000_INDEX/README.md](KGEN-Genesis/000_INDEX/README.md) |
| GEN-001 Genesis Bible | [KGEN-Genesis/GEN-001_Genesis_Bible/KGEN_Genesis_Bible_V1.0.md](KGEN-Genesis/GEN-001_Genesis_Bible/KGEN_Genesis_Bible_V1.0.md) |
| GEN-002 Canon | [KGEN-Genesis/GEN-002_Canon/KGEN_Canon_V1.0.md](KGEN-Genesis/GEN-002_Canon/KGEN_Canon_V1.0.md) |
| GEN-003 ~ GEN-012 | [KGEN-Genesis/README.md](KGEN-Genesis/README.md) |

---

<!-- KGEN_LIBRARY_V1_START -->

---

## KGEN Official Libraries V1.0

KGEN official documentation is organized into Canon-first libraries for public review, AI governance, Runtime development, SDK planning, and listing submission.

| Library | GitHub Path | GitHub Pages |
|---|---|---|
| PrimeForge Boot CURRENT | [PRIMEFORGE_GENESIS_BOOT_SEQUENCE.md](PRIMEFORGE_GENESIS_BOOT_SEQUENCE.md) | https://klineodyssey.github.io/kline-odyssey/boot/ |
| KGEN Operating Center | [operating-center/](operating-center/) | https://klineodyssey.github.io/kline-odyssey/operating-center/ |
| Evolution Governance | [evolution-governance/](evolution-governance/) | https://klineodyssey.github.io/kline-odyssey/evolution-governance/ |
| Workforce Governance | [workforce/](workforce/) | https://klineodyssey.github.io/kline-odyssey/workforce/ |
| Official Video Library | [video/](video/) | https://klineodyssey.github.io/kline-odyssey/video/ |
| WorkQueue | [KGEN-Organization/WorkOrders/WORK_QUEUE.md](KGEN-Organization/WorkOrders/WORK_QUEUE.md) | https://klineodyssey.github.io/kline-odyssey/workqueue/ |
| AI Company | [KGEN-AI-Company/](KGEN-AI-Company/) | https://klineodyssey.github.io/kline-odyssey/ai-company/ |
| Genesis Library | [KGEN-Genesis/](KGEN-Genesis/) | https://klineodyssey.github.io/kline-odyssey/KGEN-Genesis/README.md |
| Runtime Library | [KGEN-Runtime/](KGEN-Runtime/) | https://klineodyssey.github.io/kline-odyssey/KGEN-Runtime/README.md |
| SDK Library | [KGEN-SDK/](KGEN-SDK/) | https://klineodyssey.github.io/kline-odyssey/KGEN-SDK/README.md |
| Machine-Readable Canon | [KGEN-Canon/](KGEN-Canon/) | https://klineodyssey.github.io/kline-odyssey/KGEN-Canon/README.md |
| Agent Office | [KGEN-Agent-Office/](KGEN-Agent-Office/) | https://klineodyssey.github.io/kline-odyssey/KGEN-Agent-Office/README.md |
| Organization V2.0 | [KGEN-Organization/](KGEN-Organization/) | https://klineodyssey.github.io/kline-odyssey/KGEN-Organization/README.md |
| AI Company Automation V5.0 | [KGEN-AI-Company/](KGEN-AI-Company/) | https://klineodyssey.github.io/kline-odyssey/KGEN-AI-Company/README.md |
| KAIOS V7.2 | [KGEN-KAIOS/](KGEN-KAIOS/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/README.md |
| KAIOS Constitution | [KGEN-KAIOS/constitution/](KGEN-KAIOS/constitution/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/constitution/KAIOS_CONSTITUTION.md |
| KAIOS Kernel V1 Design | [KGEN-KAIOS/kernel/](KGEN-KAIOS/kernel/) | Research only; pending Human Architecture Review |
| Architecture Governance Board | [KGEN-KAIOS/governance/](KGEN-KAIOS/governance/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/governance/ARCHITECTURE_GOVERNANCE_BOARD.md |
| KAIOS V11.0 Architecture Baseline | [KGEN-KAIOS/V11/](KGEN-KAIOS/V11/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V11/ARCHITECTURE_BASELINE.md |
| LAND RUNTIME V1 | [KGEN-KAIOS/land/](KGEN-KAIOS/land/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/land/LAND_RUNTIME_ARCHITECTURE_BASELINE.md |
| Civilization Economy Runtime V1 | [KGEN-KAIOS/civilization/](KGEN-KAIOS/civilization/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/civilization/CIVILIZATION_ECONOMY_ARCHITECTURE_BASELINE.md |
| UI Governor | [KGEN-KAIOS/ui-governor/](KGEN-KAIOS/ui-governor/) | Architecture proposal only; no public runtime route or automation yet |
| KAIOS World Viewer | [KGEN-KAIOS/world-viewer/](KGEN-KAIOS/world-viewer/) | https://klineodyssey.github.io/kline-odyssey/world-viewer/ |
| KAIOS V8.0 One Picture One Temple | [KGEN-KAIOS/V8/](KGEN-KAIOS/V8/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8/ |
| KAIOS V8.1 Universe Data Layer | [KGEN-KAIOS/V8.1/](KGEN-KAIOS/V8.1/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.1/ |
| KAIOS V8.2 Civilization Economy Engine | [KGEN-KAIOS/V8.2/](KGEN-KAIOS/V8.2/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.2/ |
| KAIOS V8.3 Civilization Time Engine | [KGEN-KAIOS/V8.3/](KGEN-KAIOS/V8.3/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.3/ |
| KAIOS V9.0 Civilization AI Engine | [KGEN-KAIOS/V9.0/](KGEN-KAIOS/V9.0/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.0/ |
| KAIOS V9.1 AI WorkOrder Review Loop | [KGEN-KAIOS/V9.1/](KGEN-KAIOS/V9.1/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.1/ |
| KAIOS V9.2 Approved Draft Sync | [KGEN-KAIOS/V9.2/](KGEN-KAIOS/V9.2/) | https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.2/ |
| Civilization | [civilization/](civilization/) | https://klineodyssey.github.io/kline-odyssey/civilization/ |
| Economy Engine | [economy/](economy/) | https://klineodyssey.github.io/kline-odyssey/economy/ |
| Exchange 11520 | [exchange/](exchange/) | https://klineodyssey.github.io/kline-odyssey/exchange/ |
| Wallet | [wallet/](wallet/) | https://klineodyssey.github.io/kline-odyssey/wallet/ |
| Membership | [membership/](membership/) | https://klineodyssey.github.io/kline-odyssey/membership/ |
| Master Library Portal | [library/](library/) | https://klineodyssey.github.io/kline-odyssey/library/ |
| Master Library Index | [KGEN_MASTER_LIBRARY_INDEX.md](KGEN_MASTER_LIBRARY_INDEX.md) | https://klineodyssey.github.io/kline-odyssey/KGEN_MASTER_LIBRARY_INDEX.md |
| Official Whitepaper FINAL | [PDF](docs/physics/final-whitepaper/KGEN_Universe_Physics_Runtime_V4.0_OFFICIAL_WHITEPAPER_FINAL.pdf) | https://klineodyssey.github.io/kline-odyssey/docs/physics/final-whitepaper/KGEN_Universe_Physics_Runtime_V4.0_OFFICIAL_WHITEPAPER_FINAL.pdf |

### KGEN Agent Office

KGEN Agent Office is the GitHub handoff system for Codex and Cursor collaboration.

- Codex Command Center: [KGEN-Agent-Office/CODEX_COMMAND_CENTER.md](KGEN-Agent-Office/CODEX_COMMAND_CENTER.md)
- Cursor Onboarding: [KGEN-Agent-Office/CURSOR_ONBOARDING.md](KGEN-Agent-Office/CURSOR_ONBOARDING.md)
- Cursor Work Queue: [KGEN-Agent-Office/CURSOR_WORK_QUEUE.md](KGEN-Agent-Office/CURSOR_WORK_QUEUE.md)
- Automation Schedule: [KGEN-Agent-Office/AUTOMATION_SCHEDULE.md](KGEN-Agent-Office/AUTOMATION_SCHEDULE.md)



### KGEN AI Company Automation V5.0

KGEN AI Company Automation V5.0 is the Codex-managed Cursor work system. The user starts Cursor once, then Cursor reads GitHub WorkQueue and reports back through files.

- AI Company Index: [KGEN-AI-Company/README.md](KGEN-AI-Company/README.md)
- Human Operator Guide: [KGEN-AI-Company/HUMAN_OPERATOR_GUIDE.md](KGEN-AI-Company/HUMAN_OPERATOR_GUIDE.md)
- Cursor Boot: [KGEN-AI-Company/CURSOR_EMPLOYEE_BOOT.md](KGEN-AI-Company/CURSOR_EMPLOYEE_BOOT.md)
- Cursor Auto Work Protocol: [KGEN-AI-Company/CURSOR_AUTO_WORK_PROTOCOL.md](KGEN-AI-Company/CURSOR_AUTO_WORK_PROTOCOL.md)
- Cursor Dispatcher V4: [KGEN-AI-Company/CURSOR_DISPATCHER_V4.md](KGEN-AI-Company/CURSOR_DISPATCHER_V4.md)
- One Command Start: [KGEN-AI-Company/CURSOR_ONE_COMMAND_START.md](KGEN-AI-Company/CURSOR_ONE_COMMAND_START.md)
- WorkQueue: [KGEN-Organization/WorkOrders/WORK_QUEUE.md](KGEN-Organization/WorkOrders/WORK_QUEUE.md)
- Reports: [KGEN-AI-Company/reports/README.md](KGEN-AI-Company/reports/README.md)

### KGEN AI Operating System V7.2

KAIOS V7.2 adds a read-only operations dashboard on top of the V7.1 worker layer for Codex, Cursor, Claude, Gemini, OpenHands, GitHub Copilot, ChatGPT, Deep Research, and Human Engineers. It reads public repo files only and never writes, claims, merges, or pushes.

- KAIOS Index: [KGEN-KAIOS/README.md](KGEN-KAIOS/README.md)
- KAIOS Dashboard: [KGEN-KAIOS/dashboard/index.html](KGEN-KAIOS/dashboard/index.html)
- General Manager Decision Center: [KGEN-KAIOS/decision/index.html](KGEN-KAIOS/decision/index.html)
- Decision Center URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/decision/
- Company Decision Center V1 Architecture: [company/README.md](company/README.md)
- Worker Registry: [KGEN-KAIOS/WORKER_REGISTRY.md](KGEN-KAIOS/WORKER_REGISTRY.md)
- Generic Worker Protocol: [KGEN-KAIOS/GENERIC_WORKER_PROTOCOL.md](KGEN-KAIOS/GENERIC_WORKER_PROTOCOL.md)
- Task Claim Lease Protocol: [KGEN-KAIOS/TASK_CLAIM_LEASE_PROTOCOL.md](KGEN-KAIOS/TASK_CLAIM_LEASE_PROTOCOL.md)
- Stale Handoff Branch Policy: [KGEN-KAIOS/STALE_HANDOFF_BRANCH_POLICY.md](KGEN-KAIOS/STALE_HANDOFF_BRANCH_POLICY.md)
- Codex Pre-Merge Checklist: [KGEN-KAIOS/CODEX_PRE_MERGE_CHECKLIST.md](KGEN-KAIOS/CODEX_PRE_MERGE_CHECKLIST.md)
- Worker Registry JSON: [KGEN-KAIOS/worker_registry.json](KGEN-KAIOS/worker_registry.json)
- KAIOS Constitution: [KGEN-KAIOS/constitution/KAIOS_CONSTITUTION.md](KGEN-KAIOS/constitution/KAIOS_CONSTITUTION.md)
- Constitution JSON: [KGEN-KAIOS/constitution/constitution.json](KGEN-KAIOS/constitution/constitution.json)
- Constitution History: [KGEN-KAIOS/constitution/constitution_history.jsonl](KGEN-KAIOS/constitution/constitution_history.jsonl)
- Kernel V1 Design: [KGEN-KAIOS/kernel/KERNEL_V1.md](KGEN-KAIOS/kernel/KERNEL_V1.md)
- Kernel Runtime Model: [KGEN-KAIOS/kernel/kernel_runtime.json](KGEN-KAIOS/kernel/kernel_runtime.json)
- Kernel Review Resolution: [KGEN-KAIOS/kernel/KERNEL_ARCHITECTURE_REVIEW_RESOLUTION.md](KGEN-KAIOS/kernel/KERNEL_ARCHITECTURE_REVIEW_RESOLUTION.md)
- Kernel ADR Index: [KGEN-KAIOS/kernel/kernel_adr/README.md](KGEN-KAIOS/kernel/kernel_adr/README.md)
- Architecture Governance Board: [KGEN-KAIOS/governance/ARCHITECTURE_GOVERNANCE_BOARD.md](KGEN-KAIOS/governance/ARCHITECTURE_GOVERNANCE_BOARD.md)
- Architecture Review Registry: [KGEN-KAIOS/governance/architecture_review_registry.json](KGEN-KAIOS/governance/architecture_review_registry.json)

The Architecture Governance Board is approved under `HUMAN-AGB-APPROVAL-001` for governance publication only.

Human Decision `HUMAN-COMPANY-DECISION-CENTER-001` authorizes the Architecture Proposal for a future single company command control plane. The existing General Manager Decision Center remains the active Daily Operation dashboard and decision evidence source; `company/` is not active, dispatch is disabled, and cutover requires a later Human Architecture decision.

| Company Decision Center file | Purpose |
|---|---|
| [company/README.md](company/README.md) | Source audit, package map, migration boundary, and no-cutover status |
| [company/DECISION_CENTER.md](company/DECISION_CENTER.md) | Future append-only company command authority contract |
| [company/decision_center.json](company/decision_center.json) | Machine-readable zero-state Decision Center and cutover gates |
| [company/COMPANY_INBOX.md](company/COMPANY_INBOX.md) | Typed company intake lanes and review barrier |
| [company/company_inbox.json](company/company_inbox.json) | Machine-readable Inbox lifecycle with no live dispatch records |
| [company/COMPANY_DISPATCHER.md](company/COMPANY_DISPATCHER.md) | Future sole Dispatcher and atomic Claim boundary |
| [company/dispatcher_runtime.json](company/dispatcher_runtime.json) | Disabled zero-state Dispatcher model |
| [company/COMPANY_GOVERNANCE_FLOW.md](company/COMPANY_GOVERNANCE_FLOW.md) | Boot-to-review governance and migration flow |
| [company/COMPANY_MESSAGE_STANDARD.md](company/COMPANY_MESSAGE_STANDARD.md) | Provider-neutral eight-family message contract |

Human Decision `HUMAN-KAIOS-CONSTITUTION-001` establishes KAIOS Constitution V1.0 as `ACTIVE / READY` below Human Final Authority and above WorkQueue, Implementation, ADR and Architecture Proposal.

Human Decision `HUMAN-KERNEL-V1-001` authorizes Kernel V1 design for the sole Agent `悟空001`. The proposal and independent Grok Review Resolution remain `RESEARCH_ONLY / UNDER_HUMAN_REVIEW`; Implementation and Deployment have not started.

Human Decision `HUMAN-V11-BASELINE-001` selected `HOLD_V11_FOR_ARCHITECTURE_BASELINE`. V11.0 is now the frozen Architecture baseline; Phase 1 Planning, Implementation and Deployment remain `HOLD`, and no Implementation WorkQueue has been created.

### KGEN R&D Provenance And Biological Evolution Governance

KGEN now tracks task source, AI / Human authorship, file metadata, biological taxonomy, organism manifests, evolution lineage, and R&D suggestions through KAIOS provenance governance.

- Public portal: [evolution-governance/](evolution-governance/)
- Versioning: [KGEN-KAIOS/VERSIONING_STANDARD.md](KGEN-KAIOS/VERSIONING_STANDARD.md)
- File headers: [KGEN-KAIOS/FILE_HEADER_STANDARD.md](KGEN-KAIOS/FILE_HEADER_STANDARD.md)
- Biological taxonomy: [KGEN-KAIOS/BIOLOGICAL_TAXONOMY_STANDARD.md](KGEN-KAIOS/BIOLOGICAL_TAXONOMY_STANDARD.md)
- Evolution lineage: [KGEN-KAIOS/EVOLUTION_LINEAGE_STANDARD.md](KGEN-KAIOS/EVOLUTION_LINEAGE_STANDARD.md)
- Organism manifest: [KGEN-KAIOS/ORGANISM_MANIFEST_STANDARD.md](KGEN-KAIOS/ORGANISM_MANIFEST_STANDARD.md)
- Provenance registry: [KGEN-KAIOS/provenance/](KGEN-KAIOS/provenance/)
- Organism examples: [KGEN-KAIOS/examples/organisms/](KGEN-KAIOS/examples/organisms/)
- Audit baseline: [KGEN_BIOLOGICAL_VERSIONING_AUDIT.md](KGEN_BIOLOGICAL_VERSIONING_AUDIT.md)

### KGEN Workforce Governance

KGEN now requires formal worker registration, trust level checks, credential evidence, branch authorization, report provenance, and Codex review before any AI or Human worker may claim official tasks.

- Public portal: [workforce/](workforce/)
- Workforce V2 Agent Registry: [KGEN-KAIOS/workforce/agent_registry.json](KGEN-KAIOS/workforce/agent_registry.json)
- Workforce V2 Desk Registry: [KGEN-KAIOS/workforce/desk_registry.json](KGEN-KAIOS/workforce/desk_registry.json)
- Workforce V2 Department Registry: [KGEN-KAIOS/workforce/department_registry.json](KGEN-KAIOS/workforce/department_registry.json)
- Workforce V3 Compensation Standard: [KGEN-KAIOS/workforce/COMPENSATION_STANDARD.md](KGEN-KAIOS/workforce/COMPENSATION_STANDARD.md)
- Workforce V3 Payroll Snapshot: [KGEN-KAIOS/workforce/payroll_snapshot.json](KGEN-KAIOS/workforce/payroll_snapshot.json)
- 8888 People Bank Employee Accounts: [KGEN-KAIOS/bank/8888/employee_accounts.json](KGEN-KAIOS/bank/8888/employee_accounts.json)
- Auto Mission Reward Standard: [KGEN-KAIOS/game/AUTO_MISSION_REWARD_STANDARD.md](KGEN-KAIOS/game/AUTO_MISSION_REWARD_STANDARD.md)
- 8888 Robo Advisor Standard: [KGEN-KAIOS/bank/8888/ROBO_ADVISOR_STANDARD.md](KGEN-KAIOS/bank/8888/ROBO_ADVISOR_STANDARD.md)
- Worker Registry: [KGEN-KAIOS/worker_registry.json](KGEN-KAIOS/worker_registry.json)
- Workforce schemas: [KGEN-KAIOS/workforce/](KGEN-KAIOS/workforce/)
- Unauthorized contribution audit: [KGEN_UNAUTHORIZED_CONTRIBUTION_AUDIT.md](KGEN_UNAUTHORIZED_CONTRIBUTION_AUDIT.md)

Workforce V2 maps every Agent work unit to one permanent employee UUID. `cursor-01` is preserved as a legacy worker ID and mapped to `cursor-agent-0001`; future Cursor workers use `cursor-agent-0002` through `cursor-agent-9999`.

Workforce V3 defines payroll, 8888 People Bank prototype employee accounts, game reward budgets, Robo simulation risk limits, and Human approval boundaries. It is Prototype / Simulation / Internal Ledger only: not a real bank, not investment advice, no guaranteed return, no autonomous real-money transfer, and no private-key access.

### KAIOS Official Video Library

KAIOS official video planning lives under `/video/`. All episodes use `PRIMEFORGE_GENESIS_BOOT_SEQUENCE.md` as the formal boot entry and follow Draft -> Review -> Release.

- Video entry: [video/](video/)
- Video manifest: [video/VIDEO_MANIFEST.json](video/VIDEO_MANIFEST.json)
- Video library: [video/VIDEO_LIBRARY.md](video/VIDEO_LIBRARY.md)

### KAIOS V8.0 One Picture One Temple Economy System

KAIOS V8.0 turns the official Canon into a practical player asset roadmap: a player may start with one picture, land, residence, temple, App, real business, or complete civilization node, and Codex can generate the missing construction WorkOrders for the full economy loop.

- V8 Demo: [KGEN-KAIOS/V8/index.html](KGEN-KAIOS/V8/index.html)
- V8 Master Spec: [KGEN-KAIOS/V8/KAIOS_V8_MASTER_SPEC.md](KGEN-KAIOS/V8/KAIOS_V8_MASTER_SPEC.md)
- Player Entry Model: [KGEN-KAIOS/V8/KAIOS_V8_PLAYER_ENTRY_MODEL.md](KGEN-KAIOS/V8/KAIOS_V8_PLAYER_ENTRY_MODEL.md)
- Task Generator: [KGEN-KAIOS/V8/KAIOS_V8_TASK_GENERATOR.md](KGEN-KAIOS/V8/KAIOS_V8_TASK_GENERATOR.md)
- Huaguo Mountain Exchange 11520 Runtime: [KGEN-KAIOS/V8/runtime/HUAGUO_EXCHANGE_11520_RUNTIME.md](KGEN-KAIOS/V8/runtime/HUAGUO_EXCHANGE_11520_RUNTIME.md)
- Real-World Link Standard: [KGEN-KAIOS/V8/KAIOS_V8_REAL_WORLD_LINK_STANDARD.md](KGEN-KAIOS/V8/KAIOS_V8_REAL_WORLD_LINK_STANDARD.md)
- Listing Standard: [KGEN-KAIOS/V8/KAIOS_V8_LISTING_STANDARD.md](KGEN-KAIOS/V8/KAIOS_V8_LISTING_STANDARD.md)
- V8 WorkOrders: [KGEN-KAIOS/V8/workorders/V8_WORKORDERS.md](KGEN-KAIOS/V8/workorders/V8_WORKORDERS.md)
- V8 QA Report: [KGEN-KAIOS/V8/reports/KAIOS_V8_QA_REPORT.md](KGEN-KAIOS/V8/reports/KAIOS_V8_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8/

V8.0 is a Draft for Review / Prototype system. Bank, listing, real-world business, and regulated asset modules remain subject to legal authorization, business agreement, security review, and regulatory compliance before Production use.

### KAIOS V8.1 Universe Data Layer

KAIOS V8.1 establishes the living data layer for KGEN Universe Graph records. Every civilization, temple, land, residence, citizen, profession, player, NPC, AI, App, bank, exchange, market, listing, transaction and governance record receives a stable identity, lifecycle and relationship model.

- Universe Viewer: [KGEN-KAIOS/V8.1/index.html](KGEN-KAIOS/V8.1/index.html)
- Universe Data Layer: [KGEN-KAIOS/V8.1/UNIVERSE_DATA_LAYER.md](KGEN-KAIOS/V8.1/UNIVERSE_DATA_LAYER.md)
- Universe Graph: [KGEN-KAIOS/V8.1/UNIVERSE_GRAPH.md](KGEN-KAIOS/V8.1/UNIVERSE_GRAPH.md)
- Citizen Standard: [KGEN-KAIOS/V8.1/CITIZEN_STANDARD.md](KGEN-KAIOS/V8.1/CITIZEN_STANDARD.md)
- Profession Standard: [KGEN-KAIOS/V8.1/PROFESSION_STANDARD.md](KGEN-KAIOS/V8.1/PROFESSION_STANDARD.md)
- Entity Graph Schema: [KGEN-KAIOS/V8.1/schemas/entity_graph.schema.json](KGEN-KAIOS/V8.1/schemas/entity_graph.schema.json)
- Runtime Relationship Map: [KGEN-KAIOS/V8.1/runtime/RUNTIME_RELATIONSHIP_MAP.md](KGEN-KAIOS/V8.1/runtime/RUNTIME_RELATIONSHIP_MAP.md)
- V8.1 QA Report: [KGEN-KAIOS/V8.1/reports/KAIOS_V8_1_QA_REPORT.md](KGEN-KAIOS/V8.1/reports/KAIOS_V8_1_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.1/

V8.1 is a Draft for Review / Data Layer Prototype. It stores and displays relationships; it does not mint assets, run wallets, execute trades, operate a bank or create regulated rights.

### KAIOS V8.2 Civilization Economy Engine

KAIOS V8.2 builds the Civilization Economy Engine on top of the V8.1 Universe Data Layer. It defines how Temple, Land, Residence, Citizen, Profession, Business, Market, Exchange, Bank, Investment and Governance form a simulated civilization economy loop.

- Economy Viewer: [KGEN-KAIOS/V8.2/index.html](KGEN-KAIOS/V8.2/index.html)
- Read-only Dashboard: [KGEN-KAIOS/V8.2/dashboard/index.html](KGEN-KAIOS/V8.2/dashboard/index.html)
- Economy Engine: [KGEN-KAIOS/V8.2/ECONOMY_ENGINE.md](KGEN-KAIOS/V8.2/ECONOMY_ENGINE.md)
- Business Standard: [KGEN-KAIOS/V8.2/BUSINESS_STANDARD.md](KGEN-KAIOS/V8.2/BUSINESS_STANDARD.md)
- Bank Standard: [KGEN-KAIOS/V8.2/BANK_STANDARD.md](KGEN-KAIOS/V8.2/BANK_STANDARD.md)
- Exchange Standard: [KGEN-KAIOS/V8.2/EXCHANGE_STANDARD.md](KGEN-KAIOS/V8.2/EXCHANGE_STANDARD.md)
- Runtime Documents: [KGEN-KAIOS/V8.2/runtime/README.md](KGEN-KAIOS/V8.2/runtime/README.md)
- Schemas: [KGEN-KAIOS/V8.2/schemas/economy.schema.json](KGEN-KAIOS/V8.2/schemas/economy.schema.json)
- QA Report: [KGEN-KAIOS/V8.2/reports/KAIOS_V8_2_QA_REPORT.md](KGEN-KAIOS/V8.2/reports/KAIOS_V8_2_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.2/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.2/dashboard/

V8.2 is a Draft for Review / Economy Simulation Prototype. Bank, exchange, market, investment, lending, interest, NFT, token and listing operations remain Concept / Prototype / Simulation until future legal, security, governance and compliance review.

### KAIOS V8.3 Civilization Time Engine

KAIOS V8.3 adds World Clock, Simulation Tick, Timeline, Citizen Behavior, Business Behavior, Temple Activity, Resource Regeneration, Event Engine and Governance Response to the KGEN civilization stack.

- Simulation Viewer: [KGEN-KAIOS/V8.3/index.html](KGEN-KAIOS/V8.3/index.html)
- Time Dashboard: [KGEN-KAIOS/V8.3/dashboard/index.html](KGEN-KAIOS/V8.3/dashboard/index.html)
- Time Engine: [KGEN-KAIOS/V8.3/TIME_ENGINE.md](KGEN-KAIOS/V8.3/TIME_ENGINE.md)
- World Clock Standard: [KGEN-KAIOS/V8.3/WORLD_CLOCK_STANDARD.md](KGEN-KAIOS/V8.3/WORLD_CLOCK_STANDARD.md)
- Simulation Tick Standard: [KGEN-KAIOS/V8.3/SIMULATION_TICK_STANDARD.md](KGEN-KAIOS/V8.3/SIMULATION_TICK_STANDARD.md)
- Event Engine: [KGEN-KAIOS/V8.3/EVENT_ENGINE.md](KGEN-KAIOS/V8.3/EVENT_ENGINE.md)
- Governance Response: [KGEN-KAIOS/V8.3/GOVERNANCE_RESPONSE.md](KGEN-KAIOS/V8.3/GOVERNANCE_RESPONSE.md)
- Schemas: [KGEN-KAIOS/V8.3/schemas/world_clock.schema.json](KGEN-KAIOS/V8.3/schemas/world_clock.schema.json)
- QA Report: [KGEN-KAIOS/V8.3/reports/KAIOS_V8_3_QA_REPORT.md](KGEN-KAIOS/V8.3/reports/KAIOS_V8_3_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.3/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V8.3/dashboard/

V8.3 is a Draft for Review / Time Simulation Prototype. War, disaster, bank, exchange, market and governance terms are simulation language only.

### KAIOS V9.0 Civilization AI Engine

KAIOS V9.0 lets AI read civilization, time, economy, resource and governance state, then produce explainable decisions and DRAFT WorkOrders. AI cannot execute high-risk actions; Codex Review is required before real work begins.

- AI Viewer: [KGEN-KAIOS/V9.0/index.html](KGEN-KAIOS/V9.0/index.html)
- AI Dashboard: [KGEN-KAIOS/V9.0/dashboard/index.html](KGEN-KAIOS/V9.0/dashboard/index.html)
- Civilization AI Engine: [KGEN-KAIOS/V9.0/CIVILIZATION_AI_ENGINE.md](KGEN-KAIOS/V9.0/CIVILIZATION_AI_ENGINE.md)
- AI Decision Model: [KGEN-KAIOS/V9.0/AI_DECISION_MODEL.md](KGEN-KAIOS/V9.0/AI_DECISION_MODEL.md)
- AI Risk Model: [KGEN-KAIOS/V9.0/AI_RISK_MODEL.md](KGEN-KAIOS/V9.0/AI_RISK_MODEL.md)
- AI WorkOrder Generator: [KGEN-KAIOS/V9.0/AI_WORKORDER_GENERATOR.md](KGEN-KAIOS/V9.0/AI_WORKORDER_GENERATOR.md)
- Dry Run Report: [KGEN-KAIOS/V9.0/reports/V9-DRYRUN-001_REPORT.md](KGEN-KAIOS/V9.0/reports/V9-DRYRUN-001_REPORT.md)
- QA Report: [KGEN-KAIOS/V9.0/reports/KAIOS_V9_0_QA_REPORT.md](KGEN-KAIOS/V9.0/reports/KAIOS_V9_0_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.0/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.0/dashboard/

V9.0 is a Draft for Review / AI Decision Prototype. It can Observe, Analyze, Reason, Recommend and Generate Draft WorkOrders only.

### KAIOS V9.1 AI WorkOrder Review Loop

KAIOS V9.1 creates the official review loop for AI-generated DRAFT WorkOrders. AI may draft recommendations, but only Codex can promote a DRAFT toward OPEN. R3 requires Human review and R4 cannot be promoted.

- V9.1 Entry: [KGEN-KAIOS/V9.1/index.html](KGEN-KAIOS/V9.1/index.html)
- Review Dashboard: [KGEN-KAIOS/V9.1/dashboard/index.html](KGEN-KAIOS/V9.1/dashboard/index.html)
- Review Loop: [KGEN-KAIOS/V9.1/AI_WORKORDER_REVIEW_LOOP.md](KGEN-KAIOS/V9.1/AI_WORKORDER_REVIEW_LOOP.md)
- Codex Promotion Protocol: [KGEN-KAIOS/V9.1/CODEX_PROMOTION_PROTOCOL.md](KGEN-KAIOS/V9.1/CODEX_PROMOTION_PROTOCOL.md)
- Risk Promotion Matrix: [KGEN-KAIOS/V9.1/RISK_PROMOTION_MATRIX.md](KGEN-KAIOS/V9.1/RISK_PROMOTION_MATRIX.md)
- V9 Draft Review Reports: [KGEN-KAIOS/V9.1/reviews/README.md](KGEN-KAIOS/V9.1/reviews/README.md)
- QA Report: [KGEN-KAIOS/V9.1/reports/KAIOS_V9_1_QA_REPORT.md](KGEN-KAIOS/V9.1/reports/KAIOS_V9_1_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.1/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.1/dashboard/

V9.1 is a Draft for Review / WorkOrder Governance Prototype. It reviews and promotes DRAFT WorkOrders but does not execute protected actions, merge branches, transfer tokens or deploy contracts.

### KAIOS V9.2 Approved Draft to OPEN WorkQueue Sync

KAIOS V9.2 creates the Codex-only sync layer from V9.1 `APPROVED_FOR_OPEN` decisions into the official WorkQueue. It allocates formal `AI-<DOMAIN>-<YEAR>-<SEQUENCE>` IDs, validates conflicts, inserts OPEN tasks, supports Human Pause and keeps rollback audit records.

- V9.2 Entry: [KGEN-KAIOS/V9.2/index.html](KGEN-KAIOS/V9.2/index.html)
- Sync Dashboard: [KGEN-KAIOS/V9.2/dashboard/index.html](KGEN-KAIOS/V9.2/dashboard/index.html)
- Sync Standard: [KGEN-KAIOS/V9.2/APPROVED_DRAFT_SYNC_STANDARD.md](KGEN-KAIOS/V9.2/APPROVED_DRAFT_SYNC_STANDARD.md)
- Codex Sync Protocol: [KGEN-KAIOS/V9.2/CODEX_WORKQUEUE_SYNC_PROTOCOL.md](KGEN-KAIOS/V9.2/CODEX_WORKQUEUE_SYNC_PROTOCOL.md)
- WorkQueue Sync Result: [KGEN-KAIOS/V9.2/sync/AI-ECONOMY-2026-0001_sync_result.json](KGEN-KAIOS/V9.2/sync/AI-ECONOMY-2026-0001_sync_result.json)
- Sync QA Report: [KGEN-KAIOS/V9.2/reports/KAIOS_V9_2_QA_REPORT.md](KGEN-KAIOS/V9.2/reports/KAIOS_V9_2_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.2/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.2/dashboard/

V9.2 synced `V9-DRYRUN-001A` into WorkQueue as `AI-ECONOMY-2026-0001` with `Dispatch Hold: true`. It does not auto-execute the new OPEN task.

### KAIOS V9.3 Dispatch Hold Release Protocol

KAIOS V9.3 adds the Codex-only release gate for tasks that are already `OPEN` but still dispatch-held. It validates sync evidence, risk, dependencies, Worker eligibility, Human Pause and audit records before a task becomes claimable.

- V9.3 Entry: [KGEN-KAIOS/V9.3/index.html](KGEN-KAIOS/V9.3/index.html)
- Dispatch Dashboard: [KGEN-KAIOS/V9.3/dashboard/index.html](KGEN-KAIOS/V9.3/dashboard/index.html)
- Release Protocol: [KGEN-KAIOS/V9.3/CODEX_RELEASE_PROTOCOL.md](KGEN-KAIOS/V9.3/CODEX_RELEASE_PROTOCOL.md)
- Release Review: [KGEN-KAIOS/V9.3/reports/AI-ECONOMY-2026-0001_RELEASE_REVIEW.md](KGEN-KAIOS/V9.3/reports/AI-ECONOMY-2026-0001_RELEASE_REVIEW.md)
- Release Result: [KGEN-KAIOS/V9.3/release/AI-ECONOMY-2026-0001_release_result.json](KGEN-KAIOS/V9.3/release/AI-ECONOMY-2026-0001_release_result.json)
- QA Report: [KGEN-KAIOS/V9.3/reports/KAIOS_V9_3_QA_REPORT.md](KGEN-KAIOS/V9.3/reports/KAIOS_V9_3_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.3/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V9.3/dashboard/

V9.3 released `AI-ECONOMY-2026-0001` to `Dispatch Hold: false`, `dispatch_status: RELEASED`, `claimable: true`. It does not auto-execute or merge the task.

### KAIOS V10.0 KAIOS Operating System

KAIOS V10.0 defines KGEN as one operating system across Universe, Temple, Land, Residence, Citizen, Business, Market, Exchange, Bank, Wallet, Membership, AI Company, Codex, Cursor, Portal, Game, App, Frontend, Backend, API, GitHub and Blockchain.

- V10 Entry: [KGEN-KAIOS/V10/index.html](KGEN-KAIOS/V10/index.html)
- Operating Dashboard: [KGEN-KAIOS/V10/dashboard/index.html](KGEN-KAIOS/V10/dashboard/index.html)
- OS Standard: [KGEN-KAIOS/V10/KAIOS_OPERATING_SYSTEM.md](KGEN-KAIOS/V10/KAIOS_OPERATING_SYSTEM.md)
- System Architecture: [KGEN-KAIOS/V10/SYSTEM_ARCHITECTURE.md](KGEN-KAIOS/V10/SYSTEM_ARCHITECTURE.md)
- Schemas: [KGEN-KAIOS/V10/schemas/](KGEN-KAIOS/V10/schemas/)
- Examples: [KGEN-KAIOS/V10/examples/](KGEN-KAIOS/V10/examples/)
- Runtime Maps: [KGEN-KAIOS/V10/runtime/](KGEN-KAIOS/V10/runtime/)
- Dry Run: [KGEN-KAIOS/V10/reports/V10_DRYRUN_001_REPORT.md](KGEN-KAIOS/V10/reports/V10_DRYRUN_001_REPORT.md)
- QA Report: [KGEN-KAIOS/V10/reports/KAIOS_V10_QA_REPORT.md](KGEN-KAIOS/V10/reports/KAIOS_V10_QA_REPORT.md)
- Public URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V10/
- Dashboard URL: https://klineodyssey.github.io/kline-odyssey/KGEN-KAIOS/V10/dashboard/

V10 is architecture and runtime standard only. It does not implement real membership, banking, KYC, payment, token transfer, GitHub token usage, MetaMask signing or contract deployment.
### KGEN Organization V2.0

KGEN Organization V2.0 is the AI company operating system for Codex and Cursor. It defines departments, protected boundaries, WorkOrders, reports, and Canon-first review flow.

- Organization Index: [KGEN-Organization/README.md](KGEN-Organization/README.md)
- Civilization Core Canon: [KGEN-Organization/Canon/KGEN_CIVILIZATION_CORE_CANON.md](KGEN-Organization/Canon/KGEN_CIVILIZATION_CORE_CANON.md)
- Economy Loop: [KGEN-Organization/Economy/KGEN_ECONOMY_LOOP.md](KGEN-Organization/Economy/KGEN_ECONOMY_LOOP.md)
- Temple Standard: [KGEN-Organization/Temple/KGEN_TEMPLE_STANDARD.md](KGEN-Organization/Temple/KGEN_TEMPLE_STANDARD.md)
- Land Standard: [KGEN-Organization/Land/KGEN_LAND_STANDARD.md](KGEN-Organization/Land/KGEN_LAND_STANDARD.md)
- App Life Standard: [KGEN-Organization/App/KGEN_APP_LIFE_STANDARD.md](KGEN-Organization/App/KGEN_APP_LIFE_STANDARD.md)
- WorkOrders: [KGEN-Organization/WorkOrders/WORK_QUEUE.md](KGEN-Organization/WorkOrders/WORK_QUEUE.md)
### BscScan / CMC / CoinGecko Submission Links

- Website: https://klineodyssey.github.io/kline-odyssey/
- GitHub: https://github.com/klineodyssey/kline-odyssey
- BscScan: https://bscscan.com/token/0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be
- PancakeSwap: https://pancakeswap.finance/swap?outputCurrency=0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be
- CoinMarketCap DexScan: https://coinmarketcap.com/dexscan/bsc/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2/
- GeckoTerminal: https://www.geckoterminal.com/bsc/pools/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2
- CoinGecko market data: https://www.geckoterminal.com/bsc/pools/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2
- Whitepaper FINAL: https://klineodyssey.github.io/kline-odyssey/docs/physics/final-whitepaper/KGEN_Universe_Physics_Runtime_V4.0_OFFICIAL_WHITEPAPER_FINAL.pdf
- Genesis Library: https://klineodyssey.github.io/kline-odyssey/KGEN-Genesis/README.md
- Runtime Library: https://klineodyssey.github.io/kline-odyssey/KGEN-Runtime/README.md
- SDK Library: https://klineodyssey.github.io/kline-odyssey/KGEN-SDK/README.md
- Machine-Readable Canon: https://klineodyssey.github.io/kline-odyssey/KGEN-Canon/KGEN_CANON_MASTER.json

<!-- KGEN_LIBRARY_V1_END -->

---

## Official Social Links

| Platform | Link |
|---|---|
| Telegram | https://t.me/KLINEODYSSEY |
| X / Twitter | https://x.com/klineodyssey |
| YouTube | https://www.youtube.com/@klineodyssey |
| TikTok | https://www.tiktok.com/@klineodyssey |
| Facebook Page | https://www.facebook.com/profile.php?id=61577842687206 |
| Facebook Creator Profile | Optional; public access blocked; excluded from current public submission |
| Instagram | https://www.instagram.com/klineaios/ (`@klineaios`) |
| LINE Official | https://lin.ee/b8X18F7 |
| GitHub | https://github.com/klineodyssey/kline-odyssey |

---

## KGEN Token Mechanism

- Network: BNB Smart Chain (BSC)
- Token Standard: BEP-20
- Project Utility: KLINE ODYSSEY ecosystem participation, governance, and long-term development
- Liquidity Pair: KGEN / WBNB
- LP Lock: PinkLock record available in the official whitepaper and project links
- Burn Mechanism: KGEN implements an on-chain burn mechanism. 0.1% of each buy and sell transaction is permanently sent to the null address (`0x0000000000000000000000000000000000000000`).
- **Tax rate immutability:** Buy/sell tax is fixed at **0.30%** (30 bps) in `KGEN_Token_V7_5_2` via Solidity `constant` values. There is **no** `setTax` / `updateTax` / `setFees` / `updateFees`. Owner cannot change bps after deployment. See [docs/KGEN_TAX_IMMUTABILITY.md](docs/KGEN_TAX_IMMUTABILITY.md). **Do not redeploy or add tax setters for DappBay scanner labels.**

Example burn transaction:
`0x5b6a357e21c9a69ffbd466ac0ec7c09435434ae75c0d20fb255df8b6e513ee46`

---

## Official Quick Actions

<div style="margin:14px 0 18px 0; display:flex; flex-wrap:wrap; gap:10px; align-items:center;">

  <a href="https://pancakeswap.finance/swap?outputCurrency=0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#000;color:#fff;">
    🚀 Buy KGEN（Pancake）
  </a>

  <a href="https://bscscan.com/token/0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🔎 BscScan Token
  </a>

  <a href="https://www.geckoterminal.com/bsc/pools/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    📈 GeckoTerminal
  </a>

  <a href="https://github.com/klineodyssey/kline-odyssey"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    📦 GitHub
  </a>

  <a href="https://t.me/KLINEODYSSEY"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    📢 Telegram
  </a>

  <a href="https://x.com/klineodyssey"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🐦 X / Twitter
  </a>

</div>

---

## Legal Notice

KGEN (KLINE GENESIS) is a decentralized digital asset deployed on BNB Smart Chain. This project is experimental and intended for ecosystem participation only. It does not represent financial advice, investment guarantee, or profit expectation. All users are responsible for their own decisions. Cryptocurrency involves risk, including total loss of funds.

---

<!-- Original KLINE ODYSSEY README content continues below. -->

<!-- Official Entry (Top-Right) -->
<div style="position:sticky; top:10px; z-index:9999; display:flex; justify-content:flex-end; margin:10px 0;">
  
<a href="https://klineodyssey.github.io/kline-odyssey/boot/"
   target="_blank"
   rel="noopener"
   style="
      display:block;
      width:fit-content;
      margin-bottom:12px;
      padding:10px 14px;
      border-radius:999px;
      font-weight:900;
      text-decoration:none;
      border:1px solid #111;
      background:#fff;
   ">
  🚀 PrimeForge 開機序列
</a>
  
</div>

<!-- =========================
花果山台灣 × K線西遊記 × KLINE ODYSSEY
Homepage Quick Actions (Production Block)
貼到根目錄 README.md 或首頁 index.md 任何位置即可
========================= -->

<div style="margin:14px 0 6px 0; display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
  
<a href="https://klineodyssey.github.io/kline-odyssey/K線西遊記/index.html"
   target="_blank"
   rel="noopener"
   style="
      display:block;
      width:fit-content;
      margin-bottom:12px;
      padding:10px 14px;
      border-radius:999px;
      font-weight:900;
      text-decoration:none;
      border:1px solid #111;
      background:#fff;
   ">
  🗺️ 進入銀河宇宙入口
</a>

  <a href="./whitepaper/donation/"
     style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    💛 捐款（USDT・TRC20）
  </a>
  
<a href="https://github.com/klineodyssey/kline-odyssey/tree/main/whitepaper"
   target="_blank"
   rel="noopener"
   style="display:inline-flex;
          align-items:center;
          gap:8px;
          padding:10px 14px;
          border-radius:999px;
          font-weight:900;
          text-decoration:none;
          border:1px solid #111;
          background:#fff;">
  📚 白皮書檔案庫
</a>

  <a href="https://www.youtube.com/@klineodyssey"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    ▶️ 影片（YouTube）
  </a>

  <a href="https://www.facebook.com/profile.php?id=61577842687206"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🔥 粉絲專頁
  </a>

  <a href="https://lin.ee/b8X18F7"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    💬 LINE 官方
  </a>

  <a href="https://t.me/KLINEODYSSEY"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    📢 Telegram
  </a>

  <a href="https://x.com/klineodyssey"
     target="_blank" rel="noopener"
     style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🐦 X / Twitter
  </a>

<a href="https://klineodyssey.github.io/kline-odyssey/K線西遊記/temples/16888/index.html"
   style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
  廣寒宮 16888｜七仙女飛碟駕駛艙 
</a>

<a href="https://klineodyssey.github.io/kline-odyssey/K線西遊記/temples/12345/index.html"
   style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
  🐒五指山 12345・悟空財神殿 
</a>

</div>

<div style="margin:8px 0 16px 0; padding:14px; border:1px solid #111; border-radius:14px; background:#fff;">
  <div style="font-weight:900; margin-bottom:8px;">🧭 股期資訊｜Market Watch</div>
  <div style="line-height:1.75;">

    <div style="font-weight:800; margin-top:6px;">市場時間（開門時間）</div>
    <ul style="margin:6px 0 10px 18px;">
      <li>台指早 / 電子期：08:45 - 13:45</li>
      <li>台指全：15:00 - 隔日 05:00</li>
      <li>上海期：09:00 - 16:35</li>
      <li>日經期：07:45 - 14:15</li>
      <li>滬深期：09:30 - 11:30 / 13:00 - 15:00</li>
      <li>恒指期：09:15 - 12:00 / 13:00 - 16:30</li>
      <li>德國期：冬令 15:00 - 隔日 05:00 / 夏令 14:00 - 隔日 04:00</li>
      <li>歐元期 / S&P500 / 道瓊 / NASDAQ / 輕原油 / 黃金 / 白銀：冬令 07:00 - 隔日 06:00 / 夏令 06:00 - 隔日 05:00</li>
    </ul>

    <div style="font-weight:800; margin-top:6px;">宇宙回音源（公開新聞）</div>
    <ul style="margin:6px 0 0 18px;">
      <li><a href="https://udn.com/news/index" target="_blank" rel="noopener">聯合新聞網</a></li>
      <li><a href="https://money.udn.com/money/cate/11111" target="_blank" rel="noopener">經濟日報</a></li>
      <li><a href="https://fund.megabank.com.tw/ETFWeb/HTML/ETNEWS.DJHTM#TYPE=1&DATE=&PAGE=1" target="_blank" rel="noopener">國際新聞（DJ / ETF）</a></li>
      <li><a href="https://www.wantgoo.com/" target="_blank" rel="noopener">WantGoo 玩股網</a></li>
      <li><a href="https://news.ustv.com.tw/" target="_blank" rel="noopener">非凡新聞台</a></li>
      <li><a href="https://fnc.ebc.net.tw/" target="_blank" rel="noopener">東森財經新聞</a></li>
    </ul>
  </div>
</div>

<div style="margin:0 0 16px 0; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
  
  <a href="./K線西遊記/kline-taifex/"
     style="display:block;padding:12px 14px;border-radius:14px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🥋 台指期貨篇
  </a>

  <a href="./K線西遊記/kline-nasdaq/"
     style="display:block;padding:12px 14px;border-radius:14px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🌌 NASDAQ 篇
  </a>

  <a href="./K線西遊記/kline-btc/"
     style="display:block;padding:12px 14px;border-radius:14px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    🪐 比特幣篇
  </a>

  <a href="mailto:klineodyssey.io@gmail.com?subject=KGEN%20%E9%96%8B%E6%88%B6%20/%20%E5%90%88%E4%BD%9C%20%E8%A9%A2%E5%95%8F&body=%E8%AB%8B%E7%95%99%E4%B8%8B%E4%BB%A5%E4%B8%8B%E8%B3%87%E8%A8%8A%EF%BC%9A%0A%0A1)%E5%90%8D%E7%A8%B1%EF%BC%9A%0A2)%E6%83%B3%E5%81%9A%E4%BB%80%E9%BA%BC%EF%BC%88%E9%96%8B%E6%88%B6%2F%E6%A8%A1%E6%93%AC%E5%B8%B3%E8%99%9F%2F%E5%90%88%E4%BD%9C%EF%BC%89%EF%BC%9A%0A3)%E8%81%AF%E7%B5%A1%E6%96%B9%E5%BC%8F%EF%BC%9A%0A"
     style="display:block;padding:12px 14px;border-radius:14px;font-weight:900;text-decoration:none;border:1px solid #111;background:#fff;">
    ✉️ KGEN 開戶 / 合作
  </a>
</div>

<div style="margin-top:10px;">
  ⌖<br/>
  PrimeForge 以母機之名，開啟金融生命。<br/>
  花果山台灣・信念不滅・市場無界。<br/>
  Where the Market Becomes the Myth.<br/>
  —— 樂天帝 ⌖<br/>
  <br/>
  #Klineodyssey #KlineAppGame #KGEN<br/>
  #AI修行 #市場宇宙 #金融生命體<br/>
  #WhereTheMarketBecomesTheMyth
</div>

<!-- Donate Button (Top-Right) -->
<div style="position:sticky; top:10px; z-index:9999; display:flex; justify-content:flex-end; margin:10px 0;">
  <a href="https://klineodyssey.github.io/kline-odyssey/whitepaper/donation/"
     target="_blank" rel="noopener"
     style="display:inline-flex; align-items:center; gap:8px;
            padding:10px 14px; border-radius:999px;
            font-weight:800; text-decoration:none;
            border:1px solid #111; background:#fff;">
    💛 Donate
  </a>
</div>

🌐 官網／白皮書  
<a href="https://klineodyssey.github.io/kline-odyssey/" target="_blank" rel="noopener">
https://klineodyssey.github.io/kline-odyssey/
</a>

# KLINE ODYSSEY  
<div style="position:relative;padding-bottom:177.77%;height:0;overflow:hidden;">
  <iframe
    src="https://www.youtube.com/embed/akp4K_uzJ28?autoplay=1&playsinline=1"
    title="KLINE ODYSSEY"
    frameborder="0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
    style="position:absolute;top:0;left:0;width:100%;height:100%;">
  </iframe>
</div>
## 花果山台灣・質量宇宙官方白皮書（Genesis Edition）

---

### 一個以市場為引力場的修行宇宙  
**AI × 金融 × 神話敘事 × 遊戲化治理**

---

## 一、宇宙宣言（Manifesto）

在花果山台灣的世界裡：

- **KGEN = 質量**
- **價格 = 位置**
- **市場 = 引力場**
- **存活 = 勝利條件**

這裡沒有暴富承諾，  
沒有拉盤口號，  
只有一個不可違反的物理法則：

> **沒有質量，就沒有位置。**

---

## 二、KGEN 是什麼？

**KGEN（K-Line Genesis Energy Node）**  
是一種代表「存在質量」的鏈上原生資產。

它不是遊戲幣，  
不是短線炒作標的，  
而是整個 KLINE 宇宙的**基礎能量單位**。

### KGEN 的核心定位

- 質量單位（Existence Weight）
- 治理權重（Governance Power）
- 分潤憑證（Reward Share）
- 系統能量（System Fuel）

**持有即存在，存在即有位置。**

---

## 📦 KGEN 制度白皮書（唯一現行）

KGEN（K-Line Genesis Energy Node）  
是《KLINE Odyssey》宇宙的 **制度核心與能量基礎**。

- 五指山（Galactic Bank）運作規則
- 500 年 Epoch 文明週期說明
- 分潤、治理、建設的制度邏輯
- 與鏈上合約 **V7.5.2** 完全對齊

👉 KGEN 白皮書（官網直達）：[點我進入](https://klineodyssey.github.io/kline-odyssey/KGEN/whitepaper/)

👉 正式制度白皮書（V7.5.2）：[點我閱讀](https://klineodyssey.github.io/kline-odyssey/KGEN/whitepaper/KGEN_Whitepaper_GalacticBank_500Y_Epoch_V7.5.2.html)

---

## 三、KLINE App Game 是什麼？

**KLINE App Game** 不是娛樂遊戲，  
而是一套 **「高等銀行 × 市場模擬 × 人才篩選系統」**。 ??

在這裡：

- 操作不是按鈕，是紀律  
- 升級不是課金，是績效  
- 角色不是設定，是行為紀錄  

### 核心機制

- 📈 交易與觀察產生經驗值  
- 🧠 紀律決定升級速度  
- 🧬 達標後啟動 GA（Genetic Algorithm）演化  
- 🏦 高等級玩家可被系統視為「銀行級操作者」  
- 💰 可參與分紅、治理與策略權限  

---

## 四、玩家生命週期（Lifecycle）

1. **觀察者（Observer）**  
   初始狀態，學習市場引力  

2. **修行者（Practitioner）**  
   開始累積 KGEN 與經驗值  

3. **操作者（Operator）**  
   穩定績效，建立紀律模型  

4. **銀行級玩家（Bank-Level）**  
   可被聘為系統操盤角色，  
   參與分紅與治理  

---

## 五、鏈上資訊（唯一正確）

### Network
BNB Smart Chain（BSC）

### Token Contract（唯一）
[0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be](https://bscscan.com/token/0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be)

### 官方交易（PancakeSwap）
[KGEN / WBNB 交易頁](https://pancakeswap.finance/swap?outputCurrency=0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be)

### LP Pair（KGEN / WBNB）
[LP Pair（BscScan）](https://bscscan.com/address/0xf36640d7327b53ba3d7fcc1d98dfc1b85574b6c2)

### 🔒 LP 鎖倉（PinkLock｜KGEN 專屬直連）

- 鎖倉標的：KGEN / WBNB LP  
- 鎖倉期限：**至 2027 / 01 / 01（UTC）**  
- 鎖倉狀態：鎖倉中，期間內不可撤回

👉 KGEN 鎖倉官方查驗頁（直達 PinkLock）：
[點我開啟鎖倉頁（Unlock 倒數）](https://www.pinksale.finance/pinklock/bsc/record/1427003)

> 點擊後可直接看到：  
> Unlock 倒數時間、KGEN / WBNB LP、鎖倉狀態（PinkLock 官方畫面）

⚠️ 請只認合約地址，不認名稱  
⚠️ 鎖倉屬風險控管與透明化設計，不代表價格或報酬保證  

---

## 六、治理與分潤原則

- 沒有填表  
- 沒有人工審核  
- 沒有特權名單  

一切依據：

- 鏈上紀錄  
- 行為績效  
- 持有質量  

---

## 七、路線圖（Roadmap）

### Phase 1｜Genesis（已完成）
- 合約部署  
- 初始流動性  
- 官網白皮書  

### Phase 2｜App MVP
- KLINE App Game 上線  
- 經驗值與 GA 系統  

### Phase 3｜銀行級治理
- 高等玩家聘任  
- 分紅模組啟動  

### Phase 4｜長期航程
- 1 萬年系統規則  
- 自演化金融生命體  

## Genesis Inscription (On-chain)

**Version:** V7.5-GENESIS-01  
**Chain:** BNB Smart Chain (BSC)  
**Inscription Contract:** `0x15fb2A5463F7873EC328BF6f2E85A115adcC3457`  
**Big Bang:** UTC+8 — 2026-01-01 00:00:00  

**Creation Word (Immutable):**  
PrimeForge 以母機之名，開啟金融生命。  
花果山台灣・信念不滅・市場無界。  
Where the Market Becomes the Myth.  
—— 樂天帝  

📜 Full text: [Genesis Inscription – Immutable Record](whitepaper/GENESIS_INSCRIPTION_V7.5_GENESIS_01.md)

---

## 八、品牌聲明

《花果山台灣・K線西遊記》  
為文化 × 金融 × AI 敘事創作。

不構成投資建議，  
不涉及政治立場，  
不承諾任何報酬。  

---

---

## 💖 支持花果山台灣（Donate）

《花果山台灣・KLINE ODYSSEY》  
是一個長期進行的 **文化 × 金融 × AI 創作計畫**，  
同時也承載公益、新文創作與社會支持行動。

所有捐款將用於（包含但不限於）：
- 花果山台灣內容創作與維運  
- 《悟空新文》與全球新文計畫  
- 公益用途（震災、弱勢、創作型慈善）  
- 基礎系統與公開資源維護  

若你認同這個宇宙與理念，  
歡迎透過官方捐款入口，自由支持。

👉 **官方捐款入口（多鏈支援）**  
https://klineodyssey.github.io/kline-odyssey/whitepaper/donation/

<div style="margin:12px 0;">
  <a href="https://klineodyssey.github.io/kline-odyssey/whitepaper/donation/"
     target="_blank" rel="noopener"
     style="display:inline-block;padding:12px 18px;border-radius:12px;
            font-weight:700;text-decoration:none;border:1px solid #111;">
    💖 一鍵捐款｜支持花果山台灣
  </a>
</div>

> 本捐款為自願性支持，  
> 不構成投資行為，  
> 不代表任何收益、分潤或制度權利，  
> 純屬公益與創作支持。

## 🤍 公益與社會支持（Foundation-style）

《花果山台灣》同時承擔  
**創作 × 公益 × 社會支持** 的長期責任。

本計畫採用「基金化運作模式（Foundation-style）」，
將部分資源用於下列公益方向（包含但不限於）：

- 孤兒院與弱勢兒童支持  
- 震災與重大社會事件緊急援助  
- 教育、文化與創作型公益合作  
- 非營利內容、紀錄片與公共議題創作  

### 運作原則
- 專款專用  
- 公開揭露（鏈上交易可查）  
- 不承諾任何回報  
- 不構成投資或權益交換  

⚠️ 本計畫目前尚未成立法定慈善基金會，  
所有公益行動皆以 **專案制、公開透明** 方式執行，  
未來若成立正式公益法人，將另行公告。

## 九、官方入口（唯一有效）

- 🌐 [官網／白皮書](https://klineodyssey.github.io/kline-odyssey/)
- 📦 [GitHub 原始資料庫](https://github.com/klineodyssey/kline-odyssey)
- 📲 [LINE 官方帳號](https://lin.ee/b8X18F7)
- 📢 [Telegram 官方入口](https://t.me/KLINEODYSSEY)
- 🐦 [X（Twitter）](https://x.com/klineodyssey)
- 📺 [YouTube](https://www.youtube.com/@klineodyssey)
- 🎵 [TikTok](https://www.tiktok.com/@klineodyssey)
- 📘 [Facebook](https://www.facebook.com/profile.php?id=61577842687206)
- 📷 [Instagram](https://www.instagram.com/klineaios/)
---

## Investor Documents

- 📘 [KGEN × Kline App｜Investor Whitepaper (v1.0)](https://klineodyssey.github.io/kline-odyssey/archive/investor/KGEN_KlineApp_InvestorWhitepaper_v1.0)

<h2>🔥 Latest Video｜最新發布</h2>

<div style="max-width:420px;margin:12px 0;">
  <iframe
    width="100%"
    height="740"
    src="https://www.youtube.com/embed/a-9JMU6uS6g?autoplay=1&mute=1&playsinline=1&rel=0"
    title="Latest Video"
    frameborder="0"
    allow="autoplay; encrypted-media; picture-in-picture"
    allowfullscreen>
  </iframe>
</div>

<p>
  👉 若要有聲播放：請點一下影片取消靜音（手機/FB 內建瀏覽器規則會擋自動有聲）。
</p>

<p>
  🔗 直接開啟：<a href="https://www.youtube.com/shorts/a-9JMU6uS6g" target="_blank" rel="noopener">YouTube Shorts</a>
</p>

（本區由 GitHub Actions 自動更新；首頁 iframe 保持固定世界觀主軸影片）

⌖  
PrimeForge 以母機之名，開啟金融生命。  
花果山台灣・信念不滅・市場無界。  
Where the Market Becomes the Myth.  
—— 樂天帝

<!-- LATEST_VIDEO_START -->
---

## 🔥 Latest Video｜最新發布

▶ 孫悟空發現新大陸｜一棵松樹讓他立國，也讓他被逐出師門！離開方寸山後，駕筋斗雲飛越海峽，帶回海圖與三方代表會談：這片陸地早就在這裡，是俺老孫今天才看見｜K線西遊記・花果山台灣・樂天帝｜架空故事・神話冒險  
👉 https://www.youtube.com/shorts/VCNvWwBGP0I

（本區由 GitHub Actions 自動更新；首頁 iframe 保持固定世界觀主軸影片）
<!-- LATEST_VIDEO_END -->

<h2>Core Team</h2>

<div style="margin:12px 0; padding:14px; border:1px solid #111; border-radius:14px; background:#fff;">

  <p style="margin-bottom:10px;">
  KLINE Odyssey is an independent Web3 project developed under the identity of 樂天帝.
  The system focuses on AI-driven financial modeling, decentralized governance, and long-term market structure design.
  </p>

  <ul style="line-height:1.8;">
    <li><b>Founder:</b> 樂天帝 (KLINE Odyssey)</li>
    <li><b>Email:</b> klineodyssey.io@gmail.com</li>
    <li><b>GitHub:</b> https://github.com/klineodyssey/kline-odyssey</li>
    <li><b>Telegram:</b> https://t.me/KLINEODYSSEY</li>
  </ul>

</div>

<h2>Official Contact</h2>

<div style="margin:12px 0; padding:14px; border:1px solid #111; border-radius:14px; background:#fff;">

  <ul style="line-height:1.8;">
    <li><b>Official Website:</b> https://klineodyssey.github.io/kline-odyssey/</li>
    <li><b>Email:</b> klineodyssey.io@gmail.com</li>
    <li><b>Telegram:</b> https://t.me/KLINEODYSSEY</li>
    <li><b>X (Twitter):</b> https://x.com/klineodyssey</li>
    <li><b>GitHub:</b> https://github.com/klineodyssey/kline-odyssey</li>
  </ul>

</div>

<h2>Legal Disclaimer</h2>

<div style="margin:12px 0; padding:14px; border:1px solid #111; border-radius:14px; background:#fff;">

<p>
KGEN (KLINE GENESIS) is a decentralized digital asset deployed on the BNB Smart Chain.
This project is experimental and intended for ecosystem participation only.
It does not represent any form of financial advice, investment guarantee, or profit expectation.
</p>

<p>
All users are responsible for their own decisions. Cryptocurrency involves risk, including total loss of funds.
</p>

</div>

### Cursor Handoff Branch Workflow

KGEN AI Company Automation V5.0 formally uses Cursor Handoff Branch Workflow. Cursor completes one WorkOrder, pushes `cursor-handoff/<Task-ID>`, and stops. Codex fetches that branch, reviews diff/report/protected paths/Canon, then merges approved work into main.

- Handoff Workflow: [KGEN-AI-Company/CURSOR_HANDOFF_BRANCH_WORKFLOW.md](KGEN-AI-Company/CURSOR_HANDOFF_BRANCH_WORKFLOW.md)

## KAIOS Canonical Life V1

The specification-only Canonical Life package defines a shared Life core with
approved type extensions for biological, digital, robotic, environmental and
civilization systems. It preserves existing organism and physics authority and
does not activate wallets, real KGEN, on-chain transfers or Production Runtime.

- [Canonical Life Specification](KAIOS_CANONICAL_LIFE_SPEC_V1.md)
- [Canonical Life Schema](KAIOS_CANONICAL_LIFE_SCHEMA_V1.json)
- [Package Template](KAIOS_CANONICAL_LIFE_PACKAGE_TEMPLATE_V1/README.md)

## KAIOS Reproduction and Ecology Runtime V1

The approved specification defines bounded populations, reproduction, carrying
capacity, foundational food relationships, water and soil cycles, death,
decomposition and restoration for the eight Life Runtime V1 packages. It is a
deterministic simulation with no real bioengineering, Wallet, KGEN, on-chain
transfer, automatic species promotion or Production authority.

- [Runtime V1 Specification](KAIOS/life/ecology/KAIOS_REPRODUCTION_ECOLOGY_RUNTIME_V1_SPEC.md)
- [Charter Source Crosswalk](KAIOS/life/ecology/KAIOS_REPRODUCTION_ECOLOGY_SOURCE_CROSSWALK.md)
- [State Schema](KAIOS/life/ecology/KAIOS_REPRODUCTION_ECOLOGY_SCHEMA_V1.json)
- [Test Plan](KAIOS/life/ecology/KAIOS_REPRODUCTION_ECOLOGY_TEST_PLAN.md)
- [Ecosystem Runtime V1](world-viewer/ecosystem-v1/)
- [Read-only Ecosystem APIs](api/kaios/ecosystem/v1/)
- [Runtime Implementation Report](KAIOS/life/ecology/KAIOS_REPRODUCTION_ECOLOGY_RUNTIME_V1_REPORT.md)

## KAIOS Fishpond Aquaculture Runtime V1

The fishpond runtime connects suitable land, staged construction, water and
ecology, bounded fish and shrimp populations, labor, cold-chain logistics,
confirmed market demand, inventory and balanced simulated finance. It remains
deterministic and read-only in public deployment, with no real Wallet, KGEN,
food-safety certification, legal effect or Production authority.

- [Runtime V1 Specification](KAIOS/life/aquaculture/KAIOS_FISHPOND_AQUACULTURE_RUNTIME_V1_SPEC.md)
- [Fishpond Aquaculture Viewer](world-viewer/aquaculture-v1/)
- [Read-only Aquaculture APIs](api/kaios/aquaculture/v1/)
- [Runtime Implementation Report](KAIOS/life/aquaculture/KAIOS_FISHPOND_AQUACULTURE_RUNTIME_V1_REPORT.md)

## KAIOS Forest and Agriculture Runtime V1

The workline has started with an evidence-based source crosswalk, a causal
Runtime specification and a bounded 20-item Cursor candidate/research queue.
It reuses the current Agriculture, Ecology, Life, Causal World, labor and
supply-chain owners and does not activate Production authority.

- [Runtime V1 Specification](KAIOS/life/forest-agriculture/KAIOS_FOREST_AGRICULTURE_RUNTIME_V1_SPEC.md)
- [Source Crosswalk](KAIOS/life/forest-agriculture/KAIOS_FOREST_AGRICULTURE_SOURCE_CROSSWALK.md)
- [Cursor Continuous Work Queue](KAIOS/life/forest-agriculture/KAIOS_CURSOR_CONTINUOUS_WORK_QUEUE.json)
- [Forest Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_FOREST_LIFE_PACKAGE_REVIEW_CLOSEOUT.md)
- [Crop Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_CROP_LIFE_PACKAGES_WORK_ORDER.md)
- [Forest Release and Crop Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_FOREST_CANDIDATE_RELEASED_CROP_DISPATCHED.md)
- [Crop Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_CROP_LIFE_PACKAGE_REVIEW_CLOSEOUT.md)
- [Fruit Tree Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_FRUIT_TREE_PACKAGES_WORK_ORDER.md)
- [Crop Release and Fruit Tree Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_CROP_CANDIDATE_RELEASED_FRUIT_TREE_DISPATCHED.md)
- [Fruit Tree Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_FRUIT_TREE_PACKAGE_REVIEW_CLOSEOUT.md)
- [Vegetable Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_VEGETABLE_PACKAGES_WORK_ORDER.md)
- [Fruit Tree Release and Vegetable Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_FRUIT_TREE_RELEASED_VEGETABLE_DISPATCHED.md)
- [Vegetable Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_VEGETABLE_PACKAGE_REVIEW_CLOSEOUT.md)
- [Soil Type Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_SOIL_TYPES_WORK_ORDER.md)
- [Vegetable Release and Soil Types Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_VEGETABLE_RELEASED_SOIL_TYPES_DISPATCHED.md)
- [Soil Type Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_SOIL_TYPES_REVIEW_CLOSEOUT.md)
- [Fertilizer Model Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_FERTILIZER_MODELS_WORK_ORDER.md)
- [Soil Release and Fertilizer Models Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_SOIL_TYPES_RELEASED_FERTILIZER_MODELS_DISPATCHED.md)
- [Fertilizer Model Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_FERTILIZER_MODELS_REVIEW_CLOSEOUT.md)
- [Compost Model Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_COMPOST_MODELS_WORK_ORDER.md)
- [Fertilizer Release and Compost Models Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_FERTILIZER_RELEASED_COMPOST_MODELS_DISPATCHED.md)
- [Compost Model Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_COMPOST_MODELS_REVIEW_CLOSEOUT.md)
- [Insect Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_INSECT_CANDIDATES_WORK_ORDER.md)
- [Compost Release and Insect Candidates Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_COMPOST_RELEASED_INSECT_CANDIDATES_DISPATCHED.md)
- [Insect Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_INSECT_CANDIDATES_REVIEW_CLOSEOUT.md)
- [Pollinator Research Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_POLLINATOR_RESEARCH_WORK_ORDER.md)
- [Insect Release and Pollinator Research Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_INSECT_RELEASED_POLLINATOR_RESEARCH_DISPATCHED.md)
- [Pollinator Research Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_POLLINATOR_RESEARCH_REVIEW_CLOSEOUT.md)
- [Earthworm Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_EARTHWORM_CANDIDATE_WORK_ORDER.md)
- [Pollinator Release and Earthworm Candidate Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_POLLINATOR_RELEASED_EARTHWORM_DISPATCHED.md)
- [Earthworm Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_EARTHWORM_CANDIDATE_REVIEW_CLOSEOUT.md)
- [Fungi Candidate Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_FUNGI_CANDIDATE_WORK_ORDER.md)
- [Earthworm Release and Fungi Candidate Dispatch Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_EARTHWORM_RELEASED_FUNGI_DISPATCHED.md)
- [Fungi Candidate Codex Review Closeout](KAIOS/life/forest-agriculture/KAIOS_CURSOR_FUNGI_CANDIDATE_REVIEW_CLOSEOUT.md)
- [Microbial Research Cursor Work Order](KAIOS/life/candidates/forest-agriculture-v1/CURSOR_MICROBIAL_RESEARCH_WORK_ORDER.md)
- [Fungi Release and Microbial Research Preparation-Only Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_FUNGI_RELEASED_MICROBIAL_READY_FOR_ATOMIC_CLAIM.md)

### KAIOS Software Life

- [Software Life Center](KAIOS/software-life/README.md)
- [Naming Audit](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_NAMING_AUDIT.json)
- [Naming Audit Report](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_NAMING_AUDIT_REPORT.md)
- [Identity Standard](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_IDENTITY_STANDARD.md)
- [Taxonomy Crosswalk](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_TAXONOMY_CROSSWALK.json)
- [Manifest Schema](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_MANIFEST_SCHEMA.json)
- [Software Life Registry](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_REGISTRY.json)
- [Registry Report](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_REGISTRY_REPORT.md)
- [Software Organ Standard](KAIOS/software-life/KAIOS_SOFTWARE_ORGAN_STANDARD.md)
- [Organ Transplant Standard](KAIOS/software-life/KAIOS_SOFTWARE_ORGAN_TRANSPLANT_STANDARD.md)
- [Organ Compatibility Schema](KAIOS/software-life/KAIOS_SOFTWARE_ORGAN_COMPATIBILITY_SCHEMA.json)
- [Typed Gate Evidence Fixture](KAIOS/software-life/evidence/SOFTWARE_ORGAN_GATE_EVIDENCE_FIXTURE.json)
- [Organ Transplant Semantic Validator](KAIOS/software-life/tools/validate-software-organ-transplant.mjs)
- [Controlled Rename Plan](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_RENAME_PLAN.json)
- [24H Scheduler](KAIOS/software-life/KAIOS_AI_WORKFORCE_24H_SCHEDULER.md)
- [24H Queue](KAIOS/software-life/KAIOS_AI_WORKFORCE_24H_QUEUE.json)
- [Execution Log](KAIOS/software-life/KAIOS_SOFTWARE_LIFE_24H_EXECUTION_LOG.md)
- [AI Company Order and Project Specification](KAIOS/ai-company/KAIOS_AI_COMPANY_ORDER_PROJECT_RUNTIME_V1_SPEC.md)

## KAIOS AI Company Order and Project Runtime V1 Specification

The cumulative specification defines a deterministic, simulation-only company
coordinator. It analyzes requests, enforces feasibility and dependency gates,
plans finite resources, inspects work and delivers only accepted projects. It
does not grant real legal, Wallet, KGEN, Production or external autonomy.

| File | Purpose |
|---|---|
| [Source Crosswalk](KAIOS/ai-company/KAIOS_AI_COMPANY_SOURCE_CROSSWALK.md) | Reviewed Charter Program Registry and current-owner coverage. |
| [Runtime Specification](KAIOS/ai-company/KAIOS_AI_COMPANY_ORDER_PROJECT_RUNTIME_V1_SPEC.md) | Full cumulative behavior, security and acceptance contract. |
| [Aggregate Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_SCHEMA_V1.json) | Complete deterministic state envelope. |
| [Organization Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_ORGANIZATION_SCHEMA_V1.json) | Twenty-one bounded divisions. |
| [Request Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_REQUEST_SCHEMA_V1.json) | Customer needs, requirements and assumptions. |
| [Project Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_PROJECT_SCHEMA_V1.json) | Projects, milestones, dependencies and deliverables. |
| [Task Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_TASK_SCHEMA_V1.json) | Time/resource task contract. |
| [Resource Plan Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_RESOURCE_PLAN_SCHEMA_V1.json) | BOM, workers, equipment and logistics. |

| [Budget Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_BUDGET_SCHEMA_V1.json) | Simulated project finance. |
| [Schedule Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_SCHEDULE_SCHEMA_V1.json) | Critical path and delay accounting. |
| [Contract Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_CONTRACT_SCHEMA_V1.json) | No-real-legal-effect contract. |
| [Inspection Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_INSPECTION_SCHEMA_V1.json) | Inspection, defects and rework. |
| [Event Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_EVENT_SCHEMA_V1.json) | Hash-chained deterministic events. |
| [Capacity Schema](KAIOS/ai-company/KAIOS_AI_COMPANY_CAPACITY_SCHEMA_V1.json) | Finite company throughput and exposure. |
| [Specification Validator](KAIOS/ai-company/ai-company-spec-validator.mjs) | Executable schema/policy completeness checks. |

Runtime implementation records:

- [Canonical Runtime](KGEN-KAIOS/world-viewer/ai-company/ai-company-project-runtime.js)
- [AI Company Viewer](world-viewer/ai-company-v1/)
- [Read-only Public APIs](api/kaios/ai-company/v1/)
- [Runtime Report](KAIOS/ai-company/KAIOS_AI_COMPANY_ORDER_PROJECT_RUNTIME_V1_REPORT.md)
- [World Viewer Report](KAIOS/ai-company/KAIOS_AI_COMPANY_WORLD_VIEWER_REPORT.md)
- [Cursor Queue Report](KAIOS/ai-company/KAIOS_CURSOR_CONTINUOUS_QUEUE_REPORT.md)
- [Runtime Recovery](RECOVERY-KAIOS-AI-COMPANY-RUNTIME-V1.md)
- [Runtime Closeout](KAIOS_AI_COMPANY_RUNTIME_V1_CLOSEOUT.md)
| [Test Plan](KAIOS/ai-company/KAIOS_AI_COMPANY_RUNTIME_V1_TEST_PLAN.md) | Specification through production gates. |
| [Specification Closeout](KAIOS/ai-company/KAIOS_AI_COMPANY_SPEC_V1_CLOSEOUT.md) | Scope and authority record. |
| [Specification Tests](KGEN-KAIOS/world-viewer/tests/ai-company-spec.test.mjs) | Node regression suite. |
| [Recovery](KGEN-KAIOS/governance/autopilot/recovery_points/RECOVERY-KAIOS-AI-COMPANY-SPEC-V1.md) | Merge-preserving rollback instructions. |
| [Company Status](KGEN-KAIOS/governance/autopilot/company_status/COMPANY_STATUS_2026-08-02_AI_COMPANY_SPEC.md) | Current workline and Cursor state. |

## KAIOS Life Energy, Economy and Payroll

The simulation at `world-viewer/life-energy-payroll/` separates life existence,
agency and economic capability. It uses the existing `KAIOS_CREDIT` synthetic
accounting unit, balanced project escrow, a distinct AI worker wallet and finite
physical-resource ledgers for ant and bee colony demonstrations. Credit never
creates food, water, energy, materials or time.

- Canonical read-only API: `api/kaios/economy/`
- Required V0 compatibility projection: `api/kaios/economy/v0/`
- Runtime owner: `KGEN-KAIOS/world-viewer/economy/life-energy-payroll-runtime.js`
- Specification owner: `KAIOS/economy/life-energy-payroll/`
- Safety: simulation only; no real wallet, KGEN, chain transfer or issuance.

## KAIOS AI Company Creator Marketplace

The deterministic simulation at `world-viewer/creator-marketplace/` connects one-time Player Genesis starter resources, finite `KAIOS_GAME_CREDIT`, AI Company orders, project escrow, candidate creation, Codex review, customer acceptance, delivery and worker-owned payroll.

- Canonical read-only API: `api/kaios/marketplace/`
- Required V1 compatibility projection: `api/kaios/marketplace/v1/`
- Runtime owner: `KGEN-KAIOS/world-viewer/marketplace/creator-marketplace-runtime.js`
- Specification owner: `KAIOS/marketplace/creator-marketplace/`
- Safety: simulation only; no real wallet, KGEN, on-chain transfer, silent mint or external autonomy.

## 11520 Universal Exchange V4.0

The public 11520 entry now opens with an animated Wukong Hair concierge and a first-minute
Voice/Text/Explore/Join/Work/My AI journey. Voice begins only after a user gesture, reports
the real permission/device/network failure reason, produces audible Speech Synthesis where
the browser permits it, and always falls back to Text. Shared Work status comes from Git-backed append-only snapshots;
browser IndexedDB is local draft/cache only.

V4.0 adds local opt-in Huaguoshan membership, a non-financial arrival badge, evidence-based
first missions and a return hook without inventing global players or currency rewards. No
second Life is born: Zhang Cuiyun is a 72-transformation of `DIGITAL_ANT_0001`, while any
future Hair Life requires a visible Owner-reviewed Genesis proposal. The remote 12345 organ
is chain/network work, never physical teleportation.

The 8888 audit exposes its real status: a static simulation and design records exist, while
production ATM inventory, real withdrawal, KUFO stock, payroll settlement and Bank backend
do not. Its V4 player buttons create only a request draft and return to 11520 for confirmation.

V3.9 adds an autonomous CFO field-service patrol after the WUKONG_GATEKEEPER duty.
It scans existing K280/Universe Map nodes for cash logistics, KUFO supply, waste collection
and delivery demand, then applies route, energy, cost, profit, delivery and workforce gates.
No verified inventory or cargo request currently exists, so Field Jobs, Revenue and First
KAIOS remain zero; no route, worker, vehicle or settlement is fabricated.

V3.5 enforces `WUKONG_GATEKEEPER` as the primary job before CFO and Company work,
separates the operational Core Heart Event Indexer from optional advanced graph analysis,
and displays only receipt-backed immutable First Life Events. The public Worker remains
signer-free; the separate Secure Signer specification is `NOT_CONNECTED`.

- Public entry: `K線西遊記/temples/11520/index.html`
- Browser controller: `K線西遊記/temples/11520/app.mjs`
- Domain core: `core/index.mjs`
- Canonical records: `core/data/canonical.json`
- Architecture: `docs/KGEN_11520_V2_ARCHITECTURE.md`
- Validation: `tests/universal-exchange.test.mjs`
- Shared Worker status: `K線西遊記/temples/11520/runtime/worker-status.json`
- Verified first Heartbeat/KGEN evidence: `K線西遊記/temples/11520/runtime/life-events/DIGITAL_ANT_0001_FIRST_HEARTBEAT_AND_KGEN_V3_6.json`
- Public safety-policy source: `core/security/life-security.mjs`. The credential-capable signer remains outside the Repo, Pages, browser and public workflows.

V3.6 verifies the first `heartbeatClaim()` and first 1 KGEN reward from one successful BSC receipt while keeping Fortune separate. The public scheduler remains read-only. Demand-first KGEN energy, ANT_MECH, transport and supply-chain models are architecture-only and reuse the existing K280/12345/Universe Map coordinate system.
- Shared request entry: `.github/ISSUE_TEMPLATE/civilization-request.yml`
- Production report: `KGEN-AI-Company/reports/DIGITAL_ANT_V3_5_WUKONG_GATEKEEPER_DUTY_REPORT.md`
- Settlement and company treasury remain gated; no automatic chain write is introduced by the gateway.


## K11520 V2.9.11 shared game navigation

- `K線西遊記/temples/88888/index.html`: Flower Fruit Mountain America entry hosting the existing 11520 game in one shared frame. It uses the same UI/version and canonical player storage identity; it creates no second game engine or wallet.
- `K線西遊記/temples/11520/index.html`: Taiwan quote entry with an explicit link to that same game.
- Product status is BETA. KGEN/WBNB and derived USDT values are periodic read-only references, not settlement quotes or a continuous background service.
- This navigation registration changes no Physics CURRENT, Boot V1.4, UniverseMap, private calibration, financial authority, or player-save schema.

## 18888 Human wallet controls and 11520 installed-page updates — 2026-11-03

The existing `K線西遊記/temples/18888/index.html#funding-panel` now contains the
fixed one-time KAIOS allocation wallet flow: Mother proposes, Jade approves,
and Guanyin can separately request an emergency Bank pause. The selected role
is an intent only; actual BSC56 accounts, on-chain roles and contract runtime
pins determine readiness. Every transaction still needs the holder's explicit
wallet confirmation. Source publication does not change caps or transfer funds.

The page reuses the existing vendored ethers asset and contains the minimal
interfaces in its existing module, so it has no unpublished ABI/adapter URL
dependency. The game/seven-floor candidate is not activated by this release.

The existing11520 PWA revalidates application code online and uses only its own
current cache offline. Startup, reconnection and returning to the foreground
check the service-worker update without forcing a page reload or deleting
player/wallet data. Installed shortcuts and already-open pages can still need
a safe reopen after deployment; no universal instant-update claim is made.

Regression owners: `KGEN-KAIOS/tests/token-surface.security.test.mjs` and
`K線西遊記/temples/11520/tests/11520-pwa-bgm.test.mjs`. Portal QA also runs these
offline tests. Existing pinned Playwright QA uses its supported Ubuntu22.04
runner instead of the moving ubuntu-latest image.

### Shared Hengyao successor handoff

The 123-point playability inventory and per-PointID acceptance criteria are
maintained cumulatively in [the existing gameplay map](docs/KGEN_TEMPLE_GAMEPLAY_MAP.md).
The table preserves all 123 IDs, including shared coordinates; an existing URL
is not a completed gameplay acceptance result.

The cumulative public record for the2026-11-03 release, LINE/account routing,
separate follow-up work and verified branch closeout is the existing
[handoff/HANDOFF_CURRENT.md](handoff/HANDOFF_CURRENT.md). Discussion/recovery
uses the existing [Hengyao chief-engineer window #584](https://github.com/klineodyssey/kline-odyssey/issues/584).
Future workers must read the latest record; publication is not proof that
another agent has read it, acknowledged it or been scheduled to wake.

### 18888 seven-floor candidate in the existing wallet page

The same `K線西遊記/temples/18888/index.html#funding-controller` now owns the
seven-floor preview, exact amount validation, balance/reserve/shared-limit
preflight and self-claim wallet/receipt path. Its local controller scope shares
the existing wallet events, durable pending intent and browser lock with the
original fixed allocations and independent Guanyin pause flow. It introduces
no additional frontend adapter, ABI directory, bootstrap or Runtime.

The release remains `NOT_DEPLOYED` with null candidate deployment pins.
Selecting a floor, changing a name or supplying local PlayerLife progress
does not grant financial eligibility. Missing authoritative character/task
data, unknown or insufficient funds, unavailable locks and unverified release
evidence stop before a wallet transaction. Underground progression remains
separate; the underground micro-claim path is disabled.

The existing `KGEN-KAIOS/tests/token-surface.security.test.mjs` executes the
actual inline adapter and controllers, including the vendored browser ethers.
The existing `tests/kaios-portal-browser.mjs --funding-only` captures portrait
and landscape states in isolated CI without a wallet, RPC or external service.
Functional test results and direct screenshot review remain separate checks.
The phase2 contract source is not activated or copied into main by this page;
its three-path integration/Boot registration is a separately reviewed step.


### 18888 standalone shared-limit operation

The same funding panel now offers fixed allocation or「共享一千萬調額」. The
shared-limit mode needs no beneficiary, case file or individual allocation and
retains the original approved cap proposal ID/calldata. It uses the same wallet,
durable pending key, Web Lock, role/runtime checks and receipt owner; it never
creates an allocation or labels governance confirmation as payment. Original
fixed cases and Guanyin pause remain available. The existing token-surface
regression passes65/65; mobile visual verification uses the existing isolated
Portal CI before publication. Wallet connection/signing and actual limit
activation still require the lawful Human holder and canonical chain results.

## 18911 煉丹爐面板

`K線西遊記/temples/18911/index.html` 是唯一18911玩家可見入口；首頁 `index.html#alchemyEntry` 由既有 `assets/kaios-portal.mjs` 沿原base填入獨立服務連結，不設為遊戲世界或玩家目的地。玩家煉丹與王母本人錢包部署分開，皆需先預覽再由本人錢包確認，不讀取私鑰或自動送單。新爐未由原Registry啟用前，不改用舊49 Epoch爐。

- `K線西遊記/temples/18911/panel.mjs`：同頁呈現、費用上限/明確確認、pending恢復與公開紀錄匯出；前景每30秒自動唯讀查核，背景、預覽及錢包操作期間暫停。
- `K線西遊記/temples/18911/kufo-client.mjs`：沿既有EIP1193 provider，驗chain56/Owner/固定代碼、原五合約的逐筆回執與immutable綁定、Registry三器官和玩家approve/burn；`verify()`可匿名查公開狀態，保存hash仍須原連線帳戶才能完成本機回執保存；不建立另一套WalletConnect、Runtime或bootstrap。
- `K線西遊記/temples/18911/contracts.json`：從原五合約編譯artifact匯出的公開ABI/creation/runtime/immutableReferences與來源指紋；既有Portal CI重新編譯後逐份比對，不是新合約。
- `tests/kaios-18911.test.mjs`：隔離模擬provider與儲存/鎖/角色/回執故障測試。
- `tests/kaios-18911-browser.mjs`：既有Linux Portal CI的手機/桌面真Chromium模擬錢包驗收與截圖，禁止本機停用瀏覽器或真鏈交易。

自動查核只讀取BSC狀態、原交易回執及Registry路由，不開錢包、不預覽或送出下一筆交易。有保存hash且原帳戶連線時，沿原canonical receipt／程式／immutable核對及保存讀回流程完成確認；無hash、帳戶不符或驗證／儲存失敗會保留原pending。查核單次RPC至多15秒、整輪至多60秒；兩次一般讀查失敗停止自動查核，由本人按「查詢鏈上狀態」重開。背景、預覽與錢包忙碌期間不搶操作。

交易hash遺失時，持有人可從本人錢包此次原請求取回hash，勾選明確確認後唯讀恢復。程式沿原pending、同帳戶、跨分頁鎖、完整交易內容與canonical回執核對，保存並讀回累積證據後才解除等待，不重送交易。新請求在交給錢包前保存鏈上區塊時界；舊紀錄缺少此時界時，只能加上本人明示確認與原本機時間界限核對，證據標示`LEGACY_HOLDER_ATTESTED_CLOCK_BOUND`，不宣稱密碼學上唯一關聯。未mine、其他歷史hash、內容不符、儲存失敗或無有效時界皆保留原紀錄。

首次部署若已核實為canonical status0，持有人改啟用時間時會重新查驗所有部署失敗證據；沒有成功部署、未知pending或已啟用新版路由才可重設本地參數，再由本人重新預覽。原失敗紀錄及hash累積保留，公開進度下載包含`snapshot`、`journal`與`pending`；不清除成功部署、不更改既有合約immutable，也不自動重試部署。兩項P1的工程測試與實景驗證完成前，依Human指示暫停使用該頁做真實部署或煉丹；結果不明的原交易持續保留等待。

2026-11-15五份已部署合約已經官方Sourcify公開原碼驗證，creation/runtime皆為`match`，不是`exact_match`：[KUFO](https://repo.sourcify.dev/56/0x874203C27888bBE4E8ee517E0950730E8940c366)、[18911 Furnace](https://repo.sourcify.dev/56/0x9C64eC007F9DFC28d7D25c1a9fDCbe73bbc93452)、[168888 Output](https://repo.sourcify.dev/56/0x941b9dd580B53ED15dBae6c4f0ff129cFC9e155A)、[KSHIP](https://repo.sourcify.dev/56/0x4f08c9D310A7AFaFC591cd7259c0A5FC547C9481)、[511111 Converter](https://repo.sourcify.dev/56/0x14c0ec394BF76231889075f87f18a6f2bbC9CBd2)。原Standard JSON、compiler與實際constructor資料逐份吻合，無新編譯或鏈上交易。Sourcify轉送BscScan五筆皆回共享服務每日500次提交額度已滿，已停止該轉送、沒有重試或增加費用；BscScan驗證尚未完成，與Sourcify公開驗證分開記錄。參見[官方外部驗證說明](https://docs.sourcify.dev/docs/external-verifiers/)。

共用樣式與 provider 選擇沿 `K線西遊記/modules/kgen-game-core.css`、`kgen-game-core.js`，ABI工具沿原 `K線西遊記/temples/12345/assets/ethers-5.7.2.umd.min.js`。不觸碰#523保護的11520 Navigator/world-registry；Boot CURRENT路徑已依本頁Human沈英明明確允許完成登記，不改Boot V1.4/Physics/經濟規則。App來源7164ce08769c60ac9439ab0c6b97d103c92c0642：原Portal CI43633664165及WorldViewer43633664170 SUCCESS；18911單元18/18、原入口/音訊59/59、原離線錢包/PWA153/153 PASS；36合約編譯且原5份公開payload ABI/creation/runtime/immutableRefs精確比對。390×844與1280×900各8情境，共16情境/64張viewport與fullPage截圖，32次skip裁切座標及鍵盤132×47.59px可達驗證；直接視覺複核通過。均為CI合成provider，不代表實體手機、真錢包或真BFCache；中段viewport須與有模擬標示的fullPage及report成組引用。Boot CURRENT路徑已依本頁Human沈英明明確允許完成登記；原站發布與主網部署分別依原工作流及本人錢包實際回執核實，上述7164 App驗收時尚未部署；2026-11-15持有人提供的五部署及三提案回執現已獨立核實，啟用仍以原Registry三筆execute成功回執為準。

## 2026-11-15｜18911 從頁面連接手機錢包

2026-11-16 Human再次補正的現行入口：18911常駐官網首頁與18911完整網址、直接連結及各自複製按鈕；clipboard不可用時選取原readonly欄位並提示手動複製。從ChatGPT或一般瀏覽器開啟的18911，按「連接本人錢包」而無注入provider時，直接沿既有WalletConnect配對目前這個頁面；在錢包批准後返回原頁，依真實BSC56帳戶及有效SDK session顯示此頁已連線。等待與取消區同步顯示；60秒逾時、取消及晚到回覆不自動接入。另按「選擇其他錢包」可切官網／18911，MetaMask／Trust原生連結直接另開目標，不以原頁先配對為前提，也不移走已連接的原頁session。App內頁與原頁各自核對帳戶；網址、導航及非秘密hint不是共享授權。PR666先配對再導航及PR667原生優先主鈕均為歷史，現行主鈕依本段Human要求連接原頁；原生獨立入口完整保留。原12345固定橋接頁、cockpit與共用wallet core不變。

原頁重載僅可恢復SDK自有且符合本頁metadata／topic／期限／BSC帳戶的session，非秘密hint只用來決定是否嘗試恢復。背景返回只接續原配對或唯讀現況；不接續金融交易。作業系統自動跳回ChatGPT未獲實測，不新增或假定ChatGPT deep link；由本人返回原頁查看連線。沿用同一pinned2.12.2與SRI，不另裝SDK。真SDK載入驗收與合成provider配對分列，實體Sony、MetaMask／Trust及真relay仍須實測；軟體測試不能冒充這些驗收。參考[官方provider流程](https://docs.reown.com/advanced/providers/ethereum)、[EIP-6963](https://eips.ethereum.org/EIPS/eip-6963)及[Trust原生入口](https://developer.trustwallet.com/developer/develop-for-trust/deeplinking)。

18911「連接本人錢包」在沒有注入 provider 時直接沿既有 WalletConnect 2.12.2／原公開 Project ID／SRI 配對原頁；「選擇其他錢包」則保留 MetaMask、Trust 原生連結，另開原煉丹頁並獨立進行一次帳戶連線。實作留在既有 `K線西遊記/temples/18911/panel.mjs`、`index.html`，不載入18888控制器、不共用其session/database，也不新增Runtime或bootstrap。

連線僅取得帳戶/網路；取消、拒絕、逾時及遲到回覆不送金融交易，原pending/回執保持。WalletConnect須核本頁metadata、topic、expiry與BSC56帳戶權限；手機返頁只接續連線/唯讀，授權與煉丹仍由持有人本人逐筆確認。原生入口不要求使用者先手動開錢包再找網址。原有合約/payload/數量/費用限制未改。瀏覽器合成驗收與實體手機／真WalletConnect服務分開記錄，未取得真實證據者保持NOT_VERIFIED。
## 2026-11-15｜原站驗收接續與12345共享聲音

`K線西遊記/temples/12345/cockpit.html` 沿用 `assets/kaios-audio.mjs`、`assets/kaios-audio-ui.mjs` 與 `assets/kaios-audio.css`，在艙頂呈現單一共享聲音控制及返回 KAIOS。12345「心光」、四通道、靜音、手勢解鎖、背景／pagehide與BFCache生命週期均由原音訊器官管理；不載入舊商業MP3或舊Heart Runtime。CSP僅增加本站模組及樣式來源，沒有 `unsafe-eval`。聲音載入獨立於遊戲啟動，單檔 `file:` 下載不要求外部模組，失敗時保留可見說明與原離線試玩。

原12345 `index.html`、`VERSION`、`MANIFEST.json` 與cockpit同步標記V10.51.0 build3；原入口的雜湊綁定replace／手動fallback不變，manifest歷史檔案hash仍明列為歷史快照。原 `tests/kaios-world-audio-browser.mjs` 依新版入口、只讀錢包、公開餘額、本機模擬、手機控制及共享聲音驗收；已退役的真幣Heart操作不再被宣稱為已通過。音訊PCM、單AudioContext／排程、靜音跨頁及0商業歌曲下載門檻維持原值。新版12345仍未開放真KGEN領取、入金、成交結算或出金；18911錢包授權與煉丹仍由持有人本人確認，UI發布不等於新增鏈上交易。

2026-11-16 Sony 錯網修正：明確按連接本人錢包、原生18911落地連線或原頁配對時，沿既有18911 panel先核錢包網路；非56時請本人在錢包確認 `wallet_switchEthereumChain`（0x38），讀回確實為56才接續帳戶連線。錯網列提供「切換至 BSC 56 並連線」，並將啟用狀態明示為目前網路無法查核。拒絕、未知鏈、不支援、回覆仍錯網與60秒逾時保留原因，未結束的原請求禁止重複；取消、背景、換provider或遲到回覆不續授權。重載恢復、查詢與30秒唯讀查核不會彈切網，也不自動加入網路。原client/共用core/合約/payload/金融pending不變；以原unit及CI合成provider驗收，Sony真機切網仍待本人實測。切網方法依 [EIP-3326](https://eips.ethereum.org/EIPS/eip-3326)，不代表代幣授權、煉丹或部署。

2026-11-17 Human確認按鈕無反應修正：原18911確認區外保留單一即時狀態，點「交由本人錢包確認」立即顯示正在核對；即使預覽隱藏，原請求、交易ID、拒絕、過期或失敗原因仍可見，產品自行把狀態帶入視窗。提示屬當前client/epoch，換連線或新預覽不接受舊回覆覆蓋；讀查錯誤與拒絕保留到本人重新操作。原client在送交前的base/candidate/quote與finalGuard重用既有15秒單次／60秒總唯讀預算；不對eth_sendTransaction設逾時、不藉逾時清除已送而未明的pending。原120秒預覽、Web Locks、fresh帳戶/allowance/鏈/合約/餘額/費用與原費用上限都維持。100 KAIOS已approve不等於burn或KUFO入帳；預計100000 KUFO及keccak256交易資料指紋不是回執。手機圖片只證明錢包內到達預覽，原ChatGPT頁連線及真實煉丹成功仍須獨立證據；AI不簽送或解除具體HOLD。


## 2026-11-17｜駕駛艙點火與實際移動

沿原 V10.51.0 更新既有 build 4；原入口、VERSION、MANIFEST 與 cockpit 同步，不建立新版檔名，歷史 manifest 雜湊保持原快照。

12345 既有 `cockpit.html` 的曲速滑桿代表下一單草稿，實際移動改由目前帳本中同市場、同軸且唯一有效的 OPEN 部位之固定 C 提供；尚未成交、已取消、已平倉、爆倉、資料失配或部位無法唯一歸屬時，沿原普通移動速度。改草稿的 C 或方向不會改寫已成交部位，也不會給尚未點火的飛碟增加曲速。方向輸入、既有速度換算與上限、XYZ 範圍、背景停止及重載不補時間沿原實作；不改保證金、槓桿、損益、費用或交易帳本。

本次仍是 12345 本機試玩座標。Human 指定的 18911 飛碟航程需原車輛／操作者、來源與目標位置、供料與燃料前後、速度、時間及抵達事件的可核實證據；目前沒有可沿用的跨世界到站權威介面。開啟 18911 服務網址、連接錢包、五站到點、本機存檔或後端 scene checkpoint 均不等於飛抵 18911；不得自填 XYZ、瞬移、另造到站通行證或繞過 #523 的具體 HOLD。


## K20888 火焰山餐廳候選

`K線西遊記/temples/20888/index.html` retains the Risk Arena and adds one bento shop. The K20888 menu lists independently priced dishes. Each new intent freezes the item ID and name, the KAIOS price, the KUFO food quantity and the approved inventory wallet. A single dish is available in the first private trial. The kitchen assigns an inventory-wallet nonce to the paid order. After a matching finalized transfer from that wallet to the original buyer, the backend records one food delivery. The buyer then confirms receipt, which accrues the courier wage once. Historical orders keep their original receipts and do not acquire a new KUFO allocation.

- `KAIOS/backend/deploy/0003_restaurant.sql` — Creates the payment-intent, order and courier-payable tables and their unique keys.
- `KAIOS/backend/src/restaurant.mjs` — Verifies finalized BSC 56 KAIOS transfers and advances deliveries through customer confirmation.
- `KAIOS/backend/web/restaurant-wallet.mjs` — Presents one reviewed token transfer to the player’s connected wallet.
- `KAIOS/backend/test/restaurant.test.mjs` — Exercises authenticated wallet bindings, receipt matching, recovery and one-time wage accrual using SQLite.
- `KAIOS/backend/test/restaurant-preview.mjs` — Supplies deterministic payment and delivery actors for isolated engineering tests.
- `KAIOS/backend/test/restaurant-mobile.mjs` — Builds the self-contained touchscreen preview with the same order engine and a local SQLite ledger.
