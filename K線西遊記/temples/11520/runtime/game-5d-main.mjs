/* KGEN_META
VERSION: 2.9.0
REVISION: 2026-10-31.READONLY-KGEN-WBNB-REFERENCE
PRODUCT_CONTEXT: V2.9.5
STATUS: ACTIVE
LAST_UPDATED: 2026-10-31
UPDATED_BY: Codex / original thread 01a189ef-ecbc-7699-b87b-a4538d57c029 / HUMAN_AUTHORIZED_LOCAL_CANDIDATE
REVIEWED_BY: PENDING_ORIGINAL_INDEPENDENT_REVIEW; previous header preserved in exact base snapshot
SOURCE_COMMIT: b7e4a244f5eeb5583d4cf27ae09a0b19a3d09880
TASK_ID: K11520-KGEN-WBNB-REFERENCE-20261031
CHANGE_REASON: Add isolated read-only registered-pool WBNB reference without USD conversion, S.quotes/world/SY/Z or trading changes.
ANCESTOR: K線西遊記/temples/11520/runtime/game-5d-main.mjs @ cf2ffb47c3e71e444935ef6151adc7f9d6208ca4
SOURCE_OF_TRUTH: LOCAL_CANDIDATE_NOT_CANONICAL
PURPOSE: 11520 5D game main runtime using unbounded XYZ control intent, collision-constrained physical body, plane-aware maps, canonical XYZ world/entity navigation and 3D Life visuals. Signed-C rendering is delegated to its canonical runtime; game state exposes one direct canonical trade-side setter.
CANDIDATE_REVISION: 2026-11-29.COCKPIT-MATERIALS-ERA-NAVIGATION
CANDIDATE_AUTHOR: Codex / thread 01a199a1-bf9e-7141-be84-f89d058937f0 / source_review_1125
CANDIDATE_HUMAN_AUTHORITY: Human explicitly requested this page implement and test the shared official cockpit, four-material read-only stock and existing elevator entry.
CANDIDATE_SOURCE_BASE: 1985932894c7939ca6d8ea717fce97645d445755
CANDIDATE_PRODUCT_VERSION: V2.9.13
CANDIDATE_OWNER: Original #608 and shared-organ Owners retained; no identity or Writer takeover.
CANDIDATE_SCOPE: Read-only material observation and local scenario candidate; real KSHIP payment interface remains UNCONFIGURED.
*/
import * as THREE from 'three';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';
import {createWorldState,createKSpaceEncounter,selectJourneyEncounter,resolvePlayerMove,tickWorld,WORLD_OBJECTS,updateKMarketObservations,kMarketSnapshot,formatKCoordinate,kCombatSnapshot,attackKSpace,KSPACE_PHASES,KSPACE_SKILLS} from './world-runtime.mjs';
import {getKaiosAudio} from '../../../../assets/kaios-audio.mjs';
import {C_PNL_MODEL,LEGACY_SIMULATION_PNL_MODEL,createKgenLedger,positionRisk,snapshot} from './kgen-margin-runtime.mjs';
import {normalizeSignedC,signedPositionSide,signedCFromLegacyMagnitude} from './kgen-margin-runtime.mjs';
import {createExecutionAdapter,createSimulationAutopilot,createPreviewSimulationExecutionAdapter,
  createK11520PreviewRequestId,k11520ServerPreviewType} from './real-trading-order-intent.mjs';
import {bindTradingReceiptLookup,getWalletSession11520} from './wallet-game-bridge.mjs';
import {readPublicWalletIdentity,readPlayerSession,savePlayerSession,createSimulationPlayerStore,createPlayerScopedStorage} from './evm-wallet-runtime.mjs';
import {joystickToWorld,worldToNorthUpMap,northUpMapToWorld,worldHeading,formatGameDistanceK,localPositionToK,formatUniverseAddress,gameUnitsToK,advanceLocalMotionClock,integrateLocalMotion} from './spatial-coordinate-runtime.mjs';
import {readCanonicalDriveState} from './combat-drive-adapter.mjs';
import {rawVectorFromControl} from './combat-drive-live-runtime.mjs';
import {world11520InputBlocked,floating11520JoystickEnabled,begin11520FloatingJoystick,move11520FloatingJoystick,end11520FloatingJoystick,cycle11520FloatingPlane,cancel11520JoystickInput} from './joystick-xzxyyz.mjs';
import {playerHotspot} from './character-status-runtime.mjs';
import {collectInspectableEntities,inspectMapPoint,waypointSummary} from './map-object-navigation-runtime.mjs';
import {createLifeVisual,syncLifeVisual} from './life-visual-runtime.mjs';
import {install11520ProductFixes} from './game-ui-product-fixes.mjs';
import {create11520CombatFx} from './combat-fx-runtime.mjs';
import {setWorldTarget3D,startWorldNavigation3D,stopWorldNavigation3D,prepareLocalNavigationFrame,commitLocalNavigationFrame,resolveLocalNavigationStep,buildLocalNavigationPreview} from './xyz-map-navigation-runtime.mjs';
import {warpC,resolveCMode} from '../controls/nonlinear-controls.mjs';
import {fetchPublicMarketObservations,assertVerifiedPublicMarketObservation,publicObservationStatus,FREE_ORACLE_MAX_AGE_MS,createKgenPoolReference,mountKgenPoolReference,renderKgenPoolReference,createAxisReferenceSelection,mountAxisReferenceControls,renderAxisReferenceControls} from './public-market-quotes.mjs';
import {createJourneyTutorial} from './world-runtime.mjs';
import {trainingMonsterSnapshot} from './world-runtime.mjs';
import {createTrainingMemory} from './market-life-runtime.mjs';
import {createPlayerLife,installPlayerLifeUI} from './player-life-ui.mjs';
import {createWorldFeedbackObserver,emit11520WorldFeedback,show11520Toast} from './game-ui-product-fixes-v23.mjs';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const AXIS_MARKETS=Object.freeze({KX:'BTCUSDT',KY:'ETHUSDT',KZ:'BNBUSDT'});
const MARKETS=Object.freeze(Object.values(AXIS_MARKETS));
const PLANE_TRADE_AXIS=Object.freeze({XZ:'KY',XY:'KZ',YZ:'KX'});
const ORGANS=[['world','🌍','主城世界'],['trade','⚔','K場交易'],['positions','📌','持倉'],['orders','🧾','委託'],['history','🕘','歷史'],['assets','💰','資產'],['elevator','電梯','宇宙電梯'],['records','📊','統計'],['market','📈','市場'],['character','🧍','角色'],['worldmap','🗺','導航／自駕地圖'],['atm','🛸','ATM'],['bag','🎒','背包'],['settings','⚙','設定'],['help','✨','客服/說明']];
const RAIL_ORGANS=ORGANS.filter(([id])=>id!=='bag');
const S={axis:'KX',axes:{KX:{market:'BTCUSDT',side:'多',lots:1,c:0,pos:null},KY:{market:'ETHUSDT',side:'多',lots:1,c:0,pos:null},KZ:{market:'BNBUSDT',side:'多',lots:1,c:0,pos:null}},quotes:{},kaios:1000,hp:100,xyz:{x:0,y:0,z:0},intentXYZ:{x:0,y:0,z:0},heading:0,camYaw:0,joy:{sx:0,sy:0,x:0,z:0},history:[],walletKgen:null,mapZoom:1.3,navTarget:null,navActive:false};
let selectedTradingAxis=null,navigationAutopilot=null,localMotionClock=null,lastLocalMotion=null;
let navAutoBusy=false,navConsoleLastPaint=0,navAutoMessage='',navContinueAfterArrival=false,navAutoWalletKey=null,navConsoleLastTargetKey=null;
const recordedSimulationReceiptIds=new Set();
// Explicit home navigation keeps its subject framed until the player takes control.
let playerHomeFraming=false;
// Camera state is presentation only, deliberately not persisted with Player XYZ.
const cameraView={zoom:1,panX:0,panZ:0,manual:false};
let cameraRecenterPending=false;
const CAMERA_BOUNDS=Object.freeze({minZoom:.4,maxZoom:2.5,maxPan:24});
const clampCamera=(n,min,max)=>Math.max(min,Math.min(max,n));
const cameraPanLimit=()=>clampCamera(12/cameraView.zoom,4,CAMERA_BOUNDS.maxPan);
const legacySession=readPlayerSession(),playerLife=createPlayerLife({lastXYZ:legacySession?.xyz});
const playerId=playerLife.activePlayer().playerId,playerLifeStorage=playerLife.snapshot().persistent?undefined:null,scopedStorage=createPlayerScopedStorage(playerLifeStorage,playerId);
const restoredSession=readPlayerSession(scopedStorage);const localLifePosition=playerLife.activePlayer().lastXYZ;
if(restoredSession){S.xyz={...restoredSession.xyz};S.intentXYZ={...restoredSession.intentXYZ}}else{S.xyz={...localLifePosition};S.intentXYZ={...localLifePosition}}
let playerLifeSwitching=false,lastSessionSave=0,lastSessionSnapshot='',lastLifeSaveError='';function persistPlayerSession(force=false){if(playerLifeSwitching)return;const now=Date.now(),snapshot=JSON.stringify([S.xyz,S.intentXYZ]);if(!force&&(snapshot===lastSessionSnapshot||now-lastSessionSave<750))return;lastSessionSave=now;lastSessionSnapshot=snapshot;savePlayerSession({xyz:S.xyz,intentXYZ:S.intentXYZ},scopedStorage);try{playerLife.saveProgress({lastXYZ:{...S.xyz},lastWorld:'11520',journeyProgress:{...playerLife.activePlayer().journeyProgress,tutorialStage:journey.snapshot().stage}})}catch(error){if(lastLifeSaveError!==error.message){lastLifeSaveError=error.message;toast('Player Life '+error.message+' · 請保存備份')}}}addEventListener('pagehide',()=>persistPlayerSession(true));addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persistPlayerSession(true)});
const ledger=createKgenLedger(100),world=createWorldState();let pending=null,combatFx=null;
world.trainingMemory=createTrainingMemory(scopedStorage);
let legacyGuestCandidate=null;try{legacyGuestCandidate=scopedStorage.getItem('k11520.local-product.v1:guest')}catch{}
const playerStore=createSimulationPlayerStore({ledger,storage:playerLifeStorage,playerId});playerStore.activate(null);
world.journeyEnabled=true;createKSpaceEncounter(world,undefined,S.xyz);
const journey=createJourneyTutorial({storage:scopedStorage,returning:!!restoredSession});let journeyOrigin={...S.xyz};
if(playerLife.snapshot().createdThisBoot&&playerLife.snapshot().persistent&&(restoredSession||legacyGuestCandidate)){try{const guest=playerStore.snapshot();playerLife.migrateLegacy({lastXYZ:{...S.xyz},journeyProgress:{tutorialStage:journey.snapshot().stage},legacyProgress:{xp:guest.xp||0,engineXp:guest.engineXp||0}})}catch{}}
function replayJourney(){journey.replay();journeyOrigin={...S.xyz};showCombatTarget()}
addEventListener('k11520:replay-journey',replayJourney);
globalThis.__K11520_JOURNEY__=Object.freeze({snapshot:journey.snapshot});
const localSimulationExecution=createExecutionAdapter({ledger,productV1:true,verifiedPublicQuotes:true,beforeMutation:()=>playerStore.check(),afterMutation:()=>playerStore.save()});
const serverPreviewType=k11520ServerPreviewType(location,document);
const lanPreview=serverPreviewType==='lan';
if(lanPreview)document.documentElement.dataset.k11520PrivatePreview='lan';
const previewExecution=serverPreviewType?createPreviewSimulationExecutionAdapter({lanPreview}):null;
const noSettlementService=()=>({ok:false,code:'ORACLE_STALE',reason:'等候有效報價 · 後端結算服務未接通'});
const simulationExecution=previewExecution??Object.freeze({...localSimulationExecution,
  quote:()=>null,preview:noSettlementService,submit:noSettlementService,close:noSettlementService});
// Startup combat/HUD callbacks may render axes before the remaining boot completes.
let execution=simulationExecution,executionBusy=false,previewSequence=0,previewRequests=0,reviewedOrder=null;
function navigationContext(){return {
  id:playerLife.activePlayer().playerId+'|'+String(getWalletSession11520().snapshot().account||'GUEST'),
  readOnly:true,
}}
navigationAutopilot=createSimulationAutopilot({adapter:localSimulationExecution,getContext:navigationContext});
function stopNavigationAutopilot(message='已停止自駕'){
  navigationAutopilot?.stop();navAutoMessage=message+'；既有委託與持倉仍保留，可至委託／持倉處理。';
}
function suspendLocalNavigation(){stopNavigationAutopilot('離開畫面，已停止自駕');stopWorldNavigation3D(null,{clearTarget:true});localMotionClock=null}
addEventListener('pagehide',suspendLocalNavigation);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')suspendLocalNavigation()});
function productEvent(event,details){try{playerStore.record(event,details)}catch{toast('另一頁已更新玩家紀錄，請重新載入')}const p=playerStore.snapshot();S.kaios=p.kaios;return p}
const cargoRaidRewardReceipts=new Set();
document.addEventListener('k11520:cargo-robbery-resolved',event=>{
  const detail=event.detail||{},reward=Math.max(0,Math.min(100,Number(detail.rewardKaios)||0)),incidentId=String(detail.incidentId||'');
  const cargoSnapshot=globalThis.__K11520_DIGITAL_ANT_5D_LOGISTICS__?.snapshot?.();
  const incident=cargoSnapshot?.cargoRisk?.incidents?.find(item=>item.incidentId===incidentId);
  const verifiedOutcome=['ROBBERY_SUCCESS_LOCAL_REWARD','UFO_CRASHED_LOCAL_LOOT'].includes(incident?.outcome);
  if(!/^RAID-[0-9a-f]{8}$/i.test(incidentId)||cargoRaidRewardReceipts.has(incidentId)||!verifiedOutcome||incident.rewardKaios!==reward)return;
  cargoRaidRewardReceipts.add(incidentId);
  if(reward)productEvent('LOOT_DROP',{reward});
  for(const item of incident.loot||[])globalThis.K11520Backpack?.addItem?.({...item,rewardId:`cargo-crash:${incidentId}:${item.itemId}`});
  try{playerLife.recordEvent({id:`cargo-raid:${incidentId}`,type:'LOOT_DROP'})}catch(error){if(error.message!=='EVENT_REPLAY')toast(error.message)}
  toast(incident.outcome==='UFO_CRASHED_LOCAL_LOOT'?`飛碟墜落 · 本機掉寶已驗證 · ${reward} KAIOS 風險池獎勵`:`攔截成功 · 本機風險池 ${reward} KAIOS · 非鏈上貨物轉帳`,true);
});
document.addEventListener('k11520:courier-settlement',event=>{
  const detail=event.detail||{},missionId=String(detail.missionId||''),receiptId=String(detail.receiptId||''),reward=Number(detail.rewardKaios),courier=String(detail.courierLifeId||'');
  const mission=globalThis.__K11520_PLAYER_COURIER__?.snapshot?.(missionId)?.mission,activeLife=playerLife.activePlayer().playerId;
  const verified=mission?.status==='DELIVERED'&&mission?.settlement?.outcome==='DELIVERED'&&mission.settlement.receiptId===receiptId&&mission.settlement.rewardKaios===reward&&mission.courierLifeId===courier&&courier===activeLife&&mission.settlement.chainTransfer===false;
  if(!verified)return;
  let result;try{result=playerStore.recordCourierSettlement({receiptId,reward})}catch{toast('另一頁已更新運送報酬，請重新載入');return}
  if(!result.ok){if(result.reason!=='COURIER_REWARD_REPLAY_BLOCKED')toast(`運送報酬未入帳：${result.reason}`);return}
  S.kaios=playerStore.snapshot().kaios;hud();toast(`運送完成 · 薪資與運費分成 ${reward} KAIOS 已進入本機玩家帳`,true);
});
S.kaios=playerStore.snapshot().kaios;
setInterval(()=>{if(document.visibilityState==='visible')productEvent(null,{elapsedMs:10000})},10000);
function playerProgressSnapshot(){const p=playerLife.activePlayer();return {playerId:p.playerId,xp:p.xp,level:p.level,engineXp:p.engineXp,engineLevel:p.engineLevel,nextLevelXp:p.level>=10?null:25*p.level*p.level,nextEngineXp:p.engineLevel>=10?null:20*p.engineLevel*p.engineLevel}}
const observeWorldFeedback=createWorldFeedbackObserver(emit11520WorldFeedback);
let quotePending=false,publicObservations={};
const pendingPublicMarkets=new Set();
let publicQuoteExpiry=null;
// Independent reserve reference; no access to S, world, execution or trade setters.
const kgenPoolReference=createKgenPoolReference();
const axisReferenceSelection=createAxisReferenceSelection();
const readAxisReferences=()=>{const view=kgenPoolReference.snapshot();return {pool:view.quote,poolContext:{status:view.status,reason:view.reason,permissionDenied:view.permissionDenied,reading:view.reading,hourlyState:view.hourlyState},observations:publicObservations}};
function paintKgenReference(){const node=$('[data-kgen-pool-reference]');if(node)renderKgenPoolReference(node,kgenPoolReference.snapshot());const controls=$('[data-axis-reference-controls]');if(controls)renderAxisReferenceControls(controls,axisReferenceSelection,readAxisReferences())}
function refreshKgenReference(){
  if(document.visibilityState==='visible'&&$('#sheet').classList.contains('open')&&$('[data-kgen-pool-reference]')){void kgenPoolReference.refresh({trigger:'initial'}).then(paintKgenReference);paintKgenReference()}
  else kgenPoolReference.pause();
}
function mountKgenReference(id){if(id==='assets'||id==='market'){mountKgenPoolReference($('#sheetBody'),kgenPoolReference.snapshot());if(id==='market')mountAxisReferenceControls($('#sheetBody'),axisReferenceSelection,readAxisReferences);refreshKgenReference()}}
addEventListener('pagehide',()=>kgenPoolReference.pause());
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')kgenPoolReference.pause()});
addEventListener('pageshow',refreshKgenReference);

// Disclosure only: reuse the one accepted A reference client and existing sheet.
function installKgenReferenceContext(){
  const root=document.documentElement;if(root.dataset.kgenReferenceContextBound==='1')return;
  root.dataset.kgenReferenceContextBound='1';let disclosed=false;
  document.addEventListener('k11520:hud-context',event=>{
    const open=event.detail?.tradeOpen===true;
    // 2026-11-17 / Codex /root / PR672: HUD disclosure is not a request to
    // open the Market sheet. That automatic modal remained behind cancelled
    // order previews and intercepted subsequent C/lot gestures. The existing
    // explicit Market organ/card remains the sole entry to its reference UI.
    if(open&&!disclosed){disclosed=true;return}
    if(!open){disclosed=false;const body=$('#sheetBody');
      if(body?.querySelector('[data-kgen-pool-reference]')&&$('#sheetTitle').textContent===ORGANS.find(x=>x[0]==='market')?.[2]){kgenPoolReference.pause();$('#sheet').classList.remove('open')}
    }
  });
}
installKgenReferenceContext();

