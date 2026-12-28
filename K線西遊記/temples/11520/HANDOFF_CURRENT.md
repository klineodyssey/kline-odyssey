<!-- HANDBOOK_V1_CURRENT_BEGIN -->
# 工程交接簿（Handbook）v1.0

更新日：2026-12-20（Asia/Taipei）。唯一續作入口為本檔 `HANDOFF_CURRENT.md`；下方舊紀錄保留為歷史，不另開平行日誌。
接續者：自然1／31號帥／chatgpt-01。本輪依英明指令由同一位執行，沒有另派代理。
順序：先收尾 Higgsfield 原生產物驗證，再續作 Draft PR #701。兩者完成狀態獨立。

| 欄位 | Higgsfield／魏車曹操 | #701／花果山正式真單 |
|---|---|---|
| 本輪狀態 | 原生 PNG 已取得並內嵌；原生影片與 3D 被試用拒絕；完整驗收未通過 | 同一 Draft 的部署方案已具體化；原工具 V1 上限修正及同程式提交六條 CI 通過；尚未部署、尚無真單 |
| 現用版本 | `1.2.0-preview.3`／BUILD `20261220.3`，原 1.2.0 引擎與棋盤程式逐位元相同 | 程式提交 `f1868f4a4455b7bb9d7b289c8afcb8c9d9d27215`；收尾僅補原清單與本交接簿證據 |
| 實際產物 | Higgsfield Seedream 5.5 原生 PNG；沒有 MP4、GLB、骨架或動作檔 | 原 Draft #701、原部署清單與原回執／訂單防護 |
| 已通過 | 20 項模型／存檔邊界測試、8 項文件 stub 控制器測試；原圖內嵌 SHA256 一致 | 本輪程式提交六條 GitHub Actions 全綠；有本機 EVM、CI Chromium 與主網唯讀證據，均非本人主網真單 |
| 未通過／未實測 | 原生步行動畫、可操作 3D；實際瀏覽器畫面及 Android 關閉重開未實測 | 新版主網地址／正式 USD feed 核准／手機／本人逐筆簽署及真實回執未完成 |
| 尚未獲准 | 付費／升級／續訂／公開部署；不得手刻模型或自寫動畫冒充原生產物 | 合併、正式部署、廣播交易、代簽、動款、啟用正式交易 |

## A. Higgsfield 原生證據與原棋局續作

- 先查帳號：Ultra 方案的 `mcp_limited` 試用，開始與結束查詢餘額同為 160 點，trial credits 同為 150；本輪觀察扣點 **0**。這是前後餘額差，非平台逐筆發票。
- 原生文字轉 3D：`tripo_3d`，1 個帶貼圖/PBR 模型，標準品質、20,000 面、auto_size，預估 **5 點**；已實際送出一次。平台拒絕：`This model isn't covered by the free trial. Choose a paid plan to continue.` 沒有產生 job 或模型，沒有付費重試。
- 原生角色圖：`model:auto` 解析為 `seedream_5_5`，characters、3:4、1k、1 張，標價 **1 點**。job `a668e0d2-f233-45f5-8773-2b45f4d2ab2a` 已 completed；目視為普通成人比例全身曹操。PNG 並不是 3D 模型。
- 原生圖轉影片：同角色圖 UUID 作 image reference；`model:auto` 解析為 `seedance_2_5`、omni_reference、6 秒、720p、3:4、無音訊，標價 **42 點**。已實際送出一次，得到同一試用拒絕，沒有 job/MP4。功能額度清單列為試用模型，實際執行仍拒絕；兩份回應保存在證據包，不能以清單推論已成功。
- 未使用手製模型、自寫人物動畫、替代生成軟體、購買額度或升級。沒有取消／續訂操作；訂閱排程細節保存在帳號私有證據，接手不得宣稱自動續訂已取消。

### 檔案、版本與取回

所有 Library 連結須原帳號授權；沒有公開發布素材。

| 檔案 | 原帳號 Library 位置 | SHA256 |
|---|---|---|
| `hf_20261220_140224_a668e0d2-f233-45f5-8773-2b45f4d2ab2a.png` | https://chatgpt.com/library?file_id=libfile_fde3_f-087edda9a3b08191a5f51ee4241fd937_539120bf58708191a3debfde89dbd050&account_id=personal | `bedac93cec0ab9ae53be2ad274985a83302888a257fc4490fafb8639bad97a05` |
| `KLINE_Chess_1.2.0_WeiTrial.html`，Library 同檔第 1 版 | https://chatgpt.com/library?file_id=libfile_fde3_f-3310632258a48191b937516bfce2b0df_539120bf58708191a3debfde89dbd050&account_id=personal | `f26849aa5f74c378f974bebaa478ed2c67e78b0d2ac8225ef1caa4f8dc89bcee` |
| `Higgsfield_Native_Evidence_20261220.zip` | https://chatgpt.com/library?file_id=libfile_fde3_f-28eb602a91f4819192fe59a57604082d_539120bf58708191a3debfde89dbd050&account_id=personal | `8416ae70360bac1e3e6592952767ac503145e7ae507ef2803cec7c3a0c4f473a` |

證據包含原生 PNG、實際報價／拒絕／餘額 JSON、原 1.2.0 基底、既有增量 builder、UI／存檔擴充檔、成品 HTML 與測試程式／結果。原生 PNG 原始位元組直接嵌入 HTML；沒有重繪、裁切或偽造動作。

### 操作與重跑

1. 沿原來源開啟同一 `KLINE_Chess_1.2.0_WeiTrial.html`，用原玩家進入；先匯出舊局備份，不清除網站資料、不開無痕、不重建原局。儲存仍使用原 DB `kline-earth-chess-preview-1-2`。
2. 按「曹操視角」。原生靜態角色圖顯示同一 #00，核對 KGEN 及 X/Y/Z。按「確認 AI 自駕兩步」後讀路線，再按「同意這條路線」。可用「人類接回」中斷。
3. 新局示範為 `(0,0,0) → (0,1,0) → (0,2,0)`，#00／KGEN 25／局號不變；舊局按其當下合法路線，不重置至示範座標。完成後切「魏車棋盤」，原兩筆回執仍在，重送同一步 100 次不重走、不重扣資源。
4. Android 待驗：先記錄重開驗收點，記下原局號／棋子／落格／資源／已走步數；關閉 Chrome 後，以同一來源及玩家重開，再核對。中途重開必須暫停，經本人再次確認只補剩餘步數。不能將新檔下載位置視為必然同源。
5. 工程重跑：解壓證據包後在根目錄執行 `python build_wei_trial.py`、`node chess_trial_acceptance.cjs`、`node chess_trial_ui_smoke.cjs`。前兩者驗證原 reducer/BoardRules 未改與 20 項案例，第三者為 8 項 stub UI 流程；均不等於實際 IndexedDB、瀏覽器像素或 Android。

本機僅有 Chromium 啟動腳本，`/usr/lib/chromium/chromium` 不存在；沒有 Android 裝置／adb。實際瀏覽器畫面與 Android 驗收 **NOT_TESTED / NOT_COMPLETE**；沒有用桌面模擬尺寸冒充 Android。下一步是由平台解釋試用功能／執行權限不一致；只有取得原生動態或模型與新授權後才續驗該部分。

## B. #701 接續狀態（與 A 欄分開）

原 Draft：https://github.com/klineodyssey/kline-odyssey/pull/701 。沿用分支 `chatgpt-handoff/K11520-PR524-BINDING-QUOTE-20261220`，原 #524 head `a678437d435e2b7f58704e81782b1db542716692` 保留。
部署唯一清單：`docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json`。目前 Brain proxy／implementation、Position、Trigger 正式地址及部署回執均為 null；`MAINNET_EXECUTION_APPROVAL=NOT_GRANTED`，正式交易開關為 false。

本輪程式提交 **`f1868f4a4455b7bb9d7b289c8afcb8c9d9d27215`** 的 CI（不是前次結果）：

| Workflow | 實際結果 | 同提交 Run |
|---|---|---|
| KAIOS Portal Product QA | success | [50637062717](https://github.com/klineodyssey/kline-odyssey/actions/runs/50637062717) |
| 11520 Trading Readiness | success | [50637062714](https://github.com/klineodyssey/kline-odyssey/actions/runs/50637062714) |
| 11520 Oracle Provenance | success | [50637062710](https://github.com/klineodyssey/kline-odyssey/actions/runs/50637062710) |
| 11520 Universal Exchange V2 | success | [50637062725](https://github.com/klineodyssey/kline-odyssey/actions/runs/50637062725) |
| 11520 Responsive Product QA | success | [50637062709](https://github.com/klineodyssey/kline-odyssey/actions/runs/50637062709) |
| 11520 Game Product QA | success | [50637062722](https://github.com/klineodyssey/kline-odyssey/actions/runs/50637062722) |

Trading 既有 Node 組為 231 PASS／1 explicit public-RPC skip；Universal 既有主組 694 PASS／1 skip（重疊測試不累加）；BSC 身分唯讀 34 PASS。原離線 Mainnet builder 在本機與同提交 CI 均 PASS。Local EVM 是 Ganache chain 1337 的 mock token/feed；錢包瀏覽器是 CI Chromium 與本機測試帳號，legacyClose／legacyWithdraw PASS、newRisk BLOCKED、m1Writes=0。沒有主網寫入。

部分原 artifact 檔名用 GitHub 暫時測試合併 SHA `d54195f7ed059e469db2e5001cd965cf1725aa22`；已核對其 tree 與程式提交相同：`4b45e90b29f7b26da53d2cef1abbdfbc630c827a`。這不是合併 main。收尾提交只補原清單／交接簿的證據，程式提交與實測 Run 始終明列，不把舊 CI 改名冒充較後提交。

`FUNCTIONAL_QA`：CI 明列範圍內通過；`VISUAL_QA`：已目視本輪 390×844／844×390 錢包返回畫面、直向 USD 委託審查與橫向平倉審查，僅有限截圖檢視，完整正式視覺驗收 **NOT_COMPLETE**；`ANDROID_CHROME`：**NOT_TESTED**；`OWNER_MAINNET_REAL_ORDER`：**NOT_RUN**。

本輪已把上述項目補到原清單 `continuation20261220.deploymentProposal`，方案號 `K11520-PR701-DEPLOYMENT-REVIEW-20261220.1`。這是一份可核對的方案，完整可簽封包仍因下列條件未齊而封鎖；沒有以工程授權當成部署授權。

### B1. 本輪正式 USD 報價來源核對

唯讀 BSC56 區塊 **140463212**，hash `0x75ce7bfe51b46f6c3685a078c2296aa9da714802b8eb4167f9d76400a54b8d12`，時間 **2026-12-20 22:15:02 台灣時間**。共 2 批、33 個唯讀 RPC，狀態讀取皆固定同一 canonical blockHash；沒有 signer 或交易廣播。

| 市場／來源 | 原始值依 8 位小數解讀 | 距來源更新 | 本輪能證明的範圍 |
|---|---:|---:|---|
| BTC / Chainlink | 46499.39255488 USD | 5 秒 | description 明示 BTC / USD、完整正值輪次 |
| ETH / Chainlink | 1538.48218138 USD | 13 秒 | description 明示 ETH / USD、完整正值輪次 |
| BNB / Chainlink | 450.76652981 USD | 20 秒 | description 明示 BNB / USD、完整正值輪次 |
| BTC / RedStone | 46484.04348363（原 registry 的 USD 候選） | 1 秒 | roundId=1；鏈上描述不足以單獨證明 USD，保留 UNKNOWN |
| ETH / RedStone | 1535.285396（原 registry 的 USD 候選） | 576 秒 | roundId=1；鏈上描述連資產也未標明，須比對官方清單；官方 heartbeat 6 小時 |
| BNB / RedStone | 450.519296（原 registry 的 USD 候選） | 45 秒 | roundId=1；須既有 timestamp adapter／官方單位映射核對 |

這是有時間戳的來源快照，不是目前市價或已核准的結算報價。UNKNOWN 不代表已證明該 feed 幣別錯誤。沒有把不同時間的值平均後稱為正式價，沒有 USD=USDT 換算。正式指數用 USD，保證金／結算帳務資產仍為 KGEN。
來源：[Chainlink API](https://docs.chain.link/data-feeds/api-reference)、[Chainlink 更新方式](https://docs.chain.link/data-feeds/overview)、[RedStone BNB 清單](https://app.redstone.finance/push-feeds?networks=bnb&testnets=true)、[ETH 詳頁](https://app.redstone.finance/push-feeds/ETH/bnbMultiFeed)。單次快照不證明來源獨立性、持續新鮮度、延遲或可開倉能力。

### B2. 待英明核定的角色與費用

沿用原案公開角色候選；本輪已補治理代理實作、角色與等待時間唯讀核對，沒有驗證本人持有簽署權，沒有授權角色變更。

| 用途 | 原候選／約束 |
|---|---|
| 部署及資本來源 | `0xb3C54ca96De0dED4Ca0151F629ff9781506ba261`，仍待本人確認 |
| Brain 管理／升級、Position 管理 | `0xa2792fBDCc8A8AaC364053431D44E0a8D335E166`，本輪讀到合約 code；不可當 EOA 發送者 |
| 治理提案／另一核准者 | `0xCd60BF474e691F2484950a0276Eaf507616Ca4b9`／`0xc15E08834fCA9F2d3462a3f8f0BC30524D6dd756`；原路徑 propose → distinct approve → 3600 秒 → execute；本輪讀回角色分離、delay=3600 及歷史實作地址一致，完整封包仍待完成 |
| 暫停權 | `0xEBEeAC6d09D2d28Db8010b0923442C9Eb2b702FE`；Brain 升級另有至少 24 小時延遲，不以一小時治理等待取代 |
| Trigger 管理及 keeper | 原部署人候選；**Trigger admin 永久等於建構時部署人**，現有合約不能事後轉移此 admin，須明確核准 |
| 結算／執行 | Brain.SETTLEMENT_ROLE 只給實際新版 Position；Position.executor 只綁實際新版 Trigger；不得給 EOA 或舊合約 |
| 國庫／Brain keeper | `0x9EcAe137b3A307971EB77B4CDB3ba13aeeF5297C`／Brain keeper 為零地址，不啟用自動薪資 |
| 玩家首單錢包 | 英明驗收時選擇的既有錢包；尚未指定，不擅自等同部署人 |

費用提案：交易手續費 0 bps；gasPrice 上限 **0.05 gwei**；總 gas **50,000,000**；總 gas 費 **0.0025 BNB**；每筆原生 value **0**。這些是待核上限，不是實際 gas 估價，也沒有支出授權。每次簽署前必須以完整 calldata 重新估算，總額包含治理外層、轉接器、啟用與首單；超限即停，不自行加價。

每筆 gas 上限提案：核心部署 8M、單一 oracle adapter 1.5M、治理外層／設定 350k、ERC20 授權 100k、資本入金或玩家存提／領款 400k、createOrder 600k、close／keeper observation 2M。舊 300k 驗收上限無法涵蓋本輪同程式提交本機 `observeOrder:2` 的 1,242,122 gas，所以 2M 為本輪**待核修正**，不是主網實測。付費報價服務預算 0；不得隱含支付 oracle update fee。

原歷史資本候選為 settlement 20M KGEN＋insurance 5M KGEN；**本輪可移動金額仍為 0**，不得依舊候選直接撥款。首單提案為 BTC/USD INDEX、0.001C、1 lot、最多要求存入 1 KGEN；若轉帳稅使實收不足一 lot，就停止，不自動追加。限價與方向由本人於當時檢視新鮮正式 USD 價後選定，不能使用上表舊快照。

### B2a. 治理唯讀補證（仍非新版入金地址）

原 PR #135 head `2d6d152e0d3c885822745c43d4d96a0836bf4e0e` 保存 `KGEN-KAIOS/contracts/BankGovernance_Upgradeable.sol` 與 `KGEN-KAIOS/abi/BankGovernance_Upgradeable.json`。已依原檔讀取，沒有把舊銀行程式恢復到現行 runtime。

在 BSC56 區塊 **140466555**（2026-12-20 **22:40:10 台灣時間**，hash `0xd4b67fd01c2e6d3d9ed93d2892f0b8c011b1e87ce23430644f89513d9b8522de`），以 2 批 33 個 allowlist 唯讀 RPC 固定同一 blockHash，核到：

- 治理 proxy 的 EIP-1967 implementation 為歷史 `0x9d919E66AE2746D41D978e3d51DF594B2E5F5582`，version `1.0.0`、governanceDelay `3600`、governanceFinalized `true`。實作 runtime 7,255 bytes，keccak256 `0xbd53433b3e3025500b3488205e7d3db0be8637a26fe668960634b33e8f3bac20`。
- `0xCd60…` 有 PROPOSER_ROLE、無 APPROVER_ROLE；`0xc15E…` 相反。治理 proxy 有 DEFAULT_ADMIN_ROLE／UPGRADER_ROLE；原部署人不持有本輪查的四種角色。完整地址在 B2 表及原始 JSON。
- 已以原設定 solc 0.8.24／OZ 5.0.2、optimizer runs=1、viaIR、paris、metadata bytecodeHash=none 重編原始碼；只依 compiler 宣告的 UUPS `__self` immutable 綁實際 implementation，**7,255 bytes 全部對版、ABI 也完全相同**。這是離線功能／來源驗證，不證明本人控制錢包。外層 propose／approve／execute 的 calldata、nonce、gas 與權限封包仍未完成，不能用合約地址冒充 EOA。

技術包內 `node verify_governance_runtime.cjs` 可離線重編對版；`node capture_governance_readonly.cjs --decode-saved` 可離線重解全部保存回應；不加此參數才重讀公用 RPC。兩種方式都不含 signer 或寫入方法。角色核對沒有寫入新 Brain／Position／Trigger 的正式地址欄。

### B3. 原按鍵、部署順序及重開驗收

1. 先凍結同一來源、編譯器 0.8.24／OZ 5.0.2、ABI／bytecode／儲存配置及公開角色。完成治理外層編碼、來源政策、nonce／gas／金額上限後，交英明核准**完整封包**。目前只有方案，沒有可簽封包。
2. 核准後才依序部署 Brain implementation、原生 ERC1967Proxy＋原子 initialize、Position、Trigger、已核定 adapters。Position 對尚未部署 Trigger 的建構相依僅能留在 nonce 綁定的內部封包期望；必須逐筆與真實回執比對，絕不可填入正式地址欄。
3. 暫停新風險，經真實治理路徑綁 Position／Trigger／角色及正式 USD feeds。維持 capability=0，直到來源、價格區間、age／skew／spread、效期及獨立性證據全部核定。未核前不放寬來源／freshness 來湊過關。
4. 資本撥款、啟用與正式入口各需對應的明確授權。存款只核實收；Player Principal／Settlement Capital／Insurance／PlayerClaimable 各自分帳。
5. 本人「入金」：必要時精確額度 approve 新 Brain，再 depositMargin，兩筆分別確認。核 MarginDeposited 的 requested/received、錢包及 principal 實際差額。
6. 本人「開倉」：原 Trigger.createOrder；OrderCreated 只代表掛單，須真實 keeper.observeOrder 的 OrderFilled／PositionOpened／Brain 保證金回執才算成交。首單 keeper 動作也由核准的人本人確認，不啟用 AI 無人代送。
7. 本人「平倉」：原 Trigger.closePosition；核 Position 與 Brain 同單結算、實際盈虧及未付債權；沒有把螢幕報價當成交價。本人「提領」：Brain.withdrawMargin；有真實剩餘債權才另確認 claimSettlement，核錢包實收。
8. 重開沿用 account／chain56／原 orderId／positionId／nonce／txHash。已送未確認只查原 hash／nonce／canonical block，禁止自動重簽或重送；同一回執 `(chainId, contractAddress, txHash, logIndex)` 只入帳一次。**createOrder 本身沒有 clientId 去重；另簽第二筆就可能是新單，不能宣稱合約自動擋下。**

必驗：錢包拒絕、雙擊、送出未挖礦關閉、已挖礦未落本機回執關閉、回執重播 100 次、切帳號／鏈、RPC 逾時、區塊 hash 改變。上述是驗收清單；本人 BSC56 真單及 Android 尚未實測。

### B4. 本輪程式修正、重跑及明確卡點

只修改原 `KGEN/scripts/rehearse_bsc_testnet.mjs` 的離線 Mainnet builder：`cMax=1`，capability 僅允許 0／0.001／0.01／0.1／1C；5C／100C 被拒絕且不產生交易。歷史 BSC97 及合約壓力測試仍保留 100C，沒有新建交易引擎或改合約原始碼。
重跑：在同一 commit 安裝既有 CI 釘選相依 `solc@0.8.24`、`ethers@6.15.0`、`@openzeppelin/contracts@5.0.2`、`@openzeppelin/contracts-upgradeable@5.0.2`，執行 `node KGEN/scripts/rehearse_bsc_testnet.mjs --test-mainnet-package`。本輪已實際執行並回報 `MAINNET_UNSIGNED_PACKAGE_TEST_PASS; SYNTHETIC_ONLY; NO_PROVIDER_SIGNER_OR_BROADCAST`；含 0.001／0.01／0.1／1C 正例及 5C／100C 拒絕、來源／金額／幣別／重複欄位等原有反例。沒有 provider、signer 或廣播。腳本 SHA256 為 `667343b60602a21af450411d3015c598f8b8a8688213e17eeddb8ec3599a1a2d`；本輪同程式提交 CI 結果見下表。

唯讀重跑程式及原始 JSON 會隨技術證據包保存：`capture_bsc56_usd.py` 預設只向上述公用 RPC 送兩批 allowlist 讀取；`--decode-saved` 完全離線重解原回應。code 的 SHA256 是檔案指紋，不冒稱 Ethereum keccak codeHash。

尚卡：①第三來源及完整 USD 來源政策／效期／風險能力未核；②治理 ABI／實作 runtime 對版與角色／delay 唯讀已通過；本人控制權及外層封包仍待驗，現有 DIRECT_EOA builder 不可冒用；③費用與資本本人未核；④新版部署及回執不存在；⑤BSC56 真實簽署／回執橋與 Android 驗收未完成；⑥本人真單尚未跑。下一位先解①②並保留原防護，再交同一份完整封包核准。不能只把 executionReady 或 productionQuorumReady 改成 true。

尚未獲准：合併、部署、付費訂閱、代簽、廣播、任何 KGEN／BNB 移轉、開正式入口。英明對本輪原生 Higgsfield 試用與草稿工程的授權，不是上述動作的授權。

### B5. 技術證據取回與重跑（唯一敘事入口仍為本檔）

| 交付物 | 原帳號 Library | 內容／版本 |
|---|---|---|
| `PR701_K11520_Deployment_Checklist.json` | https://chatgpt.com/library?file_id=libfile_fde3_f-b8232c9376448191a90d90a6d48d26e7_539120bf58708191a3debfde89dbd050&account_id=personal | 原 Library 同檔更新為第 1 版；與本 repo 原部署 manifest 逐位元相同 |
| `PR701_Deployment_Proposal_Evidence_20261220.zip` | https://chatgpt.com/library?file_id=libfile_fde3_f-8d4afb09c8dc81919e2276cb412ff883_539120bf58708191a3debfde89dbd050&account_id=personal | 技術證據包第 0 版；36 項原始回應／來源／測試資料，不另建工作日誌 |

清單 SHA256：`ffe89898e4b98395f0be138a62a1d01805e3375e433a596eada5b154f6090ddc`。技術包 SHA256：`2d4ccd0cca800545f697f49ffde10619f5cdb1d99ad6f0d019c8afe6b63da6b0`，13,119,587 bytes。包內 `evidence-index.json` 列出各成員的路徑、大小、SHA256 與重跑指令。原生 Higgsfield 圖／影片／模型的結果只在 A 欄及獨立 Higgsfield 技術包，不拿 #701 畫面或本機 3D 代替曹操產物。

#701 程式重跑使用上列 **f1868f4a** 提交與既有 CI 釘選相依；封存包保留同版原腳本／合約／離線編譯結果。解壓後需離線重解時，在 `pr524_work/` 安裝相同釘選相依，再回到解壓根目錄：

```sh
python pr701_proposal_evidence/capture_bsc56_usd.py --decode-saved
node pr701_proposal_evidence/capture_governance_readonly.cjs --decode-saved
node pr701_proposal_evidence/verify_governance_runtime.cjs
```

這三條不送出交易；前兩條使用已保存回應，最後一條完全離線重編對版。完整工程單元／瀏覽器測試應在同一 Git commit 重跑原 workflow，不把手動改成測試通過。CI 原 ZIP 均先核對 GitHub 提供的 SHA256；其本機地址、mock 回執與 synthetic unsigned package 都不是正式新地址或本人真單回執。

收尾只更新既有 manifest／本交接簿；所有程式維持 f1868f4a。較後的文件提交若觸發自動檢查，應從 [同一 PR 的 Checks](https://github.com/klineodyssey/kline-odyssey/pull/701/checks) 查其實際狀態，不把上述 f1868f4a 的 Run 改標成較後 head。

<!-- HANDBOOK_V1_CURRENT_END -->

---

## 歷史紀錄：PR524 binding / quote continuation — 2026-12-20 (authorized draft submission)

TASK_ID: K11520-PR524-BINDING-QUOTE-20261220
AUTHOR: ChatGPT / 自然1 / chatgpt-01
MODE: HUMAN_DIRECT_DRAFT_PR_CONTINUATION / MANUAL_DISPATCH_NON_ATOMIC
BASE_FROM: 48c1a35f43838a543f74aaf06128d9985cbada8b
ORIGINAL_PR: https://github.com/klineodyssey/kline-odyssey/pull/524
ORIGINAL_PR_HEAD: a678437d435e2b7f58704e81782b1db542716692
SUBMISSION_BRANCH: chatgpt-handoff/K11520-PR524-BINDING-QUOTE-20261220
REMOTE_STATE: AUTHORIZED_DRAFT_SUBMISSION; OBSERVED_HEAD_AND_CI_IN_PR / ORIGINAL_PR_PRESERVED

### BOOT / MUST READ

Read fixed main Boot, active Physics CURRENT, universe map, root/local AGENTS, active worker registry,
Canon/workspace/protected-path/lease/stale-handoff rules and current trading specification.
Registry chatgpt-01 is ACTIVE/T5; no new registry record, identity substitution or atomic claim is asserted.
The current Human instruction explicitly authorizes an independent branch, Draft PR and exact-candidate CI;
no merge, deployment, signing or funds movement. The continuing worker is chatgpt-01 alone.
The original candidate code is preserved; this submission adds the current deployment checklist. Prior #523 ordinary
engineering HOLD was superseded by the existing PR673 direction; it is not a global blocker here.

### PROTECTED PATH CHECK / TASK PLAN

Keep the original DOT branch, all historical evidence, latest main custody/order protections and saved
player/order identities. Modify existing binding, provenance, unsigned review, tests, manifest, CI and
handoff/changelog owners only. Do not change token or settlement contracts, Boot, Physics, wallet signer,
private keys, live capital, approved oracle state, original chess/battle/restaurant files or production site.

### EXECUTION

1. Main already contains the original PR524 custody snapshot/allowance/ABI/nonce/target safeguards,
   plus later createOrder/closePosition reviews. Do not transplant the old whole files over main.
2. Preserve BTCUSDT/ETHUSDT/BNBUSDT reference and save IDs; add explicit BTC_USD_INDEX/ETH_USD_INDEX/
   BNB_USD_INDEX settlement identities with USD units and unchanged contract indices 0/1/2.
3. Both unsigned order input and its digest-bound quote must declare the matching settlement identity.
   USD unit, reviewed oracle source, quorum, timestamps, role routing, source/code/ABI hashes, margin
   and admission checks remain required. Their input metadata is not live chain verification.
4. metadataReady is only metadata readiness. eligible/orderSubmissionEnabled/signerRequestEnabled
   remain false. All unsigned review and adapter execution flags remain disabled. Zero/colliding
   addresses, nonboolean flags and inconsistent wallet chain do not grant authority.
5. Preserve all six historical feed identities; make their USD unit and USDT reference relationship
   explicit without conversion, parity assumptions or production activation.
6. Restore the original PR524 exact-head KGEN identity-only CI probe and manifest source pin.
   It uses two bounded read-only batches and the same canonical block hash, never unpinned fallback.
   Public BSC97 is preserved as manual opt-in; existing local EVM/browser jobs remain intact.

### FINAL REPORT / TEST / REVIEW

| Check | Result and limit |
|---|---|
| Four binding/feed/order/preflight Node suites | 161 PASS, synthetic and local source tests |
| Existing order-route suite | 37 PASS |
| Foundation/probe scoped suite | 32 PASS; public BSC56 probe explicitly SKIP |
| Existing LAN preview test | Excluded from scoped run; base and candidate both fail with unavailable networkInterfaces() |
| Exact metadata/source-pin test | 1 PASS |
| Independent scoped functional/source checks | 7 PASS; original core files and financial/testnet sections preserved |
| YAML and existing job preservation | PASS |
| Browser source | Syntax checked; new assertion/screenshot path NOT RUN |
| Visual QA / Android Chrome | NOT_TESTED / NOT_COMPLETE |
| Mainnet identity readback / live quote freshness / real orders | NOT_TESTED |
| Solidity/EVM and GitHub Actions on this candidate | NOT_RUN |

The combined six-suite run is 230 PASS / 0 FAIL / 1 explicit SKIP, with the separate LAN test excluded.
Do not count that exclusion or public-RPC skip as PASS. Do not substitute these tests for real Android,
deployed contract readback, owner signing, mainnet fills or settlement receipts.

### Remaining exact blockers and next action

- Manifest still has null Brain proxy/implementation, Position and Trigger addresses, and
  MAINNET_EXECUTION_APPROVAL=NOT_GRANTED. Obtain approved deployment receipts and exact source/code/ABI/
  routing/proxy readbacks for the same candidate; do not substitute old legacy or predicted addresses.
- Approved per-market USD feed configuration, independent/fresh observations and unexpired trading
  capability remain required. Public USDT references and this token identity probe cannot supply them.
- Run same-candidate browser screenshots and Android Chrome acceptance, then assess any actual
  action-specific deployment/transaction approval separately. No wallet owner action has been requested.
- Root AGENTS commit/push approval is now satisfied by the explicit Human continuation order.
  Submit the independent chatgpt-handoff Draft PR based on verified current main. Preserve the DOT
  branch. CI completion and exact observed commit must be reported in the PR; do not infer PASS.
- Same manifest continuation20261220 holds the new deployment checklist. New official addresses and
  receipts remain null until separately authorized successful deployment; token/legacy/bank addresses
  and historical predictions cannot substitute. Final owner-wallet UI acceptance is NOT_RUN.

Previous handoffs below are retained cumulatively.

## PR672 market / 12682 / native-control continuation — 2026-11-17

WORK_ID: K11520-MARKET-12682-20261117-01
PLAN_OWNER: DIGITAL_ANT_0001 (original Human task, not a new worker claim)
ACTUAL_AUTHOR: Codex /root; assistants: none.
SOURCE: direct Human correction and explicit commit/push/merge/Pages approval,
followed by Human "繼續". No chain, signer, funds or protected deployment approval.

- Original checkout: `C:/Desktop/kline-odyssey-11520-market-12682`;
  branch `codex/digital-ant-11520-market-12682`; PR #672;
  base main `823ef4556e228a6c6b7c2d65dab66e7b8c585a12`.
- Keep 11520 as goods quotation/market entry; reuse the same game source at
  `game-5d.html?world=12682` as 阿斗起飛. Old K11520 storage remains unchanged.
- Public daily research scanner: CT+1..9, Chang'e CT+8, closed-candle Wilder
  ATR14, +/-ATR14 split into 500 intervals per side (1001 points total).
  Linear trend is an unvalidated baseline, pressure a historical candle proxy;
  neither is future truth, order-book evidence, entitlement or settlement input.
- Fixed native UI-owner defects: order entry remains available with parameter
  controls; information collapse cannot hide unrelated Settings/Wallet/camera
  recovery; explicit trade disclosure cannot auto-open a blocking Market sheet.
  Active C release retains the last coordinate; cancellation and Settings still
  prevent stale pointer commits. Original financial owners are unchanged.
- Existing test fixtures now follow the canonical shared version and actual
  12345 cockpit return. Old provenance is not fabricated into review acceptance;
  executable hashes and byte-exact old changelog history remain asserted.
- Local focused portal/exchange/public-feed 311 PASS; UI-static 72 PASS.
  CI Exchange became green; full browser/visual acceptance remains pending at
  this handoff edit. Earlier screenshots are not a PASS for later source changes.
- Last program commit before this record: `f106f516aa1c01ddd70a1d08561a72aa150b16ee`.
  Next: finish exact-head browser gates, inspect resulting runtime screenshots,
  repair observed defects, merge only on accepted technical gates, then verify
  the existing Pages deployment and public assets. Do not publish a localhost
  link as the official site. No merge or public release is asserted here.
- True goods trading still needs supplier/offer/rights/payment/receipt integration;
  leveraged mainnet deployment manifest remains blocked. Do not turn simulation
  into real assets, use #133 as settlement, deploy contracts or sign transactions.

Historical handoff sections below are preserved.

## White-hole cargo escort M1 candidate — 2026-10-08

- Work/claim: `KAIOS-CARGO-WHITEHOLE-ESCORT-001` /
  `CLAIM-KAIOS-CARGO-WHITEHOLE-ESCORT-001-CODEX-20261008`, branch
  `codex/kaios-cargo-whitehole-escort-001`, base
  `94932522401e94406c17c7b9e7593fdb351fe598`.
- Existing owners only: Player Courier persistence/accounting,
  `digital-ant-logistics-runtime.mjs`, `game-mobile-shell.mjs`, and the existing
  `kgen-margin-runtime.mjs` financial boundary. No dispatcher, token, ledger,
  Runtime CURRENT, Universe Map or settlement owner was created.
- Playable path: simulation request -> simulation reviewer -> load 50,000 KAIOS
  -> escort/LONG/SHORT choice -> five local movement steps -> exact destination
  acceptance -> one persistent receipt.
- Coordinates remain exact decimal B4 metadata. The same-axis model records
  `deltaK=0.00006576 -> 1.496810990052 m`; this is not registered land, a
  spherical arc, full flight length or integer K12345/K18921 route.
- Accounting: cargo principal is 50,000 KAIOS and never MARGIN/PNL collateral.
  Freight is 10 KGEN `REVIEW_GATED_SIMULATED_RECEIVABLE`, unpaid and unconverted.
  The 1 KGEN -> 1000 KAIOS white-hole rule is supply-mass metadata only.
- Safety: simulation role is not a formal Worker ACK; no wallet debit, provider,
  signer, Treasury, payment, Mainnet, real asset, KUFO/KSHIP deployment or chain
  write. `tests/11520-browser-settlement.mjs` is untouched.
- Verification: runtime suite 82/82; browser smoke passed in real headless
  Chromium with direct 390x844 and 844x390 receipt screenshots. Exact-head CI
  and independent technical review remain release gates. Draft PR only; merge
  remains held for parent integration ordering.
- #543 receipt follow-up: standard ATM deliveries now expose a simulation-only
  destination acceptance action. A no-policy trip or a no-open-claim insured
  trip can legally close and start a second mission after state reload. Insurance
  resolution archives the policy and releases only its local simulation reserve;
  it performs no refund or asset transfer. An open eligible claim retains policy,
  reserve and evidence across browser reload and remains blocked by the existing
  assignment guard. Invalid evidence, failed write/read-back, record removal and
  stale-tab revision conflicts enter review-required state; every cargo mutation
  remains blocked rather than overwriting persisted mission or claim evidence.
- Current runtime verification after the follow-up: 82/82. Existing headless
  Chromium smoke includes a real page reload with an open insured claim.

## P0 simulation order availability candidate — 2026-10-06

- Human source: `KAIOS DOT — K11520 SIMULATION TRADING P0 GAMEPLAY REPAIR`,
  `Sentinel_7b88e1c7d5108191a6bf141e57635f7c`, 2026-10-06 07:40 UTC.
  Prepared by dot / TEMPORARY_EXTERNAL_ENGINEERING_MAINTAINER /
  HUMAN_AUTHORIZED_2026_10_05, under the explicit external-contributor exception.
  No registered Life/Worker identity, company claim, Registry or authority change.
- Clean source main: `e26f3a76ef0be7f43058225f46def3fbe123371e`.
  Read Boot V1.4 first, then Boot CURRENT, Company/Workspace/Worker policy,
  root/local AGENTS, current domain sources and active PR ownership. No Navigator,
  PlayerLife/storage candidate, M2 or unrelated Draft source was imported.
- Reproduction before repair: BTC/KX, ETH/KY and BNB/KZ, LONG/SHORT, +/-1C,
  1 lot, free=100, disconnected wallet and explicit SIMULATION all hit
  `ORACLE_STALE / STALE_PRICE` with public WAIT. `openOrder -> price()` returned
  zero before opening confirmation; adapter preview independently rejected the
  missing observation. This initial evidence was source + executed model, not
  an actual Chromium reproduction.
- Existing simulation adapter now explicitly opts into a clock-bound fallback
  when public data is unavailable/stale. The existing public quote owner supplies
  labeled synthetic seed values and a bounded 128-second triangular path;
  `K11520_DETERMINISTIC_SIMULATION` is never a public LIVE quote or Oracle.
  Public reference state is unchanged. A fallback market stays pinned through
  pending orders, positions and reload; returning public data cannot jump it.
- Existing order/position/risk/ledger lifecycle still owns pending, touch/cross,
  fills, isolated margin, PnL, close, liquidation and append-only receipt history.
  Preview is pure. Submit, multi-market clock ticks and close stage ledger changes
  before committing. Source provenance is retained in orders/positions/receipts.
- SIMULATION uses no provider, signer, Mainnet RPC or transaction. REAL/Testnet
  rejects simulation provenance and explicit WAIT/STALE/INVALID before provider
  access. Existing chain, ownership, allowance, margin, receipt, withdraw,
  Mainnet and >1C gates remain. Public game SIMULATION retains its existing1C
  cap. Current principal law remains1lot=1KGEN; existing PnL math is unchanged.
- The C control remains the existing shared signed detent owner. This repair
  does not verify or repair physical1C=.001K/s motion: main's manual movement
  is still frame-dependent. It does not infer Player body mass from margin.
  Current1000kg/KGEN law is recognized; no Physics or mass formula is changed.
- Existing browser settlement harness adds opt-in baseline/offline native Submit
  evidence for six markets/directions at six sizes, provider traps, lifecycle,
  source hashes and screenshots. Existing signed-C WAIT check now expects a
  labeled simulation preview, preserving no-debit/cancel/high-C/no-chain guards.
  Existing Game Product QA invokes bounded baseline and candidate lanes.
- Source review found and repaired active-book recovery defects before delivery:
  missing/corrupt/future/inconsistent source anchors block ticks, incoming public
  observations and close with `SIMULATION_RECOVERY_REQUIRED`. Both LONG/SHORT,
  pending/open and reload cases preserve wallet, margin and receipts. Partial
  multi-market mutations are rejected atomically. The source consistency check
  does not authenticate browser storage or replace the separate PlayerLife work.
  The UI catches quote errors, disables stale confirmation, and distinguishes
  creation provenance from current execution provenance.
- Final local source re-review independently repeated the adverse cases and
  verified public-to-local source continuity for six legacy positions. Exact
  source hashes and aggregate test results belong to the accompanying packet.
- Local functional evidence is recorded in the review packet. Actual Chromium,
  exact-head CI, direct screenshot review and product release remain PENDING.
  `FUNCTIONAL_QA=LOCAL_PASS`, `VISUAL_QA=NOT_RUN`, `NOT_COMPLETE`.
- Visible game release owners remain V2.9.5; general VERSION3.9.0 belongs to the
  broader app. No version-label blob, NavigatorV2.9.6 payload or new runtime file
  was copied. Candidate identity is exact source SHA. Release-version
  reconciliation remains a separate review gate, not an implied publication.

# 11520 HANDOFF CURRENT

## M1 startup-order repair — 2026-10-05

- Exact remote `5c9e44f27354bc7f2450dfdfe06f2c25579da5d2` failed shared browser
  startup. Retained console evidence identifies an execution-variable temporal
  dead zone: initial world feedback calls the axis renderer before the existing
  execution declaration. The new read-only position label exposed that ordering.
  This was an introduced runtime defect, not a network or Courier-budget issue.
- Initialize the same execution variable immediately after the existing
  simulation adapter is created, before synchronous startup HUD callbacks.
  No extra adapter, manager or financial capability is introduced. A focused
  regression reproduces the original TDZ and verifies the corrected ordering.
- Root440 and UI-static37 checks PASS. Fresh exact-head browser startup,
  six-viewport M1 and direct visual acceptance remain PENDING. Failed5c9e
  evidence remains retained; earlier two-size success does not validate this fix.

## M1 bounded balance reads and shared QA dependency — 2026-10-05

- Read-only M1 now exits early inside the existing adapter: exactly23 RPC calls
  per successful recovery in focused tests. Deployment code, proxy storage and
  links are checked at the balance block, then native/token balances and the
  canonical block hash/account generation are rechecked. No event logs, orders,
  oracle prices, position snapshots or transaction receipts are requested.
- Snapshot readScope is BALANCES_ONLY. History, positions, PnL, claims and oracle
  are NOT_REQUESTED; financial metrics are null. Wallet, market cards, financial
  organs, records and close-action guidance retain that distinction rather than
  showing zero or an empty recovered position book. Read failures clear M1
  balances/provenance to UNKNOWN. Existing legacy recovery, receipt cache and
  unresolved wallet-request leases are preserved.
- Browser checks reject history/non-balance calls during the M1 phase, record
  per-phase method counts and verify the23-call bound. Legacy return is a
  separate explicit selection with separately labelled history-query cost.
  The local-EVM lane retains its legacy close/withdraw assertions while the M1
  phase asserts token balances and no writes, not recovered financial metrics.
- Exact two-file shared #507 test dependency (source20ede27b5b2ff33cec0ee4afe9ceb500d765a414)
  is preserved as a separate commit. Desktop and mobile Courier suites each
  retain a mandatory90s invocation, original assertions and read-only timing
  diagnostics. No HUD/version/gameplay or other owner's facing patch imported.
- Root439 and UI-static37 tests PASS; independent technical source review clear.
  Fresh exact-head six-size Chromium and direct image review remain PENDING.
  Financial release HOLD remains; public signed transactions NO.

## M1 six-viewport acceptance preparation — 2026-10-05

- Remote PR #509 repair head `9c21d0ac4f9e1568f6aa8e7f26f9d4fd91391509`
  completed both public read-only and local-EVM wallet browser jobs successfully.
  Actual public RPC + synthetic EIP-1193 evidence covers 390×844 and844×390:
  A/B balances, chain97 switch, reload, disconnect/reconnect, legacy return and
  wallet-close restoration. No public signed transaction or physical MetaMask
  acceptance. Four additional requested sizes remain NOT_VERIFIED at this point.
- Direct inspection found the wallet foreground repair effective in those two
  sizes. A stale cached-address hint and an unknown-chain wrong-network label
  were misleading; the narrow presentation repair hides the cached hint once a
  current provider identity exists, and labels a network wrong only when known.
  Provider identity is not cryptographic ownership proof.
- The next bounded M1 browser lane includes 360×740,390×844,412×772,432×856,
  480×900 and844×390 with the same A/B, pinned balance, reload, no-write and
  foreground assertions. It does not add transaction authority or financial
  lifecycle acceptance. Root434 and UI-static37 checks pass locally.
- Public RPC log queries fell back during the two-size run. Current balances and
  order-owner reads passed; complete receipt-history recovery and M5 are not
  verified. The legacy principal return read remains independently checked;
  local-EVM close/withdraw evidence is not a public-chain transaction claim.
- New-head six-viewport functional/visual QA remains PENDING. The earlier
  two-size success does not substitute for the Human's full wallet-open matrix.

## M1 first CI evidence and repair checkpoint — 2026-10-05

- Draft PR #509 initial remote head `0ce7b9c6c1e576711afeb4165c77188eb5ce9e1d`
  failed its browser/version gates. Preserve that evidence; M1 is not accepted.
  Portal/version assertions still expected V2.9.1; Game/Responsive also retained
  escaped old-version regular expressions. These consumers now follow V2.9.4,
  with an active-consumer consistency guard to detect recurrence.
- Public BSC97 read-only Chromium reached account-switch checks, but its reload
  wait accessed the execution global before boot. Failure capture could mask the
  original error. Reload now waits for the actual owner, and captures retain
  original stack, console and sanitized network failures with nullable snapshots.
  The injected provider's A/B account state remains in the Node broker across
  documents. This is not physical MetaMask verification.
- Direct screenshot inspection found peer utility occlusion and duplicate return
  controls. The existing utility owner now masks peers while the wallet is open,
  preserves wallet close and global HUD restore, and recomputes current context
  eligibility on close. Saved hidden preferences remain hidden. One canonical
  return control remains. Unit coverage exercises repeated owner ticks and
  changing eligibility; browser assertions wait for two actual timer generations.
- Cheap repaired-source checks: root unit suite 433/433 and UI-static 37/37 PASS.
  New exact-head Chromium/visual and CI acceptance remain PENDING. The first
  canonical local-EVM CI job passed; both browser jobs failed before completion.
  Public signed transactions remain NO; legacy exits retain their existing
  financial-review boundary. No financial release or merge approval is implied.

## V2.9.4 M1 independent read-only wallet candidate — 2026-10-05

- Human-authorized M1 split from #488; temporary external engineering maintainer
  dot, no formal Worker identity or financial release authority claimed.
  Base main: `b513d4e7ca87ebfb5adf5c03b8d2c26ff834b720` (after #504).
  Branch: `codex/k11520-m1-readonly-20261005`. The broader financial successor is
  preserved separately at `e7b9bf82aba5373ba4173efe6a3af563fc582f8f`; old #488 is
  untouched. No force-push, deployment, signer use or public transaction.
- The existing wallet panel adds one explicit `1C TESTNET · 唯讀 M1` view. It
  uses the existing EIP-1193 session and adapter factory, not another wallet,
  engine or balance authority. Native test BNB and testKGEN share the recovered
  account/block; exact wei strings distinguish genuine zero from invalid data.
  M1 records canonical block hash and rejects a block change during recovery.
- The original manifest root/addresses remain unchanged. The named additive
  `readOnlyCandidates.wallet1c` binds the already deployed 1C test stack and its
  historical receipts. This configuration can only enter the M1 read-only view;
  it does not migrate funds, change ownership, upgrade a proxy or authorize
  trading. Browser quotes do not become a Mainnet oracle.
- The read-only adapter rejects preview/approve/deposit/order/faucet/close/cancel/
  claim/withdraw before any mutation RPC; its request allowlist excludes send and
  sign methods. Connect and explicit chain97 switch are separate existing user
  actions. M2–M5 are not enabled. Above1C remains locked; the retained legacy
  route is EXIT-ONLY, including rejection of new risk even at0.001–1C.
- Preserve the real historical test-principal exit path. Legacy root Brain
  `0x60e3801CDf885830ca45Def76a6141f841B0521d` at block135017658,
  hash`0x633e2cec5ddc6160cdd127c9bf392115603c5bc9631c6587ebbae21946701b3e`,
  had1049 TESTKGEN principal,0 locked,0 claimable, no open positions or pending
  orders for the recorded actor. Legacy close/cancel/claim/available withdrawal
  remain explicit existing wallet actions; new approve/deposit/faucet/orders
  are disabled. Contract exit rules, balances and Solidity are unchanged.
- M1 uses a separate view preference and never overwrites the old execution-mode
  key or automatically switches a user's saved stack. Returning restores the
  prior view. Inactive books retain their receipt caches; suspension fences
  pending refreshes and real fan-out identity events without erasing the book.
  Explicit return invalidates stale display before fresh recovery. Read-only
  recovery cannot consume a legacy unresolved transaction lease. M1 also skips
  local player-store rebinding, preserving the shared-store owner's scope.
- Actual chain97 M1 read evidence at block135016963,
  hash`0x98457c864b396a51ae38911ab7ffa152560ff99c6d3729bfee3d02bcfeb98133`
  (2026-10-05 12:49:54Z): actorA
  `0x3a909988E4d5c9C2326A7a0596714482AB25eE0A` has0.20001304654 tBNB and1000
  testKGEN; actorB `0x6BE8fb4320d46475e2C5e9ba55DFB9F3573FFE11` has
  0.0013837041 tBNB and800 testKGEN. ActorB is established by actual order10's
  public owner, signed -1C and100 lots; no private-key derivation was used.
- Earlier fresh read-only audit at block135008706 verified14 runtime code hashes,
  the proxy implementation, links/roles and all83 historical receipts against
  canonical transaction/block/target evidence. All3 capabilities were expired
  and the test oracle quorum unavailable: financial new-risk readiness remains
  fail-closed. M1 read-only balances do not require healthy trading capabilities.
- Mobile support is injected EIP-1193, not WalletConnect protocol. A browser
  without a provider stays disconnected and shows official MetaMask Mobile
  Explore-browser guidance inside the existing panel. No install, seed, private
  key, project account or fabricated connected address is requested.
- Source validation checkpoint:88 focused tests PASS, including native A/B,
  reload, late-A reads, one wei, malformed/zero balance, no-RPC mutation guards,
  legacy EXIT-ONLY, provider sign/write traps, byte-identical preserved legacy
  cache/lease and fan-out event suspension. Syntax and diff checks PASS.
  Local Chromium is blocked by `socket() Operation not permitted`; no security
  bypass attempted. Browser/visual QA is NOT_RUN locally, not inferred from DOM.
- The one planned publication batch triggers existing CI plus a bounded M1
  signer-free browser job. That job uses actual BSC97 reads through a synthetic
  injected provider, checks no-provider guidance, wrong chain, A/B, disconnect,
  reload, immutable legacy preference and return to the old exit context.
  Actual Human MetaMask/Android acceptance remains NOT_VERIFIED. The local EVM
  browser lane tests existing principal/position exits and the read-only view;
  it is not a claim of public-chain M2–M5 acceptance.
- Known baseline financial debt is not hidden: this isolated M1 branch does not
  import the wider #488 async mutation-ticket/direct-receipt repairs. The
  read-only view cannot exercise those legacy write paths; it must not be called
  a completed financial execution release. Full financial review stays HOLD.
- `M1_FUNCTIONAL_QA=INITIAL_BROWSER_FAILED_REPAIR_PENDING`; `M1_VISUAL_QA=INITIAL_FAILED_REPAIR_PENDING`;
  `SIGNED_TX=NO`; `MAINNET_TX=NO`; `REAL_MAINNET_KGEN_TRANSFER=NO`.
  No merge/publication readiness is claimed until exact-head gates and direct
  screenshot inspection are complete and the parent classifies release scope.

## World-first / Market Life — local candidate, 2026-10-04

- Authority: Human `KAIOS_K11520_HUMAN_CENTERED_WORLD_AND_MARKET_LIFE_V1`.
  Canonical branch `codex/k11520-world-first-market-life`, isolated worktree;
  base `e6dbf366341ef88f3f2b8fbbcd2d95704ad3f85f`. Draft review only, no merge.
  Do not fold #484 epsilon, #485 empty repay, #473 Heart, Lamp, OST or 16888
  into this task; their existing release gates remain independent.
- Visual audit: large interception/delivery and permanent market cards occupy
  the playfield despite passing viewport bounds. Existing HUD settings and
  layout owners implement minimal disclosure, not a second manager. Classify
  essential controls ALWAYS_VISIBLE, detail CONTEXTUAL, notices EVENT_ONLY,
  wallet/settings/chat MANUAL. MINIMAL is default; preference persists.
- Map lineage: PR #423, commit `924050045f26c1560eba6be80fb2a5eb64f9c0ae`
  (2026-09-21 +08) changed `plane-map-runtime.mjs` default to K and captured
  pointer events to show K details. Prior parent
  `6709b92e18cea76f87113fcc57a95fe9260df535` retained normal local navigation.
  The original `bindMap -> mapTap -> setWaypoint -> startNavigation` remains.
  Restore default XYZ, retain explicit K detail and XY/YZ canonical navigation.
- Camera: existing renderer only; zoom .65–1.8, pan bounded ±12 local units,
  reset, no persistence or Player XYZ writes. HUD origins are excluded; raycast
  actionable origins do not start pan. Pinch wins over canvas single-pointer
  gestures; release never becomes an accidental movement tap.
- Market Life: reuse market-life growth/memory/travel and the existing visual
  `vectorForAxis` mapping. Directional travel stays within 2m of its local home;
  neutral actors patrol .65m. These are GAME_PRESENTATION parameters, not
  k/alpha/theta-to-meter conversion. Combat rule/settlement owners are unchanged.
- Training: prospective 60s observation with 15s freshness/gap limit; duplicate
  batches cannot settle twice. Completed local game observations persist in the
  existing Player ID scoped storage; pending predictions never survive reload.
  No reward payout, capital/position mutation or real trade. Full GA600 is
  NOT_INTEGRATED; UI does not mislabel local momentum as formal GA600 output.
- Follow: read-only intent/distance cue; free manual movement, cancel/switch and
  existing guardian attack remain. Follow itself cannot navigate or transact.
- Gates IN_PROGRESS: local unit suite 217/217 and Universal 302/302 passed.
  Focused six-viewport Chromium passed MINIMAL, idle/held-pointer disclosure,
  pan/pinch/reset/XYZ separation, market intent/movement, follow/cancel, map
  navigation and persisted HUD preference. FULL 390x844 regression passed with
  actual joystick pursuit of the moving guardian before strikes (range rule
  unchanged). Landscape chip overlap was repaired and screenshot inspected.
  Character centre-hit priority additionally yields to pinch/manual camera;
  final exact-head CI must validate that last integration. Do not report full
  VISUAL_QA or exact-head CI PASS from intermediate screenshots. No Mainnet,
  public Testnet transaction, transfer, release or merge performed.
- PR #486 initial head `ce376ba8c08a7689e41389c43f7c97514a3944d6`:
  Universal and Portal PASS; Game/Responsive caught integration defects, not a
  release PASS. Camera down/up use the existing mirrored raycast coordinate,
  whereas moves use physical screen coordinates; normalize only camera input.
  Clear consumed avatar gestures, retain ground routing. Card geometry reads
  must use current DOM after quote replacement. FULL regression explicitly
  selects FULL, and post-reload utility clearance checks current rectangles
  with the same 8px gap (including the existing side-by-side utility lane).
- Visual follow-up: occluding world visuals fade in the camera-to-player line
  only, with independent materials; identity, position, hit targets and combat
  state remain untouched. Restore materials before applying current phase
  visibility. This is not a physics or collision correction.
- Candidate follow-up local gates: character routing, FULL mobile HUD and
  signed-C immersive browser tests PASS; core runtime 69/69 PASS. Final six-size
  run and new exact-head CI still required. Responsive CI now checks out and
  labels the PR's actual head, not GitHub's synthetic merge SHA.
- Head `dca6832b863abd78430692e46f7488346f8d5322`: Responsive (including
  six-size world-first), Universal and Portal PASS. Game progressed through
  controls/combat to an old plane-map test's fixed-pixel GROUND assumption;
  roaming entities can legitimately occupy that pixel. The follow-up selects
  actual empty canvas before a real click; canonical ground route and movement
  assertions stay exact. Local plane-map and full Digital Ant/insurance/bandit
  browser regressions PASS after that test correction.
- Added actual actor-follow switching, manual movement while following, a real
  60-second prospective observation, and exact growth reload checks at 390x844.
  Local PASS, including correct/wrong/flat counters and XP. Initialize all
  counters as zero so fresh and restored growth have the same schema. No
  injected scores or changed clocks. Character-ready tests use attached READY
  or FALLBACK telemetry rather than requiring MINIMAL to reveal hidden HUD.
  Final updated-head CI remains the release-review gate.

- Head `a4897825`: exact-head Responsive/world-first, Portal and Universal
  PASS. Six CI screenshots and follow details directly inspected. Local full
  Player Life and settlement regressions passed, but geometry inspection found
  a landscape event toast below the viewport. Existing toast placement now
  measures its wrapped height and uses space above the bottom-anchored guide;
  the real boss-victory browser test also requires full viewport containment.
  This follow-up requires a new exact-head CI result; old green gates are not
  evidence for the revised candidate.

- Game's Player Life Boss regression was reproduced with per-strike evidence:
  42 of 55 clicks returned OUT_OF_RANGE as the live target moved to 3.18m.
  The old test only approached at start/recovery. Use the actual existing
  joystick to pursue before strikes; retain 30/55 strike limits, original range,
  damage, recovery and exact DEAD/one-shot assertions. No combat change.

- Game also exposed the pre-existing insurance geometry race: countdown render
  replaces the claim subtree between visible wait and boundingBox. The test now
  reads APPROVED state, current connected visible control and geometry in one
  browser task. The 44px assertion is unchanged and is not a polling predicate;
  undersized controls still fail. No Courier/insurance product logic changed.

- Reset regression: zeroing camera pan/zoom did not reset the existing dead-zone
  focus retained from manual gestures. Recenter now uses that owner's existing
  bypass for one rendered frame and resets its focus; Player XYZ is untouched.
  Browser QA requires the projected player position to return within .5px of
  the pre-gesture point. Follow-switch selection excludes the actual avatar
  priority ellipse, not an arbitrary whole vertical strip.
- Head `1cd57081` Portal failed the independently scoped 12345 empty-repay case
  (expected input rejection, observed stub vowTo amount 9). #485 remains Draft;
  do not import its repair into #486, blind-rerun Portal, or claim all gates PASS.

## Canonical coordinate restoration candidate — 2026-10-04

- TASK_ID: K11520-CANONICAL-COORDINATE; Human explicit audit → minimal Draft PR
  order. Worker codex-gm-01 ACTIVE/T5; branch codex/k11520-canonical-coordinate.
  Refetched base a42eb12c8080e6f881798968a28a868efb14d04a is lineage only.
- BOOT / MUST READ: stable Boot, Physics CURRENT V3.8, UniverseMap V10.2,
  Signed Universe V7.5, root/11520 AGENTS and both CURRENT handoffs. Current
  authority wins over historical cumulative text. No new coordinate runtime.
- CANONICAL INPUT: CURRENT §§169/183 defines priceFloor=floor(log10(P_USDT))
  and priceAlpha=P_USDT/10^priceFloor, with KGEN examples. Existing 11520
  `game-ui-product-fixes-v23.mjs::floorOf/updateFloors` already applied the
  same mapping directly to market-card prices (3aac2099, 2026-09-06).
  This restoration keeps that existing market-price input, not CT energy or
  normalization. BTCUSDT/ETHUSDT/BNBUSDT are USDT reference observations,
  NOT an attested USD execution index and NOT the player's physical position.
- SIGNED ADDRESS: CURRENT §§150–153, 210 and Signed Universe law give
  nonzero x → (floor(log10(abs(x))), abs(x)/10^k, 0/π). Zero is K0 / ORIGIN,
  never k=0/alpha=0. Prime Gate alpha=5.11111 remains a location marker;
  this display grants no Gate transit, energy or Autopilot capability.
- WORLD: map point 11520 花果山 is land/address k4/alpha1.152/theta0;
  market price floors and player LOCAL XYZ are separate. Negative XYZ means
  local direction, not negative price. UniverseMap's historical profit_axis
  Z-KZ is superseded by CURRENT §12; it is not restored as settlement math.
- NORM ORIGIN: PR421 / bc3db907aa92e1668edbc07c358ebd2360a61a02,
  merged 2026-09-21 01:32:41 UTC+8, introduced six-phase simulation combat
  Ni(P)=100*(P/P0-1). BTC P0=100000, ETH=4000, BNB=600. Source explicitly says
  simulation reference, NOT Canon constants. PR425 / 3900740bb68d7267a23655651cc5ccef726e2ebf
  connected public quotes and replaced visible floor badges with norm labels.

### Norm dependency matrix / migration boundary

| Consumer | Existing dependency | Candidate handling |
|---|---|---|
| market cards / detail | norm label | signed price address; explicit USDT |
| market overview | three relative axis intercepts | one shared alpha [1,10) map; per-market k/θ indicators |
| world market snapshot | playerK/anchors/inverse helpers | retain compatibility values; add typed universe/relativePercent metadata |
| practice monster | relative kPosition and frame translation | unchanged; advanced simulated vector, not canonical address |
| combat range / movement | local meters and physical K | unchanged; no market-to-meter conversion |
| combat phase / weak points | plane normal and signed C | unchanged; explicitly not signed-universe θ |
| GA600 game profiles | existing synthetic encounter profiles | unchanged, no new price/alpha training authority |
| trading / settlement | raw accepted price/index differences | unchanged; no alpha/norm in PnL |
| browser/unit tests | norm equality and relative-vector invariants | retain numerical compatibility checks; display tests now assert signed address |
| Courier / Life / Wallet / other worlds | no new dependency | untouched |

- EXECUTION: reuse existing spatial-coordinate-runtime for the scalar mapping;
  replace its existing skin floor calculation with the shared function. Keep
  relative percentage indicators in advanced disclosure; internal compatibility
  names do not grant Canon authority. No save migration or gameplay rebalance.
- PROTECTED PATH CHECK: Boot, Physics CURRENT, map data, Signed Law, token,
  settlement, Wallet, Life, 12345/16888, Courier/Logistics and audio unchanged.
- FINAL REPORT: candidate requires exact-head CI and real Chromium screenshots
  at 360x844, 390x844, 412x772, 432x856, 480x900 and 844x390. Formula tests cover
  scale boundaries, signs, zero, subnormal numbers, Gate and XYZ separation.
  This entry records scope, not a premature QA PASS. No merge authorized.
  No Mainnet or asset transaction; no salary/payment receipt created.

## V2.9 public playtest / fade-out correction — 2026-10-01

- Human-approved #462 head `f9b05c714c4970471f65460d92969dfc1cff9458`
  merged as `3c15472c44136452e05815e0e483cbc301f09eac`.
- Unmocked public Pages Chromium: fresh 390x844 player earned 27 kills,
  Player Lv.5, Engine Lv.3, daily eligibility, then defeated the three-phase
  Boss through actual controls. Final XP 490 / Engine XP 166; same Player ID,
  house and inventory survived reload. No direct XP mutation was used.
- Portrait/landscape Boss and once-only reward checks passed. Separate rarity
  tests use explicitly seeded Lv.6 and random fixtures, actual attack controls,
  and real public runtime: not organic drop-rate evidence or economic authority.
- Public shared audio: 11 music states and 14 SFX have nonzero destination PCM;
  mute produces zero signal. Digital browser output is not a physical-speaker
  listening claim. First-party synthesis only; no commercial media requests.
- Screenshot inspection caught loot text jumping onto the HUD during its final
  opacity fade. New per-frame responsive assertion reproduced the pre-fix error
  (`toast x moved during visible fade`, opacity 1 after dismiss). Keep the single
  toast's placement until its next message/pagehide; add no timer or DOM owner.
- Follow-up branch `codex/k11520-v29-toast-fade` must pass fresh exact-head CI,
  screenshot review and public deployment verification before final closeout.
- No protected transaction, payment, payout, cloud/Oracle/music purchase or
  automatic real-trading risk increase. No payment receipt: payroll stays HOLD.

## V2.9 gameplay candidate — 2026-10-01

- Base refetched from origin/main `69c6045fbd7e06f16cf71ad1f6443abf9e227a9b`
  (#461 public audio fix). Branch `codex/k11520-v29-gameplay`.
- Human: GAMEPLAY FIRST. Extend existing Player Life, World, Backpack and
  Shared Audio authorities; no parallel game or financial engine.
- Progression, Boss/rarity, Daily Journey and GA600 synthetic game training
  are documented cumulatively in `docs/K11520_PLAYER_LIFE.md`.
- Real gameplay and screenshot review must pass before READY_FOR_SECOND_REVIEW.
  This heading is implementation status, not a claim of completed browser QA.
- Actual bounded engineering sessions: `v29_progression`, `v29_boss`,
  `v29_audio` under codex-gm-01; no registry employees or payroll invented.
  No payment receipt exists: payroll/rewards remain HOLD, not PAID.
- No Mainnet, paid Oracle/cloud/music, on-chain KAIOS payout or automatic
  trading/cap increase. Human receives the PR for second-layer review.

## V2.8 Player Life candidate — 2026-10-01

- Human work order: guest-first permanent local Player ID, provider-neutral
  Player Life domain and replaceable cloud ports. Source base was refetched
  `37269353e4e1677b287c4419d1bcf9faf9ff47e4`, not assumed from chat.
- Read `docs/K11520_PLAYER_LIFE.md`. Existing backpack and simulation ledger
  remain sole owners; their data is scoped by Player ID, then wallet where
  applicable. Connecting/changing a wallet does not rename the player.
- Profile, home, data-driven house, event-derived progression, optional signed
  wallet links, local backup/import and contextual UI are candidate code.
  No persistent extra K-space card, paid cloud, payout or Mainnet action.
- Security review found and repaired duplicate item IDs hidden by stack merge,
  missing persisted item identity, corrupt simulation-save overwrite and legacy
  guest XP reset. Malformed saves remain untouched; local data is NOT trusted
  authentication or an authoritative economic ledger.
- Local Chromium uses disposable fixture wallets/signatures and public quote
  fixtures for reproducibility. This is not evidence of real wallet custody,
  real player counts, real funds or cloud authentication. Exact-head CI and
  screenshots must accompany the PR; Human forwards it for second-layer review.
- Cloud interface: NOT_CONFIGURED. Recommendation only: evaluate Supabase /
  PostgreSQL for future authenticated ownership and transactional events.
- Session helpers `player_domain`, `player_ui`, `player_qa` are actual bounded
  work sessions under codex-gm-01, not new registry employees. No salary or
  reward receipt was produced: payroll/payout remains HOLD, never PAID.

## Live-market display QA rounding — 2026-10-01

- Public Pages verification after PR456 exposed a test-only half-cent mismatch.
  Deterministic reproduction: ETH reference 2501 gives normalized K -37.475; the existing canonical formatter
  displays -37.47 while raw Number.toFixed(2) expects -37.48. The market price
  itself is unchanged. Browser QA now checks the exact canonical formatted label,
  with a deterministic regression for that boundary. No product runtime, price,
  Oracle policy, financial logic or precision was changed to satisfy the test.
- Post-release anonymous play also exposed the older non-tutorial target label
  crossing landscape C/lots after reload. The existing label now shares the
  tutorial's bounded mobile placement in both states and remains tappable for
  target detail. Responsive QA checks map/control clearance; no additional card.
- Live map/runtime assertions now sample one matching rendered quote generation
  atomically (2.5s deadline, exact equality retained). Separate browser reads can
  straddle a legitimate live tick; prices must not be frozen to satisfy QA.

## V2.7.0 journey onboarding continuation — 2026-10-01

- Continues merged PR455 (518ec114), without resetting restored XYZ or changing
  market, wallet, position, settlement, payout or canonical Life-slot authority.
- Existing world runtime now owns browser-local tutorial stages: walk, hit,
  loot, plane/positive-negative C practice, preview only, done. Stages follow
  real gameplay events; the tutorial never awards loot or submits an order.
  Existing players continue normally. Settings can replay/skip the short story.
- Existing contextual monster guide carries the current step and opens story
  detail on demand; no second persistent K-space card. Replay closes utilities
  so landscape combat is usable immediately. Real player gestures unlock the
  existing original BGM and zh-TW welcome, not automatic page load.
- Existing simulation-browser suite exercises the tutorial alongside wallet,
  liquidation, receipts and account/reload recovery in both mobile orientations.
  Screenshots remain in artifacts/11520-settlement-qa; responsive checks use
  the existing six-profile suite. Release requires fresh exact-head CI and
  direct visual inspection, then deployed Pages verification.
- First-party code/text/test changes only, no new assets or runtime files.
  KAIOS remains a local/wallet-bound candidate, not a paid receipt. No payroll
  receipt produced: HOLD. Mainnet, paid Oracle and >1C production remain HOLD.

## V2.7.0 returning-player encounter closeout — 2026-10-01

- PR455 preserves restored XYZ and creates the first guardian at player Z +7m.
  Ambient apes/wisps spawn and roam in the nearby camera footprint, separately
  from canonical source-managed Life slots and all settlement authorities.
- Returning-player Chromium inspection additionally found the bootstrap still
  overwrote V2.7.0 with V2.6.25, and the finite ground disappeared outside origin.
  Bootstrap now guards V2.7.0; the render-only ground follows local player X/Z
  without moving the player, buildings, collision objects or market coordinates.
- Existing responsive QA now seeds XYZ (210, .013172, 186), checks the 7m target,
  observes visible/moving ambient meshes, and saves screenshots plus read-only
  projection evidence. Release still requires exact-head CI and Pages verification.
- First-party implementation/test changes only; no external assets, signer,
  token payout, payment or Oracle subscription. Added-line secret scan: no matches.
  Payroll/ATM has no new receipt: HOLD. >1C production and Mainnet remain HOLD.

## Active V1 product scope — 2026-09-30

- Human changed priority to journey/gameplay and free0.001–1C trading capability.
  Paid Chainlink450USD and100C production activation are HOLD/FUTURE_UNLOCK.
- `controls/nonlinear-controls.mjs::resolveCMode` uses abs(C) for mode and
  sign(C) for direction. Public simulation entry and unsigned Mainnet intent
  enforce1C; existing100C simulation/Testnet evidence remains historical.
- Free REST observations now use provider time, not fetch time.15s stale limit
  is unchanged. No stale fills or liquidation; offline journey remains playable.
- Account-keyed local simulation persistence is distinct from on-chain recovery.
  Local journey loot and metrics are not chain KAIOS, real trades or human KPI.
- Production Mainnet remains NOT_ACTIVATED. Do not label this source release
  real-volume ready or relax USD Oracle/approval gates to manufacture completion.
- Candidate evidence: existing `tests/11520-browser-settlement.mjs` now covers
  both mobile orientations, stale liquidation preservation, A/B switching,
  read-only reconnect/reload, high-C rejection, joystick approach, zero-C kill,
  local loot/backpack and local metrics. Screenshots live in the existing
  `artifacts/11520-settlement-qa/` CI artifact. Responsive evidence remains in
  `artifacts/11520-responsive-qa/`; direct review covered portrait, short warm
  viewport, landscape, Slash, Golden Rain and Phantom Axe.
- First-party source/test changes only; no new external assets or music.
  Added-line credential-pattern scan returned zero matches. No signer access,
  payment, transaction, salary receipt or real trading volume was produced.

## P0 range-exit / capability candidate — 2026-09-30

- Human range-exit policy is now approved for source changes. Position admits
  new risk only inside bounds and within a current attested Oracle capability;
  valid out-of-range exits settle at actual observations, never clamped prices.
- Existing Oracle exit checks and Brain principal/claims/insurance remain intact.
  Source and risk reconfiguration invalidate capability; reduced/expired caps
  revalidate pending fills, while legitimate exits remain available.
- Production capability remains NO_NEW_RISK until latency/precision/independence
  evidence is verified. USD INDEX is the unsigned Mainnet package quote policy;
  no USD/USDT parity assumption. Public Testnet deployment is not upgraded by
  this repository change. No Mainnet broadcast or funding authorized.
- Local/CI results belong to their exact source hashes and are not public chain
  receipts. Review PR checks and the execution manifest before release claims.

## Complete-product capital/wallet continuation — 2026-09-29

- PR446 merged6f567ca000113f5ffe9bd0887098d50c4fe3a149 after all exact-head
  CI passed. Published source/rotation/PWA and actual chain97 read-only wallet,
  receipt recovery/stale-price rejection passed. No further chain writes.
- Offline follow-up adds one read-only candidate OracleSourceAdapter and extends
  the existing runner with unsigned chain56 packages; no duplicate settlement
  engine or public deployment. Timestamp/Pyth source-time mutation, freshness,
  confidence-before-rounding, exact precision and constructor guards tested with
  unchanged Position. USD is not USDT; actual source/risk policy remains open.
  Package hashes bind roles/nonces/code/calldata/caps, not Human approval. Missing
  parameters produce a blocked package. Frontend inspector never enables signing.
  Existing four public organs and their receipt/bytecode lineage are unchanged.

- PR445 merged at b433131756f046e9f4f3a3cce957316ba85da0ce; all exact-head
  and main Game/Responsive/Trading/Universal/Pages CI passed. Public source
  matched that merge; real no-asset-interception portrait/landscape/rotation and
  PWA smoke passed. Post-release stale mock-feed QA found a secondary route
  toast overwriting the correct ORACLE_STALE rejection. The bounded follow-up
  preserves execution-owned Testnet feedback; it changes no oracle, order,
  settlement, wallet or transaction authority. Fresh checks remain required for
  this follow-up; no new chain transactions are needed.
- TASK_ID K11520-COMPLETE-PRODUCT-20260929; Human DOCX handoff V1 and explicit
  CONTINUE_TO_COMPLETE. Base main12adee3fbc53fa2c2d05706b54b7246ccfb7e9e8 is
  lineage only: always refetch. Preserved five inherited contract/test edits in
  codex/k11520-wallet-permanent-approval; Human dirty main was not modified.
- V2.6.25 / shell-v279. Signed canonical C-order PnL is absolute index delta
  times C times lots, not divided by entry. One lot is still one KGEN margin.
  KGEN_TRADING_SPEC, UI specification, manual, preview and tests are synchronized
  under explicit Human authority. The historical public Testnet bytecode is
  legacy and archived separately; the capital successor below has real receipts.
- Brain uses actual token-received funding, distinct free settlement capital,
  aggregate gross reserved liability and player claims. Position atomically
  reserves maximum favorable PnL over configured bounds and locks configuration
  while open. Claims cannot consume another position's earmarked reservation.
  Settled profit uses its own reservation first; excess available capital pays
  the rest, otherwise a persistent claim remains. Principal exits stay possible
  under solvent custody even when legacy claim debt is unfunded.
- Reviewed P1 found/fixed: an old unfunded claim must not turn another fully
  funded position's reserved payout into a new claim. Actual Brain regression
  proves reserved100 pays fundedA100 while legacyB100 remains pending, then
  genuine funding repaysB; neither player principal finances the other.
- Brain runtime21105bytes; append-only six-slot gap35→29 against pinned actual
  pre-capital source. Actual ancestor proxy/timelock upgrade, partial claims,
  fee-on-transfer actual funding, A/B/C and custody tests pass locally.
- Wallet adapter reads allowance, requires explicit max-approval confirmation,
  supports Deposit/Available-only Withdraw, and uses capability-gated candidate
  claims/preview. Old deployments cannot invent Claimable0 or call absent ABI.
- PR #445 checkpoint2fb4e5 passed actual-pair/capital Trading Readiness,
  candidate-wallet Chromium, Responsive and Universal CI. Game Product exposed
  historical percentage-return and version-label assertions, updated to test
  the Human-approved index model and V2.6.25 rather than changing product math.
- Actual local contracts and both390x844/844x390 browsers exercised100C100lots,
  approve/deposit, pending/cross/fill, PnL, close/liquidation, withdraw, A/B/C
  isolation and reload. Populated previews were directly image-reviewed after
  awaiting asynchronous validation; blank loading-state captures are not PASS.
- Existing rehearsal runner supports explicit, separately archived successors:
  `--prepare-successor97=<run-id>` compiles/snapshots without provider/signer;
  `--deploy97 --successor97=<same-run-id>` is a separately authorized public
  action, verifies predecessor chain/code/roles/proxy/all receipts and refuses
  reused candidates/runs. Original deployment records remain immutable; a
  prepared successor is not a deployment receipt. Public successor
  `capital-20260929` was subsequently deployed under the explicit BSC97 order:
  75/75 confirmed receipts, 0.0027142114 test BNB gas, new mock token and nine
  test feeds only. Brain proxy0x60e3801CDf885830ca45Def76a6141f841B0521d;
  complete addresses, code hashes and receipts are in the Testnet manifest.
  Actual contract touch/cross, one-shot, isolated loss and insurance tests PASS.
  Public Chromium now also passes390x844 profit50 close/withdraw/reload and
  844x390 gap raw loss220 / isolated loss100 / withdraw/reload at100C100lots.
  Additional37 confirmed browser-attempt/lifecycle transactions are preserved
  in the manifest, separate from75 deployment/smoke receipts. Final source
  reloaded both orientations read-only with zero broadcasts; direct screenshots
  verify wallet metrics, actual receipt history and historic liquidation boundary.
  EIP1193 uses a bounded Node-only configured Testnet signer broker, not a claim
  that a Human MetaMask extension was tested. Historical failed captures stay
  archived as failures, not final visual evidence.
- Release remains pending fresh exact-head CI, direct mobile screenshots and
  Pages verification. Use PR/Actions/artifacts for final status, not this entry.
- Mainnet remains blocked pending concrete contract/role/oracle/funding/gas
  manifest approval. The configured signer was used only through the bounded
  BSC97 test-asset route, with no key export and no Mainnet transaction.
  Mainnet oracle review found USD/USDT basis and third-source policy unresolved;
  RedStone requires a source-specific timestamp adapter (its changing answer
  keeps round1), not weakening the existing replay guard. Payroll/ATM/advance
  has no new real payment receipt: HOLD.

## Human spatial calibration / nonlinear C — 2026-09-25

- TASK_ID: K11520-C-DETENTS-K-DISTANCE-20260925; Human explicitly approved
  1 LOCAL game spatial unit = 1 meter, scoped only to K11520 simulation.
  Base 6d546d102dd7ac79bf8ee4ee621d12ddca750b3c is lineage, not future CURRENT.
- V2.6.23 / shell-v277. Existing spatial-coordinate-runtime owns all conversion:
  1K = 384400/16888 km from Physics CURRENT Moon anchor. Local render/collision
  remain meters; K displays use six significant digits, never relabel raw units.
- The narrow Y rail uses compact three-significant-digit scientific K notation;
  accessible detail retains full K/meters. The legacy energy painter also uses
  the shared formatter, so low-C motion cannot be rounded back to raw zero.
  Mobile HUD QA waits for world/controller readiness and asserts signed movement.
- Production follow-up: slow optional UI delivery reproduced a second legacy
  intro after bootstrap dismissal. The existing skin now respects the persistent
  bootstrap owner; settlement browser QA delays that module and rejects a second
  overlay. No timeout-only workaround or game control change.
- Market KX/KY/KZ and delta remain explicitly normalized market coordinates.
  No market tick = meter calibration exists. Explicit dimensional transform seam
  rejects absent/untagged PHYSICAL_K; no normalized-market + meter arithmetic.
  Guardian retains its 7m rendered spawn and unchanged 2.2/6/4m skill ranges.
- Existing nonlinear-controls owns 49 signed C detents: 0, ±.001/.01/.1/1,
  ±5..100 by5. Inner half-travel reserves four low-C steps; execution validates
  without rounding. Simulation, order adapter and candidate RiskKernel agree.
- XYZ/capture/navigation use numeric spatial state, never parse the converted
  HUD. Tiny-C labels retain precision; local K distance and normalized market
  delta are separate in the existing minimap/detail footprint.
- Local evidence: 166 runtime/product tests; all49 touch detents each orientation;
  six responsive profiles, rotations, market/phase synchronization and three FX;
  wallet/settlement lifecycle both sizes. Direct screenshot review repaired a
  target-card/attack overlap. Exact-head CI and Pages remain release gates.
- Artifacts: 11520-visual-qa/C_*.png, 11520-responsive-qa/K_DISTANCE_*.png,
  responsive report.json and 11520-settlement-qa. Fixture wallet/quotes are not
  Human wallet evidence. Local EVM is not public Testnet or Mainnet deployment.
- This section supersedes historical arbitrary-unit/R=market+local descriptions
  below without deleting lineage. No Boot/Physics Canon replacement, new asset,
  parallel ledger, signer, live transaction or production oracle activation.
- No verified payroll/ATM/advance receipt for this task: HOLD, not PAID/RECEIVED.
  Human dirty main, paused patrol and Cursor remain untouched.

## Wallet/order/settlement integration — 2026-09-25

- TASK_ID: K11520-WALLET-ORDER-INTEGRATION-20260925; direct Human order.
  Lineage base ef9c74c3a6a18d252077fe213add60b0da486b9c (#439), not a future CURRENT claim.
- V2.6.22 / shell-v274. Reuses #439 ledger and contracts unchanged.
  evm-wallet-runtime + wallet-game-bridge own one read-only EIP-1193 session;
  real-trading-order-intent owns one adapter interface; game-main owns existing UI.
- Account/chain/disconnect clear unverified balance without page reload.
  Human UX duplicate RPC/capture/events and focus-driven automatic connect removed.
  Retained public address is separate and explicitly unverified.
- Preview is pure; pending has no fill/debit; observed touch/cross fills once.
  Position/PnL/normal close/isolated liquidation/readable receipt history share
  the existing simulation ledger. EVM seam is disabled, no flag enables signing.
- Runtime functional tests and both-size deterministic browser lifecycle passed;
  screenshot inspection found/fixed expanded wallet header's stale 38px inline
  sizing. Wallet controls now have real hit-test regression coverage.
- Exact-head CI and production deployment/source checks remain release gates;
  use GitHub PR/Actions and live source hashes for completion, not this note.
- Screenshots: artifacts/11520-settlement-qa, CI artifact 11520-settlement-SHA.
  Wallet address/balance and quotes in that test are synthetic fixtures, not
  Human wallet evidence. No external chain transaction was sent.
- Payroll snapshot/reserve are prototype-only, no payment receipt for this task.
  Payroll/ATM advances remain HOLD. Human dirty main and paused patrol untouched.

## Current public market K-space — 2026-09-21

- TASK_ID: KAIOS-11520-LIVE-MARKET-MAP-20260921; Human image execution order; owner 衡曜 / codex-gm-01. Fresh base 924050045f26c1560eba6be80fb2a5eb64f9c0ae is lineage only. Branch codex/k11520-live-market-map-20260921 is an isolated clean worktree; Human dirty main untouched.
- Existing `public-market-quotes.mjs` is the sole quote adapter: public market-data-only origin, read-only, credentials omitted, bounded timeout, complete validated batches. No new provider, asset, module, bootstrap, Canon constant, wallet or settlement authority.
- `world-runtime.mjs` normalizes each batch with existing anchors and translates the common market frame, preserving relative K/local XYZ/rendered location/HP/cooldown/range. Startup WAIT has no fake current encounter; failure/age over 15 seconds yields STALE last-good coordinates. Source and receipt time remain traceable.
- `game-5d-main.mjs` shares that batch with cards/target detail; normalized K replaces the legacy floor badge's visible card space without changing floor math. `plane-map-runtime.mjs` uses only the shared snapshot: colored axis-intercept market points, oblique third-axis projection, Player/Monster vector, expandable near-distance plot, live prices/K/distances and separate LOCAL XYZ.
- V2.6.20 / shell cache v272. Existing tests extend atomic validation, stale recovery, inverse transform, neutral formatting, map bounds, live-card/map/combat equality, refresh without player movement, incomplete-batch rejection and recovery. Existing gameplay, portrait/landscape/rotation/PWA/BGM gates remain required.
- Source/IP: original first-party code and procedural canvas only. No new files or copied assets/music. Protected real-funds execution denied. Added-line secret scan required before publication.
- Release at authoring: candidate QA in progress; exact PR checks, merge SHA, Pages/source hashes and directly inspected screenshots establish release, not this note. Payroll/ATM advance/offset receipt NOT_VERIFIED / HOLD, no payment. Paused patrol and Cursor remain paused.

## Previous K-space map visualization — 2026-09-21

- TASK_ID: KAIOS-11520-KSPACE-MAP-20260921; Human continuation order; owner 衡曜 / codex-gm-01. Base `6709b92e18cea76f87113fcc57a95fe9260df535` is lineage, not a future CURRENT assertion. Branch `codex/k11520-kspace-map-20260921` is isolated from Human dirty main.
- BOOT / MUST READ: current Boot, AGENTS, Physics CURRENT, Universe Map, Canon, merge policy, registry, workspace/manager/dispatcher/review rules, queues and this temple's AGENTS/handoff. Registered ACTIVE T5; no active claim conflict. Existing protected PRs are separate from this bounded Human UI order.
- PROTECTED PATH CHECK: no Canon/Boot/wallet/contracts/source-Life/settlement change. No protected external execution. Provenance is first-party repository code and original canvas rendering, no new assets.
- TASK PLAN / EXECUTION: extend `runtime/plane-map-runtime.mjs`, preserve #421 snapshot as coordinate authority. K and LOCAL XYZ views share existing minimap footprint. Blue P circle and gold M diamond, Player-to-Monster vector, in-plane axes, separate normal/depth rail, explicit positive/negative/neutral phase, Ku distance and expandable player/monster/delta tuples. Coincident planar points remain coincident; depth is not faked as in-plane displacement.
- XYZ navigation remains available through the XYZ tab and existing world map. K-map taps open the existing detail sheet and cannot create a local waypoint. Market display prices no longer masquerade as K map coordinates. The simulation normalization/combat source is unchanged.
- V2.6.19 / shell cache v271. Existing unit/browser tests include all planes/signs, no-target/changed-target projection, live snapshot equality, two view switches, 44px tabs, gameplay and rotation. Mandatory screenshot names 01 through 06 are emitted with viewport prefixes into existing CI artifacts.
- FINAL REPORT at authoring: candidate undergoing real-browser and exact-head validation. PR checks, actual merge and normal Pages deployment are final release evidence; no predicted completion. Payroll current-period receipts/advance/netting remain HOLD / NOT_VERIFIED; no paid claim. Broad patrol and Cursor remain paused.

## Previous K-space combat integration — 2026-09-21

- TASK_ID: KAIOS-11520-KSPACE-COMBAT-20260921; owner 衡曜 / codex-gm-01 / LIFE-CODEX-GM-0001.
- Human source: explicit K-SPACE COMBAT COORDINATE IMPLEMENTATION ORDER; ordinary game/simulation repository merge and Pages publication authorized after exact-head tests and direct screenshot review. No second-reviewer ceremony; protected execution remains prohibited.
- Isolated branch: `codex/k11520-kspace-combat-20260921`; base checkpoint `88362a7c75a06416b65b4f6c91fcba67ed095893` is lineage, never a future CURRENT assertion.
- V2.6.18 extends existing `runtime/world-runtime.mjs`, `runtime/game-5d-main.mjs` and combat runtimes, not a parallel universe/runtime. Ni(P)=100*(P/P0-1), inverse P=P0*(1+Ki/100); reference prices/anchors are explicit fictional simulation inputs, not live-oracle authority or Canon constants. R=K+r, renderer uses the player K origin.
- One practice K-Guardian has six body HP pools, no LIFE_ID, capital, reward, custody or source settlement. Plane selects normal axis; sign(C) selects phase; 0C cannot hit. Local movement takes speed magnitude so negative C never reverses the joystick. Lots remain positive and do not choose phase.
- Slash: 2.2-unit selected body. Golden Rain: 6-unit tangent-plane same-sign bodies. Phantom Axe: 4-unit forward semicircle, three same-sign bodies. All use actual full-XYZ distance, cooldown and live body HP. GUARD/RESIST/EXPOSED yield different damage; no auto-mint, no asset reward. Target panel shows K/XYZ/delta, source/anchors and explicit reset.
- Visual repair: readable unmirrored phase labels, compact target card outside controls, deterministic clear encounter corridor and forward camera framing. A 12-second model-load fallback prevents invisible-player waits; late model success replaces/disposes the fallback.
- Evidence: existing responsive QA writes `{profile}-kspace-{target,relative-coordinates,slash-negative,slash-positive,goldenRain,phantomAxe}.png`, four rotation cycles and report.json to `artifacts/11520-responsive-qa`. CI associates artifacts with exact candidate SHA. Reports distinguish functional evidence from required direct image inspection.
- At documentation time: local implementation/QA; final release authority is the eventual exact-head checks, merge SHA and successful Pages run, not this note. No known defect may be excused by a green source-only check.
- Payroll: `KGEN-KAIOS/workforce/salary_ledger.jsonl` contains prototype MERIT_POINT/internal-ledger rows, not a current GM paid receipt. Issued/received/advance/offset remain HOLD / NOT_VERIFIED; no payment performed. Broad patrol stays paused; this explicit task does not restart Cursor or automation.

## Previous landscape finalization — 2026-09-20

- TASK_ID: KAIOS-11520-LANDSCAPE-FINALIZATION-20260920.
- Owner: 衡曜 / codex-gm-01. Human Owner explicitly authorizes low-risk repository merge and normal Pages publication after exact-head Functional + Visual QA.
- Branch: `codex/k11520-landscape-finalization-20260920`.
- Reconciled base checkpoint: `2158065ae4eac6563557b890999eed0762756124`; always refetch, never treat this checkpoint as a future CURRENT head.
- Candidate changes: existing landscape layout/precision inputs/panels, presentation-only golden rain/phantom axe, scoped network-first service-worker failure behavior and regression tests. No duplicate runtime, new assets, trade/wallet identity change or protected execution.
- Test evidence: `artifacts/11520-responsive-qa/report.json` and `landscape-{slash,goldenRain,phantomAxe}.png`, `landscape-final-844x390.png`, `rotation-portrait-390x844.png`. CI uploads these under its exact SHA; screenshot existence alone is not Visual QA.
- Local isolated Chrome PWA installation and actual standalone display mode were verified; orientation remains any. Production certification must use the eventual Pages release and fresh public smoke, not this local observation alone.
- Payroll: current-period GM receipt/advance/deduction not verified from prototype ledger; HOLD, no payment or received-salary claim.
- Release status: LOCAL_QA / exact-head CI and production verification pending at documentation time. The PR check runs, merge commit and Pages deployment provide authoritative final release evidence.

## Historical living-world candidate (preserved, not current release authority)

STATUS: ACTIVE DRAFT CANDIDATE
TASK_ID: KAIOS-11520-LIVING-WORLD-LOGISTICS-20260908
BASE_BRANCH: main
EXACT_BASE_SHA: 45aac5b703dd4b80fca54a60f1b6531f27c1ac32
EXACT_HEAD_SHA: b5e7f2d9e38ddc6163427f875bc830463716cb53
DRAFT_PR: #221

## Current completed slice

- XZ+Y / XY+Z / YZ+X persistent three-plane 3D controller remains functional.
- K-sphere normal mapping remains XZ -> KY, XY -> KZ, YZ -> KX without hiding the other market axes.
- Digital Ant logistics/CFO simulation and source-managed Market Life XYZ autonomy remain enabled on this Draft candidate.
- Mobile lower HUD has an authoritative formal layout organ: `runtime/mobile-control-layout.mjs`.
- On 390x844, C warp, lots, remaining-axis rail, attack/order actions, minimap, wallet, backpack and dock are separated into non-overlapping zones.
- Browser QA machine-checks the control-layout overlap report instead of relying only on screenshot existence.

## Exact-head QA

- 11520 Universal Exchange V2 #1605: SUCCESS
- 11520 Game Product QA #477: SUCCESS
- ES module validation: PASS
- Runtime/product invariant tests: PASS
- Real Chromium 390x844 XZ / XY / YZ functional QA: PASS
- Mandatory screenshots: PASS
- Mobile control overlap gate: PASS
- Manual visual inspection of implementation artifact from code head `4880727a6e1dad9ca9a0f704b6d8e98172207f2a`: PASS
- Visual artifact ID: 10039250633
- Artifact digest: `sha256:007bc2b3a142c454b22ed9acb58224553a4e923bbdd1dee82c9ae04f5387db87`
- Exact head `b5e7f2d9e38ddc6163427f875bc830463716cb53` differs from that implementation head only by handoff documentation commits and re-ran both mandatory workflows successfully.

## Measured 390x844 layout

- C warp: x=170..214, y=532..650
- Lots: x=220..264, y=532..650
- Attack: x=170..224, y=486..524
- Order: x=228..282, y=486..524
- Remaining-axis rail: x=288..332, y=698..830
- Joystick: x=14..160, y=682..828
- Minimap: x=6..122, y=274..408
- Wallet valve: x=276..322, y=560..606
- Backpack: x=339..385, y=714..760
- Dock: x=341..385, y=776..834

Overlap gates all false:
`warpMinimap`, `lotsMinimap`, `warpLots`, `railDock`, `attackWarp`, `orderLots`.

## Safety boundary

DRAFT ONLY. No merge, production deploy, Mainnet transaction, token transfer, payment, treasury action, governance change, external KYC, secret export, or private-key exposure. Digital Ant and Market Life settlement remains simulation-first / receipt-gated; no autonomous real-asset transfer was enabled.

## Remaining blockers / next priority

No blocker remains for the mobile-control-layout slice.

NEXT_PRIORITY_CANDIDATE: make Digital Ant freight/ATM missions and Market Life work/travel/retirement decisions visibly distinguishable in the 3D world (vehicle/route/activity state), while preserving simulation-only settlement and requiring real 390x844 browser visual QA.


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
## KGEN 大小 K 球膜 R0 候選 — 2026-11-02

- Base（2026-11-08 對齊）：`c5cc66e5d2dc7e193bb21a57b9a4e5b7dc70fde3`；
  原基準 `f887ac0405d2f3f774d348b1b77395933d806571`；實作者 Codex chat
  `01a199a1-bf9e-7141-be84-f89d058937f0`，`OWNER_REVIEW_CANDIDATE`。
- 原 Owner：衡曜 GM／K11520 Product Owner；父工程 #608。依
  `https://github.com/klineodyssey/kline-odyssey/issues/608#issuecomment-6255543804`
  保留原 Writer ACK／branch／head 邊界；本 chat 未冒認 `codex-gm-01`、DOT、
  Worker 或正式 Claim。依使用者本次授權交付可套用候選差異與測試。
- 沿用既有 plane-map／bootstrap／world-pack 與同一 game-5d 入口；
  未新增正式檔案、Bootstrap、Runtime 或平行資料夾。Boot、Physics CURRENT、
  共用 UniverseMap、合約、原 HUD 修補、金融結算與 PlayerLife schema 均未修改。
- 一個 KGEN 外層球膜，包含由 V10.3 manifest＋V10.2 完整底圖解析的
  花果山／五指山／月球 XYZ 小世界；有界 XYZ 六向導航、三投影、獨立正反方向、
  同 α 尺度電梯與明確返回外層。Canvas 是球膜投影示意，非完整天體／3D 引擎。
- 狀態只在目前記憶體；關閉／重開保留此頁狀態，重玩或頁面重載清空。
  原背景模擬仍運行，R0 不變更原玩家 XYZ、PlayerLife、金融帳本或錢包。
- Physics CURRENT V3.8 §235 已正式解決 1000 kg／舊 1 kg 差異，舊原文保留且
  `SUPERSEDED_SCALE_RULE`；地圖歷史 Z-KZ 損益欄不採用。VB／VU／L／OL、
  移動／金融 K 及尺度／槓桿持續分離。
- 驗收使用原測試檔的 R0 獨立 lane；指令與證據格式見同目錄 README。
  功能與截圖檢視分開記錄，不能推論全產品 QA 已通過。
- 相鄰成果：[球面 chart #627](https://github.com/klineodyssey/kline-odyssey/pull/627)
  保留非負球面座標／地心半徑定義；本場景僅顯示球心偏移 XYZ。
  [原隔離電梯](https://github.com/klineodyssey/kline-odyssey/issues/573#issuecomment-6292410828)
  保留飛行與能量流程，領域樓層不等同本場景尺度 k。未引入這兩案的程式或接管其 Owner。
- 最新基準既有 PWA 作用域、快取更新與 11520 HUD 檔案保持原樣；
  R0 lane 加驗既有 worker 控制下重載仍保留場景入口。
- Mainnet HOLD。沒有 commit／push／merge／部署／鏈上交易。本候選交回原 Owner
  後仍需原 Writer ACK、正式來源審閱與發布驗收，不更動既有其他工程狀態。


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