let progressCache=playerLife.gameplayProfile(),progressKey='',musicHoldUntil=0,lastCombatAt=0,explorationMeters=0,lastExplorationPosition={...S.xyz};
function showJourneyRecovery(){
  kgenPoolReference.pause();
  if($('#journeyRecover')){$('#sheet').classList.add('open');return}
  $('#sheetTitle').textContent='休整後再出發';$('#sheetBody').innerHTML='<div class="card"><h3>旅人暫時倒下</h3><p>遊戲 HP 已耗盡。休整會退回怪物外圍，不扣 KGEN、KAIOS、XP 或背包，不產生任何交易。</p><button id="journeyRecover" class="btn" style="min-height:44px">休整並退回安全距離</button></div>';
  $('#sheet').classList.add('open');$('#journeyRecover').onclick=()=>{const target=combatSnapshot()?.monsterLocal;if(target){S.xyz={x:target.x,y:Math.max(0,target.y),z:target.z-7};S.intentXYZ={...S.xyz}}S.hp=100;lastExplorationPosition={...S.xyz};explorationMeters=0;cancelNavigation('休整');$('#sheet').classList.remove('open');$('#sheetBody').innerHTML='';toast('已休整 · 用走位與閃避接近怪物')};
}
function holdMusic(state,milliseconds=2400){getKaiosAudio().setMusicState(state);musicHoldUntil=Date.now()+milliseconds}
function syncWorldFeedback(){const p=playerLife.activePlayer(),key=p.playerId+':'+p.events.length;world.playerLevel=p.level;world.engineLevel=p.engineLevel;
  if(key!==progressKey){progressKey=key;progressCache=playerLife.gameplayProfile();for(const [id,unlock,label] of [['skill','GOLDEN_RAIN','天罡金陣'],['tradeSword','PHANTOM_AXE','盤古幻斧']]){const b=$('#'+id);if(b){b.dataset.gameplayUnlocked=String(progressCache.unlocks[unlock]);b.setAttribute('aria-label',label+(progressCache.unlocks[unlock]?'':` · 玩家 Lv.${unlock==='GOLDEN_RAIN'?2:3} 解鎖`));b.title=b.getAttribute('aria-label')}}}
  const events=observeWorldFeedback({playerId:p.playerId,level:p.level,engineLevel:p.engineLevel,houseLevel:playerLife.loadHomePlot().houseLevel});
  if(events.includes('PLAYER_LEVEL_UP'))holdMusic('LEVEL_UP');else if(events.includes('ENGINE_LEVEL_UP'))holdMusic('GA600_LEVEL_UP');
  if(Date.now()>=musicHoldUntil){const target=combatSnapshot()?.target,distance=combatSnapshot()?.distance??Infinity;getKaiosAudio().setMusicState(target?.state==='DEAD'?'EXPLORE':target?.boss&&distance<20?(target.lowHp?'BOSS_LOW_HP':'BOSS'):Date.now()-lastCombatAt<4500?'COMBAT':playerHomeFraming?'HOME':distance<10?'ENCOUNTER':'EXPLORE')}
}
function trackJourneyMovement(){if(playerLifeSwitching)return;const d=Math.hypot(S.xyz.x-lastExplorationPosition.x,S.xyz.y-lastExplorationPosition.y,S.xyz.z-lastExplorationPosition.z);lastExplorationPosition={...S.xyz};if(d>0&&d<=2)explorationMeters+=d;if(explorationMeters>=5){explorationMeters-=5;try{playerLife.recordExplorationStep()}catch(error){toast('探索保存：'+error.message)}}}
function startJourneyEncounter(profileId){const p=playerLife.activePlayer(),result=selectJourneyEncounter(world,S.xyz,{profileId,playerLevel:p.level,engineLevel:p.engineLevel,now:Date.now()});if(!result.ok)throw new Error(result.reason||'ENCOUNTER_LOCKED');toast('新遭遇在附近 · 拖曳空白處靠近後攻擊')}
function claimDailyJourney(){
  const already=playerLife.gameplayProfile().daily.claimed;
  if(!already)playerLife.claimDailyJourney();
  const d=playerLife.gameplayProfile().daily,result=globalThis.K11520Backpack?.addItem?.({itemId:d.rewardId,rewardId:d.rewardId,kind:'MATERIAL',name:'每日星塵',qty:1,weightEach:.02,meta:{scope:'LOCAL_GAME_ONLY',playerId,rarity:'UNCOMMON'}});
  const xpStatus=playerLife.snapshot().persistent?'每日 XP 已保存':'每日 XP 僅本次記憶體';
  if(!already)emit11520WorldFeedback('QUEST_COMPLETE');
  if(['DUPLICATE_ITEM','REWARD_ALREADY_CLAIMED'].includes(result?.reason))toast('今日道具已交付，不重複領取');
  else if(!result?.ok)toast(xpStatus+'；星塵待交付：'+(result?.reason||'BACKPACK_UNAVAILABLE')+' · 清理背包後可重試');
  else toast(xpStatus+' · 星塵'+(result.persistent?'已保存':'僅本次記憶體'));
  syncWorldFeedback();
}
syncWorldFeedback();
globalThis.__K11520_PRODUCT__=Object.freeze({
  snapshot:()=>({...playerStore.snapshot(),...playerProgressSnapshot(),home:playerLife.loadHomePlot(),mode:resolveCMode(combatSelection().c),execution:'SIMULATION',productionTrading:'NOT_ACTIVATED',crossMarket:crossMarketSnapshot(),marketEngine:marketEngineSnapshot()}),
  spendLocalKaios:(amount,purpose='LOCAL_GAME_PURCHASE')=>{const result=playerStore.spendKaios(amount,{purpose});S.kaios=playerStore.snapshot().kaios;hud();return result},
  recordCourierInsurancePayout:(receiptId,rewardKaios)=>{const result=playerStore.recordCourierInsurancePayout({receiptId,reward:rewardKaios});S.kaios=playerStore.snapshot().kaios;hud();return result}
});
const isTestnet=()=>execution.mode==='BSC_TESTNET';
const executionLabel=()=>isTestnet()?'BSC TESTNET · NO REAL VALUE':execution===previewExecution?'後端模擬':'本機歷史';
async function executionAction(action){
  if(executionBusy)return {ok:false,reason:'ACTION_IN_PROGRESS'};
  executionBusy=true;renderWallet();
  try{return await action()}catch(error){return {ok:false,code:'ORDER_REJECTED',reason:/^[A-Z_]+$/.test(error?.message)?error.message:'WALLET_REQUEST_FAILED'}}
  finally{executionBusy=false;syncSimulationPositions();renderWallet();refreshSimulationSheet();renderAxes()}
}
// Journey and archival account views remain available while market orders wait for the server.
const fmt=(n,d=4)=>Number(n||0).toLocaleString(undefined,{maximumFractionDigits:d});
function toast(t,combat=false){show11520Toast(t,{combat})}
function axis(){return S.axes[S.axis]}function price(){return S.quotes[axis().market]||0}
function isPrincipalExitOnlyView(view=execution.snapshot()){return view?.readScope==='LEGACY_PRINCIPAL_ONLY'}
function isPrincipalBalanceVerified(view){return view?.balanceStatus==='VERIFIED'&&!!view.wallet}
function principalExitNotice(view){
  if(isPrincipalBalanceVerified(view))return '舊帳戶可用本金已核對，可提款；部位與歷史尚未恢復，暫不提供平倉、撤單及 Claim。';
  return view?.transaction?.status==='RECEIPT_CONFIRMED'?'提款交易已確認；餘額等待重新核對，提款暫停。請勿重送已成功的交易。':'舊帳戶餘額等待重新核對，提款暫停；部位與歷史尚未恢復。';
}
function normalizeTradeSide(value){return /空|SHORT|SELL/i.test(String(value||''))?'空':'多'}
function setTradeSide(axisId,value){const id=String(axisId||'').toUpperCase(),target=S.axes[id];if(!target)return false;const next=normalizeTradeSide(value);if(target.side!==next){target.side=next;document.dispatchEvent(new CustomEvent('k11520:trade-side-change',{detail:{axis:id,side:next,source:'SIGNED_C'}}))}return true}
globalThis.__K11520_TRADE_DIRECTION_API__=Object.freeze({version:'1.0.0',authority:'GAME_STATE_SIDE',setSide:(axisId,side)=>setTradeSide(axisId,side),getSide:axisId=>S.axes[String(axisId||'').toUpperCase()]?.side||null,snapshot:()=>Object.fromEntries(Object.entries(S.axes).map(([k,v])=>[k,v.side]))});

function renderAxes(){
  const axes=$('#axes');
  const principalOnly=execution.mode==='BSC_TESTNET'&&isPrincipalExitOnlyView();
  for(const a of ['KX','KY','KZ']){
    const x=S.axes[a],q=S.quotes[x.market],active=a===S.axis;
    let card=axes.querySelector(`[data-market-card="${a}"]`);
    if(!card){
      card=document.createElement('button');card.type='button';card.className='axis panel';card.setAttribute('data-axis',a);card.setAttribute('data-market-card',a);
      card.innerHTML=`<div class="axisHead"><span>${a} 球膜軸</span><b></b></div><span class="marketName"></span><span class="q"></span><span class="pos"></span>`;
      axes.appendChild(card);
    }
    // The normal-market owner decorates these same nodes. Replacing them on
    // every quote/simulation tick creates a visible gap before its next paint.
    card.classList.toggle('active',active);
    const attrs={'aria-current':String(active),'aria-label':`查看 ${a} ${x.market.replace('USDT','/USDT')} 市場詳情`};
    for(const [name,value] of Object.entries(attrs))if(card.getAttribute(name)!==value)card.setAttribute(name,value);
    const fields={'.axisHead b':q?'LIVE':'WAIT','.marketName':x.market.replace('USDT','/USDT'),'.q':q?'$'+fmt(q,q<10?5:2):'--','.pos':execution.readOnly?'NOT_REQUESTED':principalOnly?'部位尚未恢復':x.pos?`${x.pos.side} ${x.pos.lots}口 · ${x.pos.c}C`:'空倉'};
    for(const [selector,text] of Object.entries(fields)){const node=card.querySelector(selector);if(node.textContent!==text)node.textContent=text}
    card.onclick=()=>openMarketCard(card.dataset.marketCard);
  }
  syncMarketKLabels();
}
function openMarketCard(axisId){
  const id=String(axisId||'').toUpperCase(),x=S.axes[id];if(!x)return;
  const q=S.quotes[x.market],p=x.pos,principalOnly=execution.mode==='BSC_TESTNET'&&isPrincipalExitOnlyView();$('#sheetTitle').textContent=`${id} 市場｜${x.market.replace('USDT','/USDT')}`;
  $('#sheetBody').innerHTML=`<div class="card"><h3>${x.market.replace('USDT','/USDT')}</h3><p id="marketReferenceDetail" data-market-info-axis="${id}">參考價（非結算 Oracle）：${q?'$'+fmt(q,q<10?5:2):'WAIT'}</p><p>交易軸：${id===S.axis?'目前交易市場':'尚未選為交易市場'}</p><p>方向：${x.side}｜C ${x.c}｜${x.lots}口</p><p>持倉：${execution.readOnly?'NOT_REQUESTED':principalOnly?'部位尚未恢復':p?`${p.side} ${p.lots}口 @ ${fmt(p.entry,4)}`:'空倉'}</p><p class="muted">V1: |C| 0.001–1，0 fee，SIMULATION。免費 REST USDT 參考價不是 USD 結算 Oracle，不假設 USD=USDT。交易市場可獨立選擇；未選擇時沿用操控面預設。</p><button class="btn" id="marketNavigationOpen">選此市場 · 開啟導航／自駕</button></div>`;
  $('#sheet').classList.add('open');mountKgenReference('market');
  $('#marketNavigationOpen').onclick=()=>{if(selectTradingMarket(id))openOrgan('worldmap')};
}
async function quotes(){
  refreshKgenReference();
  if(!previewExecution)return Promise.all(MARKETS.map(refreshPublicMarket));
  if(quotePending)return;quotePending=true;
  try{
    await previewExecution.refresh();
    const {observations,statuses}=previewExecution.marketSnapshot();
    const rows=MARKETS.flatMap(market=>statuses[market]?.available&&observations[market]?[observations[market]]:[]);
    const now=Date.now(),verified={};
    for(const row of rows){
      try{
        assertVerifiedPublicMarketObservation(row,{market:row.market,now});
        verified[row.market]=row;
      }catch{}
    }
    updateKMarketObservations(world,verified,now);
    const current=kMarketSnapshot(world,now).markets.filter(row=>row.status==='LIVE');
    publicObservations=Object.fromEntries(current.map(row=>[row.symbol,verified[row.symbol]]));
    S.quotes=Object.fromEntries(current.map(row=>[row.symbol,row.price]));
    syncSimulationPositions();
    if(previewExecution&&['orders','history'].includes($('#sheetBody')?.dataset.simOrgan))refreshSimulationSheet();
  }catch{
    publicObservations={};S.quotes={};
    updateKMarketObservations(world,publicObservations);
  }finally{
    quotePending=false;
    if(pending&&!isTestnet())void paintOrderPreview({background:true});
    renderAxes();
  }
}
async function refreshPublicMarket(market){
  if(pendingPublicMarkets.has(market))return;
  pendingPublicMarkets.add(market);
  try{
    let observation;
    try{
      const result=await fetchPublicMarketObservations({symbols:[market]});
      observation=result[market];
    }catch{
      // An unavailable source withdraws only its own market.
    }
    const now=Date.now();
    if(updateKMarketObservations(world,{[market]:observation},now,market))publicObservations[market]=observation;
    syncSimulationPositions();
    paintPublicQuotes();
  }finally{
    pendingPublicMarkets.delete(market);
  }
}
function paintPublicQuotes(){
  if(previewExecution)return;
  const now=Date.now(),current=kMarketSnapshot(world,now).markets.filter(row=>row.status==='LIVE'&&publicObservations[row.symbol]);
  publicObservations=Object.fromEntries(current.map(row=>[row.symbol,publicObservations[row.symbol]]));
  S.quotes=Object.fromEntries(current.map(row=>[row.symbol,row.price]));
  clearTimeout(publicQuoteExpiry);
  if(current.length){
    const deadline=Math.min(...current.map(row=>row.observedAt))+FREE_ORACLE_MAX_AGE_MS+1;
    publicQuoteExpiry=setTimeout(paintPublicQuotes,Math.max(0,deadline-Date.now()));
  }
  renderAxes();
  if(pending&&!isTestnet())void paintOrderPreview({background:true});
}
function syncMarketKLabels(){
  paintKgenReference();
  if(!$('#marketKLabelsStyle')){const style=document.createElement('style');style.id='marketKLabelsStyle';style.textContent='.axis:has(.marketKValue) .universeFloorBadge{display:none!important}';document.head.append(style)}
  const market=kMarketSnapshot(world);
  for(const row of market.markets){
    const card=$(`[data-market-card="${row.axis}"]`);if(!card)continue;
    let label=card.querySelector('.marketKValue');if(!label){label=document.createElement('span');label.className='marketKValue';label.style.cssText='display:block;font:600 10px system-ui;color:#b9e7fa;white-space:nowrap';card.append(label)}
    const status=row.status??market.status,observedAt=row.observedAt??market.receivedAt;
    label.textContent=formatUniverseAddress(row.universe);label.title=`${row.axis} / ${row.symbol} · USDT 公開報價 · ${status} · ${Number.isFinite(observedAt)?new Date(observedAt).toISOString():'--'}`;
    // Market addresses may wrap only between semantic fields. Never split an
    // alpha/price digit sequence merely to fit a narrow presentation column.
    label.style.whiteSpace='normal';label.style.overflowWrap='normal';label.style.wordBreak='keep-all';
    card.querySelector('.axisHead b').textContent=status==='LIVE'?'LIVE':'等候有效報價';
    const info=$('#marketReferenceDetail');if(info?.dataset.marketInfoAxis===row.axis)info.textContent=`${status==='LIVE'?'即時報價':'上次核對價'} · $${row.price.toFixed(2)} USDT · ${row.axis} ${formatUniverseAddress(row.universe)}`;
    const ref=$(`[data-k-reference="${row.axis}"]`);if(ref)ref.textContent=`${row.axis} ${row.symbol}: P=${status==='LIVE'?row.price:'--'}, P0=${row.anchor}`;
  }
  const mode=resolveCMode(combatSelection().c),label=mode.mode==='MONSTER_MODE'?'取經 / MONSTER':mode.canTrade?'FREE TRADE · 0 FEE':'HIGH C LOCKED';
  $('#feed').textContent=`${label} · ${market.markets.some(row=>row.axis===S.axis&&(row.status??market.status)==='LIVE')?'公開報價':'等候有效報價'}`;
  $('#feed').title='V1 · |C| 0.001–1 · SIMULATION ONLY · >1C production locked · 免費 REST 參考行情，非低延遲結算 Oracle';
  globalThis.__K11520_FREE_ORACLE__=Object.fromEntries(Object.entries(publicObservations).map(([m,o])=>[m,publicObservationStatus(o)]));
  globalThis.__K11520_MARKET_K__=market;
}
function controlState(){return globalThis.__K11520_3D_CONTROL__||globalThis.__K11520_JOYSTICK_XZXY__||null}
function tradeAxisForPlane(mode=controlState()?.mode||'XZ'){return PLANE_TRADE_AXIS[String(mode).toUpperCase()]||'KY'}
function syncTradeAxisFromPlane(){
  const next=selectedTradingAxis||tradeAxisForPlane();
  if(S.axis===next)return next;
  stopNavigationAutopilot('切換交易市場');
  S.axis=next;renderAxes();syncControls();
  document.dispatchEvent(new CustomEvent('k11520:trade-axis-change',{detail:{axis:next,mode:controlState()?.mode||'XZ',market:S.axes[next].market,source:selectedTradingAxis?'MARKET_SELECTION':'PLANE_SWITCH'}}));
  return next;
}
function selectTradingMarket(axisId){
  const id=String(axisId||'').toUpperCase();if(!S.axes[id]||executionBusy)return false;
  if(id!==S.axis){stopNavigationAutopilot('切換交易市場');pending=null;previewSequence++;$('#confirm').classList.remove('open')}
  selectedTradingAxis=id;syncTradeAxisFromPlane();renderAxes();syncControls();return true;
}
globalThis.__K11520_TRADE_AXIS_API__=Object.freeze({version:'1.1.0',authority:'EXPLICIT_MARKET_OR_PLANE_DEFAULT',current:()=>syncTradeAxisFromPlane(),select:selectTradingMarket,market:()=>axis().market,snapshot:()=>({axis:syncTradeAxisFromPlane(),market:axis().market,mode:controlState()?.mode||'XZ',selection:selectedTradingAxis?'MARKET':'PLANE'})})
function controlVector(){const c=controlState(),v=c?.vector;if(v)return{x:Number(v.x)||0,y:Number(v.y)||0,z:Number(v.z)||0};return{x:S.joy.x,y:0,z:S.joy.z}}
function hud(){syncTradeAxisFromPlane();const s=walletExecutionView().wallet||{},c=controlState(),rail=c?.railAxis||'Y',ri=rail.toLowerCase();$('#topFree').textContent=s.free==null?'--':fmt(s.free,3);$('#topFree').previousElementSibling.textContent=isTestnet()?'TESTNET Brain Available':'KGEN Local Free';$('#topKaios').textContent=fmt(S.kaios,1);$('#topKaios').previousElementSibling.textContent='KAIOS LOCAL';$('#xyz').textContent=`LOCAL X ${formatGameDistanceK(S.intentXYZ.x)} · Y ${formatGameDistanceK(S.intentXYZ.y)} · Z ${formatGameDistanceK(S.intentXYZ.z)}`;$('#yRead').textContent=formatGameDistanceK(S.intentXYZ[ri],{compact:true});$('#hp').textContent=Math.max(0,Math.round(S.hp));$('#hpbar').style.width=Math.max(0,S.hp)+'%';$('#monsterList').innerHTML=world.monsters.filter(m=>m.state!=='DEAD'&&(m.name||m.baseName)).map(m=>`<div>${m.name||m.baseName} · ${Math.round(m.hp)}/${m.maxHp}</div>`).join('')||'<div class="muted">等待 Market Life</div>';const xyzNav=globalThis.__K11520_XYZ_MAP_NAVIGATION__;if(xyzNav?.target){const t=xyzNav.target,d=Math.hypot((t.x||0)-S.xyz.x,(t.y||0)-S.xyz.y,(t.z||0)-S.xyz.z);$('#navState').textContent=`${xyzNav.active?'XYZ 前往中':'XYZ 目標'} ${xyzNav.source||xyzNav.mode||''} · ${formatGameDistanceK(d)} · X ${formatGameDistanceK(t.x)} Y ${formatGameDistanceK(t.y)} Z ${formatGameDistanceK(t.z)}`}else if(S.navTarget){const w=waypointSummary(S.xyz,S.navTarget);$('#navState').textContent=`${S.navActive?'前往中':'目標'} ${w.direction} · ${formatGameDistanceK(w.distance)} · X ${formatGameDistanceK(w.targetX)} Z ${formatGameDistanceK(w.targetZ)}`}else $('#navState').textContent='雙指縮放 · 點圖選目標';renderNavigationConsole();globalThis.__K11520_WORLD_COORDS__={intent:{...S.intentXYZ},physical:{...S.xyz},physicalK:localPositionToK(S.xyz),distanceUnit:'METERS',mode:c?.mode||'XZ',unboundedIntent:true}}
function setThumb(el,t){el.style.top=(100-Math.max(0,Math.min(1,t))*100)+'%'}
function syncControls(){const a=axis();$('#lotsRead').textContent=`${a.lots}口`;setThumb($('#lotsThumb'),Math.min(1,a.lots/100));globalThis.__K11520_SIGNED_C_IMMERSIVE__?.api?.paintSignedC?.(S.axis);if(!controlState())setThumb($('#yThumb'),.5)}
function bindVertical(sel,fn){
  const el=$(sel);let pid=null;
  const blocked=()=>document.documentElement.classList.contains('k11520SettingsOpen');
  // Settings ends transient ownership, never the last committed C/lots value.
  const cancel=()=>{const previous=pid;pid=null;if(previous!==null)try{if(el.hasPointerCapture?.(previous))el.releasePointerCapture(previous)}catch{}};
  const calc=e=>{if(blocked())return;const r=el.getBoundingClientRect(),t=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));fn(t);e.preventDefault()};
  el.addEventListener('pointerdown',e=>{if(blocked()||(pid!==null&&pid!==e.pointerId))return;pid=e.pointerId;try{el.setPointerCapture?.(pid)}catch{}calc(e)});
  el.addEventListener('pointermove',e=>{if(e.pointerId===pid)calc(e)});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,e=>{if(e.pointerId===pid)cancel()});
  document.addEventListener('k11520:settings-context',e=>{if(e.detail?.open)cancel()});
  document.addEventListener('k11520:controls-cancel-input',cancel);
}
bindVertical('#lotsControl',t=>{axis().lots=Math.max(1,Math.round(t*100));syncControls()});bindVertical('#cControl',t=>{axis().c=warpC(t);syncControls()});

const joy=$('#joy'),knob=$('#knob');let joyPid=null;
function resetJoy(){S.joy.sx=0;S.joy.sy=0;S.joy.x=0;S.joy.z=0;knob.style.transform='translate(0,0)'}
function cancelNavigation(reason='手動控制'){playerHomeFraming=false;if(S.navActive){S.navActive=false;toast(`${reason}：已停止自動導航`)}if(globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active)stopWorldNavigation3D(`${reason}：XYZ 導航停止`)}
function joystickWorldVector(nx,screenNy){return joystickToWorld({nx,ny:-screenNy,camYaw:S.camYaw})}
function joyInput(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,dist=Math.hypot(dx,dy),travel=r.width/2*.68,k=Math.min(1,dist/travel),nx=dist?dx/dist:0,ny=dist?dy/dist:0;S.joy.sx=nx*k;S.joy.sy=ny*k;const v=joystickWorldVector(S.joy.sx,S.joy.sy);S.joy.x=v.x;S.joy.z=v.z;if(dist>4)S.heading=worldHeading(v);knob.style.transform=`translate(${nx*k*35}px,${ny*k*35}px)`;e.preventDefault()}
joy.addEventListener('pointerdown',e=>{if(e.target===knob)return;cancelNavigation();joyPid=e.pointerId;joy.setPointerCapture?.(joyPid);joyInput(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPid)joyInput(e)});['pointerup','pointercancel'].forEach(ev=>joy.addEventListener(ev,e=>{if(e.pointerId===joyPid){joyPid=null;resetJoy()}}));
let lookPid=null,lx=0;$('#lookPad').addEventListener('pointerdown',e=>{playerHomeFraming=false;lookPid=e.pointerId;lx=e.clientX;$('#lookPad').setPointerCapture?.(lookPid)});$('#lookPad').addEventListener('pointermove',e=>{if(e.pointerId===lookPid){S.camYaw-=(e.clientX-lx)*.008;lx=e.clientX;if(Math.hypot(S.joy.sx,S.joy.sy)>.02){const v=joystickWorldVector(S.joy.sx,S.joy.sy);S.joy.x=v.x;S.joy.z=v.z;S.heading=worldHeading(v)}}});['pointerup','pointercancel'].forEach(ev=>$('#lookPad').addEventListener(ev,e=>{if(e.pointerId===lookPid)lookPid=null}));
function localNavigationSpeed({navigating=globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active===true}={}){
  const position=axis().pos,filled=position?.status==='OPEN';
  const source=filled?{ready:true,activeAxis:S.axis,signedByAxis:{[S.axis]:position.c}}:null;
  const drive=readCanonicalDriveState({source,activeAxis:S.axis});
  // Preserve ordinary 0C walking. The old manual/navigation rates were .10/.085
  // metres per frame at 60fps. Only a filled position supplies engine C;
  // changing a draft rail or submitting a still-pending order cannot ignite it.
  return drive.available&&drive.c!==0?drive.speedKPerSecond:gameUnitsToK(navigating?5.1:6);
}
function moveManual(now){
  localMotionClock=advanceLocalMotionClock(localMotionClock,now,{visible:document.visibilityState!=='hidden'&&!playerLifeSwitching,
    ownerKey:playerLife.activePlayer().playerId+'|'+String(getWalletSession11520().snapshot().account||'GUEST')});
  const frame=prepareLocalNavigationFrame(),ctl=controlState(),v=ctl?rawVectorFromControl(ctl):{x:S.joy.x,y:0,z:S.joy.z};
  if(!frame&&Math.hypot(v.x,v.y,v.z)>.02)playerHomeFraming=false;
  const speedKPerSecond=localNavigationSpeed({navigating:!!frame}),previous={...S.xyz};
  const resolveMove=(from,next)=>{
    if(next.y<0)return {...from,blocked:true,blocker:{name:'GROUND'}};
    return Math.abs(next.y)<4?resolvePlayerMove(from,next):{...next,blocked:false};
  };
  const result=integrateLocalMotion({position:S.xyz,vector:v,target:frame?.target||null,
    elapsedSeconds:localMotionClock.elapsedSeconds,speedKPerSecond,
    resolveMove:(from,next)=>frame?resolveLocalNavigationStep(from,next,{...frame,resolveMove}):resolveMove(from,next)});
  S.xyz={...result.position};
  if(frame)S.intentXYZ={...S.xyz};
  else S.intentXYZ=Object.fromEntries(['x','y','z'].map(a=>[a,S.intentXYZ[a]+result.intentDelta[a]]));
  const delta={x:S.xyz.x-previous.x,z:S.xyz.z-previous.z};if(Math.hypot(delta.x,delta.z)>.000001)S.heading=worldHeading(delta);
  lastLocalMotion={...result,speedKPerSecond,elapsedSeconds:localMotionClock.elapsedSeconds,ownerKey:localMotionClock.ownerKey,
    appliedC:axis().pos?.status==='OPEN'?axis().pos.c:0,speedSource:axis().pos?.status==='OPEN'?'FILLED_POSITION':'LOCAL_WALK'};
  globalThis.__K11520_LOCAL_MOTION__=lastLocalMotion;
  $('#collision').textContent=result.blocked?`BLOCKED · ${result.blocker?.name||'WORLD'} · BODY X ${formatGameDistanceK(S.xyz.x)} Y ${formatGameDistanceK(S.xyz.y)} Z ${formatGameDistanceK(S.xyz.z)}`:result.detour?'NAV DETOUR':'CLEAR';
  if(frame){
    commitLocalNavigationFrame(result,{frame,speedKPerSecond});
    if(result.status==='ARRIVED'&&!navContinueAfterArrival)stopNavigationAutopilot('已到達目的地，停止自駕決策');
  }
}
function setWaypoint(x,z){
  S.navTarget=null;S.navActive=false;$('#waypointAction')?.remove();
  setWorldTarget3D({x,y:S.xyz.y,z},{mode:'XZ',source:'PLANE_MAP'});hud();
}

const MAP_RANGE=34;
function mapView(canvas){return{centerX:S.xyz.x,centerZ:S.xyz.z,range:MAP_RANGE/S.mapZoom,width:canvas.width,height:canvas.height}}
function drawMap(canvas){const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,view=mapView(canvas);ctx.clearRect(0,0,w,h);ctx.fillStyle='#07151d';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#204355';for(let i=0;i<=8;i++){const x=i*w/8,y=i*h/8;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}for(const o of WORLD_OBJECTS){const p=worldToNorthUpMap(o,view);ctx.fillStyle='#9a6b35';ctx.fillRect(p.px-4,p.py-4,8,8)}for(const m of world.monsters){if(m.state==='DEAD'||!(m.name||m.baseName))continue;const p=worldToNorthUpMap(m,view);ctx.fillStyle=m.sourceManaged?'#f4d77f':'#78d4a8';ctx.beginPath();ctx.arc(p.px,p.py,4,0,Math.PI*2);ctx.fill()}const routeTarget=globalThis.__K11520_XYZ_MAP_NAVIGATION__?.target||S.navTarget;if(routeTarget){const p=worldToNorthUpMap(routeTarget,view);ctx.strokeStyle='#68e4ff';ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(p.px,p.py);ctx.stroke();ctx.fillStyle='#68e4ff';ctx.beginPath();ctx.arc(p.px,p.py,5,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#65e798';ctx.beginPath();ctx.arc(w/2,h/2,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(w/2+Math.sin(S.heading)*14,h/2-Math.cos(S.heading)*14);ctx.stroke()}
function showEntityInfo(entity){kgenPoolReference.pause();$('#sheetTitle').textContent='世界物件';$('#sheetBody').innerHTML=`<div class="card"><h3>${entity.objectName}</h3><p>OBJECT_TYPE：${entity.objectType}</p><p>LIFE_ID：${entity.lifeId||'NOT_ASSIGNED'}</p><p>X/Y/Z：${fmt(entity.x,2)} / ${fmt(entity.y,2)} / ${fmt(entity.z,2)}</p><p>功能：${entity.functionText}</p><p>互動：${entity.interactionText}</p><button class="btn" id="navToEntity">前往這裡</button></div>`;$('#sheet').classList.add('open');$('#navToEntity').onclick=()=>{cancelNavigation('切換世界目標');S.navTarget=null;document.getElementById('waypointAction')?.remove();setWorldTarget3D({x:entity.x,y:entity.y,z:entity.z},{mode:'WORLD',source:'WORLD_ENTITY'});$('#sheet').classList.remove('open');startWorldNavigation3D()}}
function mapTap(canvas,e){const r=canvas.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*canvas.width,py=(e.clientY-r.top)/r.height*canvas.height,entities=collectInspectableEntities({objects:WORLD_OBJECTS,monsters:world.monsters}),hit=inspectMapPoint({px,py,view:mapView(canvas),entities});if(hit.kind==='ENTITY'){showEntityInfo(hit.entity);return}setWaypoint(hit.world.x,hit.world.z)}
function bindMap(canvas){const pointers=new Map();let pinchBase=null,moved=false;canvas.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);moved=false;if(pointers.size===2){const a=[...pointers.values()];pinchBase={dist:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),zoom:S.mapZoom}}e.preventDefault()});canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const p=pointers.get(e.pointerId);if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>4)moved=true;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2&&pinchBase){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);S.mapZoom=Math.max(.65,Math.min(4,pinchBase.zoom*(d/pinchBase.dist)));drawAllMaps()}e.preventDefault()});const end=e=>{const wasPinch=pointers.size>1;if(!wasPinch&&!moved)mapTap(canvas,e);pointers.delete(e.pointerId);if(pointers.size<2)pinchBase=null;e.preventDefault()};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId))}
const mini=$('#minimap');bindMap(mini);let fullMapCanvas=null;function drawAllMaps(){drawMap(mini);if(fullMapCanvas&&document.body.contains(fullMapCanvas))drawMap(fullMapCanvas)}

function combatSelection(){syncTradeAxisFromPlane();return {plane:controlState()?.mode||'XZ',c:globalThis.__K11520_SIGNED_C_IMMERSIVE__?.signedByAxis?.[S.axis]??0}}
function combatSnapshot(){return kCombatSnapshot(world,S.xyz,combatSelection())}
function attackFeedback(r){
  const reasons={NEUTRAL_PHASE:'0C 中性：調整 C 正負選部位',COOLDOWN:'技能冷卻中',OUT_OF_RANGE:'MISS · 超出範圍',OUTSIDE_SWEEP:'MISS · 目標在身後',NO_TARGET:'守衛已擊倒 · 點目標開始新練習',BODY_DISABLED:'部位已破壞 · 換軸或相位',INVALID_INPUT:'控制尚未就緒'};
  return r.hit?`${r.reason==='WEAK_POINT'?'WEAK POINT 弱點':r.reason==='BLOCKED_RESIST'?'BLOCKED 抵抗':'HIT 命中'} · ${r.hits.map(h=>`${h.body} −${h.damage}`).join(' / ')}${r.defeated?' · 擊倒 · KAIOS 戰利品記帳':''}`:reasons[r.reason]||'MISS';
}
function performCombat(skill){
  if(playerLifeSwitching||playerLife.activePlayer().playerId!==playerId)return {hit:false,reason:'PLAYER_SWITCH_IN_PROGRESS'};
  if(S.hp<=0){showJourneyRecovery();return {hit:false,reason:'PLAYER_KNOCKED_OUT'}}
  const unlock={slash:'SLASH',goldenRain:'GOLDEN_RAIN',phantomAxe:'PHANTOM_AXE'}[skill];
  if(!progressCache.unlocks[unlock]){toast(`${skill==='goldenRain'?'天罡金陣 · Lv.2':'盤古幻斧 · Lv.3'} 解鎖；先用普通攻擊取經升級`);return {hit:false,reason:'GAMEPLAY_LEVEL_LOCKED'}}
  const r=attackKSpace(world,S.xyz,{...combatSelection(),skill,heading:S.heading,now:Date.now(),powerLevel:playerLife.activePlayer().level}),audioFx=globalThis.__K11520_AUDIO_FX__;
  toast(attackFeedback(r),true);
  if(r.hit)journey.event('HIT');if(r.loot)journey.event('LOOT');
  if(r.reason!=='COOLDOWN'){audioFx?.play?.(skill==='slash'?'SLASH':'ATTACK');lastCombatAt=Date.now()}
  if(r.hit){if(r.reason==='WEAK_POINT')emit11520WorldFeedback('WEAK_POINT');else audioFx?.play?.(r.reason==='BLOCKED_RESIST'?'BLOCKED':'HIT');const target=world.monsters.find(m=>m.id===world.kSpace?.targetId);if(combatSelection().c!==0&&target&&!target.rewardSuppressed){try{playerLife.recordEvent({id:'practice:'+target.encounterId,type:'SIX_PHASE_PRACTICE'})}catch(error){if(error.message!=='EVENT_REPLAY')toast(error.message)}}}else if(r.reason!=='COOLDOWN')audioFx?.play?.('MISS');
  for(const e of r.events||[])emit11520WorldFeedback(e.type);
  if(r.defeated&&r.rewardId&&r.loot){try{
    const target=combatSnapshot()?.target;playerLife.recordEvents([{id:r.rewardId,type:target?.boss?'BOSS_DEFEAT':'JOURNEY_MONSTER_KILL'},{id:r.rewardId+':loot',type:'LOOT_DROP'}]);
    const stored=globalThis.K11520Backpack?.addItem?.({itemId:r.rewardId+':loot',rewardId:r.rewardId+':loot',kind:'MATERIAL',name:r.loot.name,qty:r.loot.quantity,weightEach:.05,meta:{scope:'LOCAL_GAME_ONLY',playerId,rarity:r.loot.rarity,catalogItemId:r.loot.itemId}});
    productEvent('MONSTER_KILL');const p=productEvent('LOOT_DROP',{reward:r.rewardKaios}),rewardLabel=p.owner==='guest'?'本機 KAIOS':'錢包綁定 KAIOS 待發放';
    emit11520WorldFeedback(['RARE','EPIC','LEGENDARY'].includes(r.loot.rarity)?r.loot.rarity+'_LOOT':'COMMON_LOOT');holdMusic(['RARE','EPIC','LEGENDARY'].includes(r.loot.rarity)?'RARE_LOOT':'VICTORY');
    toast(`擊倒！${r.loot.name} · ${r.loot.rarity} · ${stored?.ok?(stored.persistent?'背包已保存':'背包僅本次記憶體'):'未收入背包 '+(stored?.reason||'UNAVAILABLE')} / ${rewardLabel}（候選帳本）`,true);
  }catch(error){toast('獎勵保存失敗：'+error.message+'；不重複記帳')}}
  if(r.reason!=='COOLDOWN'){playAttack();const m=world.monsters.find(m=>m.id===world.kSpace?.targetId);combatFx?.trigger({variant:skill,heading:S.heading,target:r.hit&&m?{x:m.x,y:m.y,z:m.z}:null})}
  syncWorldFeedback();renderCombatTarget();return r;
}
$('#attack').onclick=()=>performCombat('slash');$('#skill').onclick=()=>performCombat('goldenRain');
$('#tradeSword').onclick=()=>performCombat('phantomAxe');
$('#dodge').onclick=()=>{cancelNavigation('閃避');if(S.hp<=0){showJourneyRecovery();return}for(const turn of [0,Math.PI/2,-Math.PI/2,Math.PI]){const heading=S.heading+turn,next={x:S.xyz.x+Math.sin(heading)*1.4,y:S.xyz.y,z:S.xyz.z+Math.cos(heading)*1.4},mid={x:(S.xyz.x+next.x)/2,y:S.xyz.y,z:(S.xyz.z+next.z)/2};if(!resolvePlayerMove(S.xyz,mid).blocked&&!resolvePlayerMove(S.xyz,next).blocked){S.xyz=next;S.intentXYZ={...S.xyz};toast(turn?'側向閃避 · 避開障礙':'閃避');return}}toast('閃避受阻 · 拖曳空白處或顯示操作移開')};
$('#flat').onclick=closePos;$('#orderFire').onclick=openOrder;
const targetHud=document.createElement('button');targetHud.id='kspaceTarget';targetHud.className='panel';targetHud.type='button';targetHud.title='K-space 取經目標：點擊展開座標與六相部位';targetHud.hidden=true;document.body.appendChild(targetHud);
const monsterHud=document.querySelector('.monsterHud');if(monsterHud){monsterHud.style.cursor='pointer';monsterHud.title='點擊查看 K-space 六相戰鬥詳情';monsterHud.addEventListener('click',e=>{if(e.target.closest('details'))return;showCombatTarget()})}
const monsterGuide=document.createElement('div');monsterGuide.id='k11520MonsterGuide';monsterGuide.setAttribute('aria-live','polite');monsterGuide.style.cssText='position:fixed;z-index:520;left:50%;top:52%;transform:translate(-50%,-50%);pointer-events:none;max-width:min(76vw,330px);padding:7px 11px;border:1px solid #68e4ff88;border-radius:12px;background:#071018dd;color:#eafaff;font:800 12px/1.35 system-ui;text-align:center;box-shadow:0 8px 24px #0009';document.body.appendChild(monsterGuide);
let followedMonsterId=null;
const followChip=document.createElement('button');followChip.id='k11520FollowMonster';followChip.type='button';followChip.hidden=true;followChip.setAttribute('aria-label','取消跟怪');document.body.appendChild(followChip);
followChip.onclick=()=>{followedMonsterId=null;renderFollowMonster()};
function renderFollowMonster(){
  const m=trainingMonsterSnapshot(world).find(m=>m.id===followedMonsterId&&m.alive);
  if(!m)followedMonsterId=null;
  followChip.hidden=!m;
  if(m){const intent=m.intent,dx=m.position.x-S.xyz.x,dz=m.position.z-S.xyz.z;followChip.textContent=`👣 ${m.name} · ${intent?.market?.replace('USDT','')||'WAIT'} ${intent?.direction||'NEUTRAL'} · ${Math.hypot(dx,dz).toFixed(1)}m ×`;followChip.title='跟怪僅方向觀察；走路與攻擊不受限。點擊取消。'}
}
function appendMarketLifeDetails(id){
  const m=trainingMonsterSnapshot(world).find(m=>m.id===id);if(!m)return;
  $('#monsterMarketDetails')?.remove();
  const block=document.createElement('section');block.id='monsterMarketDetails';block.className='card';
  const p=document.createElement('p'),g=m.growth,intent=m.intent,measured=g.wins+g.losses;
  p.textContent=`${m.name} · 遊戲 Lv.${m.level} · 訓練 Lv.${m.gameTrainingLevel}\n${intent?.market||'等待報價'} / ${intent?.direction||'NEUTRAL'}\n遊戲觀測 ${g.predictionCount||0} 次：正確 ${g.wins} / 錯誤 ${g.losses} / 持平 ${g.flat||0}\n已判定勝率 ${measured?(100*g.wins/measured).toFixed(1)+'%':'尚無樣本'} · streak ${g.streak||0} · XP ${g.experience}\nconfidence / fitness：${intent?.confidence==null?'尚無樣本':intent.confidence.toFixed(3)}（本機觀測比例）\n移動 ${m.movement?.axis||'巡遊'} ${m.movement?.direction||'NEUTRAL'} · GAME PRESENTATION\n完整 GA600：NOT_INTEGRATED。每 60 秒比較報價；非歷史投資績效，不會自動下單或發放資產。${m.persisted?'已判定紀錄保存在此玩家的本機存檔':'僅記憶體，儲存不可用'}；重新載入會捨棄尚未判定的預測。`;
  p.style.whiteSpace='pre-line';block.appendChild(p);
  const follow=document.createElement('button');follow.id='monsterFollowAction';follow.className='btn';follow.style.minHeight='44px';follow.textContent=followedMonsterId===id?'取消跟怪':'👣 跟怪';follow.disabled=!m.alive;
  follow.onclick=()=>{followedMonsterId=followedMonsterId===id?null:id;renderFollowMonster();$('#sheet').classList.remove('open')};block.appendChild(follow);
  if(id===world.kSpace?.targetId){const attack=document.createElement('button');attack.id='monsterAttackAction';attack.className='btn';attack.style.minHeight='44px';attack.textContent='⚔ 攻擊';attack.onclick=()=>{$('#sheet').classList.remove('open');performCombat('slash')};block.appendChild(attack)}
  $('#sheetBody').prepend(block);
}
globalThis.__K11520_MONSTER_FOLLOW__=Object.freeze({snapshot:()=>({scope:'GAME_TRAINING_ONLY',followedMonsterId,actors:trainingMonsterSnapshot(world),controlsPlayer:false,automatesTrading:false})});
function monsterScreenGuide(snapshot){
  const target=world.monsters.find(m=>m.id===world.kSpace?.targetId&&m.simulationCombat),rec=target&&lifeVisuals.get(target.id);
  if(!snapshot?.target||snapshot.target.state==='DEAD'){monsterGuide.textContent='擊倒！KAIOS 戰利品已記帳 · 下一隻 6 秒後出現';monsterGuide.style.display='block';return}
  if(!rec?.root){monsterGuide.textContent=`正在召喚 ${snapshot.target.name}…`;monsterGuide.style.display='block';return}
  const p=new THREE.Vector3();rec.root.getWorldPosition(p);p.y+=1.5;p.project(camera);
  const inFront=p.z>=-1&&p.z<=1,onScreen=inFront&&Math.abs(p.x)<=.88&&Math.abs(p.y)<=.78;
  if(onScreen){const phase=snapshot.selection?.body?` · 攻 ${snapshot.selection.body}`:' · 0C 自動取經';monsterGuide.textContent=`🎯 ${snapshot.target.name} · ${Math.round(snapshot.target.hp)}/${snapshot.target.maxHp}HP · ${snapshot.distance.toFixed(1)}m${phase}${snapshot.distance<=KSPACE_SKILLS.slash.radius?' · ⚔ 可攻擊':' · 靠近再攻擊'}`;monsterGuide.style.left=`${Math.max(18,Math.min(innerWidth-18,(p.x*.5+.5)*innerWidth))}px`;monsterGuide.style.top=`${Math.max(310,Math.min(innerHeight-245,(-p.y*.5+.5)*innerHeight-36))}px`;monsterGuide.style.transform='translate(-50%,-100%)';monsterGuide.style.display='block';return}
  const rel=snapshot.relative,angle=Math.atan2(rel.x,rel.z)-S.camYaw,side=Math.sin(angle),forward=Math.cos(angle);
  const arrow=forward<-.15?(side>=0?'↙':'↘'):(side>.22?'←':side<-.22?'→':'↑');
  monsterGuide.textContent=`${arrow} 怪物：${snapshot.target.name} · ${snapshot.distance.toFixed(1)}m · 用空白拖曳靠近`;
  monsterGuide.style.left='50%';monsterGuide.style.top='62%';monsterGuide.style.transform='translate(-50%,-50%)';monsterGuide.style.display='block';
}
function renderCombatTarget(){
  renderFollowMonster();
  const s=combatSnapshot();if(!s?.target){targetHud.hidden=true;monsterGuide.style.display='none';return}targetHud.hidden=true;
  const t=s.target,body=s.selection?.body||'0C 取經',part=t.bodies[body],status=t.state==='DEAD'?'DEFEATED · 6s':body===t.exposed?'EXPOSED':body.slice(0,2)===t.exposed.slice(0,2)?'GUARDED':'RESIST';
  targetHud.textContent=`◎ ${t.name} · ${body}\n${s.distance.toFixed(1)}m · ${part?part.hp+'HP':t.hp+'HP'}\n${status} · 弱點 ${t.exposed} · XZ→KY / XY→KZ / YZ→KX ▾`;
  Object.assign(monsterGuide.style,{width:'auto',maxWidth:'min(76vw,330px)',left:'50%',top:'52%',transform:'translate(-50%,-50%)'});
  monsterScreenGuide(s);
  journey.event('MOVE',{distance:Math.hypot(S.xyz.x-journeyOrigin.x,S.xyz.y-journeyOrigin.y,S.xyz.z-journeyOrigin.z)});
  journey.event('CONTROL',combatSelection());
  const tutorial=journey.snapshot();
  syncWorldFeedback();
  if(tutorial.hint)monsterGuide.textContent=`${t.name} · ${Math.round(t.hp)}HP · ${s.distance.toFixed(1)}m\n${tutorial.hint}\n點此看故事／教學`;
  if(t.boss)monsterGuide.textContent=`BOSS Lv.${t.level} · ${t.name} · ${Math.round(t.hp)}/${t.maxHp}HP\nPHASE ${t.phase} · 弱點 ${t.exposed}${t.rage?' · RAGE 狂暴':''}${t.lowHp?' · LOW HP':''} · ${s.distance.toFixed(1)}m`;
  if(document.documentElement.dataset.k11520HudProfile==='MINIMAL')monsterGuide.textContent=`${t.boss?'BOSS':'🎯'} ${t.name} · ${Math.round(t.hp)}HP · ${s.distance.toFixed(1)}m · ⚔ / 👣`;
  Object.assign(monsterGuide.style,{whiteSpace:tutorial.hint?'pre-line':'normal',boxSizing:'border-box',minHeight:'44px',pointerEvents:'auto'});
  monsterGuide.onclick=showCombatTarget;monsterGuide.setAttribute('role','button');monsterGuide.tabIndex=0;
  monsterGuide.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showCombatTarget()}};
  // The same contextual target label stays clear of controls after graduation/reload.
  if(innerWidth<=600){
    Object.assign(monsterGuide.style,{left:'132px',width:'calc(100vw - 140px)',maxWidth:'330px',transform:'translateY(-100%)'});
    const floor=document.querySelector('.tele')?.getBoundingClientRect().bottom||298;
    monsterGuide.style.top=`${floor+monsterGuide.getBoundingClientRect().height+8}px`;
  }else if(innerHeight<=600){Object.assign(monsterGuide.style,{left:'346px',width:'280px',top:'310px',transform:'translateY(-100%)'})}
  globalThis.__K11520_KSPACE_COMBAT__=s;
  const info=$('#combatKValues');if(info){const tuple=v=>['KX','KY','KZ'].map(a=>formatKCoordinate(v[a])).join(' / ');info.textContent=`Player 相對基準 (%)：${tuple(s.playerK)}\nMonster 模擬相對基準 (%)：${tuple(s.monsterK)}\n模擬相對差 (pp)：${tuple(s.deltaK)}\nLOCAL XYZ (K)：${['x','y','z'].map(a=>formatGameDistanceK(s.playerLocal[a])).join(' / ')}\n局部相對位移 (K)：${['x','y','z'].map(a=>formatGameDistanceK(s.relative[a])).join(' / ')}\n${s.market.status}`}
}
function showCombatTarget(){
  kgenPoolReference.pause();
  const s=combatSnapshot(),t=s?.target;if(!t)return;
  const vec=(v,keys)=>keys.map(k=>`${k} ${Number(v[k]).toFixed(2)}`).join(' · ');
  $('#sheetTitle').textContent=`TARGET LOCK · ${t.name}（遊戲模擬）`;
  $('#sheetBody').innerHTML=`<div class="card"><b>距離 ${formatGameDistanceK(s.distance,{detail:true})} · ${s.selection?.body||'0C NEUTRAL'}</b><p>0C 取經：自動攻擊存活部位、掉落本機取經碎片；Plane 決定交易軸，C 正負選相位；靠近後攻擊。EXPOSED 弱點 ${t.exposed}。</p><p>Slash ${formatGameDistanceK(KSPACE_SKILLS.slash.radius)}：單部位<br>天罡金陣 ${formatGameDistanceK(KSPACE_SKILLS.goldenRain.radius)}：切面兩軸同相<br>盤古幻斧 ${formatGameDistanceK(KSPACE_SKILLS.phantomAxe.radius)}：前方半圓三軸同相</p><p id="combatKValues" style="white-space:pre-line">Player 相對基準 (%)：${vec(s.playerK,['KX','KY','KZ'])}<br>Monster 模擬相對基準 (%)：${vec(s.monsterK,['KX','KY','KZ'])}<br>市場 模擬相對差 (pp)：${vec(s.deltaK,['KX','KY','KZ'])}<br>LOCAL XYZ (K)：${['x','y','z'].map(a=>formatGameDistanceK(s.playerLocal[a])).join(' / ')}<br>局部相對位移 (K)：${['x','y','z'].map(a=>formatGameDistanceK(s.relative[a])).join(' / ')}</p><p>LOCAL：1 遊戲單位 = 1 公尺，依 CURRENT 換算 K。相對基準百分比不是正典 K 座標，也不是公尺；未設定市場→物理 transform，不與 XYZ 直接相加。來源 ${s.source}<br>Ni(P)=100×(P/P0−1)，公開報價同步相對基準（${s.market.status}），LOCAL XYZ 不變。</p>${Object.entries(s.reference).filter(([a])=>a!=='source').map(([a,v])=>`<div data-k-reference="${a}">${a} ${v.market}: P=${s.market.markets.find(row=>row.axis===a&&row.status==='LIVE')?.price??'--'}, P0=${v.anchor}</div>`).join('')}<p>${KSPACE_PHASES.map(id=>`${id}: ${t.bodies[id].hp}/${t.bodies[id].maxHp} ${id===t.exposed?'EXPOSED':''}`).join('<br>')}</p><button id="kspacePracticeReset" class="btn">重置模擬守衛（無獎勵）</button></div>`;
  if(!journey.snapshot().complete){const story=document.createElement('div');story.className='card';story.id='journeyStory';story.innerHTML='<h3>序章 · 悟空落地花果山</h3><p>三市場的六相失衡，守關猿擋住取經路。先走近、揮劍、收集碎片，再認識 KX／KY／KZ；不用登入或連錢包。</p><p>'+journey.snapshot().hint+'</p><p>XZ→KY · XY→KZ · YZ→KX；+C 多方、−C 空方，0C 自動取經。KAIOS 掉寶是本機候選紀錄，不是鏈上發放。</p><button id="journeyPlayerLife" class="btn">領起家地 / 角色（可略過）</button><button id="journeyContinue" class="btn">繼續取經</button> <button id="journeySkip" class="btn">略過教學</button>';$('#sheetBody').prepend(story);$('#journeyPlayerLife').onclick=()=>playerLifeUI.open();$('#journeyContinue').onclick=()=>$('#sheet').classList.remove('open');$('#journeySkip').onclick=()=>{journey.skip();$('#sheet').classList.remove('open')}}
  appendMarketLifeDetails(t.id);$('#sheet').classList.add('open');$('#kspacePracticeReset').onclick=()=>{const m=world.monsters.find(m=>m.id===t.id);for(const b of Object.values(m.bodies))b.hp=b.maxHp;m.hp=Object.values(m.bodies).reduce((n,b)=>n+b.hp,0);m.rewardSuppressed=true;m.state='GUARD';world.kSpace.lastResult=null;renderCombatTarget();showCombatTarget()};
}
targetHud.onclick=showCombatTarget;
globalThis.__K11520_KSPACE_API__=Object.freeze({snapshot:combatSnapshot,simulationOnly:true});
setInterval(syncMarketKLabels,1000);
addEventListener('pageshow',paintPublicQuotes);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintPublicQuotes()});
function marketEngineSnapshot(){
  const p=playerProgressSnapshot(),market=kMarketSnapshot(world),rows=market.markets||[];
  const components=rows.map(r=>({axis:r.axis,market:r.symbol,k:Number(r.k)||0,pressure:Math.max(-100,Math.min(100,(Number(r.k)||0)*20))}));
  const score=components.length?components.reduce((sum,r)=>sum+r.pressure,0)/components.length:0;
  const state=score>10?'BULL_POWER':score<-10?'BEAR_POWER':'BALANCED';
  const nonNeutral=components.filter(r=>Math.abs(r.pressure)>=5),bull=nonNeutral.filter(r=>r.pressure>0).length,bear=nonNeutral.filter(r=>r.pressure<0).length;
  const alignment=nonNeutral.length===3&&bull===3?'ALL_BULL':nonNeutral.length===3&&bear===3?'ALL_BEAR':nonNeutral.length?'MIXED':'NEUTRAL';
  const strongest=components.slice().sort((a,b)=>Math.abs(b.pressure)-Math.abs(a.pressure))[0]||null;
  const features=['3_AXIS_SCORE',...(p.engineLevel>=2?['DOMINANT_MARKET']:[]),...(p.engineLevel>=3?['DIVERGENCE_SCAN']:[]),...(p.engineLevel>=4?['CROSS_MARKET_ALIGNMENT']:[])];
  return {level:p.engineLevel,engineXp:p.engineXp,nextEngineXp:p.nextEngineXp,score:Number(score.toFixed(2)),state,alignment,strongest,features,components,authority:'PLAYER_DECIDES_NO_AUTO_ORDER'};
}
function crossMarketSnapshot(){
  const x=walletExecutionView();if(x.readOnly||isPrincipalExitOnlyView(x))return {settlementCurrency:'KGEN',sharedWallet:true,status:x.readOnly?'NOT_REQUESTED':'UNKNOWN',openPositions:null,byAxis:{KX:[],KY:[],KZ:[]},free:x.readOnly?null:x.wallet?.free??null,lockedMargin:x.readOnly?null:x.wallet?.lockedMargin??null,realizedPnl:null,unrealizedPnl:null};const open=x.positions.filter(p=>p.status==='OPEN');
  const byAxis=Object.fromEntries(['KX','KY','KZ'].map(axis=>[axis,open.filter(p=>p.axis===axis).map(p=>({positionId:p.positionId,market:p.market,side:p.side,c:p.c,lots:p.lots,unrealizedPnl:Number(p.unrealizedPnl??0)}))]));
  return {settlementCurrency:'KGEN',sharedWallet:true,openPositions:open.length,byAxis,free:Number(x.wallet?.free??0),lockedMargin:Number(x.wallet?.lockedMargin??0),realizedPnl:Number(x.wallet?.realizedPnl??0),unrealizedPnl:Number(x.wallet?.unrealizedPnl??0)};
}
function syncSimulationPositions(){const exchange=walletExecutionView();for(const id of Object.keys(S.axes))S.axes[id].pos=exchange.positions.find(p=>p.axis===id&&p.status==='OPEN')||null;if(['assets','positions'].includes($('#sheetBody')?.dataset.simOrgan))refreshSimulationSheet()}
function recordSimulationEvents(events){if(playerLifeSwitching||playerLife.activePlayer().playerId!==playerId)return;for(const e of events){if(e.receiptId){const key=playerId+'|'+String(playerStore.snapshot().owner)+'|'+e.receiptId;if(recordedSimulationReceiptIds.has(key))continue;recordedSimulationReceiptIds.add(key)}if(e.kind==='FILL'||e.kind==='SETTLEMENT'){try{playerLife.recordEvent({id:'simulation:'+playerStore.snapshot().owner+':'+String(e.receiptId||e.id||e.positionId)+':'+String(e.status||e.kind),type:e.kind==='FILL'?'TRADE_FILL':e.status==='LIQUIDATED'?'LIQUIDATION':'TRADE_CLOSE'})}catch{}}productEvent(e.kind==='FILL'?'TRADE_FILL':e.status==='LIQUIDATED'?'LIQUIDATION':e.kind==='SETTLEMENT'?'TRADE_CLOSE':'ERROR');const audioFx=globalThis.__K11520_AUDIO_FX__;audioFx?.play?.(e.status==='LIQUIDATED'?'liquidation':e.kind==='FILL'?'fill':e.kind==='SETTLEMENT'?'close':'hit');S.history.unshift({time:new Date(e.triggeredAt??Date.now()).toLocaleTimeString(),axis:e.axis||'',event:`${executionLabel()} ${e.status||e.kind} ${e.orderId||''}`});toast(`${executionLabel()} ${e.status||e.kind}｜${e.axis||''} ${e.c??''}C`)}if(events.length)refreshSimulationSheet()}
const escapeUI=value=>String(value??'--').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const receiptTime=value=>value==null?'--':new Date(value).toISOString();
function receiptRows(rows){return '<dl class="exchangeRows">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+escapeUI(value)+'</dd></div>').join('')+'</dl>'}
function walletMetrics(w){
  if(w?.readScope==='BALANCES_ONLY')return '<p>M1 BALANCES_ONLY · Brain 本金／部位／PnL／Claim／歷史：NOT_REQUESTED。請返回原錢包檢視。</p>';
  if(!w)return '<p>尚未驗證鏈上帳戶 / UNVERIFIED</p>';
  const value=n=>n==null?'UNAVAILABLE':fmt(n,6);
  const limited=w.readScope==='LEGACY_PRINCIPAL_ONLY'?'<p data-legacy-principal-only>本金與可用額已核對；部位、損益與完整歷史尚未恢復，不代表空倉。</p>':'';
  return limited+receiptRows([['BRAIN TOTAL',value(w.total??w.principal??(w.free+w.lockedMargin))],['AVAILABLE',value(w.free)],['LOCKED MARGIN',value(w.lockedMargin)],['UNREALIZED PNL',value(w.unrealizedPnl)],['EQUITY',value(w.equity)],['REALIZED PNL',value(w.realizedPnl)],['PLAYER CLAIMABLE',w.claimableStatus==='UNSUPPORTED_LEGACY_DEPLOYMENT'?'此舊部署未支援':value(w.claimable)],['WITHDRAWABLE',value(w.withdrawable??(isTestnet()?null:w.free))]]);
}
function simulationOrganHTML(id){
  const principalView=walletExecutionView();
  if(isPrincipalExitOnlyView(principalView)&&['assets','positions','orders','history'].includes(id))return '<div class="card" data-legacy-principal-only><b>舊帳戶本金 · '+(isPrincipalBalanceVerified(principalView)?'可用額已核對':'等待重新核對')+'</b>'+walletMetrics(isPrincipalBalanceVerified(principalView)?principalView.wallet:null)+'<p>'+principalExitNotice(principalView)+'</p><p>委託、部位、損益與完整歷史尚未恢復，不能視為空倉或零損益。</p>'+receiptRows([['部位清單','尚未恢復'],['委託清單','尚未恢復'],['完整歷史','尚待索引'],['未實現／已實現損益','尚未恢復'],['交易狀態',principalView.transaction?.status||'--'],['交易雜湊',principalView.transaction?.txHash||'--']])+'</div>';
  if(execution.readOnly&&['assets','positions','orders','history'].includes(id)){const x=walletExecutionView();return '<div class="card"><b>M1 BALANCES_ONLY</b>'+receiptRows([['TEST BNB',x.wallet?.testBnbBalance??'UNKNOWN'],['TEST TOKEN',x.wallet?.testTokenBalance??'UNKNOWN'],['BRAIN / POSITIONS / PNL / CLAIMS / HISTORY','NOT_REQUESTED']])+'<p>本檢視僅讀取錢包餘額；原本金／退出請返回原錢包檢視。</p></div>'}
  if(id==='records'){const p={...playerStore.snapshot(),...playerProgressSnapshot()},m=marketEngineSnapshot(),c=crossMarketSnapshot();return '<div class="card"><b>V1 玩家成長 / 跨市場紀錄</b>'+receiptRows([['PLAYER_ID',p.playerId],['ECONOMY SCOPE',p.owner],['PLAYER LEVEL','Lv.'+p.level+' · XP '+p.xp],['多空運算引擎','Lv.'+p.engineLevel+' · '+m.state+' · '+m.score+' · XP '+p.engineXp+(p.nextEngineXp==null?' · MAX':' / '+p.nextEngineXp)],['STORAGE',p.persistent?'LOCAL SAVED':'MEMORY ONLY'],['PLAY TIME',Math.round(p.playedMs/1000)+' s'],['取經碎片',p.loot],['KAIOS 獎勵',p.kaios],['KAIOS 待發放',p.claimableKaios],['KAIOS 狀態',p.kaiosRewardStatus],['KGEN 跨市場開倉',c.status==='NOT_REQUESTED'?'NOT_REQUESTED':c.status==='UNKNOWN'?'尚未恢復':c.openPositions],['KGEN REALIZED PNL',c.status==='NOT_REQUESTED'?'NOT_REQUESTED':c.status==='UNKNOWN'?'尚未恢復':c.realizedPnl],...Object.entries(p.events)])+'<p>交易結算幣為 KGEN。KAIOS 為打怪／運鈔遊戲獎勵；目前 wallet-bound claimable 仍是本機候選紀錄，未經授權不會自動送鏈。</p></div>'}
  if(id==='market'){const m=marketEngineSnapshot();return '<div class="card"><b>多空運算引擎 · Lv.'+m.level+'</b>'+receiptRows([['STATE',m.state],['CROSS-MARKET SCORE',m.score],['ENGINE XP',m.engineXp+(m.nextEngineXp==null?' · MAX':' / '+m.nextEngineXp)],['UNLOCKS',m.features.join(' · ')],['ALIGNMENT',m.level>=4?m.alignment:'Lv.4 解鎖'],['DOMINANT',m.level>=2&&m.strongest?m.strongest.axis+' '+m.strongest.market+' · '+fmt(m.strongest.pressure,2):'Lv.2 解鎖'],...m.components.map(r=>[r.axis+' '+r.market,fmt(r.pressure,2)+' · K '+fmt(r.k,4)])])+'<p class="muted">Lv.2 主導市場、Lv.3 分歧掃描、Lv.4 三市場一致性。只描述 BTC／ETH／BNB 動能，不自動下單；方向與 C 仍由玩家控制。</p></div>'}
  if(id==='atm'){const p=playerStore.snapshot();return '<div class="card"><b>KAIOS 運鈔 ATM</b>'+receiptRows([['PLAYER',p.owner],['KAIOS 已取得',p.kaios],['WALLET-BOUND CLAIMABLE',p.claimableKaios],['STATUS',p.kaiosRewardStatus]])+(p.owner==='guest'?'<p>先玩也可以；連上錢包後，新取得的 KAIOS 才會綁定到該玩家的 claimable 紀錄。</p>':'<p>錢包已綁定。正式 KAIOS 發放合約／地址與 Human 轉帳授權完成前，ATM 只保管 claimable 記錄，不送鏈。</p>')+'</div>'}
  const x=walletExecutionView(),w=x.wallet,tag=isTestnet()?'<p class="muted">BSC TESTNET 97 · NO REAL VALUE · 僅合約狀態／已確認收據，瀏覽器報價不結算。<br>MODEL: '+escapeUI(x.pnlModel||'UNVERIFIED')+(x.pnlModel==='NOTIONAL_RETURN_V1'?'（舊部署比例模型；不是新 ΔIndex 模型）':'')+'</p>':previewExecution?'<p class="muted">後端模擬帳本。委託、部位和回執在服務端保存。</p>':'<p class="muted">SIMULATION WALLET · 本頁模擬記帳，非鏈上 KGEN / Brain 資產。</p>';
  if(id==='assets'){const p=playerStore.snapshot(),c=crossMarketSnapshot();return tag+'<div class="card"><b>KGEN 跨市場結算</b>'+walletMetrics(w)+receiptRows([['SETTLEMENT CURRENCY','KGEN'],['OPEN POSITIONS',c.openPositions],['REALIZED PNL',c.realizedPnl],['UNREALIZED PNL',c.unrealizedPnl]])+(isTestnet()?'<hr>TEST TOKEN · NO REAL VALUE<br>'+escapeUI(w?.testTokenBalance??'UNVERIFIED'):'<hr>ON-CHAIN KGEN · READ ONLY<br>'+escapeUI(S.walletKgen??'未連線或尚未驗證'))+'</div><div class="card"><b>KAIOS 掉寶／運鈔獎勵</b>'+receiptRows([['LOCAL REWARD',p.kaios],['WALLET-BOUND CLAIMABLE',p.claimableKaios],['STATUS',p.kaiosRewardStatus]])+'<p class="muted">未部署／未授權 KAIOS 發放交易前，只記錄 claimable，不自動轉帳。</p></div>'}
  if(id==='orders'){
    const draft=previewExecution?.pendingOrder();
    const recover=draft?'<div class="card" data-preview-order-recovery><b>原委託結果待核對</b>'+receiptRows([
      ['市場',draft.market],['方向／曲速／口數',draft.side+' / '+draft.c+'C / '+draft.lots],
      ['原觸發價',draft.triggerPrice??'送出時有效報價'],['停損／止盈',(draft.stopPrice??'未設')+' / '+(draft.takeProfitPrice??'未設')],
      ['原請求編號',draft.clientRequestId],
    ])+'<button type="button" class="btn" data-preview-recover>接續原委託</button><p>以同一編號核對。已建立的委託會回傳原結果，先前未建立的委託須通過最新報價檢查才會建立。</p></div>':'';
    return tag+recover+(x.orders.slice().reverse().map(o=>{
    const r=x.receipts.find(r=>r.orderId===o.orderId&&r.kind==='FILL');
    return '<div class="card"><b>'+o.orderId+' · '+(o.status==='PENDING'?'PENDING_TRIGGER':o.status)+'</b>'+receiptRows([['MARKET',o.market],['SOURCE AT CREATION',o.priceSource||(isTestnet()?'ON_CHAIN_ORACLE':'SIMULATION_OBSERVATION')],['EXECUTION SOURCE',r?.priceSource||o.executionPriceSource||x.observations[o.market]?.source||(isTestnet()?'ON_CHAIN_ORACLE':'SIMULATION_OBSERVATION')],['SIDE / C / LOTS',o.side+' / '+o.c+'C / '+o.lots],['CREATED AT',receiptTime(o.createdAt)],['TRIGGER',o.triggerPrice],...(r?[['FILLED AT',receiptTime(r.triggeredAt)],['OBSERVED / FILL',r.observedPrice+' / '+r.fillPrice],['POSITION ID',r.positionId],['RECEIPT ID',r.receiptId]]:[])])+(o.status==='PENDING'?'<p>WAITING FOR PRICE · 等待有效 Touch/Cross</p><button class="btn" data-sim-cancel="'+o.orderId+'">取消委託（'+executionLabel()+'）</button>':'')+'</div>';
  }).join('')||'<p>尚無委託</p>');}
  if(id==='positions'){const c=crossMarketSnapshot();return tag+'<div class="card"><b>跨市場 KGEN 組合</b>'+receiptRows([['BTC / KX',c.byAxis.KX.length],['ETH / KY',c.byAxis.KY.length],['BNB / KZ',c.byAxis.KZ.length],['LOCKED KGEN',c.lockedMargin],['UNREALIZED PNL',c.unrealizedPnl],['REALIZED PNL',c.realizedPnl]])+'</div>'+(x.positions.slice().reverse().map(p=>{
    const risk=isTestnet()?{liquidationMark:p.liquidationPrice,pnl:p.unrealizedPnl}:positionRisk(p),r=x.receipts.find(r=>r.positionId===p.positionId&&r.kind==='SETTLEMENT');
return '<div class="card"><b>'+p.positionId+' · '+(p.status==='OPEN'?'POSITION OPEN':p.status==='LIQUIDATED'?'斷頭 / LIQUIDATED':p.status)+'</b>'+receiptRows([['MARKET',p.market],['PRICE SOURCE',p.priceSource||(isTestnet()?'ON_CHAIN_ORACLE':'SIMULATION_OBSERVATION')],['SIDE / C / LOTS',p.side+' / '+p.c+'C / '+p.lots],['ENTRY / MARK',fmt(p.entry,6)+' / '+fmt(p.mark,6)],['LIQUIDATION',risk.liquidationMark==null?'UNAVAILABLE':fmt(Math.max(0,risk.liquidationMark),6)],[isTestnet()?'ΔINDEX':'USDT 價差',p.deltaIndex==null?'--':fmt(p.deltaIndex,8)],...(!isTestnet()&&p.pnlModel===LEGACY_SIMULATION_PNL_MODEL?[['PnL MODEL','舊部位 · 原結算規則']]:[]),['POSITION EQUITY',p.equity==null?'--':fmt(p.equity,6)],[isTestnet()?'ORACLE TIME':'OBSERVED AT (SIMULATION)',receiptTime(p.observedAt)],['POSITION OBSERVATION SEQUENCE',p.observationSequence??'--'],['MARGIN',fmt(p.margin,6)],['UNREALIZED PNL',p.status==='OPEN'&&risk.pnl==null?'UNAVAILABLE':fmt(p.status==='OPEN'?risk.pnl:0,6)],...(r?[['REALIZED PNL',fmt(r.realizedPnl,6)],['SETTLED AT',receiptTime(r.settledAt)],['RECEIPT ID',r.receiptId]]:[])])+(p.status==='OPEN'?'<button class="btn" data-sim-close="'+p.positionId+'">CLOSE · 平倉（'+executionLabel()+'）</button>':'')+'</div>';
  }).join('')||'<p>尚無部位</p>');}
  if(id==='history')return tag+(isTestnet()?'<p>CHAIN RECEIPTS · 重新載入後由合約／events／receipts 恢復，不使用模擬帳本。</p>':previewExecution?'<p>成交及結算回執由後端保存，使用同一瀏覽器重新開啟可讀回原結果。</p>':'<p>ORDER / SETTLEMENT RECEIPTS · 依地址保存於本機；reload 恢復。非鏈上收據，可被本機修改；清除網站資料會刪除此模擬紀錄。</p>')+(x.receipts.slice().reverse().map(r=>{
    if(isTestnet()&&['Approval','MarginDeposited','MarginWithdrawn','TEST_TOKEN_MINT','SettlementClaimRecorded','SettlementClaimPaid'].includes(r.kind))return '<details class="card" data-receipt="'+escapeUI(r.receiptId)+'"><summary>'+escapeUI(r.kind)+' · '+escapeUI(r.status)+'</summary>'+receiptRows([['TX HASH',r.txHash],['BLOCK',r.block],['TIME',receiptTime(r.timestamp)],['CONTRACT',r.contract],['METHOD',r.method],['AMOUNT',r.amount??'--'],['CLAIM PAID',r.paid??'--'],['CLAIM REMAINING',r.remaining??'--'],['TX STATUS',r.transactionStatus]])+'</details>';
    const order=x.orders.find(o=>o.orderId===r.orderId),fill=x.receipts.find(f=>f.positionId===r.positionId&&f.kind==='FILL');
    const rows=[...(isTestnet()?[['TX HASH',r.txHash],['BLOCK',r.block],['CONTRACT',r.contract],['METHOD',r.method],['TX STATUS',r.transactionStatus||r.status]]:[]),['ORDER ID',r.orderId],['POSITION ID',r.positionId],['MARKET',r.market],['PRICE SOURCE',r.priceSource||(isTestnet()?'ON_CHAIN_ORACLE':'SIMULATION_OBSERVATION')],['SIDE / C / LOTS',r.side+' / '+r.c+'C / '+r.lots],['CREATED AT',receiptTime(order?.createdAt)],['TRIGGERED AT',receiptTime(r.triggeredAt)],['TRIGGER / FILL',order?.triggerPrice+' / '+fill?.fillPrice],['PREVIOUS / OBSERVED',r.previousPrice+' / '+r.observedPrice]];
    if(!isTestnet()&&r.pnlModel)rows.push(['PnL MODEL',r.pnlModel],...(r.pnlModel===C_PNL_MODEL?[['成交樓層 · 1 K（USDT）',r.entryFloorUnit]]:[]));
    if(r.kind==='FILL')rows.push(['WALLET BEFORE',r.walletBefore],['MARGIN LOCKED',r.marginLocked],['WALLET AFTER',r.walletAfter]);
    else rows.push(['SETTLED AT',receiptTime(r.settledAt)],['ENTRY / LIQUIDATION',r.entryPrice+' / '+r.liquidationTrigger],['SETTLEMENT / EXIT',r.settlementPrice],['MARGIN BEFORE / AFTER',r.marginBefore+' / '+r.marginAfter],['RAW / REALIZED PNL',fmt(r.rawPnl,6)+' / '+fmt(r.realizedPnl,6)],['BAD DEBT / GAP LOSS',fmt(r.badDebt,6)]);
    return '<details class="card" data-receipt="'+r.receiptId+'"><summary>'+r.receiptId+' · '+r.status+' · '+r.axis+'</summary>'+receiptRows(rows)+'<details><summary>原始 '+executionLabel()+' 收據 JSON</summary><pre class="receiptRaw">'+escapeUI(JSON.stringify(r,null,2))+'</pre></details></details>';
  }).join('')||'<p>尚無成交／結算收據</p>');
  return null;
}
function bindSimulationSheet(){
  const recover=$('[data-preview-recover]');
  if(recover&&previewExecution)recover.onclick=async()=>{
    recover.disabled=true;
    const r=await executionAction(()=>previewExecution.retryPendingOrder());
    toast(r.ok?'原委託已核對｜'+r.order.orderId:r.reason);
    refreshSimulationSheet();
    recover.disabled=false;
  };
  $$('[data-sim-cancel]').forEach(b=>b.onclick=async()=>{const r=await executionAction(()=>execution.cancel(b.dataset.simCancel));toast(r.ok?executionLabel()+' 委託取消已確認':r.reason);refreshSimulationSheet()});
  $$('[data-sim-close]').forEach(b=>b.onclick=async()=>{const r=await executionAction(()=>execution.close(b.dataset.simClose));if(r.ok){if(r.receipt)recordSimulationEvents([r.receipt]);syncSimulationPositions();renderAxes()}else toast(r.reason);refreshSimulationSheet()});
}
function refreshSimulationSheet(){
  const id=$('#sheetBody')?.dataset.simOrgan;
  if(id&&$('#sheet').classList.contains('open')&&$('#sheetTitle').textContent===ORGANS.find(x=>x[0]===id)?.[2]){
    const body=$('#sheetBody'),html=simulationOrganHTML(id),scroll=$('#sheet').scrollTop;
    const references=[body.querySelector('[data-kgen-pool-reference]'),body.querySelector('[data-axis-reference-controls]'),body.querySelector('[data-k11520-materials]')].filter(Boolean);
    const focused=body.ownerDocument.activeElement,restoreFocus=references.some(node=>node.contains(focused));
    for(const node of references)node.remove();
    const restore=()=>{for(const node of references){if(node.matches('[data-k11520-materials]'))body.prepend(node);else body.appendChild(node)}if(restoreFocus)try{focused.focus({preventScroll:true})}catch{}$('#sheet').scrollTop=scroll};
    if(body.innerHTML===html){restore();return;}
    const open=[...body.querySelectorAll('[data-receipt][open]')].map(el=>el.dataset.receipt);
    body.innerHTML=html;for(const el of body.querySelectorAll('[data-receipt]'))el.open=open.includes(el.dataset.receipt);
    bindSimulationSheet();restore();
  }
}
globalThis.__K11520_SIMULATION_EXCHANGE__=Object.freeze({simulationOnly:true,snapshot:()=>simulationExecution.snapshot()});
globalThis.__K11520_EXECUTION__=Object.freeze({snapshot:()=>execution.snapshot()});
// This clock only ages quotes and repaints the confirmation. The backend owns lifecycle effects.
function tickSimulation(){
  if(execution.mode!=='SIMULATION'||playerLifeSwitching)return;
  renderAxes();
  if(pending)void paintOrderPreview({background:true});
}
setInterval(tickSimulation,1000);

function navigationConsoleHTML(){
  const target=globalThis.__K11520_XYZ_MAP_NAVIGATION__?.target||S.xyz;
  const strategy=navigationAutopilot.snapshot().config||{};
  const number=(id,label,value='',attrs='')=>`<label>${label}<input id="${id}" type="number" step="any" value="${Number.isFinite(value)?value:''}" ${attrs}></label>`;
  return `<div id="navigationConsole" class="navigationConsole">
    <section class="card"><h3>三市場 · XYZ 導航</h3>
      <label>交易市場<select id="navigationMarket">${Object.entries(S.axes).map(([id,a])=>`<option value="${id}" ${id===S.axis?'selected':''}>${a.market.replace('USDT',' / USDT')} · ${id}</option>`).join('')}</select></label>
      <p class="muted">市場選擇與走位平面分開。XYZ 是本地物理位置；K 線目標價用來試算多空損益，不會把報價當成移動距離。</p>
      <p id="navigationPlayerXYZ"></p><div class="navigationGrid three">
      ${number('navigationX','目的地 X（米）',target.x)}${number('navigationY','目的地 Y（米）',target.y,'min="0"')}${number('navigationZ','目的地 Z（米）',target.z)}</div>
      <p id="navigationRoutePreview" aria-live="polite"></p>
      <div class="navigationActions"><button class="btn" id="navigationGo">導航前往</button><button class="btn" id="navigationStop">停止導航</button></div>
      <p class="muted">目前可前往本地世界目標。空倉時步行；模擬委託成交後才依該部位 C 點火加速，改參數不會改變既有部位。路徑遇阻會停止或繞行；跨世界航路尚未開放，不會瞬移到 18911。</p>
    </section>
    <section class="card"><h3>多空 K 線目標 · 情境損益</h3>
      ${number('navigationTargetPrice','預計到達的 K 線價位（本地模擬）')}
      <p id="navigationScenario" aria-live="polite"></p>
      <p class="muted">有持倉時沿該部位的進場、C 與口數試算；空倉時使用目前控制設定。結果含虧損情境，預估價位和到達時間皆不保證。此模擬模型費用為 0。</p>
    </section>
    <section class="card"><details id="navigationAutopilotSettings"><summary>模擬自動駕駛 · 自動切換多空</summary>
      <p>設定訊號與風險上限後，會沿原模擬帳本建立委託；反手前先核實平倉。待成交不等於已成交。</p>
      <div class="navigationGrid">
      ${number('navigationLongAbove','做多訊號：價格 ≥',strategy.longAbove,'min="0"')}${number('navigationShortBelow','做空訊號：價格 ≤',strategy.shortBelow,'min="0"')}
      ${number('navigationAutoC','C 絕對值：0.001 / 0.01 / 0.1 / 1',strategy.cMagnitude,'min="0.001" max="1"')}${number('navigationAutoLots','每筆口數',strategy.lots??axis().lots,'min="1" max="100"')}
      ${number('navigationMaxLoss','本次淨虧損停止線（模擬 KGEN）',strategy.maxLossKgen,'min="0"')}${number('navigationMaxOrders','本次新委託數量上限',strategy.maxOrders,'min="1"')}
      </div>
      <label class="navigationCheck"><input id="navigationContinue" type="checkbox">到達目的地後，仍繼續模擬操盤</label>
      <label class="navigationCheck"><input id="navigationAutopilotAck" type="checkbox">我確認使用模擬帳本，允許依上述設定自動建立／平倉／反向委託；停止決策不會自動清倉。</label>
      <div class="navigationActions"><button class="btn" id="navigationAutoStart">啟動模擬自駕</button><button class="btn" id="navigationAutoStop">停止自駕</button></div>
      <p class="muted">切換玩家、錢包、市場或離開畫面會停止決策。已存在的委託與部位仍須在原委託／持倉頁處理。本次由玩家確認建立委託。後端會繼續判定已送出的委託。</p>
    </details><p id="navigationAutoStatus" aria-live="polite"></p>
      <div class="navigationActions"><button class="btn" id="navigationManageOrders">檢查委託</button><button class="btn" id="navigationManagePositions">檢查持倉</button></div>
    </section>
    <section class="card"><h3>點地圖選目標</h3><p class="mapHint">物理平面可切換 XZ／XY／YZ。點世界物件先看資料；空白處設定目標。雙指縮放。</p><div class="mapStage"><canvas id="fullMap" width="900" height="700"></canvas></div></section>
  </div>`;
}
function readNavigationTarget(){
  const target={};for(const a of ['x','y','z']){const raw=$('#navigation'+a.toUpperCase())?.value.trim();if(!raw)throw new Error('請輸入完整 XYZ 目的地');target[a]=Number(raw);if(!Number.isFinite(target[a]))throw new Error('目的地需要有效數字')}
  if(target.y<0)throw new Error('Y 不可低於地面');return target;
}
function navigationPreviewSnapshot(){
  let target;try{target=$('#navigationConsole')?readNavigationTarget():globalThis.__K11520_XYZ_MAP_NAVIGATION__?.target}catch{target=null}
  const route=buildLocalNavigationPreview({position:S.xyz,target,speedKPerSecond:localNavigationSpeed({navigating:true})});
  const raw=$('#navigationTargetPrice')?.value.trim(),targetPrice=raw?Number(raw):null;
  let scenario={status:'WAIT',reason:'請輸入 K 線目標價，並設定非零 V1 C。'};
  if(execution.mode!=='SIMULATION'||execution.readOnly)scenario={status:'UNAVAILABLE',reason:'情境試算與自動駕駛僅供本地模擬。'};
  else if(Number.isFinite(targetPrice)&&targetPrice>0){
    try{
      const existing=axis().pos,quote=executionQuote(axis().market),signed=globalThis.__K11520_SIGNED_C_IMMERSIVE__?.signedByAxis?.[S.axis];
      const c=existing?.c??normalizeSignedC(signed??signedCFromLegacyMagnitude(axis().c,axis().side));
      if(!resolveCMode(c).canTrade)throw new Error('請選擇可交易的 V1 C 檔位');
      const entry=existing?.entry??quote?.price,lots=existing?.lots??axis().lots;
      if(!Number.isFinite(entry)||entry<=0)throw new Error('模擬行情尚未就緒');
      const risk=positionRisk({entry,mark:targetPrice,lots,c,pnlModel:existing?.pnlModel});
      scenario={status:'ESTIMATE',market:axis().market,entry,targetPrice,c,lots,side:c<0?'SHORT':'LONG',...risk,feeKgen:0,simulationOnly:true,source:existing?'OPEN_POSITION':'CURRENT_CONTROL'};
    }catch{scenario={status:'WAIT',reason:'請確認模擬行情、口數與非零 V1 C。'}}
  }
  const nav=globalThis.__K11520_XYZ_MAP_NAVIGATION__;
  const navigation=nav?{active:nav.active,target:nav.target?{...nav.target}:null,source:nav.source,mode:nav.mode,motionStatus:nav.motionStatus,etaStatus:nav.etaStatus,etaSeconds:nav.etaSeconds}:null;
  return {playerXYZ:{...S.xyz},target,route,scenario,market:axis().market,axis:S.axis,physicalPlane:controlState()?.mode||'XZ',navigation,autopilot:navigationAutopilot.snapshot()};
}
function renderNavigationConsole(force=false){
  if(!$('#navigationConsole'))return;const now=performance.now();if(!force&&now-navConsoleLastPaint<200)return;navConsoleLastPaint=now;
  const liveTarget=globalThis.__K11520_XYZ_MAP_NAVIGATION__?.target,key=JSON.stringify(liveTarget||null);
  if(key!==navConsoleLastTargetKey){navConsoleLastTargetKey=key;if(liveTarget)for(const a of ['x','y','z'])$('#navigation'+a.toUpperCase()).value=String(liveTarget[a])}
  const view=navigationPreviewSnapshot(),nav=view.navigation;
  $('#navigationMarket').value=S.axis;
  $('#navigationPlayerXYZ').textContent='玩家物理位置 · '+['x','y','z'].map(a=>a.toUpperCase()+' '+formatGameDistanceK(S.xyz[a],{detail:true})).join(' · ');
  const sameTarget=nav?.target&&view.target&&['x','y','z'].every(a=>nav.target[a]===view.target[a]);
  const blocked=sameTarget&&nav.motionStatus==='BLOCKED';
  const following=nav?.active&&sameTarget;
  const seconds=blocked?null:following?nav.etaSeconds:view.route.etaSeconds,status=blocked?'BLOCKED':following?nav.etaStatus:view.route.status;
  $('#navigationRoutePreview').textContent=view.route.distance===null?'請設定有效目的地':`距離 ${formatGameDistanceK(view.route.distance,{detail:true})} · ${blocked?'受阻':following?'前往中':'規劃'} · ETA ${Number.isFinite(seconds)?fmt(seconds,1)+' 秒':status==='BLOCKED'?'路徑受阻':'等待有效移動'}${Number.isFinite(seconds)?'（估計）':''}`;
  const p=view.scenario;$('#navigationScenario').textContent=p.status==='ESTIMATE'?`${p.market} · ${p.side==='LONG'?'做多':'做空'} · ${p.lots}口 · ${p.c}C · ${fmt(p.entry,6)} → ${fmt(p.targetPrice,6)} · 預估淨損益 ${p.pnl>=0?'+':''}${fmt(p.pnl,6)} 模擬 KGEN${p.liquidated?' · 已達清算條件':''}`:p.reason;
  const auto=view.autopilot,waiting=auto.state==='DISARMED'||auto.state==='STOPPED';
  $('#navigationAutoStatus').textContent=`模擬自駕 ${auto.state} · 已建 ${auto.submittedOrders} 筆 · 已實現 ${fmt(auto.realizedPnl,6)} KGEN${auto.reason?' · '+auto.reason:''}${navAutoMessage?' · '+navAutoMessage:''}`;
  $('#navigationAutoStart').disabled=execution.mode!=='SIMULATION'||execution.readOnly||executionBusy||navAutoBusy||!waiting;
  $('#navigationAutoStop').disabled=waiting&&!navAutoBusy;
}
function bindNavigationConsole(){
  if(!$('#navigationConsole'))return;
  $('#navigationMarket').onchange=e=>{if(selectTradingMarket(e.target.value))navAutoMessage='已選 '+axis().market;renderNavigationConsole(true)};
  for(const input of $$('#navigationConsole input'))input.addEventListener('input',()=>renderNavigationConsole(true));
  $('#navigationGo').onclick=()=>{try{const target=readNavigationTarget();setWorldTarget3D(target,{mode:controlState()?.mode||'WORLD',source:'NAVIGATION_CONSOLE'});startWorldNavigation3D();renderNavigationConsole(true)}catch(error){toast(error.message)}};
  $('#navigationStop').onclick=()=>{stopWorldNavigation3D();renderNavigationConsole(true)};
  $('#navigationAutoStop').onclick=()=>{stopNavigationAutopilot('你已停止自駕');renderNavigationConsole(true)};
  $('#navigationManageOrders').onclick=()=>openOrgan('orders');$('#navigationManagePositions').onclick=()=>openOrgan('positions');
  $('#navigationAutoStart').onclick=()=>{
    if(!$('#navigationAutopilotAck').checked){toast('請先確認模擬自駕設定');return}
    if(execution.mode!=='SIMULATION'||execution.readOnly||executionBusy){toast('目前模式不能啟動模擬自駕');return}
    if(!selectTradingMarket($('#navigationMarket').value)){toast('請先選擇交易市場');return}
    const number=id=>{const raw=$(id).value.trim();return raw?Number(raw):NaN};
    const result=navigationAutopilot.arm({axis:S.axis,market:axis().market,cMagnitude:number('#navigationAutoC'),lots:number('#navigationAutoLots'),
      longAbove:number('#navigationLongAbove'),shortBelow:number('#navigationShortBelow'),maxLossKgen:number('#navigationMaxLoss'),maxOrders:number('#navigationMaxOrders')});
    if(!result.ok){toast('設定未通過 · '+result.reason);renderNavigationConsole(true);return}
    navContinueAfterArrival=$('#navigationContinue').checked;navAutoMessage='依明確設定執行本地模擬。';
    try{const target=readNavigationTarget();if(Math.hypot(...['x','y','z'].map(a=>target[a]-S.xyz[a]))>.38){setWorldTarget3D(target,{mode:controlState()?.mode||'WORLD',source:'NAVIGATION_CONSOLE'});startWorldNavigation3D()}}catch{}
    void stepNavigationAutopilot();renderNavigationConsole(true);
  };
  renderNavigationConsole(true);
}
async function stepNavigationAutopilot(){
  const state=navigationAutopilot.snapshot();if(navAutoBusy||executionBusy||state.state==='DISARMED'||state.state==='STOPPED')return;
  navAutoBusy=true;
  const owner=navigationContext().id;
  const before=new Set(simulationExecution.snapshot().receipts.map(r=>r.receiptId));
  try{
    const result=await navigationAutopilot.step();
    if(navigationContext().id!==owner||navigationContext().readOnly)return;
    const book=simulationExecution.snapshot();
    const receipts=book.receipts.filter(r=>!before.has(r.receiptId));if(receipts.length)recordSimulationEvents(receipts);
    if(result.submittedOrders>state.submittedOrders&&result.config?.axis===S.axis){
      const signed=(result.lastIssuedSide==='SHORT'?-1:1)*result.config.cMagnitude;
      globalThis.__K11520_SIGNED_C_IMMERSIVE__?.api?.applySignedValue?.(signed);
    }
    if(!result.ok)navAutoMessage='策略已停止，請檢查委託、持倉與原因後再決定是否重新啟動。';
    syncSimulationPositions();renderAxes();refreshSimulationSheet();
  }finally{navAutoBusy=false;renderNavigationConsole(true)}
}
globalThis.__K11520_NAVIGATION_CONSOLE__=Object.freeze({open:()=>openOrgan('worldmap'),snapshot:navigationPreviewSnapshot,selectMarket:selectTradingMarket});

function executionQuote(market){try{return execution.mode==='SIMULATION'?execution.quote(market):execution.snapshot().observations[market]}catch(error){return {price:null,error:/^[A-Z][A-Z0-9_]{0,95}$/.test(error?.message)?error.message:'INVALID_EXECUTION_QUOTE'}}}
function orderInput(){const optional=id=>$(id)?.value.trim()?Number($(id).value):null,q=executionQuote(pending.market);return {...pending,currentPrice:q?.price,priceSource:q?.source,triggerPrice:Number($('#simulationTriggerPrice').value),stopPrice:optional('#simulationStopPrice'),takeProfitPrice:optional('#simulationTakeProfitPrice')}}
async function paintOrderPreview({background=false}={}){
  if(!pending||executionBusy||(background&&previewRequests>0))return;
  const sequence=++previewSequence,adapter=execution,draft=pending,input=orderInput();
  if(!background){reviewedOrder=null;$('#confirmOrder').disabled=true}
  let p;previewRequests++;
  try{p=await adapter.preview(input)}finally{previewRequests--}
  const el=$('#simulationOrderPreview');
  if(draft!==pending||sequence!==previewSequence||adapter!==execution||!el)return;
  reviewedOrder=p.ok?{draft,adapter,input}:null;
  $('#confirmOrder').disabled=!reviewedOrder||executionBusy;
  if(!p.ok){el.textContent=pending.axis+' '+pending.market+' · '+(p.code==='ORACLE_STALE'?'等候有效報價 · ':'')+p.reason;return}
  const fixedFloor=p.pnlModel===C_PNL_MODEL,indexDelta=p.pnlModel==='INDEX_DELTA_C_LOTS_V1';
  const testnet=isTestnet(),currency=testnet?' tKGEN TEST':' KGEN';
  const rows=[
    ['AXIS',p.axis],['EXECUTION MODE',p.executionMode],['MARKET',p.market],['SIDE',p.side],
    ['C / LEVERAGE / LOTS',p.c+'C / '+p.leverage+'× / '+p.lots],
    ['PRICE SOURCE',p.priceSource||(testnet?'ON_CHAIN_ORACLE':'SIMULATION_OBSERVATION')],
    ['報價時間',receiptTime(p.priceObservedAt)],['CURRENT PRICE',p.currentPrice],['TRIGGER PRICE',p.triggerPrice],
    ['REQUIRED MARGIN',p.requiredMargin+currency],['PnL MODEL',p.pnlModel||'NOTIONAL_RETURN_V1'],
    [fixedFloor?'成交樓層每 1 K 變動':indexDelta?'每 1 index point 變動':'每 1% 變動（舊部署）',fmt(p.lots*p.leverage/(fixedFloor||indexDelta?1:100),6)+currency],
    ['AVAILABLE',fmt(p.available,6)+currency],['EST. LIQUIDATION',fmt(p.estimatedLiquidationPrice,6)]
  ];
  el.innerHTML=receiptRows(rows)+(testnet?'<small>TESTNET · NO REAL VALUE。風險與 liquidation threshold 來自鏈上設定。Oracle stale 時拒絕送出；不以 public browser quote 結算。</small>':'<small>後端模擬 · 使用通過驗證的公開報價。委託、成交及結算使用模擬 KGEN，關頁後由後端繼續處理。模擬 isolated model：本金 = 口數；維持保證金與手續費為 0。PnL =（USDT 價差 ÷ 成交樓層每 K 的 USDT）× 帶方向的 C × 口數。反向 '+fmt(1/p.leverage,6)+' K 本金歸零。強平預估以觸發價樓層試算，成交後使用實際成交價固定。跳價按實際觀測價結算。</small>');
}
function renderOrderDirection(){
  if(!pending)return;
  const side=pending.c<0?'SHORT':'LONG',label=side==='LONG'?'做多':'做空';
  const blocked=execution.readOnly||execution.exitOnly;
  for(const button of $$('#confirmBody [data-order-side]')){
    button.setAttribute('aria-pressed',String(button.dataset.orderSide===side));
    button.disabled=!!blocked;
  }
  $('#confirmOrder').textContent=blocked?'目前不可建立委託':isTestnet()?'以測試網錢包確認'+label:'確認'+label+'（模擬）';
}
function selectOrderDirection(side){
  if(!pending||executionBusy||execution.readOnly||execution.exitOnly)return;
  const c=Math.abs(pending.c)*(side==='SHORT'?-1:1);
  if(c===pending.c)return;
  pending={...pending,c};
  renderOrderDirection();
  return paintOrderPreview();
}
function openOrder(){
  if(executionBusy)return;
  if(previewExecution?.pendingOrder()){openOrgan('orders');return}
  syncTradeAxisFromPlane();const a=axis(),q=executionQuote(a.market),p=q?.price;pending=null;reviewedOrder=null;$('#confirmOrder').disabled=true;if(!p){$('#confirm').classList.remove('open');toast('等候有效報價'+(q?.error?' · '+q.error:''));return}
  let c;try{const signed=globalThis.__K11520_SIGNED_C_IMMERSIVE__?.signedByAxis?.[S.axis];c=signed===undefined?signedCFromLegacyMagnitude(a.c,a.side):normalizeSignedC(signed)}catch{toast('ORDER_REJECTED · C 必須非 0 且介於 -100 與 +100');return}
  let clientRequestId;
  if(previewExecution){
    try{clientRequestId=createK11520PreviewRequestId()}catch{toast('無法建立安全的模擬委託編號');return}
  }
  pending={axis:S.axis,market:a.market,lots:a.lots,c,clientRequestId};
  $('#confirmBody').innerHTML='<div class="grid2" role="group" aria-label="委託方向"><button class="btn" type="button" data-order-side="LONG">做多</button><button class="btn" type="button" data-order-side="SHORT">做空</button></div><div class="card" id="simulationOrderPreview" aria-live="polite"></div><div class="card"><label>TRIGGER · 觸發價格<input id="simulationTriggerPrice" type="number" min="0" step="any" value="'+p+'"></label><details><summary>選填停損 / 止盈</summary><label>停損價<input id="simulationStopPrice" type="number" min="0" step="any"></label><label>止盈價<input id="simulationTakeProfitPrice" type="number" min="0" step="any"></label></details></div><p class="bad">CONFIRM ORDER → PENDING_TRIGGER。PENDING 模擬委託；下一筆有效價格觸及／穿越才成交，不送鏈、不簽名。</p>';
  if(isTestnet()){$('#confirmBody details').hidden=true;$('#confirmBody .bad').textContent='BSC TESTNET 97 · NO REAL VALUE。CONFIRM ORDER → WALLET CONFIRM → TX → RECEIPT CONFIRMED；其後仍為 PENDING，只有 keeper 有效 observation 才能成交。'}
  for(const input of $$('#confirmBody input'))input.addEventListener('input',paintOrderPreview);
  for(const button of $$('#confirmBody [data-order-side]'))button.onclick=()=>selectOrderDirection(button.dataset.orderSide);
  renderOrderDirection();
  paintOrderPreview();$('#confirm').classList.add('open');if(journey.event('PREVIEW',{c})){emit11520WorldFeedback('QUEST_COMPLETE');try{playerLife.recordEvent({id:'quest:FIRST_JOURNEY',type:'QUEST_COMPLETE'})}catch(error){if(error.message!=='EVENT_REPLAY')toast(error.message)}toast('序章完成 · 可繼續探索；錢包稍後再連，不需確認下單')}
}
$('#cancelOrder').onclick=$('#confirmX').onclick=()=>{
  if(executionBusy)return;
  pending=null;reviewedOrder=null;$('#confirm').classList.remove('open')
};
$('#confirmOrder').onclick=async()=>{
  const review=reviewedOrder;
  if(!review||review.draft!==pending||review.adapter!==execution||executionBusy)return;
  const current=orderInput();
  if(['triggerPrice','stopPrice','takeProfitPrice'].some(key=>current[key]!==review.input[key])){
    return paintOrderPreview()
  }
  reviewedOrder=null;
  $('#confirmOrder').disabled=true;
  const r=await executionAction(()=>review.adapter.submit(review.input));
  if(review.draft!==pending||review.adapter!==execution)return;
  if(!r.ok){
    toast(r.code+' · '+r.reason);
    if(previewExecution?.pendingOrder()){
      pending=null;$('#confirm').classList.remove('open');openOrgan('orders');
    }else{void paintOrderPreview()}
    return;
  }
  productEvent('TRADE_OPEN');pending=null;$('#confirm').classList.remove('open');
  toast(executionLabel()+' '+(r.order?.orderId||r.orderId||'')+' PENDING_TRIGGER｜委託已建立');
  openOrgan('orders');renderAxes();hud()
};
async function closePos(){if(execution.readOnly){toast('M1_READ_ONLY · 部位 NOT_REQUESTED；退出請返回原錢包檢視');return}if(execution.mode==='BSC_TESTNET'&&isPrincipalExitOnlyView()){toast('舊部位資料尚未恢復，暫不提供平倉；可用本金可至錢包提款。');return}const p=axis().pos;if(!p){toast(`${S.axis} 空倉`);return}const r=await executionAction(()=>execution.close(p.positionId));if(!r.ok){toast(r.reason);return}if(r.receipt)recordSimulationEvents([r.receipt]);syncSimulationPositions();renderAxes();hud()}

const dock=$('#dock');$('#dockToggle').onclick=()=>dock.classList.toggle('open');$('#rail').innerHTML=RAIL_ORGANS.map(([id,ic,n])=>`<button data-organ="${id}" title="${n}"${id==='elevator'?' style="min-height:44px;min-width:44px;margin-inline:-4px" aria-label="宇宙電梯"':''}>${ic}</button>`).join('');$$('[data-organ]').forEach(b=>b.onclick=()=>openOrgan(b.dataset.organ));$('#sheetClose').onclick=()=>{kgenPoolReference.pause();$('#sheet').classList.remove('open');fullMapCanvas=null};
function openOrgan(id){if(id==='elevator'){$('#sheet').classList.remove('open');dock.classList.remove('open');kgenPoolReference.pause();void import('./plane-map-runtime.mjs').then(module=>module.openMembraneScene()).catch(error=>toast('宇宙電梯暫時無法開啟：'+String(error.message||error)));return}if(id!=='assets'&&id!=='market')kgenPoolReference.pause();if(id==='character'){playerLifeUI.open();return}$('#sheetTitle').textContent=ORGANS.find(x=>x[0]===id)?.[2]||id;const s=snapshot(ledger);let h='';const simulationHTML=simulationOrganHTML(id);$('#sheetBody').dataset.simOrgan=simulationHTML===null?'':id;if(simulationHTML!==null)h=simulationHTML;else if(id==='trade')h=`<div class="card"><h3>${S.axis} ${axis().market}</h3><button id="sideBtn" class="btn">方向：${axis().side}</button><p>口數 ${axis().lots}｜C ${axis().c}</p><p>本金 = 口數 × 1 KGEN</p></div>`;else if(id==='positions')h=['KX','KY','KZ'].map(a=>`<div class="card">${a}：${S.axes[a].pos?`${S.axes[a].pos.side} ${S.axes[a].pos.lots}口 ${S.axes[a].pos.c}C`:'空倉'}</div>`).join('');else if(id==='assets')h=`<div class="card">KGEN Local Free ${fmt(s.free,3)}<br>Locked ${fmt(s.lockedMargin,3)}<br>Verified Wallet ${S.walletKgen==null?'未連線':fmt(S.walletKgen,6)}</div>`;else if(id==='history')h=S.history.map(x=>`<div class="card">${x.time} · ${x.axis} · ${x.event}</div>`).join('')||'尚無歷史';else if(id==='character')h=`<div class="card">HP ${S.hp}/100<br>3D：${$('#charState').textContent}<br>控制座標：X ${formatGameDistanceK(S.intentXYZ.x)} / Y ${formatGameDistanceK(S.intentXYZ.y)} / Z ${formatGameDistanceK(S.intentXYZ.z)}<br>實體座標：X ${formatGameDistanceK(S.xyz.x)} / Y ${formatGameDistanceK(S.xyz.y)} / Z ${formatGameDistanceK(S.xyz.z)}</div>`;else if(id==='worldmap')h=navigationConsoleHTML();else if(id==='help')h='<div class="card"><h3>3D 控制說明</h3>按住遊戲空白處叫出移動盤，拖曳移動，放開即收起。輕點空白處依 XZ → XY → YZ 切換平面。點生命或物件查看，雙指縮放。由資訊設定選「顯示操作」可用固定圓盤和縱桿，並啟用空白處點選導航與單指拖曳鏡頭。圓盤控制所選兩軸；縱搖桿控制剩餘一軸：XZ+Y、XY+Z、YZ+X。XYZ 控制座標不設數值上限；地面或物件可擋住角色實體，但不會把控制座標重設。</div>';else h=`<div class="card">${ORGANS.find(x=>x[0]===id)?.[2]||id} 器官已啟用。</div>`;$('#sheetBody').innerHTML=h;bindSimulationSheet();$('#sheet').classList.add('open');dock.classList.remove('open');$('#sideBtn')?.addEventListener('click',()=>{setTradeSide(S.axis,axis().side==='多'?'空':'多');openOrgan('trade')});if(id==='worldmap'){fullMapCanvas=$('#fullMap');bindMap(fullMapCanvas);drawMap(fullMapCanvas);bindNavigationConsole()}mountKgenReference(id);mountMaterialPanel(id)}

const walletSession=getWalletSession11520();

// The existing wallet session owns account/provider lifetime. This card never
// creates a provider, wallet session, holding ledger or background RPC reader.
let materialConfigPromise=null,materialUiError='';
async function loadMaterialConfig(){
  if(!materialConfigPromise)materialConfigPromise=(async()=>{
    const response=await fetch(new URL('../assets/world-pack.json',import.meta.url),{cache:'no-store'});
    if(!response.ok)throw new Error('MATERIAL_CONFIG_UNAVAILABLE');
    const config=(await response.json()).membraneR0?.materialBalances;
    if(config?.chainId!==56||config.sourcePath!=='K線西遊記/temples/18911/contracts.json')throw new Error('MATERIAL_CONFIG_UNAVAILABLE');
    return config;
  })().catch(error=>{materialConfigPromise=null;throw error});
  return materialConfigPromise;
}
function renderMaterialPanel(){
  const panel=$('[data-k11520-materials]');if(!panel)return;
  const wallet=walletSession.snapshot(),view=wallet.materials,now=Date.now();
  const identity=!!wallet.account&&view?.account?.toLowerCase()===wallet.account.toLowerCase()&&view.chainId===56&&wallet.chainId===56;
  const fresh=identity&&Number.isSafeInteger(view?.expiresAt)&&now<=view.expiresAt;
  panel.dataset.materialStatus=!identity?'UNKNOWN':!fresh&&view?.status!=='READING'?'UNKNOWN':view?.status||'NOT_REQUESTED';
  panel.querySelector('[data-material-account]').textContent=wallet.account||'尚未使用原錢包連線';
  panel.querySelector('[data-material-chain]').textContent=wallet.chainId===56?'BNB Smart Chain · 56':wallet.chainId?`目前 Chain ${wallet.chainId}；需切回 BNB Smart Chain 56`:'網路尚未確認';
  const status=panel.querySelector('[data-material-status]');
  status.textContent=materialUiError||(!wallet.account?'請先使用原錢包連線，再按「讀取四物質存量」。':wallet.chainId!==56?'目前網路不符，四物質存量未知；此處不自動切鏈。':view?.status==='READING'?'正在唯讀核對同一區塊的路由與存量…':!view?'尚未讀取真鏈存量。':!fresh?'存量未知或已過期，請重新按讀取。':view.status==='VERIFIED_READ_ONLY'?'四物質存量唯讀完成。':view.status==='PARTIAL'?'部分存量尚未確認；未知項目不視為零。':'未能確認存量；請稍後重新讀取。');
  for(const symbol of ['KGEN','KAIOS','KUFO','KSHIP']){
    const row=panel.querySelector(`[data-material-symbol="${symbol}"]`),item=view?.items?.find(item=>item.symbol===symbol),known=fresh&&item?.status==='VERIFIED_READ_ONLY'&&typeof item.formatted==='string';
    row.dataset.materialValueStatus=known?'VERIFIED_READ_ONLY':'UNKNOWN';row.querySelector('output').textContent=known?item.formatted:'未知';
    row.querySelector('[data-material-source]').textContent=item?.address?`合約 ${item.address} · ${item.source==='PINNED_DEPENDENCY'?'既有登錄合約':item.source==='REGISTRY_ROUTED_GETTERS_MATCHED'?'現行登錄路由與關聯已核對':'來源待核對'}`:'合約來源尚未核對';
    row.querySelector('[data-material-reason]').textContent=known?'':item?.reason||view?.reason||'';
  }
  panel.querySelector('[data-material-block]').textContent=fresh&&view?.blockNumber?`區塊 ${view.blockNumber} · ${new Date(view.observedAt).toLocaleString('zh-TW')} · 唯讀結果`:'尚無有效同區塊快照';
}
function mountMaterialPanel(id){
  if(id!=='assets')return;const body=$('#sheetBody');if(!body)return;
  if(!body.querySelector('[data-k11520-materials]')){
    const panel=document.createElement('section');panel.className='card';panel.dataset.k11520Materials='';panel.style.cssText='max-width:100%;min-width:0;overflow-wrap:anywhere';
    panel.innerHTML='<h3>四物質 · 真鏈唯讀存量</h3><p data-material-account></p><p data-material-chain></p><button type="button" class="btn" id="readMaterialBalances" style="min-height:44px;width:100%">讀取四物質存量（唯讀）</button><p data-material-status role="status" aria-live="polite"></p>'+['KGEN','KAIOS','KUFO','KSHIP'].map(symbol=>'<div data-material-symbol="'+symbol+'" style="margin:10px 0;border-top:1px solid #35556d;padding-top:7px"><b>'+symbol+'</b>：<output>未知</output><small data-material-source style="display:block;overflow-wrap:anywhere"></small><small data-material-reason style="display:block"></small></div>').join('')+'<p data-material-block class="muted"></p><p class="muted">上方只讀取目前錢包的 ERC20 存量；依該錢包網路回報的區塊，未經其他節點交叉核對。下方本機 KAIOS 掉寶、待發放與模擬帳本另計，不是真鏈餘額。普通 KSHIP 存量尚未分類為 KSHIP− 燃料。</p><button type="button" class="btn" id="cockpitElevator" style="min-height:44px;width:100%">宇宙電梯 · 開啟年代導航</button><p class="muted">真 KSHIP 費收費對象：聚寶盆引擎（接線核對中）。收費方法與負通道存量尚未設定，現在不會送出付款。</p>';
    body.prepend(panel);
    panel.querySelector('#cockpitElevator').onclick=()=>openOrgan('elevator');
    panel.querySelector('#readMaterialBalances').onclick=async()=>{
      const button=panel.querySelector('#readMaterialBalances');button.disabled=true;materialUiError='';
      try{
        const wallet=walletSession.snapshot();
        if(!wallet.account){$('#walletPanel')?.classList.remove('collapsed');renderMaterialPanel();return}
        if(wallet.chainId!==56){renderMaterialPanel();return}
        const config=await loadMaterialConfig();
        await walletSession.readMaterials({config,ethers:await testnetLibrary()});
      }catch(error){materialUiError='唯讀存量無法完成：'+String(error.message||error);}
      finally{button.disabled=false;renderMaterialPanel()}
    };
  }
  renderMaterialPanel();
}
// Expiry updates presentation only; it never reads a provider in the background.
setInterval(()=>{if($('#sheet')?.classList.contains('open'))renderMaterialPanel()},1000);

if(serverPreviewType){
  for(const id of ['walletPanel','walletToggle']){
    const control=$('#'+id);
    control.inert=true;
    // The legacy mobile skin can override display when pinning the wallet.
    control.style.setProperty('visibility','hidden','important');
  }
  for(const id of ['walletToggle','walletConnect','walletRefresh','executionMode','walletM1ReadOnly']){
    $('#'+id).disabled=true;
  }
}
let deploymentManifest=null,readOnlyDeployment=null,legacyExecution=null,readOnlyExecution=null,returnExecution=null,testnetGate='CHECKING_DEPLOYMENT',chainRefreshBusy=false;
const executionPreferenceKey='k11520.execution-mode';
const readOnlyViewPreferenceKey='k11520.wallet-readonly-view';
function readOnlyViewRequested(){try{return sessionStorage.getItem(readOnlyViewPreferenceKey)==='wallet1c'}catch{return false}}
async function loadTestnetManifest(){
  if(previewExecution){testnetGate='後端模擬試跑';renderWallet();return}
  try{
    const response=await fetch(new URL('../../../../docs/K11520_BSC_TESTNET_DEPLOYMENT_MANIFEST.json',import.meta.url),{cache:'no-store'});
    if(!response.ok)throw new Error('DEPLOYMENT_MANIFEST_UNAVAILABLE');
    const manifest=await response.json();
    if(manifest.status!=='DEPLOYED_CONFIG_VERIFIED'||manifest.chainId!==97||manifest.testOnly!==true)throw new Error('TESTNET_NOT_DEPLOYED_CONFIG_VERIFIED');
    deploymentManifest=manifest;testnetGate='TESTNET_AVAILABLE';
    const candidate=manifest.readOnlyCandidates?.wallet1c;
    if(candidate?.viewCapability==='READ_ONLY_M1'&&candidate.status==='DEPLOYED_CONFIG_VERIFIED'&&candidate.chainId===97&&candidate.testOnly===true&&candidate.cMin===0.001&&candidate.cMax===1)readOnlyDeployment=candidate;
  }catch{testnetGate='TESTNET_NOT_DEPLOYED_CONFIG_VERIFIED'}
  renderWallet();
  try{
    const legacySelected=deploymentManifest&&sessionStorage.getItem(executionPreferenceKey)==='BSC_TESTNET';
    if(readOnlyDeployment&&readOnlyViewRequested()){await selectReadOnlyWalletView();if(legacySelected)returnExecution='LEGACY'}
    else if(legacySelected)await selectExecutionMode();
  }catch{}
}
async function testnetLibrary(){
  // Reuse the repository's pinned ethers library; no remote executable dependency.
  if(!globalThis.ethers){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('../../../assets/ethers-5.7.2.umd.min.js',import.meta.url).href;script.onload=resolve;script.onerror=()=>reject(new Error('EVM_LIBRARY_UNAVAILABLE'));document.head.append(script)})}
  const e=globalThis.ethers,u=e.utils||e;
  return {Interface:u.Interface,keccak256:u.keccak256,id:u.id,toUtf8Bytes:u.toUtf8Bytes,parseUnits:(...args)=>BigInt(u.parseUnits(...args).toString()),formatUnits:u.formatUnits};
}
async function selectExecutionMode(){
  if(executionBusy||previewExecution)return;
  stopNavigationAutopilot('切換執行模式');
  pending=null;++previewSequence;$('#confirm').classList.remove('open');
  if(execution.readOnly){await selectReadOnlyWalletView();return}
  if(isTestnet()){execution.setDisplayActive?.(false);execution=simulationExecution;try{sessionStorage.removeItem(executionPreferenceKey)}catch{}syncSimulationPositions();renderWallet();return}
  if(!deploymentManifest){toast(testnetGate);return}
  const r=await executionAction(async()=>{
    const candidate=legacyExecution||createExecutionAdapter({ledger,deployment:{...deploymentManifest,mode:'BSC_TESTNET'},wallet:walletSession,ethereum:globalThis.ethereum,ethers:await testnetLibrary(),exitOnly:true});
    if(!candidate.enabled)return {ok:false,reason:'TESTNET_ADAPTER_BLOCKED'};
    legacyExecution=candidate;candidate.setDisplayActive?.(true);
    execution=candidate;
    try{sessionStorage.setItem(executionPreferenceKey,'BSC_TESTNET')}catch{}
    await walletSession.refresh();
    // Selection performs reads only. Connect, chain switch, approve, deposit and order remain separate user actions.
    return await candidate.refresh();
  });
  if(!r.ok)toast(r.reason);renderWallet();
}
async function selectReadOnlyWalletView(){
  if(executionBusy||previewExecution)return;
  stopNavigationAutopilot('切換唯讀檢視');
  pending=null;++previewSequence;$('#confirm').classList.remove('open');
  if(execution.readOnly){
    execution.setDisplayActive?.(false);
    const restoreLegacy=returnExecution==='LEGACY';
    execution=restoreLegacy?simulationExecution:(returnExecution||simulationExecution);returnExecution=null;execution.setDisplayActive?.(true);
    try{sessionStorage.removeItem(readOnlyViewPreferenceKey)}catch{}
    if(restoreLegacy)await selectExecutionMode();else{await walletSession.refresh();await refreshTestnet()}
    syncSimulationPositions();renderWallet();renderAxes();return;
  }
  if(!readOnlyDeployment){toast('M1_READ_ONLY_DEPLOYMENT_UNAVAILABLE');return}
  const previous=execution;
  const result=await executionAction(async()=>{
    const candidate=readOnlyExecution||createExecutionAdapter({deployment:readOnlyDeployment,ethereum:globalThis.ethereum,ethers:await testnetLibrary(),readOnly:true});
    if(!candidate.enabled)return {ok:false,reason:'M1_READ_ONLY_DEPLOYMENT_UNAVAILABLE'};
    previous.setDisplayActive?.(false);candidate.setDisplayActive?.(true);
    readOnlyExecution=candidate;returnExecution=previous;execution=candidate;
    try{sessionStorage.setItem(readOnlyViewPreferenceKey,'wallet1c')}catch{}
    await walletSession.refresh();return candidate.recover();
  });
  if(!result.ok)toast(result.reason);renderWallet();
}
async function refreshTestnet(){if(!isTestnet()||executionBusy||chainRefreshBusy)return;chainRefreshBusy=true;try{await execution.refresh();syncSimulationPositions();renderWallet();if(pending)void paintOrderPreview({background:true})}finally{chainRefreshBusy=false}}
const retained=readPublicWalletIdentity();
if(retained){const el=document.createElement('p');el.id='walletRetained';el.textContent='已保留公開錢包紀錄；目前未連接錢包。';$('#walletMsg').after(el)}
function walletExecutionView(value){
  const chain=execution.snapshot();
  if(!isTestnet())return chain;
  const wallet=value||walletSession.snapshot();
  if(wallet.chainId===97&&wallet.account&&chain.account?.toLowerCase()===wallet.account.toLowerCase())return chain;
  // Never paint Wallet A's recovered assets beside Wallet B's new identity,
  // or retain chain97 balances while the injected wallet changes networks.
  const tx=chain.transaction,ownedReceipt=isPrincipalExitOnlyView(chain)&&wallet.chainId===97&&wallet.account&&tx?.status==='RECEIPT_CONFIRMED'&&tx.method==='withdrawMargin'&&tx.chainId===97&&tx.deploymentContext===chain.deploymentContext&&tx.account?.toLowerCase()===wallet.account.toLowerCase();
  return {...chain,status:ownedReceipt?chain.status:'RECONNECT_REQUIRED',wallet:null,capital:null,claims:[],orders:[],positions:[],receipts:[],observations:{},transaction:ownedReceipt?tx:null};
}
function renderWallet(value=walletSession.snapshot()){
  if(lanPreview)return;
  S.walletKgen=value.kgen;
  $('#wAddr').textContent=value.account||'DISCONNECTED';
  const retainedHint=$('#walletRetained');if(retainedHint)retainedHint.hidden=!!value.account;
  $('#wChain').textContent=value.chainId==null?'--':(value.chainId===97?'BSC TESTNET':value.network)+' · '+value.chainId;
  $('#wBnb').textContent=value.bnb??'--';$('#wKgen').textContent=value.kgen??'--';
  const chain=walletExecutionView(value);
  $('#wBnb').previousElementSibling.textContent=isTestnet()?'TEST BNB · GAS ONLY':'BNB';
  if(isTestnet())$('#wBnb').textContent=chain.wallet?.testBnbBalance??'UNVERIFIED';
  $('#wKgen').previousElementSibling.textContent=isTestnet()?'TEST TOKEN · NO REAL VALUE':'ON-CHAIN KGEN · READ ONLY';
  if(isTestnet())$('#wKgen').textContent=chain.wallet?.testTokenBalance??'UNVERIFIED';
  $('#walletMsg').textContent=isTestnet()?executionLabel()+' · '+chain.status+(value.chainId!=null&&value.chainId!==97?' · WRONG NETWORK — switch to 97':''):(value.status+(value.error?' · '+value.error:'')+'｜ON-CHAIN BALANCE · READ ONLY。交易與結算維持 SIMULATION。');
  const help=$('#walletProviderHelp');help.hidden=value.status!=='NO_WALLET';
  const busy=executionBusy||['CONNECTING','READING'].includes(value.status);
  $('#walletConnect').disabled=busy;$('#walletRefresh').disabled=busy;
  $('#walletConnect').textContent=value.account?'重新連線':'Connect Wallet';
  $('#executionMode').hidden=execution.readOnly===true;
  $('#executionMode').disabled=busy||(!isTestnet()&&!deploymentManifest);$('#executionMode').textContent=isTestnet()?'返回 SIMULATION':'切換 BSC TESTNET 97';
  $('#walletM1ReadOnly').disabled=busy||!!previewExecution||!readOnlyDeployment;
  $('#walletM1ReadOnly').textContent=execution.readOnly?'返回原錢包檢視':'1C TESTNET · 唯讀 M1';
  if(previewExecution)$('#executionMode').disabled=true;
  $('#executionMode').textContent=execution.readOnly?'返回原錢包檢視':isTestnet()?'返回 SIMULATION':'舊 TESTNET · 僅退出';
  $('#testnetGate').textContent=execution.readOnly?'M1 唯讀 · 1C 測試部署；Approve / 入金 / 交易 / 提款尚未開放。原本金請返回舊 TESTNET 退出。':isPrincipalExitOnlyView(chain)?principalExitNotice(chain):isTestnet()?'LEGACY EXIT-ONLY · 保留平倉 / Claim / Available 提款；禁止新增風險。':testnetGate;
  $('#testnetActions').hidden=!isTestnet();
  $('#testnetFinancialControls').hidden=execution.readOnly===true;
  for(const b of $$('#testnetActions button'))b.disabled=busy;
  $('#testnetSwitch').disabled=busy||value.chainId===97;
  const amount=Number($('#testnetAmount').value),w=chain.wallet,valid=Number.isFinite(amount)&&amount>0;
  let enough=false;try{enough=!!w&&BigInt(w.allowanceWei)>=BigInt(Math.ceil(amount*1e6))*10n**12n}catch{}
  $('#testnetAllowance').textContent=!w?'ALLOWANCE · UNVERIFIED':w.allowanceUnlimited?'ALLOWANCE · 永久授權已確認':`ALLOWANCE · ${fmt(w.allowance,6)} tKGEN`;
  $('#testnetApprove').disabled=busy||!w||(!$('#testnetUnlimited').checked&&!valid)||enough;
  $('#testnetApprove').textContent=enough?'授權足夠 · 無需重複 Approve':$('#testnetUnlimited').checked?'Approve 永久額度（需錢包確認）':'Approve 本次額度（需錢包確認）';
  $('#testnetDeposit').disabled=busy||!w||!valid||!enough||amount>w.testTokenBalance;
  $('#testnetWithdraw').disabled=busy||!w||!valid||amount>w.withdrawable;
  $('#testnetFaucet').disabled=true;$('#testnetApprove').disabled=true;$('#testnetDeposit').disabled=true;
  if(execution.readOnly||(isPrincipalExitOnlyView(chain)&&!isPrincipalBalanceVerified(chain)))$('#testnetWithdraw').disabled=true;
  $('#testnetClaims').innerHTML=(chain.claims||[]).filter(c=>c.remaining>0).map(c=>`<button class="btn" data-claim="${escapeUI(c.key)}">清償 Claim #${escapeUI(c.positionId)} · ${fmt(c.remaining,6)}</button>`).join('');
  for(const b of $$('#testnetClaims button')){b.disabled=busy||execution.readOnly;b.onclick=async()=>{const r=await executionAction(()=>execution.claim(b.dataset.claim));toast(r.ok?'CLAIM PAID → BRAIN AVAILABLE · RECEIPT CONFIRMED':r.reason)}}
const summary=$('#walletSimulation');if(summary)summary.innerHTML='<b>'+executionLabel()+(isTestnet()?' · BRAIN ACCOUNT':' WALLET')+'</b>'+walletMetrics(chain.wallet)+(chain.capital?'<details><summary>Exchange Capital（非玩家本金）</summary>'+receiptRows([['FREE SETTLEMENT CAPITAL',fmt(chain.capital.settlementCapital,6)],['RESERVED LIABILITY',fmt(chain.capital.reservedSettlementLiability,6)],['ADMISSION CAPACITY',fmt(chain.capital.availableRiskCapacity,6)]])+'</details>':'')+(isTestnet()?receiptRows([['TEST TOKEN BALANCE',chain.wallet?.testTokenBalance??'UNVERIFIED'],['TX STATUS',chain.transaction?.status||chain.status],['TX HASH',chain.transaction?.txHash||'--']]):'');
  if($('#sheetBody')?.dataset.simOrgan==='assets')refreshSimulationSheet();
}
if(!serverPreviewType)walletSession.subscribe(value=>{
  const nextAutoWallet=String(value.account||'GUEST');if(navAutoWalletKey!==null&&nextAutoWallet!==navAutoWalletKey){stopNavigationAutopilot('切換錢包');stopWorldNavigation3D(null,{clearTarget:true});localMotionClock=null}navAutoWalletKey=nextAutoWallet;
  if(!execution.readOnly&&!readOnlyViewRequested()&&(value.account||['DISCONNECTED','NO_WALLET'].includes(value.status))){
    if(playerStore.activate(value.account)){
      pending=null;$('#confirm').classList.remove('open');S.history=[];S.kaios=playerStore.snapshot().kaios;
      syncSimulationPositions();renderAxes();refreshSimulationSheet();if(!isTestnet())void quotes();
    }
  }
  renderWallet(value);renderMaterialPanel();if(isTestnet()){syncSimulationPositions();refreshSimulationSheet();void refreshTestnet()}
});
if(!serverPreviewType){
  bindTradingReceiptLookup({session:walletSession,kind:$('#k11520ReceiptKind'),hashLabel:$('#k11520ReceiptHashLabel'),input:$('#k11520WithdrawalHash'),button:$('#k11520ReadWithdrawal'),status:$('#k11520WithdrawalStatus')});
  renderWallet();void walletSession.refresh();void loadTestnetManifest();
  $('#walletM1ReadOnly').onclick=selectReadOnlyWalletView;
  $('#walletConnect').onclick=()=>{$('#walletPanel').classList.remove('collapsed');return walletSession.connect()};
  $('#walletRefresh').onclick=async()=>{await walletSession.refresh();await refreshTestnet()};
  $('#executionMode').onclick=selectExecutionMode;
  $('#testnetSwitch').onclick=async()=>{const r=await executionAction(()=>execution.switchChain());if(!r.ok)toast(r.reason);await walletSession.refresh()};
  $('#testnetFaucet').onclick=async()=>{const r=await executionAction(()=>execution.faucet());toast(r.ok?'TEST ONLY FAUCET RECEIPT CONFIRMED':r.reason)};
  for(const method of ['approve','deposit','withdraw'])$('#testnet'+method[0].toUpperCase()+method.slice(1)).onclick=async()=>{const amount=$('#testnetAmount').value;const r=await executionAction(()=>execution[method](amount,{unlimited:$('#testnetUnlimited').checked}));toast(r.ok?'TESTNET '+method.toUpperCase()+' RECEIPT CONFIRMED':r.reason)};
  $('#testnetAmount').oninput=()=>renderWallet();$('#testnetUnlimited').onchange=()=>renderWallet();
  for(const b of $$('[data-deposit-preset]'))b.onclick=()=>{$('#testnetAmount').value=b.dataset.depositPreset;renderWallet()};
  $('#walletToggle').onclick=()=>{$('#walletPanel').classList.toggle('collapsed');renderWallet()};
  setInterval(()=>{if(!$('#walletPanel').classList.contains('collapsed'))renderWallet()},1000);
  setInterval(()=>void refreshTestnet(),5000);
}

const scene=new THREE.Scene();scene.background=new THREE.Color(0x08110d);scene.fog=new THREE.FogExp2(0x08110d,.025);const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,500),renderer=new THREE.WebGLRenderer({canvas:$('#three'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));scene.add(new THREE.HemisphereLight(0xddeeff,0x223311,2.5));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(5,12,6);scene.add(sun);const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({color:0x294f2d}));ground.rotation.x=-Math.PI/2;ground.userData.isGround=true;scene.add(ground);
for(let i=0;i<28;i++){const x=Math.sin(i*17.31)*22,z=Math.cos(i*9.71)*22;if(Math.abs(x)<4&&z>-10&&z<12)continue;const g=new THREE.Group(),tr=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,1.2,8),new THREE.MeshStandardMaterial({color:0x5c3920})),leaf=new THREE.Mesh(new THREE.ConeGeometry(.55,1.4,8),new THREE.MeshStandardMaterial({color:0x1e6b32}));tr.position.y=.6;leaf.position.y=1.7;g.add(tr,leaf);g.position.set(x,0,z);scene.add(g)}
for(const o of WORLD_OBJECTS){let mesh;if(o.kind==='ATM'){mesh=new THREE.Mesh(new THREE.SphereGeometry(.85,20,12),new THREE.MeshStandardMaterial({color:0x8fb9cf,metalness:.65,roughness:.3}));mesh.scale.y=.42;mesh.position.set(o.x,1.1,o.z)}else{mesh=new THREE.Mesh(new THREE.BoxGeometry(o.halfX*1.4,2.4,o.halfZ*1.4),new THREE.MeshStandardMaterial({color:o.kind==='SHOP'?0x806236:0x76563f}));mesh.position.set(o.x,1.2,o.z)}mesh.userData={worldObjectId:o.id,lifeId:o.lifeId};scene.add(mesh)}
const avatar=new THREE.Group();avatar.userData.isPlayer=true;scene.add(avatar);combatFx=create11520CombatFx(THREE,{scene,camera,avatar});let mixer=null,actions={},current='',fallbackBody=null;const fallback=()=>{if(mixer||fallbackBody)return;const b=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.78,4,8),new THREE.MeshStandardMaterial({color:0x2f4050}));b.position.y=.72;avatar.add(b);fallbackBody=b;$('#charState').textContent='PRIMITIVE FALLBACK'};function pick(rx){return Object.keys(actions).find(n=>rx.test(n))}function play(kind){if(!mixer)return;const n=kind==='walk'?pick(/walk|run/i):kind==='attack'?pick(/attack|slash|sword/i):pick(/idle/i);if(!n||n===current)return;actions[current]?.fadeOut(.12);actions[n].reset().fadeIn(.12).play();current=n}function playAttack(){play('attack');setTimeout(()=>play('idle'),400)}const avatarDeadline=setTimeout(fallback,12000);new GLTFLoader().load('https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/main/addons/kaykit_character_pack_adventures/Characters/gltf/Knight.glb',g=>{clearTimeout(avatarDeadline);if(fallbackBody){avatar.remove(fallbackBody);fallbackBody.geometry.dispose();fallbackBody.material.dispose();fallbackBody=null}g.scene.scale.setScalar(.50);avatar.add(g.scene);mixer=new THREE.AnimationMixer(g.scene);g.animations.forEach(c=>actions[c.name]=mixer.clipAction(c));$('#charState').textContent='Knight 3D READY';play('idle')},undefined,()=>{clearTimeout(avatarDeadline);fallback()});
// Private local home projection is not a canonical Life/source slot or NFT.
const playerHome=new THREE.Group();scene.add(playerHome);let homeProjection='';
const appearanceRing=new THREE.Mesh(new THREE.TorusGeometry(.48,.045,6,24),new THREE.MeshBasicMaterial({color:0xf5ca68}));appearanceRing.rotation.x=Math.PI/2;appearanceRing.position.y=.06;scene.add(appearanceRing);
function syncPlayerHome(){const p=playerLife.activePlayer(),h=playerLife.loadHomePlot(),key=JSON.stringify(h);appearanceRing.material.color.set({WUKONG:0xf5ca68,EXPLORER:0x67e3ad,STARGAZER:0xbe94ff}[p.characterAppearance]||0xf5ca68);if(key===homeProjection)return;homeProjection=key;for(const mesh of [...playerHome.children]){playerHome.remove(mesh);mesh.geometry?.dispose();mesh.material?.dispose()}playerHome.position.set(h.xyz.x,h.xyz.y,h.xyz.z);playerHome.userData.playerHome=true;
  const plot=new THREE.Mesh(new THREE.RingGeometry(1.7,1.9,32),new THREE.MeshBasicMaterial({color:0x69e5bc,side:THREE.DoubleSide}));plot.rotation.x=-Math.PI/2;plot.position.y=.04;playerHome.add(plot);
  const marker=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshStandardMaterial({color:0x69e5bc,emissive:0x134c39}));marker.position.set(0,2.6,0);playerHome.add(marker);
  if(h.houseLevel>0){const wall=new THREE.Mesh(new THREE.BoxGeometry(2,1.6,1.7),new THREE.MeshStandardMaterial({color:h.houseLevel>1?0xd7c79c:0x9b6d38}));wall.position.y=.8;const roof=new THREE.Mesh(new THREE.ConeGeometry(1.65,.9,4),new THREE.MeshStandardMaterial({color:0xb79b46}));roof.rotation.y=Math.PI/4;roof.position.y=2.05;const door=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.05),new THREE.MeshStandardMaterial({color:0x392614,side:THREE.DoubleSide}));door.position.set(0,.525,-.856);playerHome.add(wall,roof,door)}
  playerHome.traverse(n=>{n.userData.playerHome=true});
}
const playerLifeUI=installPlayerLifeUI({store:playerLife,getXYZ:()=>({...S.xyz}),saveSession:()=>persistPlayerSession(true),onChange:()=>{if(!playerLifeSwitching){syncPlayerHome();syncWorldFeedback()}},beforePlayerChange:()=>{stopNavigationAutopilot('切換玩家');stopWorldNavigation3D(null,{clearTarget:true});localMotionClock=null;playerLifeSwitching=true;explorationMeters=0},startEncounter:startJourneyEncounter,claimDaily:claimDailyJourney,toast,wallet:walletSession,navigate:xyz=>{if(!xyz)return;cancelNavigation('前往起家地');playerHomeFraming=true;S.navTarget=null;setWorldTarget3D({x:xyz.x,y:xyz.y,z:xyz.z-2.2},{mode:'WORLD',source:'PLAYER_HOME'});startWorldNavigation3D()}});
syncPlayerHome();
const lifeVisuals=new Map(),lifeVisualPending=new Set();async function ensureLifeVisual(m){if(m.state==='DEAD'||!(m.name||m.baseName))return null;const key=`${m.lifeId||m.id}|${m.species}`;const current=lifeVisuals.get(m.id);if(current?.key===key)return current.root;if(current){scene.remove(current.root);lifeVisuals.delete(m.id)}if(lifeVisualPending.has(m.id))return null;lifeVisualPending.add(m.id);try{const v=await createLifeVisual(THREE,{species:m.species,name:m.baseName||m.name,scale:.75});v.root.userData.worldMonsterId=m.id;v.root.userData.lifeId=m.lifeId||null;v.root.traverse?.(n=>{n.userData.worldMonsterId=m.id;n.userData.lifeId=m.lifeId||null});scene.add(v.root);lifeVisuals.set(m.id,{key,root:v.root,mode:v.mode});return v.root}finally{lifeVisualPending.delete(m.id)}}
function syncLifeVisuals(){restoreOcclusionMaterials();renderCombatTarget();for(const m of [...world.monsters,...(world.ambientLife||[])]){const rec=lifeVisuals.get(m.id);if(m.state==='DEAD'||!(m.name||m.baseName)){if(rec)rec.root.visible=false;continue}if(!rec){void ensureLifeVisual(m);continue}const key=`${m.lifeId||m.id}|${m.species}`;if(rec.key!==key){void ensureLifeVisual(m);continue}syncLifeVisual(rec.root,m);if(m.simulationCombat)syncPhaseBody(rec.root,m)}}
function syncPhaseBody(root,m){
  if(!root.userData.phaseMarkers){
    const markers={};const offsets=[[-.8,1.2,0],[.8,1.2,0],[-.55,1.75,0],[.55,1.75,0],[-.55,.65,0],[.55,.65,0]];
    KSPACE_PHASES.forEach((id,i)=>{
      const color=[0x65dcff,0x65dcff,0xffd577,0xffd577,0xba93ff,0xba93ff][i];
      const orb=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.3}));orb.position.set(...offsets[i]);root.add(orb);
      const canvas=document.createElement('canvas');canvas.width=160;canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#071018';ctx.fillRect(0,0,160,64);ctx.font='bold 38px sans-serif';ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.fillText(id,80,46);
      const label=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:true}));label.position.copy(orb.position);label.position.y+=.25;label.scale.set(.7,.28,1);root.add(label);markers[id]={orb,label};
    });root.userData.phaseMarkers=markers;
  }
  const selected=combatSnapshot()?.selection?.body;
  for(const [id,{orb,label}] of Object.entries(root.userData.phaseMarkers)){
    // The canonical world canvas is mirrored on X; undo that for readable text only.
    const mirrored=renderer.domElement.dataset.xVisualMirror==='1';label.material.map.repeat.x=mirrored?-1:1;label.material.map.offset.x=mirrored?1:0;
    const live=m.bodies[id].hp>0;orb.visible=live;label.material.opacity=live?1:.25;
    orb.scale.setScalar(id===selected?1.35:1);orb.material.emissiveIntensity=id===selected?1:id===m.exposed?.65:.12;
  }
}

function lifeCanvasHitPoints(lifeId){
  const monster=world.monsters.find(m=>String(m.lifeId||'')===String(lifeId||'')),visual=monster&&lifeVisuals.get(monster.id);
  if(!monster||!visual?.root?.visible)return Object.freeze([]);
  visual.root.updateWorldMatrix(true,true);
  const rect=renderer.domElement.getBoundingClientRect(),box=new THREE.Box3().setFromObject(visual.root);
  if(box.isEmpty())return Object.freeze([]);
  const projected=[];
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){
    const p=new THREE.Vector3(x,y,z).project(camera);
    if(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z))projected.push({x:rect.left+(p.x+1)*rect.width/2,y:rect.top+(1-p.y)*rect.height/2});
  }
  if(!projected.length)return Object.freeze([]);
  const minX=Math.max(rect.left,Math.min(...projected.map(p=>p.x))),maxX=Math.min(rect.right,Math.max(...projected.map(p=>p.x)));
  const minY=Math.max(rect.top,Math.min(...projected.map(p=>p.y))),maxY=Math.min(rect.bottom,Math.max(...projected.map(p=>p.y)));
  if(maxX<minX||maxY<minY)return Object.freeze([]);
  const probeRaycaster=new THREE.Raycaster(),probePointer=new THREE.Vector2(),points=[];
  const routesToTarget=(clientX,clientY)=>{
    probePointer.x=((clientX-rect.left)/rect.width)*2-1;probePointer.y=-((clientY-rect.top)/rect.height)*2+1;
    probeRaycaster.setFromCamera(probePointer,camera);
    for(const hit of probeRaycaster.intersectObjects(scene.children,true)){
      if(ancestorData(hit.object,'isPlayer'))return false;
      const mid=ancestorData(hit.object,'worldMonsterId');if(mid!=null)return String(mid)===String(monster.id);
      if(ancestorData(hit.object,'worldObjectId')!=null)return false;
    }
    return false;
  };
  const physicalClientX=(raycastClientX)=>renderer.domElement.dataset.xVisualMirror==='1'
    ?rect.left+rect.width-(raycastClientX-rect.left)
    :raycastClientX;
  const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2,candidates=[];
  const stepX=Math.max(2,(maxX-minX)/14),stepY=Math.max(2,(maxY-minY)/18);
  for(let y=minY+stepY/2;y<=maxY;y+=stepY)for(let x=minX+stepX/2;x<=maxX;x+=stepX)if(routesToTarget(x,y))candidates.push({clientX:physicalClientX(x),clientY:y,score:(x-centerX)**2+(y-centerY)**2});
  candidates.sort((a,b)=>a.score-b.score);
  for(const point of candidates.slice(0,24))points.push(Object.freeze({clientX:point.clientX,clientY:point.clientY,entityId:String(monster.id),lifeId:String(monster.lifeId||'')}));
  return Object.freeze(points);
}
function visibleLifeCanvasHitPoints(){
  for(const monster of world.monsters){
    if(monster.state==='DEAD'||!monster.lifeId)continue;
    const points=lifeCanvasHitPoints(monster.lifeId).filter(point=>document.elementFromPoint(point.clientX,point.clientY)===renderer.domElement);
    if(points.length)return points;
  }
  return Object.freeze([]);
}
// Read-only render evidence, separate from canonical source-managed Life slots.
function journeyLifeSnapshot(){
  const rect=renderer.domElement.getBoundingClientRect();
  return (world.ambientLife||[]).map(m=>{
    const root=lifeVisuals.get(m.id)?.root,p=new THREE.Vector3(m.x,m.y+.8,m.z).project(camera);
    const x=rect.left+(renderer.domElement.dataset.xVisualMirror==='1'?1-p.x:1+p.x)*rect.width/2,y=rect.top+(1-p.y)*rect.height/2;
    return {id:m.id,position:{x:m.x,y:m.y,z:m.z},sourceManaged:m.sourceManaged,visible:!!root?.visible,screen:{x,y},inView:p.z>=-1&&p.z<=1&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1,uncovered:document.elementFromPoint(x,y)===renderer.domElement};
  });
}
function playerHomeSnapshot(){const rect=renderer.domElement.getBoundingClientRect(),project=v=>{const p=new THREE.Vector3(v.x,v.y,v.z).project(camera);return {x:rect.left+(renderer.domElement.dataset.xVisualMirror==='1'?1-p.x:1+p.x)*rect.width/2,y:rect.top+(1-p.y)*rect.height/2,inView:p.z>=-1&&p.z<=1&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1}};return {home:{...playerLife.loadHomePlot()},renderedHome:{x:playerHome.position.x,y:playerHome.position.y,z:playerHome.position.z},player:{...S.xyz},cameraYaw:S.camYaw,homeScreen:project({...playerHome.position,y:playerHome.position.y+1}),playerScreen:project({...S.xyz,y:S.xyz.y+.8}),canvas:{left:rect.left,top:rect.top,width:rect.width,height:rect.height},houseVisible:playerHome.visible}}
globalThis.__K11520_WORLD_SELECTION_PROJECTION__=Object.freeze({lifeCanvasHitPoints,visibleLifeCanvasHitPoints,journeyLifeSnapshot,playerHomeSnapshot});

const raycaster=new THREE.Raycaster(),tapPointer=new THREE.Vector2(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);let worldTapStart=null;
function ancestorData(obj,key){let n=obj;while(n){if(n.userData&&n.userData[key]!=null)return n.userData[key];n=n.parent}return null}
function objectEntity(o){return{objectName:o.name||o.label||o.id||o.kind||'世界物件',objectType:o.kind||'WORLD_OBJECT',lifeId:o.lifeId||null,x:Number(o.x)||0,y:Number(o.y)||0,z:Number(o.z)||0,functionText:o.functionText||o.purpose||'11520 世界設施／物件',interactionText:o.interactionText||'查看、導航、接近後互動'}}
function monsterEntity(m){return{objectName:m.name||m.baseName||m.species||'Market Life',objectType:m.species||m.sourceType||'MARKET_LIFE',lifeId:m.lifeId||null,x:Number(m.x)||0,y:Number(m.y)||0,z:Number(m.z)||0,functionText:`Living World 生命 · HP ${Math.round(m.hp||0)}/${Math.round(m.maxHp||0)}`,interactionText:'查看、導航、接近後依生命規則互動／捕捉／戰鬥'}}
function emitWorldTapRoute(route,detail={}){renderer.domElement.dispatchEvent(new CustomEvent('k11520:world-tap',{detail:{route,...detail}}));return route}
function monsterAt(clientX,clientY){const rect=renderer.domElement.getBoundingClientRect(),radii=[0,6,12,18],samples=[];for(const radius of radii){if(!radius)samples.push([0,0]);else for(let i=0;i<8;i++){const angle=i*Math.PI/4;samples.push([Math.cos(angle)*radius,Math.sin(angle)*radius])}}for(const [dx,dy] of samples){const x=clientX+dx,y=clientY+dy;if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)continue;tapPointer.x=((x-rect.left)/rect.width)*2-1;tapPointer.y=-((y-rect.top)/rect.height)*2+1;raycaster.setFromCamera(tapPointer,camera);for(const hit of raycaster.intersectObjects(scene.children,true)){if(ancestorData(hit.object,'isPlayer'))break;const mid=ancestorData(hit.object,'worldMonsterId');if(mid!=null)return [...world.monsters,...(world.ambientLife||[])].find(item=>String(item.id)===String(mid))||null;if(ancestorData(hit.object,'worldObjectId')!=null)break}}return null}
function routeMonsterTap(m){if(!m||m.state==='DEAD')return null;if(m.simulationCombat){showCombatTarget();return emitWorldTapRoute('ENTITY',{entityType:'SIMULATION_TARGET',entityId:m.id})}showEntityInfo(monsterEntity(m));appendMarketLifeDetails(m.id);toast(`發現 ${m.name||m.baseName||m.species||'生命'}`);return emitWorldTapRoute('ENTITY',{entityType:'MONSTER',entityId:String(m.id),lifeId:String(m.lifeId||'')})}
function worldTapAt(clientX,clientY,latchedMonster=null){if(latchedMonster){const routed=routeMonsterTap(latchedMonster);if(routed)return routed}const rect=renderer.domElement.getBoundingClientRect();tapPointer.x=((clientX-rect.left)/rect.width)*2-1;tapPointer.y=-((clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(tapPointer,camera);const hits=raycaster.intersectObjects(scene.children,true);for(const hit of hits){if(ancestorData(hit.object,'playerHome')){playerLifeUI.open();return emitWorldTapRoute('ENTITY',{entityType:'PLAYER_HOME'})}if(ancestorData(hit.object,'isPlayer')){renderer.domElement.dispatchEvent(new CustomEvent('k11520:player-tap',{detail:{source:'WORLD_RAYCAST'}}));return emitWorldTapRoute('PLAYER')}const mid=ancestorData(hit.object,'worldMonsterId');if(mid!=null){const m=[...world.monsters,...(world.ambientLife||[])].find(x=>String(x.id)===String(mid));const routed=routeMonsterTap(m);if(routed)return routed}const oid=ancestorData(hit.object,'worldObjectId');if(oid!=null){const o=WORLD_OBJECTS.find(x=>String(x.id)===String(oid));if(o){showEntityInfo(objectEntity(o));toast(`發現 ${o.name||o.label||o.kind||'物件'}`);return emitWorldTapRoute('ENTITY',{entityType:'WORLD_OBJECT',entityId:String(oid)})}}}
  let pointHit=hits.find(h=>ancestorData(h.object,'isGround'));let p=pointHit?.point;if(!p){const q=new THREE.Vector3();if(raycaster.ray.intersectPlane(groundPlane,q))p=q}if(p){cancelNavigation('切換世界目標');S.navTarget=null;document.getElementById('waypointAction')?.remove();setWorldTarget3D({x:p.x,y:p.y,z:p.z},{mode:'WORLD',source:'WORLD_GROUND'});startWorldNavigation3D();toast(`XYZ 前往 X ${fmt(p.x,1)} · Y ${fmt(p.y,1)} · Z ${fmt(p.z,1)}`);return emitWorldTapRoute('GROUND',{x:p.x,y:p.y,z:p.z})}toast('這裡沒有可到達目標');return emitWorldTapRoute('NONE')
}
const cameraPointers=new Map();let nativeWorldDown=null,pinchDistance=null,pinchZoom=1,cameraGesture=false,cameraStatusTimer=0,suppressSingleWorldPointer=false;
function cancelWorldInput(){const held=[...cameraPointers.keys()];cameraPointers.clear();nativeWorldDown=null;worldTapStart=null;pinchDistance=null;cameraGesture=false;suppressSingleWorldPointer=false;cancel11520JoystickInput();resetJoy();for(const id of held)try{if(renderer.domElement.hasPointerCapture?.(id))renderer.domElement.releasePointerCapture(id)}catch{}}
function worldGestureSnapshot(){return{phase:cameraPointers.size>=2?'PINCH':suppressSingleWorldPointer?'SUPPRESSED':worldTapStart?.floatingDragged?'FLOATING_MOVE':worldTapStart?.floating?'PENDING_MOVE':cameraGesture?'CAMERA':worldTapStart?'ENTITY':'IDLE',pointerCount:cameraPointers.size,suppressedSingle:suppressSingleWorldPointer}}
function canPanAt(x,y,latchedMonster){
  if(document.elementFromPoint(x,y)!==renderer.domElement)return false;
  if(floating11520JoystickEnabled()&&playerHotspot(renderer.domElement,x,y))return false;
  const r=renderer.domElement.getBoundingClientRect(),rayX=renderer.domElement.dataset.xVisualMirror==='1'?r.left+r.width-(x-r.left):x;
  if(latchedMonster===undefined?monsterAt(rayX,y):latchedMonster)return false;
  tapPointer.set((rayX-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);raycaster.setFromCamera(tapPointer,camera);
  for(const hit of raycaster.intersectObjects(scene.children,true)){
    if(ancestorData(hit.object,'isPlayer')||ancestorData(hit.object,'playerHome')||ancestorData(hit.object,'worldObjectId')!=null)return false;
    if(ancestorData(hit.object,'isGround'))return true;
  }return true;
}
function isWorldGestureArea(x,y,radius=10){
  const r=clampCamera(Number(radius)||10,4,20);
  return[-r,0,r].every(dx=>[-r,0,r].every(dy=>document.elementFromPoint(x+dx,y+dy)===renderer.domElement&&canPanAt(x+dx,y+dy)));
}
const cameraReset=document.createElement('button');cameraReset.id='k11520CameraReset';cameraReset.type='button';cameraReset.textContent='◎';cameraReset.title='回到玩家';cameraReset.setAttribute('aria-label','Camera 回到玩家');cameraReset.hidden=true;cameraReset.inert=true;document.body.appendChild(cameraReset);
function syncCameraResetContext(){const contextual=cameraView.manual;cameraReset.hidden=!contextual;cameraReset.inert=!contextual;cameraReset.dataset.contextState=contextual?'manual':'following'}
const cameraStatus=document.createElement('output');cameraStatus.id='k11520CameraZoomStatus';cameraStatus.setAttribute('aria-live','polite');cameraStatus.setAttribute('aria-atomic','true');document.body.appendChild(cameraStatus);
function showCameraStatus(){cameraStatus.textContent=`🔍 ${cameraView.zoom.toFixed(2)}×`;cameraStatus.classList.add('show');clearTimeout(cameraStatusTimer);cameraStatusTimer=setTimeout(()=>cameraStatus.classList.remove('show'),1500)}
cameraReset.onclick=()=>{cancelWorldInput();Object.assign(cameraView,{zoom:1,panX:0,panZ:0,manual:false});cameraRecenterPending=true;showCameraStatus();syncCameraResetContext()};
// Retire the transparent half-screen yaw interceptor. HUD controls above the
// canvas keep their own pointer owners; only world-origin pointers enter here.
$('#lookPad').style.setProperty('pointer-events','none','important');
function pointerDistance(){const [a,b]=[...cameraPointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
// The existing mirror owner converts down/up to raycast space, but leaves
// pointermove in physical screen space. Camera deltas must use screen space
// throughout; worldTapAt still receives the canonical raycast coordinates.
function cameraScreenX(e){const r=renderer.domElement.getBoundingClientRect();return renderer.domElement.dataset.xVisualMirror==='1'&&e.type!=='pointermove'?r.left+r.width-(e.clientX-r.left):e.clientX}
renderer.domElement.addEventListener('pointerdown',e=>{
  const nativeDown=nativeWorldDown?.id===e.pointerId?nativeWorldDown:null;nativeWorldDown=null;
  if(e.button!==0||world11520InputBlocked())return;
  const x=cameraScreenX(e);e.preventDefault();cameraPointers.set(e.pointerId,{x,y:e.clientY});try{renderer.domElement.setPointerCapture?.(e.pointerId)}catch{}
  if(cameraPointers.size===1){
    cameraGesture=false;
    const y=e.clientY,monster=monsterAt(e.clientX,y),panAllowed=canPanAt(x,y,monster);
    const floating=panAllowed&&floating11520JoystickEnabled();
    const isTrusted=e.isTrusted===true||!!nativeDown&&Math.abs(nativeDown.x-x)<.5&&Math.abs(nativeDown.y-y)<.5;
    worldTapStart={id:e.pointerId,x,y,t:performance.now(),monster,panAllowed,floating,floatingDragged:false,isTrusted};
    if(floating)begin11520FloatingJoystick({pointerId:e.pointerId,x,y,isTrusted});
  }
  else{cancel11520JoystickInput();suppressSingleWorldPointer=true;pinchDistance=pointerDistance();pinchZoom=cameraView.zoom;worldTapStart=null;cameraGesture=true}
},{passive:false});
renderer.domElement.addEventListener('pointermove',e=>{
  const old=cameraPointers.get(e.pointerId);if(!old)return;
  cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(cameraPointers.size>=2){
    if(pinchDistance>0){cameraView.zoom=clampCamera(pinchZoom*pointerDistance()/pinchDistance,CAMERA_BOUNDS.minZoom,CAMERA_BOUNDS.maxZoom);const panLimit=cameraPanLimit();cameraView.panX=clampCamera(cameraView.panX,-panLimit,panLimit);cameraView.panZ=clampCamera(cameraView.panZ,-panLimit,panLimit);showCameraStatus()}
    cameraView.manual=true;cameraGesture=true;syncCameraResetContext();return;
  }
  // After a pinch, its surviving pointer cannot become a new movement/camera
  // gesture. A fresh down is required after every contact has ended.
  if(suppressSingleWorldPointer)return;
  if(worldTapStart?.floating){
    if(!floating11520JoystickEnabled()){cancelWorldInput();return}
    if(!worldTapStart.floatingDragged){
      if(Math.hypot(e.clientX-worldTapStart.x,e.clientY-worldTapStart.y)<=10)return;
      if(!move11520FloatingJoystick({pointerId:e.pointerId,x:e.clientX,y:e.clientY})){cancelWorldInput();return}
      worldTapStart.floatingDragged=true;cancelNavigation('手動移動');return;
    }
    move11520FloatingJoystick({pointerId:e.pointerId,x:e.clientX,y:e.clientY});return;
  }
  // A gesture started on an actionable monster remains a monster interaction.
  if(!worldTapStart?.panAllowed||pinchDistance!==null)return;
  if(!cameraGesture&&Math.hypot(e.clientX-worldTapStart.x,e.clientY-worldTapStart.y)<=10)return;
  cameraGesture=true;cameraView.manual=true;playerHomeFraming=false;
  const scale=.022/cameraView.zoom,dx=(e.clientX-old.x)*scale,dy=(e.clientY-old.y)*scale,panLimit=cameraPanLimit();
  // Direct manipulation: move the camera focus opposite the finger delta so
  // rendered world content stays under the finger. This never changes XYZ.
  cameraView.panX=clampCamera(cameraView.panX-dx*Math.cos(S.camYaw)-dy*Math.sin(S.camYaw),-panLimit,panLimit);
  cameraView.panZ=clampCamera(cameraView.panZ-dx*Math.sin(S.camYaw)+dy*Math.cos(S.camYaw),-panLimit,panLimit);
  syncCameraResetContext();
},{passive:true});
function finishCameraPointer(e){
  if(!cameraPointers.has(e.pointerId))return;
  const start=worldTapStart,endedFloating=end11520FloatingJoystick(e.pointerId);
  cameraPointers.delete(e.pointerId);worldTapStart=null;
  const isTap=e.type==='pointerup'&&!cameraGesture&&!suppressSingleWorldPointer&&start?.id===e.pointerId&&Math.hypot(cameraScreenX(e)-start.x,e.clientY-start.y)<=10&&performance.now()-start.t<=420;
  if(isTap){
    if(start.floating){
      if(endedFloating&&!start.floatingDragged&&start.isTrusted)cycle11520FloatingPlane();
    }else worldTapAt(e.clientX,e.clientY,start.monster);
  }
  if(!cameraPointers.size){pinchDistance=null;cameraGesture=false;suppressSingleWorldPointer=false}
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(type,finishCameraPointer,{passive:true});
// Character priority consumes pointerup before the world listener. Clear its
// completed gesture too, so a later world tap cannot become a phantom pinch.
renderer.domElement.addEventListener('k11520:player-tap',cancelWorldInput);
addEventListener('blur',cancelWorldInput);addEventListener('resize',cancelWorldInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelWorldInput()});
document.addEventListener('k11520:controls-cancel-input',cancelWorldInput);
document.addEventListener('k11520:settings-context',e=>{if(e.detail?.open)cancelWorldInput()});
// The pre-existing visual-mirror owner clones down/up for raycasting. Keep
// one original trusted-down record for this exact pointer/physical origin;
// never label a standalone synthetic event as native and never redispatch it.
document.addEventListener('pointerdown',e=>{if(e.target===renderer.domElement&&e.isTrusted&&e.button===0)nativeWorldDown={id:e.pointerId,x:e.clientX,y:e.clientY};else if(cameraPointers.size&&e.target!==renderer.domElement)cancelWorldInput()},{capture:true});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(nativeWorldDown?.id===e.pointerId)nativeWorldDown=null},{capture:true});
// Observe only existing context owners, not the changing world/card subtree.
// Closing a foreground never resurrects an old pointer or its vector.
let worldInputContext='';
function observeWorldInputContext(){const root=document.documentElement,key=[root.dataset.k11520HudProfile,root.dataset.k11520HudMode,...['k11520ControlsOpen','k11520TradeOpen','k11520InfoOpen','k11520SettingsOpen','k11520UtilitiesOpen','k11520HudCollapsed','k11520WorldInputBlocked'].map(c=>root.classList.contains(c)),...['#walletPanel','#walletLaunchSheet','#sheet','#confirm','#backpackPanel','#aiChatPanel','#gameChat'].map(selector=>{const el=$(selector);return el?`${el.className}|${el.hidden}|${el.inert}`:''})].join(';');if(worldInputContext&&key!==worldInputContext)cancelWorldInput();worldInputContext=key}
const worldInputContextObserver=new MutationObserver(observeWorldInputContext);worldInputContextObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-k11520-hud-profile','data-k11520-hud-mode']});function bindWorldInputContextPanels(){for(const selector of ['#walletPanel','#walletLaunchSheet','#sheet','#confirm','#backpackPanel','#aiChatPanel','#gameChat']){const el=$(selector);if(el)worldInputContextObserver.observe(el,{attributes:true,attributeFilter:['class','hidden','inert']})}observeWorldInputContext()}bindWorldInputContextPanels();
function applyWorldCamera(){
  const dist=8.5/cameraView.zoom,x=S.xyz.x+cameraView.panX,z=S.xyz.z+cameraView.panZ;
  camera.position.set(x+Math.sin(S.camYaw)*dist,S.xyz.y+4.2/cameraView.zoom,z-Math.cos(S.camYaw)*dist);
  // Recenter must also reset the existing dead-zone's remembered focus. A zero
  // pan alone leaves the old manual-camera focus inside its hysteresis region.
  camera.userData.k11520NavigationFocus=cameraView.manual||cameraRecenterPending?'MANUAL_CAMERA':controlState()?.floating?.state==='DRAGGING'?'PLAYER_CONTROL':playerHomeFraming&&globalThis.__K11520_XYZ_MAP_NAVIGATION__?.source==='PLAYER_HOME'?'PLAYER_HOME':null;
  camera.lookAt(x-Math.sin(S.camYaw)*1.8,S.xyz.y+.8,z+Math.cos(S.camYaw)*1.8);
  cameraRecenterPending=false;
  revealPlayerBehindOccluders();
}
// Camera-only obstruction treatment: retain meshes, hit targets, Life IDs and
// XYZ, but fade only the visual groups between this camera and the player.
// Material clones prevent a shared asset material from fading unrelated actors.
const occlusionRay=new THREE.Raycaster(),occlusionPoint=new THREE.Vector3(),occlusionDirection=new THREE.Vector3(),occlusionMaterials=new WeakMap(),fadedMaterials=new Map();
function restoreOcclusionMaterials(){for(const [material,original] of fadedMaterials)Object.assign(material,original);fadedMaterials.clear()}
function revealPlayerBehindOccluders(){
  occlusionPoint.set(S.xyz.x,S.xyz.y+.8,S.xyz.z);occlusionDirection.copy(occlusionPoint).sub(camera.position);
  const distance=occlusionDirection.length();if(distance<=.1)return;
  camera.updateMatrixWorld();scene.updateMatrixWorld(true);occlusionRay.set(camera.position,occlusionDirection.normalize());occlusionRay.camera=camera;occlusionRay.far=distance-.1;
  const roots=new Set();
  for(const hit of occlusionRay.intersectObjects(scene.children,true)){
    if(ancestorData(hit.object,'isPlayer')||ancestorData(hit.object,'isGround'))continue;
    let root=hit.object;while(root.parent&&root.parent!==scene)root=root.parent;
    if(ancestorData(hit.object,'worldMonsterId')!=null||ancestorData(hit.object,'worldObjectId')!=null||ancestorData(hit.object,'playerHome'))roots.add(root);
  }
  for(const root of roots)root.traverse(mesh=>{
    if(!mesh.material)return;
    if(!occlusionMaterials.has(mesh)){const materials=(Array.isArray(mesh.material)?mesh.material:[mesh.material]).map(m=>m.clone());mesh.material=Array.isArray(mesh.material)?materials:materials[0];occlusionMaterials.set(mesh,materials)}
    for(const material of occlusionMaterials.get(mesh)){if(fadedMaterials.has(material))continue;fadedMaterials.set(material,{opacity:material.opacity,transparent:material.transparent,depthWrite:material.depthWrite});material.opacity=Math.min(material.opacity,.18);material.transparent=true;material.depthWrite=false}
  });
}
globalThis.__K11520_CAMERA__=Object.freeze({snapshot:()=>({...cameraView,bounds:{...CAMERA_BOUNDS,currentPan:cameraPanLimit()},playerXYZ:{...S.xyz},authority:'CAMERA_ONLY',worldGesture:worldGestureSnapshot()}),canPanAt,isWorldGestureArea});

function resize(){renderer.setSize(innerWidth,innerHeight,true);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-last)/1000);last=now;mixer?.update(dt);moveManual(now);persistPlayerSession();ground.position.set(S.xyz.x,0,S.xyz.z);avatar.position.set(S.xyz.x,S.xyz.y,S.xyz.z);appearanceRing.position.set(S.xyz.x,S.xyz.y+.06,S.xyz.z);avatar.rotation.y=-S.heading;const ctl=controlState(),v=controlVector(),groundMode=(ctl?.mode||'XZ')==='XZ',moving=Math.abs(v.x)+Math.abs(v.y)+Math.abs(v.z)>.05;play(lastLocalMotion?.distanceMoved>0?'walk':'idle');const tr=tickWorld(world,S.xyz,Date.now());for(const e of tr.events)if(e.type==='PLAYER_HIT')S.hp=Math.max(0,S.hp-e.damage);syncLifeVisuals();applyWorldCamera();combatFx?.tick(now,S.xyz);combatFx?.applyCameraShake(now);hud();drawAllMaps();renderer.render(scene,camera)}

// Movement and encounter presentation observe the existing world loop; neither
// can submit a trade or mint an economic reward. Bounded observer, cleared on exit.
let lastSpawnKey='';
function observeGameplay(){if(document.visibilityState!=='visible'||playerLifeSwitching)return;trackJourneyMovement();const t=combatSnapshot()?.target,key=t?.encounterId;if(key&&key!==lastSpawnKey){lastSpawnKey=key;emit11520WorldFeedback(t.boss?'BOSS_SPAWN':'MONSTER_DETECTED')}}
let gameplayObserver=setInterval(observeGameplay,100);
addEventListener('pagehide',()=>{clearInterval(gameplayObserver);gameplayObserver=null});
addEventListener('pageshow',()=>{if(gameplayObserver===null){lastExplorationPosition={...S.xyz};gameplayObserver=setInterval(observeGameplay,100)}});
globalThis.__K11520_GAMEPLAY__=Object.freeze({snapshot:()=>({progress:playerLife.gameplayProfile(),target:combatSnapshot()?.target,music:getKaiosAudio().snapshot().musicState,ga600FullEngine:'NOT_INTEGRATED',realTradingCapUnchanged:true})});
renderAxes();syncControls();quotes();setInterval(quotes,previewExecution?1500:5000);install11520ProductFixes();bindWorldInputContextPanels();requestAnimationFrame(frame);$('#charState').textContent='3D LOADING';toast('11520 canonical runtime 已啟動');
