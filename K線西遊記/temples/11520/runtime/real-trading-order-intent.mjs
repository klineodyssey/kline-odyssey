/* KGEN_META
VERSION: 1.2.0
REVISION: 2026-12-20.BSC56-SETTLEMENT-IDENTITY
PRODUCT_CONTEXT: V2.9.5
STATUS: CANDIDATE
LAST_UPDATED: 2026-12-20
UPDATED_BY: ChatGPT / 自然1 / chatgpt-01 / HUMAN_DIRECT_ORDINARY_LOCAL_ENGINEERING
REVIEWED_BY: ChatGPT / scoped independent source and Node review / 2026-12-20; browser and mainnet acceptance not performed; no release approval
SOURCE_COMMIT: 48c1a35f43838a543f74aaf06128d9985cbada8b
TASK_ID: K11520-PR524-BINDING-QUOTE-20261220
CHANGE_REASON: Bind BSC56 unsigned reviews to explicit USD index identity while preserving USDT reference and historical order paths.
ANCESTOR: K線西遊記/temples/11520/runtime/real-trading-order-intent.mjs @ 48c1a35f43838a543f74aaf06128d9985cbada8b
SOURCE_OF_TRUTH: LOCAL_CANDIDATE_NOT_CANONICAL
PURPOSE: Build unsigned, non-broadcast 11520 real-trading order intents from fixed axis/market bindings.
CURRENT_ADDITION: 2026-11-18 / Codex Hengyao / K11520-SIMULATION-AUTOPILOT-20261118-01. Explicitly armed simulation controller only; original financial owner and protected UI remain unchanged.
*/
import {assertRealTradingAxisMarket,assertRealTradingSettlementMarket,realTradingEligibility} from './real-trading-market-binding.mjs';
import {assertVerifiedPublicMarketObservation,deterministicSimulationObservation,FREE_ORACLE_MAX_AGE_MS,
  PUBLIC_MARKET_QUOTE_SOURCE,SIMULATION_PRICE_SOURCE} from './public-market-quotes.mjs';
import {KGEN_TOKEN_ADDRESS,KGEN_CHAIN_ID} from './evm-wallet-runtime.mjs';
import {requireV1TradingC} from '../controls/nonlinear-controls.mjs';
import {C_PNL_MODEL,normalizeSignedC,signedPositionSide,requiredMargin,liquidationMark,placeSimulationOrder,
  observeSimulationPrice,closeSimulationPosition,cancelSimulationOrder,simulationSnapshot,positionRisk} from './kgen-margin-runtime.mjs';

const simulationExecutionAdapters=new WeakSet();
const simulationAutopilotMutationGuards=new WeakMap();
const SIMULATION_QUOTE_MAX_AGE_MS=FREE_ORACLE_MAX_AGE_MS;
const BSC56_REVIEW_BLOCKERS=Object.freeze([
  'FRESH_CHAIN_CODE_ACCOUNT_NONCE_AND_STATE_READBACK_REQUIRED','HUMAN_WALLET_OWNER_CONFIRMATION_REQUIRED'
]);
const BSC56_EXECUTION_BLOCKERS=Object.freeze([
  'BSC56_DEPLOYED_BINDING_REQUIRED','HUMAN_MAINNET_EXECUTION_AUTHORIZATION_REQUIRED',...BSC56_REVIEW_BLOCKERS
]);

function finitePositive(value,label){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error(`${label}_MUST_BE_POSITIVE`);return n}
function integerRange(value,label,min,max){const n=Number(value);if(!Number.isInteger(n)||n<min||n>max)throw new Error(`${label}_OUT_OF_RANGE`);return n}
function normalizeAddress(value,label){const v=String(value??'');if(!/^0x[0-9a-fA-F]{40}$/.test(v))throw new Error(`${label}_INVALID`);return v}

// One order vocabulary for the game. Wallet identity is optional for simulation;
// neither a connected account nor a browser quote grants on-chain authority.
export function buildExecutionOrderIntent({axis,market,c,side,lots,currentPrice,price,triggerPrice,
  stopPrice=null,takeProfitPrice=null,now=Date.now()}={}){
  const binding=assertRealTradingAxisMarket({axis,market});
  const signedC=normalizeSignedC(c),direction=signedPositionSide(signedC,side);
  const quantity=integerRange(lots,'LOTS',1,100);
  const observedPrice=finitePositive(currentPrice??price,'PRICE');
  const trigger=finitePositive(triggerPrice,'TRIGGER_PRICE');
  const createdAt=Number(now);
  if(!Number.isSafeInteger(createdAt)||createdAt<0)throw new Error('INVALID_TIMESTAMP');
  const stop=stopPrice==null?null:finitePositive(stopPrice,'STOP_PRICE');
  const takeProfit=takeProfitPrice==null?null:finitePositive(takeProfitPrice,'TAKE_PROFIT_PRICE');
  if(stop!==null&&(signedC>0?stop>=trigger:stop<=trigger))throw new Error('INVALID_STOP_DIRECTION');
  if(takeProfit!==null&&(signedC>0?takeProfit<=trigger:takeProfit>=trigger))throw new Error('INVALID_TP_DIRECTION');
  return Object.freeze({schema:'KAIOS_11520_EXECUTION_ORDER_INTENT_V1',axis:binding.axis,
    market:binding.market,contractMarket:binding.contractMarket,side:direction,c:signedC,
    leverage:Math.abs(signedC),lots:quantity,currentPrice:observedPrice,triggerPrice:trigger,
    stopPrice:stop,takeProfitPrice:takeProfit,now:createdAt});
}

export const EXECUTION_FAILURE_STATES=Object.freeze(['USER_REJECTED','WRONG_CHAIN','DISCONNECTED',
  'INSUFFICIENT_BALANCE','INSUFFICIENT_MARGIN','ORACLE_STALE','ORDER_REJECTED',
  'TX_REVERTED','TX_DROPPED','RECEIPT_TIMEOUT']);

export function normalizeExecutionError(error){
  const rawCode=error?.code,reason=String(error?.reason??error?.message??error??'ORDER_REJECTED');
  if(EXECUTION_FAILURE_STATES.includes(rawCode))return rawCode;
  if(EXECUTION_FAILURE_STATES.includes(reason))return reason;
  if(Number(rawCode)===4001||rawCode==='ACTION_REJECTED')return 'USER_REJECTED';
  if(Number(rawCode)===4901||/CHAIN_MISMATCH|WRONG_CHAIN/.test(reason))return 'WRONG_CHAIN';
  if(Number(rawCode)===4900||/DISCONNECTED|WALLET_NOT_CONNECTED|PREVIEW_SESSION_UNAUTHORIZED/.test(reason))return 'DISCONNECTED';
  if(/INSUFFICIENT_FREE_KGEN|INSUFFICIENT_MARGIN/.test(reason))return 'INSUFFICIENT_MARGIN';
  if(rawCode==='INSUFFICIENT_FUNDS'||/INSUFFICIENT_BALANCE/.test(reason))return 'INSUFFICIENT_BALANCE';
  if(/STALE_PRICE|OUT_OF_ORDER_PRICE|ORACLE_STALE|WAITING_VALID_QUOTE/.test(reason))return 'ORACLE_STALE';
  if(rawCode==='CALL_EXCEPTION'||/TX_REVERTED/.test(reason))return 'TX_REVERTED';
  if(rawCode==='TRANSACTION_REPLACED'||/TX_DROPPED/.test(reason))return 'TX_DROPPED';
  if(rawCode==='TIMEOUT'||/RECEIPT_TIMEOUT/.test(reason))return 'RECEIPT_TIMEOUT';
  return 'ORDER_REJECTED';
}

function executionFailure(error){
  const code=normalizeExecutionError(error),raw=String(error?.reason??error?.message??error??code);
  // UI receives a bounded reason code, never an opaque provider payload/secret.
  return {ok:false,code,reason:/^[A-Z][A-Z0-9_]{0,95}$/.test(raw)?raw:code};
}

// EVM_ADAPTER is deliberately a disabled seam until a separately reviewed,
// authorized deployment/receipt adapter exists. Flags or injected callbacks in
// page storage must never turn this release into a signer/broadcast path.
export function createExecutionAdapter({ledger,deployment=null,wallet=null,ethereum=null,ethers=null,...options}={}){
  const chainIds=[deployment?.CHAIN_ID,deployment?.chainId].filter(id=>id!=null);
  const mainnet=chainIds.some(id=>id===56||id==='56'||typeof id==='string'&&/^0x0*38$/i.test(id));
  if(!mainnet&&deployment?.mode==='BSC_TESTNET')return createTestnetExecutionAdapter({deployment,ethereum:ethereum??wallet?.provider,ethers,...options});
  void wallet; // Connecting a read-only wallet does not switch execution mode.
  // The official mainnet manifest has CHAIN_ID and no mode. Only a local
  // simulation may default to the paper ledger.
  if(deployment!=null&&(deployment.mode!=='SIMULATION'||chainIds.length>0)){
    const details=mainnet?{chainId:56,blockers:BSC56_EXECUTION_BLOCKERS}:{};
    const blocked=()=>({...executionFailure(new Error('EVM_ADAPTER_NOT_DEPLOYED_OR_AUTHORIZED')),
      ...details,executionReady:false,signerRequested:false,broadcast:false});
    return Object.freeze({name:'EVM_ADAPTER',mode:'ON_CHAIN',enabled:false,
      preview:blocked,submit:blocked,observe:blocked,close:blocked,cancel:blocked,
      approve:blocked,deposit:blocked,withdraw:blocked,claim:blocked,
      snapshot:()=>({mode:'ON_CHAIN',status:'NOT_DEPLOYED_OR_AUTHORIZED',wallet:null,executionReady:false,...details,
        orders:[],positions:[],receipts:[],observations:{}})});
  }
  if(!ledger||typeof ledger!=='object')throw new Error('EXISTING_LEDGER_REQUIRED');
  const run=(fn,mutating=false)=>{try{
    if(mutating){options.beforeMutation?.();simulationAutopilotMutationGuards.get(adapter)?.()}
    const result=fn();if(result.ok&&mutating)options.afterMutation?.();
    return result.ok?{...result,executionMode:'SIMULATION'}:executionFailure(result);
  }catch(error){return executionFailure(error)}};
  const verifiedPublic=options.verifiedPublicQuotes===true;
  const fallback=!verifiedPublic&&options.simulationFallback===true;
  const publicSource=PUBLIC_MARKET_QUOTE_SOURCE.id;
  const hasPublicObservationIdentity=quote=>quote?.source===publicSource&&Number.isSafeInteger(quote.sequence)&&
    quote.sequence>=0&&Number.isSafeInteger(quote.at)&&quote.at>0&&Number.isFinite(quote.price)&&quote.price>0;
  function assertVerifiedMarketScope(market,book){
    const pending=book.orders.filter(o=>o.market===market&&o.status==='PENDING');
    const open=book.positions.filter(p=>p.market===market&&p.status==='OPEN');
    if(!pending.length&&!open.length)return;
    if(!hasPublicObservationIdentity(book.observations[market])||
      pending.some(o=>o.priceSource!==publicSource||(o.executionPriceSource!=null&&o.executionPriceSource!==publicSource))||
      open.some(p=>p.priceSource!==publicSource||(p.markPriceSource!=null&&p.markPriceSource!==publicSource))){
      throw new Error('SIMULATION_RECOVERY_REQUIRED');
    }
  }
  const quote=(market,{now=Date.now(),book=simulationSnapshot(ledger)}={})=>{
    const previous=book.observations[market];
    if(verifiedPublic){
      assertVerifiedMarketScope(market,book);
      assertVerifiedPublicMarketObservation(previous&&{...previous,market,updatedAt:previous.at},{market,now});
      return previous;
    }
    const pending=book.orders.filter(o=>o.market===market&&o.status==='PENDING'),open=book.positions.filter(p=>p.market===market&&p.status==='OPEN'),active=pending.length>0||open.length>0;
    const pinned=pending.some(o=>(o.executionPriceSource||o.priceSource)===SIMULATION_PRICE_SOURCE)||
      open.some(p=>p.priceSource===SIMULATION_PRICE_SOURCE||p.markPriceSource===SIMULATION_PRICE_SOURCE);
    if((!previous&&active)||(pinned&&previous?.source!==SIMULATION_PRICE_SOURCE))throw new Error('SIMULATION_RECOVERY_REQUIRED');
    if(previous&&(!Number.isFinite(previous.price)||previous.price<=0||!Number.isSafeInteger(previous.at)||previous.at<0))throw new Error(active?'SIMULATION_RECOVERY_REQUIRED':'INVALID_SIMULATION_SOURCE');
    if(fallback&&(previous?.source===SIMULATION_PRICE_SOURCE||!previous||now-previous.at>SIMULATION_QUOTE_MAX_AGE_MS)){
      try{return deterministicSimulationObservation({market,previous,now})}catch(error){if(active)throw new Error('SIMULATION_RECOVERY_REQUIRED');throw error}
    }
    return previous;
  };
  const applyQuote=(target,market,now)=>{
    const book=simulationSnapshot(target),selected=quote(market,{now,book});
    if(!selected||selected.source!==SIMULATION_PRICE_SOURCE||selected.at===book.observations[market]?.at)return {ok:true,events:[]};
    return observeSimulationPrice(target,{...selected,observedAt:selected.at,now,productV1:options.productV1===true});
  };
  const preview=(input,{now=Date.now()}={})=>run(()=>{
    if(options.productV1)requireV1TradingC(input.c);
    const selected=quote(input.market,{now}),intent=buildExecutionOrderIntent({...input,...(fallback||verifiedPublic?{currentPrice:selected?.price}:{}),now}),book=simulationSnapshot(ledger);
    if(!selected||now<selected.at||now-selected.at>SIMULATION_QUOTE_MAX_AGE_MS)throw new Error('STALE_PRICE');
    if(book.orders.some(o=>o.axis===intent.axis&&o.status==='PENDING')||book.positions.some(p=>p.axis===intent.axis&&p.status==='OPEN'))throw new Error('AXIS_ALREADY_ACTIVE');
    const margin=requiredMargin(intent),available=book.wallet.free;
    if(!Number.isFinite(available)||available<margin)throw new Error('INSUFFICIENT_FREE_KGEN');
    return {ok:true,...intent,intent,requiredMargin:margin,available,
      estimatedLiquidationPrice:Math.max(0,liquidationMark({entry:intent.triggerPrice,c:intent.c,side:intent.side})),
      pnlModel:C_PNL_MODEL,liquidationModel:'SIMULATION_ISOLATED_ZERO_MAINTENANCE_NO_FEES',
      currentPrice:selected.price,priceObservedAt:selected.at,priceSource:selected.source||'SIMULATION_OBSERVATION',simulationOnly:true,executionMode:'SIMULATION'};
  });
  const adapter=Object.freeze({name:'SIMULATION_ADAPTER',mode:'SIMULATION',enabled:true,preview,quote,
    submit:(input,{now=Date.now()}={})=>run(()=>{
      const checked=preview(input,{now});if(!checked.ok)return checked;
      const draft=structuredClone(ledger),observation=applyQuote(draft,checked.market,now);if(!observation.ok)return observation;
      const result=placeSimulationOrder(draft,checked.intent);
      if(result.ok)Object.assign(ledger,draft);
      return result.ok?{...result,status:'PENDING_TRIGGER'}:result;
    },true),
    observe:(observation)=>run(()=>{
      if(verifiedPublic){
        const {market,observedAt,now=Date.now()}=observation;
        if(observedAt===undefined)throw new Error('STALE_PRICE');
        assertVerifiedPublicMarketObservation(observation,{market,now});
        const book=simulationSnapshot(ledger);
        assertVerifiedMarketScope(market,book);
        const previous=book.observations[market];
        if(previous&&!hasPublicObservationIdentity(previous)){
          // An idle market may establish a new public baseline. Historical
          // orders and receipts remain intact, and no trigger uses the old price.
          const draft=structuredClone(ledger);
          delete draft.simulation.observations[market];
          const result=observeSimulationPrice(draft,{...observation,now,productV1:options.productV1===true});
          if(result.ok)Object.assign(ledger,draft);
          return result;
        }
      }
      // Once local fallback is selected, public recovery cannot jump a pending
      // order/open position to another source, including after wallet reload.
      if(fallback){
        const book=simulationSnapshot(ledger);quote(observation.market,{now:observation.now??Date.now(),book});
        if(book.observations[observation.market]?.source===SIMULATION_PRICE_SOURCE)return {ok:true,ignored:true,events:[]};
      }
      if(observation.source===SIMULATION_PRICE_SOURCE)return {ok:false,reason:'SIMULATION_SOURCE_REQUIRES_LOCAL_CLOCK'};
      return observeSimulationPrice(ledger,{...observation,productV1:options.productV1===true});
    },true),
    tick:({now=Date.now()}={})=>run(()=>{
      if(!fallback)return {ok:true,events:[]};
      const draft=structuredClone(ledger),events=[];
      for(const market of ['BTCUSDT','ETHUSDT','BNBUSDT']){const r=applyQuote(draft,market,now);if(!r.ok)return r;events.push(...r.events)}
      Object.assign(ledger,draft);return {ok:true,events};
    },!verifiedPublic),
    close:(positionId,{now=Date.now()}={})=>run(()=>{
      const draft=structuredClone(ledger),position=simulationSnapshot(draft).positions.find(p=>p.positionId===positionId);
      if(position?.status==='OPEN'){const advanced=applyQuote(draft,position.market,now);if(!advanced.ok)return advanced;
        const settled=advanced.events.find(r=>r.positionId===positionId&&r.kind==='SETTLEMENT');if(settled){Object.assign(ledger,draft);return {ok:true,receipt:settled};}}
      const result=closeSimulationPosition(draft,positionId,{now});if(result.ok)Object.assign(ledger,draft);return result;
    },true),
    cancel:(orderId)=>run(()=>cancelSimulationOrder(ledger,orderId),true),
    snapshot:()=>simulationSnapshot(ledger)});
  simulationExecutionAdapters.add(adapter);
  return adapter;
}

const LOOPBACK_PREVIEW_HOSTS=Object.freeze(['127.0.0.1','localhost']);

export function isK11520PrivatePreviewHost(hostname){
  if(typeof hostname!=='string'||!/^(?:0|[1-9][0-9]{0,2})(?:\.(?:0|[1-9][0-9]{0,2})){3}$/.test(hostname))return false;
  const octets=hostname.split('.').map(Number),[first,second]=octets;
  if(octets.some(octet=>octet>255))return false;
  return first===10||(first===172&&second>=16&&second<=31)||(first===192&&second===168);
}

export function k11520ServerPreviewType(location,document){
  if(new URLSearchParams(location?.search).get('preview')!=='server')return null;
  if(LOOPBACK_PREVIEW_HOSTS.includes(location?.hostname))return 'loopback';
  if(location?.protocol==='http:'&&isK11520PrivatePreviewHost(location.hostname)&&
    document?.querySelector('meta[name="k11520-private-preview"]')?.content==='lan')return 'lan';
  return null;
}

export function createK11520PreviewRequestId(crypto=globalThis.crypto){
  if(typeof crypto?.getRandomValues!=='function')throw new Error('SECURE_RANDOM_UNAVAILABLE');
  const bytes=new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
}

const PREVIEW_SESSION_KEY='k11520.server-preview.session.v1';
const PREVIEW_TOKEN_PATTERN=/^[a-f0-9]{48}$/;
const PREVIEW_REQUEST_PATTERN=/^[a-zA-Z0-9_.:-]{1,128}$/;

export function createPreviewSimulationExecutionAdapter({
  origin=globalThis.location?.origin,fetchImpl=globalThis.fetch,storage,now=Date.now,lanPreview=false,
}={}){
  let base;
  try{base=new URL(origin)}catch{throw new Error('LOCAL_PREVIEW_ORIGIN_REQUIRED')}
  const loopback=LOOPBACK_PREVIEW_HOSTS.includes(base.hostname)&&['http:','https:'].includes(base.protocol);
  const privateLan=lanPreview===true&&base.protocol==='http:'&&isK11520PrivatePreviewHost(base.hostname);
  if((!loopback&&!privateLan)||base.origin!==origin||typeof fetchImpl!=='function')throw new Error('LOCAL_PREVIEW_ORIGIN_REQUIRED');
  if(storage===undefined)try{storage=globalThis.localStorage}catch{storage=null}
  let marketState={observations:{},statuses:{}};
  let book={mode:'SIMULATION_WALLET',wallet:null,orders:[],positions:[],receipts:[],observations:{}};
  let status='WAITING_PREVIEW',bookToken=null,sessionFlight=null,refreshFlight=null,writeBusy=false,bookRead=0,appliedBookRead=0;
  const marketSnapshot=()=>structuredClone(marketState);
  const snapshot=()=>structuredClone({...book,status,source:'SAME_ORIGIN_PREVIEW',simulationOnly:true});

  function readSession(){
    if(typeof storage?.getItem!=='function'||typeof storage?.setItem!=='function')throw new Error('PREVIEW_STORAGE_UNAVAILABLE');
    let value;
    try{value=JSON.parse(storage.getItem(PREVIEW_SESSION_KEY)??'null')}catch{throw new Error('PREVIEW_SESSION_INVALID')}
    if(value!==null&&(!PREVIEW_TOKEN_PATTERN.test(value?.token??'')||typeof value.playerId!=='string'||!value.playerId||
      (value.pendingOrder&&(!PREVIEW_REQUEST_PATTERN.test(value.pendingOrder.requestId??'')||
        typeof value.pendingOrder.fingerprint!=='string'))))throw new Error('PREVIEW_SESSION_INVALID');
    return value;
  }
  function saveSession(value){
    try{storage.setItem(PREVIEW_SESSION_KEY,JSON.stringify(value))}
    catch{throw new Error('PREVIEW_STORAGE_UNAVAILABLE')}
  }
  async function request(path,{method='GET',body,token,signal}={}){
    const headers={accept:'application/json'};
    if(token)headers.authorization='Bearer '+token;
    if(body!==undefined)headers['content-type']='application/json';
    const response=await fetchImpl(new URL(path,base).href,{
      method,mode:'same-origin',credentials:privateLan?'same-origin':'omit',redirect:'error',cache:'no-store',headers,signal,
      ...(body===undefined?{}:{body:JSON.stringify(body)}),
    });
    const data=await response.json();
    if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('PREVIEW_RESPONSE_INVALID');
    if(response.status===401)throw new Error('PREVIEW_SESSION_UNAUTHORIZED');
    return {status:response.status,ok:response.ok,data};
  }
  async function ensureSession(signal,name){
    const existing=readSession();
    if(existing)return existing;
    if(!sessionFlight)sessionFlight=(async()=>{
      const {ok,data}=await request('/api/v1/login',{method:'POST',body:name?{name}:{},signal});
      if(!ok||data.ok!==true||!PREVIEW_TOKEN_PATTERN.test(data.token??'')||
        typeof data.player?.id!=='string'||!data.player.id)throw new Error('PREVIEW_LOGIN_FAILED');
      const concurrent=readSession();
      if(concurrent)return concurrent;
      const session={token:data.token,playerId:data.player.id,pendingOrder:null};
      saveSession(session);return session;
    })().finally(()=>{sessionFlight=null});
    return sessionFlight;
  }
  async function loadBook(session,signal){
    const sequence=++bookRead;
    const {ok,data}=await request('/api/v1/orders',{token:session.token,signal});
    if(!ok||data.ok!==true||data.mode!=='SIMULATION_WALLET'||!data.wallet||
      !['orders','positions','receipts'].every(key=>Array.isArray(data[key]))||!data.observations){
      throw new Error('PREVIEW_BOOK_UNAVAILABLE');
    }
    if(readSession()?.token!==session.token)throw new Error('PREVIEW_SESSION_CHANGED');
    if(sequence>=appliedBookRead){appliedBookRead=sequence;book=data;bookToken=session.token;status='READY'}
  }
  function refresh({signal}={}){
    if(refreshFlight)return refreshFlight;
    refreshFlight=(async()=>{
      const markets=request('/api/v1/markets',{signal}).then(({ok,data})=>{
        if(!ok||!data.observations||!data.statuses)throw new Error('PREVIEW_MARKETS_UNAVAILABLE');
        marketState={observations:data.observations,statuses:data.statuses};
      }).catch(error=>{marketState={observations:{},statuses:{}};throw error});
      const account=ensureSession(signal).then(session=>loadBook(session,signal)).catch(error=>{
        status=error?.message==='PREVIEW_SESSION_UNAUTHORIZED'?'PREVIEW_SESSION_UNAUTHORIZED':'PREVIEW_BOOK_UNAVAILABLE';
        if(status==='PREVIEW_SESSION_UNAUTHORIZED'){
          bookToken=null;
          book={mode:'SIMULATION_WALLET',wallet:null,orders:[],positions:[],receipts:[],observations:{}};
        }
        throw error;
      });
      const results=await Promise.allSettled([markets,account]);
      const failure=results.find(result=>result.status==='rejected');
      return failure?executionFailure(failure.reason):{ok:true,...snapshot()};
    })().finally(()=>{refreshFlight=null});
    return refreshFlight;
  }
  function quote(market,{now:time=now()}={}){
    if(marketState.statuses[market]?.available!==true)throw new Error('WAITING_VALID_QUOTE');
    const row=assertVerifiedPublicMarketObservation(marketState.observations[market],{market,now:time});
    return {...row,at:row.updatedAt};
  }
  function preview(input,{now:time=now()}={}){
    try{
      if(status!=='READY'||readSession()?.token!==bookToken)throw new Error('PREVIEW_BOOK_UNAVAILABLE');
      requireV1TradingC(input.c);
      const observation=quote(input.market,{now:time});
      const intent=buildExecutionOrderIntent({...input,currentPrice:observation.price,
        triggerPrice:input.triggerPrice??observation.price,now:time});
      if(book.orders.some(o=>o.axis===intent.axis&&o.status==='PENDING')||
        book.positions.some(p=>p.axis===intent.axis&&p.status==='OPEN'))throw new Error('AXIS_ALREADY_ACTIVE');
      const margin=requiredMargin(intent),available=book.wallet.free;
      if(!Number.isFinite(available)||available<margin)throw new Error('INSUFFICIENT_FREE_KGEN');
      return {ok:true,...intent,intent,requiredMargin:margin,available,
        estimatedLiquidationPrice:Math.max(0,liquidationMark({entry:intent.triggerPrice,c:intent.c,side:intent.side})),
        pnlModel:C_PNL_MODEL,liquidationModel:'SIMULATION_ISOLATED_ZERO_MAINTENANCE_NO_FEES',
        priceObservedAt:observation.at,priceSource:observation.source,simulationOnly:true,executionMode:'SIMULATION'};
    }catch(error){return executionFailure(error)}
  }
  function orderTerms(input){
    const {axis,market}=assertRealTradingAxisMarket({axis:input.axis,market:input.market});
    requireV1TradingC(input.c);
    const c=normalizeSignedC(input.c),side=signedPositionSide(c,input.side);
    const lots=integerRange(input.lots,'LOTS',1,100);
    const triggerPrice=input.triggerPrice==null?null:finitePositive(input.triggerPrice,'TRIGGER_PRICE');
    const stopPrice=input.stopPrice==null?null:finitePositive(input.stopPrice,'STOP_PRICE');
    const takeProfitPrice=input.takeProfitPrice==null?null:finitePositive(input.takeProfitPrice,'TAKE_PROFIT_PRICE');
    return {axis,market,c,side,lots,triggerPrice,stopPrice,takeProfitPrice};
  }
  function pendingOrder(){
    try{
      const pending=readSession()?.pendingOrder;
      if(!pending)return null;
      const terms=orderTerms(JSON.parse(pending.fingerprint));
      if(JSON.stringify(terms)!==pending.fingerprint)return null;
      return {...terms,clientRequestId:pending.requestId};
    }catch{return null}
  }
  async function mutate(path,input){
    if(writeBusy)return executionFailure(new Error('TRANSACTION_IN_PROGRESS'));
    writeBusy=true;
    try{
      const session=readSession();
      if(!session||(path!=='/api/v1/order'&&session.token!==bookToken))throw new Error('PREVIEW_BOOK_UNAVAILABLE');
      let body=input,requestId=null;
      if(path==='/api/v1/order'){
        const terms=orderTerms(input),fingerprint=JSON.stringify(terms),pending=session.pendingOrder;
        if(pending&&pending.fingerprint!==fingerprint)throw new Error('PREVIEW_ORDER_UNRESOLVED');
        if(!pending){
          const checked=preview(terms);
          if(!checked.ok)return checked;
        }
        requestId=pending?.requestId??input.clientRequestId??createK11520PreviewRequestId();
        if(typeof requestId!=='string'||!PREVIEW_REQUEST_PATTERN.test(requestId))throw new Error('INVALID_REQUEST_ID');
        body={...terms,requestId};
        if(!pending)saveSession({...session,pendingOrder:{requestId,fingerprint}});
      }
      let reply;
      try{reply=await request(path,{method:'POST',body,token:session.token})}
      catch(error){
        if(error?.message==='PREVIEW_SESSION_UNAUTHORIZED'){status='PREVIEW_SESSION_UNAUTHORIZED';throw error}
        throw new Error(requestId?'PREVIEW_ORDER_UNRESOLVED':'PREVIEW_ACTION_UNRESOLVED');
      }
      const {data}=reply,accepted=reply.ok&&data.ok===true&&(!requestId||typeof data.order?.orderId==='string');
      const rejected=data.ok===false&&data.reason!=='REQUEST_CONFLICT'&&
        (reply.status===400||reply.status===409||(reply.status===503&&data.reason==='WAITING_VALID_QUOTE'));
      if(!accepted&&!rejected)throw new Error(requestId?'PREVIEW_ORDER_UNRESOLVED':'PREVIEW_ACTION_UNRESOLVED');
      if(requestId){
        const latest=readSession();
        if(latest?.token===session.token&&latest.pendingOrder?.requestId===requestId){
          // Failure to clear leaves the already-known request safely replayable.
          try{saveSession({...latest,pendingOrder:null})}catch{}
        }
      }
      if(!accepted)return executionFailure(data);
      if(readSession()?.token!==session.token)throw new Error('PREVIEW_SESSION_CHANGED');
      try{await loadBook(session)}catch{status='PREVIEW_BOOK_UNAVAILABLE'}
      return {...data,...(requestId?{status:'PENDING_TRIGGER'}:{}),executionMode:'SIMULATION'};
    }catch(error){return executionFailure(error)}
    finally{writeBusy=false}
  }

  const adapter=Object.freeze({
    name:'PREVIEW_SIMULATION_ADAPTER',mode:'SIMULATION',source:'SAME_ORIGIN_PREVIEW',enabled:true,
    snapshot,marketSnapshot,quote,preview,refresh,pendingOrder,
    retryPendingOrder:()=>{const pending=pendingOrder();return pending?mutate('/api/v1/order',pending):
      Promise.resolve(executionFailure(new Error('NO_UNRESOLVED_PREVIEW_ORDER')))},
    login:async({name}={})=>{try{
      const session=await ensureSession(undefined,typeof name==='string'?name.slice(0,40):undefined);
      await loadBook(session);
      return {ok:true,playerId:session.playerId};
    }catch(error){return executionFailure(error)}},
    submit:input=>mutate('/api/v1/order',input),
    cancel:orderId=>mutate('/api/v1/order/cancel',{orderId}),
    close:positionId=>mutate('/api/v1/order/close',{positionId}),
    observe:()=>executionFailure(new Error('SERVER_OWNS_EXECUTION_QUOTE')),
    tick:()=>({ok:true,events:[]}),
  });
  simulationExecutionAdapters.add(adapter);
  return adapter;
}

// A simulation-only controller over the existing order/settlement owner. It has
// no timer, persistence, DOM, provider, wallet or on-chain adapter fallback.
// Reload starts disarmed. A caller must supply current Player Life context and
// explicitly arm every strategy/risk parameter; market signals alone cannot arm.
export function createSimulationAutopilot({adapter,getContext}={}){
  if(!simulationExecutionAdapters.has(adapter))throw new Error('SIMULATION_ADAPTER_REQUIRED');
  if(typeof getContext!=='function')throw new Error('PLAYER_CONTEXT_REQUIRED');
  let state='DISARMED',reason=null,config=null,contextId=null,generation=0,busy=false;
  let submittedOrders=0,lastIssuedSide=null,realizedPnl=0;
  const ownedOrders=new Set(),requestedCloses=new Set();
  const context=()=>{
    const value=getContext(),id=typeof value==='string'?value:value?.id;
    if(typeof id!=='string'||!id.trim())throw new Error('PLAYER_CONTEXT_REQUIRED');
    if(value?.readOnly===true)throw new Error('READ_ONLY_CONTEXT');
    return id;
  };
  const snapshot=()=>({simulationOnly:true,executionMode:'SIMULATION',state,reason,busy,
    config:config?{...config}:null,contextId,submittedOrders,lastIssuedSide,realizedPnl,
    orderIds:[...ownedOrders],signerRequested:false,broadcast:false});
  const halt=message=>{state='STOPPED';reason=message;generation++;return {ok:false,reason:message,...snapshot()}};
  const check=token=>{
    if(token!==generation||state==='STOPPED'||state==='DISARMED')throw new Error('AUTOPILOT_STOPPED');
    if(adapter.mode!=='SIMULATION'||adapter.enabled!==true)throw new Error('SIMULATION_ADAPTER_REQUIRED');
    if(context()!==contextId)throw new Error('PLAYER_CONTEXT_CHANGED');
  };
  const mutate=(action,token)=>{
    check(token);
    if(simulationAutopilotMutationGuards.has(adapter))throw new Error('ACTION_IN_PROGRESS');
    simulationAutopilotMutationGuards.set(adapter,()=>check(token));
    try{return action()}finally{simulationAutopilotMutationGuards.delete(adapter)}
  };
  const active=book=>({
    pending:book.orders.filter(o=>o.axis===config.axis&&o.status==='PENDING'),
    open:book.positions.filter(p=>p.axis===config.axis&&p.status==='OPEN'),
  });
  const inspect=book=>{
    const orders=book.orders.filter(o=>ownedOrders.has(o.orderId));
    if(orders.length!==ownedOrders.size)throw new Error('AUTOPILOT_ORDER_MISSING');
    if(orders.some(o=>o.status==='REJECTED'))throw new Error('AUTOPILOT_ORDER_REJECTED');
    if(orders.some(o=>o.status==='CANCELLED'))throw new Error('AUTOPILOT_ORDER_CANCELLED');
    const {pending,open}=active(book);
    if(pending.length+open.length>1||[...pending,...open].some(x=>!ownedOrders.has(x.orderId)))throw new Error('AXIS_OWNER_CHANGED');
    const settled=book.receipts.filter(r=>r.kind==='SETTLEMENT'&&ownedOrders.has(r.orderId));
    realizedPnl=settled.reduce((sum,r)=>sum+r.realizedPnl,0);
    if(!Number.isFinite(realizedPnl))throw new Error('INVALID_SETTLEMENT_RECEIPT');
    if(settled.some(r=>r.status==='LIQUIDATED'))throw new Error('AUTOPILOT_LIQUIDATED');
    if(settled.some(r=>r.status==='CLOSED'&&!requestedCloses.has(r.positionId)))throw new Error('POSITION_CLOSED_EXTERNALLY');
    return {pending,open};
  };
  const arm=input=>{
    if(busy)return {ok:false,reason:'ACTION_IN_PROGRESS'};
    if(state!=='DISARMED'&&state!=='STOPPED')return {ok:false,reason:'ALREADY_ARMED'};
    try{
      const id=context(),binding=assertRealTradingAxisMarket(input||{});
      const cMagnitude=finitePositive(input?.cMagnitude,'C_MAGNITUDE');requireV1TradingC(cMagnitude);
      const next={axis:binding.axis,market:binding.market,cMagnitude,
        lots:integerRange(input?.lots,'LOTS',1,100),longAbove:finitePositive(input?.longAbove,'LONG_ABOVE'),
        shortBelow:finitePositive(input?.shortBelow,'SHORT_BELOW'),maxLossKgen:finitePositive(input?.maxLossKgen,'MAX_LOSS_KGEN'),
        maxOrders:integerRange(input?.maxOrders,'MAX_ORDERS',1,Number.MAX_SAFE_INTEGER)};
      if(next.shortBelow>=next.longAbove)throw new Error('SIGNAL_THRESHOLDS_OVERLAP');
      for(const key of ['longStopPrice','longTakeProfitPrice','shortStopPrice','shortTakeProfitPrice'])next[key]=input?.[key]==null?null:finitePositive(input[key],key.toUpperCase());
      for(const [side,c,trigger] of [['long',cMagnitude,next.longAbove],['short',-cMagnitude,next.shortBelow]]){
        buildExecutionOrderIntent({...next,c,currentPrice:trigger,triggerPrice:trigger,
          stopPrice:next[side+'StopPrice'],takeProfitPrice:next[side+'TakeProfitPrice']});
      }
      const book=adapter.snapshot();
      if(book.orders.some(o=>o.axis===next.axis&&o.status==='PENDING')||book.positions.some(p=>p.axis===next.axis&&p.status==='OPEN'))throw new Error('AXIS_ALREADY_ACTIVE');
      if(context()!==id)throw new Error('PLAYER_CONTEXT_CHANGED');
      config=Object.freeze(next);contextId=id;submittedOrders=0;lastIssuedSide=null;realizedPnl=0;
      ownedOrders.clear();requestedCloses.clear();generation++;state='ARMED';reason=null;
      return {ok:true,...snapshot()};
    }catch(error){return halt(/^[A-Z_]+$/.test(error?.message)?error.message:'INVALID_AUTOPILOT_CONFIG')}
  };
  const closeConfirmed=async(position,now,token)=>{
    check(token);requestedCloses.add(position.positionId);
    const result=await mutate(()=>adapter.close(position.positionId,{now}),token);check(token);
    const book=adapter.snapshot(),receipt=result?.receipt;
    const closed=book.positions.find(p=>p.positionId===position.positionId);
    if(!result?.ok||receipt?.kind!=='SETTLEMENT'||receipt.positionId!==position.positionId||receipt.status!=='CLOSED'||
       receipt.simulationOnly!==true||receipt.marginAfter!==0||closed?.status!=='CLOSED'||
       !book.receipts.some(r=>r.receiptId===receipt.receiptId&&r.positionId===position.positionId&&r.status==='CLOSED'))throw new Error('CLOSE_NOT_CONFIRMED');
    inspect(book);return book;
  };
  const step=async({now=Date.now()}={})=>{
    if(busy)return {ok:false,reason:'ACTION_IN_PROGRESS'};
    if(state==='DISARMED'||state==='STOPPED')return {ok:false,...snapshot(),reason:'AUTOPILOT_NOT_ARMED',stopReason:reason};
    busy=true;const token=generation;
    try{
      check(token);
      if(!Number.isSafeInteger(now)||now<0)throw new Error('INVALID_TIMESTAMP');
      let book=adapter.snapshot();const {pending,open}=inspect(book);
      const quote=adapter.quote(config.market,{now});
      if(!quote||!Number.isFinite(quote.price)||quote.price<=0||!Number.isSafeInteger(quote.at)||quote.at>now||now-quote.at>SIMULATION_QUOTE_MAX_AGE_MS)throw new Error('STALE_PRICE');
      const pnl=realizedPnl+open.reduce((sum,p)=>sum+positionRisk({...p,mark:quote.price}).pnl,0);
      if(pnl<=-config.maxLossKgen){
        if(open.length){state='CLOSING';await closeConfirmed(open[0],now,token)}
        return halt('LOSS_LIMIT_REACHED');
      }
      if(pending.length){state='PENDING_TRIGGER';return {ok:true,...snapshot()}}
      const side=quote.price>=config.longAbove?'LONG':quote.price<=config.shortBelow?'SHORT':null;
      if(!side){state=open.length?'OPEN_POSITION':'WAIT_SIGNAL';return {ok:true,...snapshot()}}
      if(open[0]?.side===side){state='OPEN_POSITION';return {ok:true,...snapshot()}}
      if(open.length){state='CLOSING';book=await closeConfirmed(open[0],now,token)}
      check(token);
      if(realizedPnl<=-config.maxLossKgen)return halt('LOSS_LIMIT_REACHED');
      if(submittedOrders>=config.maxOrders)return halt('ORDER_LIMIT_REACHED');
      if(side===lastIssuedSide){state='WAIT_NEW_SIGNAL';return {ok:true,...snapshot()}}
      const key=side==='LONG'?'long':'short',input={axis:config.axis,market:config.market,
        lots:config.lots,c:side==='LONG'?config.cMagnitude:-config.cMagnitude,
        currentPrice:quote.price,triggerPrice:quote.price,stopPrice:config[key+'StopPrice'],takeProfitPrice:config[key+'TakeProfitPrice']};
      const preview=await adapter.preview(input,{now});check(token);
      if(!preview?.ok)throw new Error('AUTOPILOT_PREVIEW_REJECTED');
      const result=mutate(()=>adapter.submit(input,{now}),token);
      if(result?.ok&&typeof result.order?.orderId==='string'){
        ownedOrders.add(result.order.orderId);submittedOrders++;lastIssuedSide=side;
      }
      check(token);
      if(!result?.ok||result.status!=='PENDING_TRIGGER'||result.order?.status!=='PENDING'||!ownedOrders.has(result.order?.orderId))throw new Error('AUTOPILOT_SUBMIT_UNCONFIRMED');
      state='PENDING_TRIGGER';return {ok:true,...snapshot()};
    }catch(error){
      if(token!==generation)return {ok:false,reason:reason||'AUTOPILOT_STOPPED',...snapshot()};
      return halt(/^[A-Z_]+$/.test(error?.message)?error.message:'AUTOPILOT_ACTION_FAILED');
    }finally{busy=false}
  };
  // Stops decisions only. Existing orders/positions remain in the original
  // ledger for explicit cancellation/close; a fault never retries mutations.
  return Object.freeze({arm,step:async options=>{
    const result=await step(options);return {...result,busy};
  },stop:()=>halt('USER_STOPPED'),snapshot});
}

export function assertRealExecutionPriceSource({priceSource,source,simulationOnly,quoteState}={}){
  if(simulationOnly===true||[priceSource,source].some(value=>typeof value==='string'&&/SIMULATION/.test(value)))throw new Error('SIMULATION_PRICE_NOT_REAL');
  if(quoteState!==undefined&&quoteState!=='LIVE')throw new Error('REAL_QUOTE_NOT_LIVE');
}

export function buildRealTradingOrderIntent({
  axis,market,settlementMarket,chainId=56,side,lots,c,price,priceUnit,
  walletAddress,brainAddress,positionEngineAddress,
  feedProvenanceVerified=false,humanMainnetAuthorization=false,priceSource,source,simulationOnly,quoteState
}={}){
  assertRealExecutionPriceSource({priceSource,source,simulationOnly,quoteState});
  const binding=assertRealTradingAxisMarket({axis,market,chainId});
  assertRealTradingSettlementMarket({axis,market:settlementMarket,chainId});
  if(priceUnit!==binding.settlement.quoteCurrency)throw new Error('EXPLICIT_SETTLEMENT_PRICE_UNIT_REQUIRED');
  if((priceSource??source)!=='ONCHAIN_USD_SETTLEMENT_ORACLE'||
      (source!==undefined&&source!=='ONCHAIN_USD_SETTLEMENT_ORACLE')||quoteState!=='LIVE')throw new Error('BOUND_USD_SETTLEMENT_QUOTE_REQUIRED');
  const trader=normalizeAddress(walletAddress,'WALLET_ADDRESS');
  if(/^0x0{40}$/i.test(trader))throw new Error('WALLET_ADDRESS_INVALID');
  const eligibility=realTradingEligibility({axis,market,chainId,feedProvenanceVerified,brainAddress,positionEngineAddress,humanMainnetAuthorization});
  if(!eligibility.metadataReady)throw new Error(`REAL_TRADING_BLOCKED:${eligibility.metadataBlockers.join(',')}`);
  if([brainAddress,positionEngineAddress].some(value=>String(value).toLowerCase()===trader.toLowerCase()))throw new Error('ORDER_ROLE_ADDRESS_COLLISION');
  const normalizedLots=integerRange(lots,'LOTS',1,100);
  const signedC=requireV1TradingC(normalizeSignedC(c)),leverage=Math.abs(signedC);
  const observedPrice=finitePositive(price,'PRICE');
  const direction=signedPositionSide(signedC,side);
  return Object.freeze({
    schema:'KAIOS_11520_REAL_TRADING_ORDER_INTENT_V1',
    axis:binding.axis,market:binding.market,contractMarket:binding.contractMarket,chainId:binding.chainId,
    trader,side:direction,lots:normalizedLots,c:signedC,leverage,
    observedPrice,priceUnit:binding.settlement.quoteCurrency,settlementMarket:binding.settlement.market,
    referenceMarket:binding.reference.market,priceSource:'ONCHAIN_USD_SETTLEMENT_ORACLE',
    bindingVerification:'INPUT_METADATA_ONLY_NOT_CHAIN_VERIFIED',
    brainAddress:normalizeAddress(brainAddress,'BRAIN_ADDRESS'),
    positionEngineAddress:normalizeAddress(positionEngineAddress,'POSITION_ENGINE_ADDRESS'),
    transactionPayload:null,calldata:null,executionReady:false,signerRequested:false,broadcast:false,
    status:'UNSIGNED_ORDER_INTENT_ONLY',blockers:BSC56_EXECUTION_BLOCKERS
  });
}

// ABI fragments are the existing reviewed organs, not a second settlement engine.
export const TESTNET_EXECUTION_ABI=Object.freeze({
  testToken:['function balanceOf(address) view returns(uint256)','function decimals() view returns(uint8)',
    'function allowance(address,address) view returns(uint256)','function approve(address,uint256) returns(bool)','function faucet()',
    'event Approval(address indexed owner,address indexed spender,uint256 value)',
    'event Transfer(address indexed from,address indexed to,uint256 value)'],
  brainProxy:['function kgen() view returns(address)','function principalOf(address) view returns(uint256)',
    'function lockedPrincipalOf(address) view returns(uint256)','function availablePrincipal(address) view returns(uint256)',
    'function SETTLEMENT_ROLE() view returns(bytes32)','function hasRole(bytes32,address) view returns(bool)',
    'function depositMargin(uint256) returns(uint256)','function withdrawMargin(uint256)',
    'event MarginDeposited(address indexed user,uint256 requestedWei,uint256 receivedWei)',
    'event MarginWithdrawn(address indexed user,uint256 amountWei)'],
  orderTriggerEngine:['function brain() view returns(address)','function engine() view returns(address)','function nextOrderId() view returns(uint256)',
    'function createOrder(uint8,int256,uint256,uint256) returns(uint256)','function cancelOrder(uint256)',
    'function closePosition(uint256)',
    'function order(uint256) view returns(tuple(uint256 orderId,address trader,uint8 market,int256 c,uint256 lots,uint256 triggerPrice,uint256 createdAt,uint256 triggeredAt,uint256 observedPrice,uint256 fillPrice,uint256 positionId,uint8 status,uint256 previousPrice,uint256 observedAt,uint256 observationSequence))',
    'function fillReceipt(uint256) view returns(tuple(uint256 orderId,uint256 positionId,address trader,uint8 market,int256 c,uint256 lots,uint256 createdAt,uint256 triggeredAt,uint256 previousPrice,uint256 triggerPrice,uint256 observedPrice,uint256 fillPrice,uint256 walletBefore,uint256 marginLocked,uint256 walletAfter,int8 side,uint256 observationSequence))',
    'event OrderCreated(uint256 indexed orderId,address indexed trader)',
    'event OrderFilled(uint256 indexed orderId,uint256 indexed positionId,uint256 price)',
    'event OrderTerminated(uint256 indexed orderId,uint8 status)'],
  positionEngine:['function brainSettlement() view returns(address)','function executor() view returns(address)',
    'function readMarketPrice(uint8) view returns(uint256 priceWad,uint256 observedAt,uint8 validSources)',
    'function marketConfig(uint8) view returns(uint16 initialMarginBps,uint16 maintenanceMarginBps,uint32 maxOracleAge,uint256 minPriceWad,uint256 maxPriceWad,bool enabled)',
    'function positionSnapshot(uint256) view returns(tuple(address trader,uint8 market,int256 sizeWad,uint256 collateralWad,uint256 entryPriceWad,uint64 openedAt,uint64 closedAt,uint256 exitPriceWad,int256 rawPnlWad,int256 realizedPnlWad,uint256 badDebtWad,uint8 status))',
    'function orderTerms(uint256) view returns(uint256 orderId,int256 cWad,uint256 lots,uint256 lastPrice,uint256 observedAt,uint256 observationSequence)',
    'function liquidationBoundary(uint256) view returns(uint256)',
    'function markPosition(uint256) view returns(int256 unrealizedPnlWad,int256 equityWad,uint256 maintenanceMarginWad,bool liquidatable)',
    'function settlementReceipt(uint256) view returns(tuple(uint256 positionId,uint256 orderId,uint8 market,int256 cWad,uint256 lots,uint256 entryPrice,uint256 liquidationTrigger,uint256 previousPrice,uint256 observedPrice,uint256 observedAt,uint256 settledAt,uint256 marginBefore,uint256 marginAfter,int256 rawPnl,int256 realizedPnl,uint256 badDebt,uint8 status,address trader,int8 side,uint256 settlementPrice,uint256 triggeredAt,uint256 observationSequence))',
    'event PositionOpened(uint256 indexed positionId,address indexed trader,uint8 indexed market,int256 sizeWad,uint256 collateralWad,uint256 entryPriceWad,bytes32 positionKey)',
    'event PositionClosed(uint256 indexed positionId,uint256 exitPriceWad,int256 rawPnlWad,int256 realizedPnlWad,uint256 badDebtWad)',
    'event PositionLiquidated(uint256 indexed positionId,uint256 markPriceWad,int256 rawPnlWad,int256 realizedPnlWad,uint256 badDebtWad)']
});
// Opt-in only for a manifest-bound candidate deployment. Never call these on the
// old public rehearsal or turn missing methods into fabricated zero balances.
export const CAPITAL_EXECUTION_ABI=Object.freeze({
  brainProxy:['function playerClaimable(address) view returns(uint256)','function settlementCapital() view returns(uint256)',
    'function reservedSettlementLiability() view returns(uint256)','function availableRiskCapacity() view returns(uint256)',
    'function settlementClaims(bytes32) view returns(address user,uint256 orderId,uint256 positionId,uint256 dueWei,uint256 paidWei,uint256 remainingWei,uint256 createdAt,uint256 updatedAt)',
    'function claimSettlement(bytes32) returns(uint256)',
    'event SettlementClaimRecorded(bytes32 indexed positionKey,address indexed user,uint256 dueWei,uint256 paidWei,uint256 remainingWei)',
    'event SettlementClaimPaid(bytes32 indexed positionKey,address indexed user,uint256 paidWei,uint256 remainingWei)'],
  positionEngine:['function previewLiquidationBoundary(uint8,int256,uint256,uint256) view returns(uint256)','function positionKey(uint256) view returns(bytes32)']
});

const REVIEW_COMMON_FIELDS=['chainId','action','walletAddress','nonce','gasLimit','gasPriceWei','maximumGasFeeWei','deployment','contractAddress'];

function snapshotBsc56ReviewInput(input,fields){
  // Read only data descriptors once. Hashing and construction share this bounded
  // snapshot, so a getter/mutation cannot swap the reviewed target or amount.
  // Browser JS cannot reliably detect every Proxy; no original property is read
  // after snapshotting. No getter or toJSON hook is intentionally evaluated.
  let nodes=0,bytes=0;const active=new WeakSet(),encoder=new TextEncoder();
  const accountBytes=text=>{bytes+=encoder.encode(text).length;if(bytes>16384)throw new Error('REVIEW_JSON_BYTE_BUDGET_EXCEEDED')};
  const snapshot=(value,depth=0)=>{
    if(++nodes>256||depth>8)throw new Error('REVIEW_JSON_STRUCTURE_BUDGET_EXCEEDED');
    if(value===null||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)){accountBytes(String(value));return value}
    if(typeof value==='string'){if(value.length>1024)throw new Error('REVIEW_JSON_STRING_BUDGET_EXCEEDED');accountBytes(JSON.stringify(value));return value}
    if(!value||typeof value!=='object'||(!Array.isArray(value)&&Object.getPrototypeOf(value)!==Object.prototype))throw new Error('REVIEW_JSON_PLAIN_DATA_REQUIRED');
    if(active.has(value))throw new Error('REVIEW_JSON_CYCLE');active.add(value);
    const descriptors=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(descriptors);
    if(keys.some(k=>typeof k!=='string'))throw new Error('REVIEW_JSON_PLAIN_DATA_REQUIRED');
    for(const key of keys)if(!Object.hasOwn(descriptors[key],'value'))throw new Error('REVIEW_JSON_ACCESSOR_FORBIDDEN');
    let result;
    if(Array.isArray(value)){
      const length=descriptors.length.value;
      if(length>64||keys.length!==length+1)throw new Error('REVIEW_JSON_ARRAY_BUDGET_OR_SHAPE');
      result=[];for(let i=0;i<length;i++){if(!Object.hasOwn(descriptors,String(i)))throw new Error('REVIEW_JSON_ARRAY_BUDGET_OR_SHAPE');result.push(snapshot(descriptors[i].value,depth+1))}
    }else{
      if(keys.length>32)throw new Error('REVIEW_JSON_STRUCTURE_BUDGET_EXCEEDED');result={};
      for(const key of keys){if(key.length>128)throw new Error('REVIEW_JSON_STRING_BUDGET_EXCEEDED');accountBytes(JSON.stringify(key));Object.defineProperty(result,key,{value:snapshot(descriptors[key].value,depth+1),enumerable:true,writable:true,configurable:true})}
    }
    accountBytes('[]'+',:'.repeat(keys.length));active.delete(value);return result;
  };
  if(!input||Object.getPrototypeOf(input)!==Object.prototype)throw new Error('REVIEW_INPUT_PLAIN_DATA_REQUIRED');
  const descriptors=Object.getOwnPropertyDescriptors(input);
  if(Reflect.ownKeys(descriptors).length>32)throw new Error('REVIEW_JSON_STRUCTURE_BUDGET_EXCEEDED');
  const selected={};
  for(const key of fields){
    if(!Object.hasOwn(descriptors,key))continue;
    if(!Object.hasOwn(descriptors[key],'value'))throw new Error('REVIEW_JSON_ACCESSOR_FORBIDDEN');
    selected[key]=snapshot(descriptors[key].value);
  }
  return selected;
}

function bsc56ReviewTools(ethers){
  if(typeof ethers?.Interface!=='function'||typeof ethers?.getAddress!=='function'||typeof ethers?.keccak256!=='function'||typeof ethers?.toUtf8Bytes!=='function')throw new Error('REVIEWED_ABI_CODEC_REQUIRED');
  const uint=(value,label,{zero=false,max=(1n<<256n)-1n}={})=>{
    if(typeof value!=='string'||value.length>78||!/^(0|[1-9][0-9]*)$/.test(value))throw new Error(label+'_EXACT_UINT_STRING_REQUIRED');
    const n=BigInt(value);if((!zero&&n===0n)||n>max)throw new Error(label+'_OUT_OF_RANGE');return n;
  };
  const address=(value,label)=>{
    try{const result=ethers.getAddress(value);if(/^0x0{40}$/i.test(result))throw new Error();return result}
    catch{throw new Error(label+'_INVALID')}
  };
  const hash=(value,label)=>{if(typeof value!=='string'||!/^0x[0-9a-fA-F]{64}$/.test(value)||/^0x0{64}$/i.test(value))throw new Error(label+'_INVALID');return value.toLowerCase()};
  const canonical=value=>{
    if(value===null||typeof value==='string'||typeof value==='boolean')return JSON.stringify(value);
    if(typeof value==='number'&&Number.isSafeInteger(value))return JSON.stringify(value);
    if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
    if(value&&Object.getPrototypeOf(value)===Object.prototype)return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
    throw new Error('BINDING_JSON_REQUIRED');
  };
  const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value)}return value};
  return {uint,address,hash,canonical,freeze};
}

function readBsc56Fees(input,uint){
  const nonce=uint(input.nonce,'NONCE',{zero:true,max:(1n<<64n)-1n});
  const gasLimit=uint(input.gasLimit,'GAS_LIMIT',{max:(1n<<64n)-1n}),gasPrice=uint(input.gasPriceWei,'GAS_PRICE');
  const gasCap=uint(input.maximumGasFeeWei,'GAS_FEE_CAP');
  const gasExposure=gasLimit*gasPrice;if(gasExposure>gasCap)throw new Error('GAS_FEE_CAP_EXCEEDED');
  return {nonce,gasLimit,gasPrice,gasCap,gasExposure};
}

// Pure build/review seam for the existing custody organ. This never creates a
// provider, asks a wallet, signs, submits, mutates a ledger, or claims readiness.
// The expected digest must come from the reviewed deployment registry, never
// from the same untrusted page-storage object as the proposed binding.
export function buildBsc56UnsignedCustodyReview(input={}, {ethers,expectedBindingDigest}={}){
  input=snapshotBsc56ReviewInput(input,[...REVIEW_COMMON_FIELDS,'amountWei','positionKey','spenderAddress']);
  if(input.chainId!==KGEN_CHAIN_ID)throw new Error('BSC56_CHAIN_REQUIRED');
  if(!['approve','depositMargin','withdrawMargin','claimSettlement'].includes(input.action))throw new Error('BSC56_CUSTODY_ACTION_NOT_SUPPORTED');
  const {uint,address,hash,canonical,freeze}=bsc56ReviewTools(ethers);
  const wallet=address(input.walletAddress,'WALLET'),token=KGEN_TOKEN_ADDRESS;
  const amount=input.action==='claimSettlement'?null:uint(input.amountWei,'AMOUNT',{zero:input.action==='approve'});
  if(amount===(1n<<256n)-1n)throw new Error('UNLIMITED_APPROVAL_OR_AMOUNT_FORBIDDEN');
  const positionKey=input.action==='claimSettlement'?hash(input.positionKey,'POSITION_KEY'):null;
  if(input.action==='claimSettlement'&&input.amountWei!==undefined)throw new Error('CLAIM_AMOUNT_IS_CONTRACT_STATE');
  const {nonce,gasLimit,gasPrice,gasCap,gasExposure}=readBsc56Fees(input,uint);
  const effects={approve:'Set exact KGEN allowance for the bound Brain; zero revokes. No token transfer occurs in this call.',depositMargin:'Request KGEN transfer into Brain; credit only the actual received token delta.',withdrawMargin:'Request withdrawal of available Brain principal to this wallet; receipt determines actual token delivery.',claimSettlement:'Request repayment of this position claim to its recorded trader principal, limited by funded capital. This is not a wallet withdrawal.'};
  const proposal={CHAIN:{name:'BNB Smart Chain Mainnet',chainId:KGEN_CHAIN_ID},WALLET:wallet,CONTRACT:null,FUNCTION:input.action,TOKEN:{symbol:'KGEN',address:token,decimals:18},AMOUNT:amount===null?{kind:'CONTRACT_RECORDED_CLAIM',positionKey}:{baseUnits:amount.toString(),decimals:18},EXPECTED_EFFECT:effects[input.action],MAXIMUM_EXPOSURE:{nativeGasFeeWei:gasExposure.toString(),approvedGasFeeCapWei:gasCap.toString(),walletTokenDebitWei:input.action==='depositMargin'?amount.toString():'0',allowanceAfterWei:input.action==='approve'?amount.toString():null,principalDebitWei:input.action==='withdrawMargin'?amount.toString():'0'}};
  const blocked=BSC56_REVIEW_BLOCKERS;
  const deployment=input.deployment;
  if(!deployment||deployment.status!=='DEPLOYED_CONFIG_VERIFIED')return freeze({schema:'K11520_BSC56_UNSIGNED_CUSTODY_REVIEW_V1',transactionFormat:'ETHERS_STYLE_UNSIGNED_REVIEW_NOT_EIP1193_RPC',bindingVerification:'INPUT_METADATA_ONLY_NOT_CHAIN_VERIFIED',status:'PROPOSAL_MISSING_DEPLOYED_BINDING',review:proposal,transaction:null,bindingDigest:null,intentDigest:null,blockers:['BSC56_DEPLOYED_BINDING_REQUIRED',...blocked],executionReady:false,signerRequested:false,broadcast:false});
  const digest=ethers.keccak256(ethers.toUtf8Bytes(canonical(deployment)));
  if(digest!==hash(expectedBindingDigest,'EXPECTED_BINDING_DIGEST'))throw new Error('DEPLOYMENT_BINDING_DIGEST_MISMATCH');
  if(deployment.schema!=='K11520_BSC56_DEPLOYMENT_BINDING_V1'||deployment.chainId!==KGEN_CHAIN_ID||deployment.testOnly!==false)throw new Error('BSC56_PRODUCTION_BINDING_REQUIRED');
  if(address(deployment.tokenAddress,'TOKEN')!==token)throw new Error('CANONICAL_KGEN_TOKEN_REQUIRED');
  const brain=address(deployment.brainAddress,'BRAIN'),implementation=address(deployment.brainImplementation,'BRAIN_IMPLEMENTATION');
  if(new Set([wallet,token,brain,implementation].map(a=>a.toLowerCase())).size!==4)throw new Error('CUSTODY_ROLE_ADDRESS_COLLISION');
  if(address(deployment.walletAddress,'BOUND_WALLET')!==wallet||uint(deployment.pendingNonce,'BOUND_NONCE',{zero:true,max:(1n<<64n)-1n})!==nonce)throw new Error('WALLET_NONCE_BINDING_MISMATCH');
  for(const key of ['tokenCodeHash','brainCodeHash','implementationCodeHash','brainSourceHash','abiHash','blockHash'])hash(deployment[key],key.toUpperCase());
  if(typeof deployment.reviewedCommit!=='string'||! /^[0-9a-f]{40}$/.test(deployment.reviewedCommit))throw new Error('REVIEWED_COMMIT_REQUIRED');
  uint(deployment.blockNumber,'READBACK_BLOCK');
  if(deployment.accountingModel!=='ISOLATED_SETTLEMENT_CAPITAL_V1')throw new Error('CAPITAL_ABI_CAPABILITY_REQUIRED');
  if(input.action==='approve'){
    const oldAllowance=uint(deployment.allowanceWei,'BOUND_ALLOWANCE',{zero:true});
    if(oldAllowance>0n&&amount>0n)throw new Error('ALLOWANCE_RESET_CONFIRMATION_REQUIRED');
    proposal.MAXIMUM_EXPOSURE.allowanceAtReadbackWei=oldAllowance.toString();
    proposal.MAXIMUM_EXPOSURE.allowanceTransitionUpperBoundWei=(oldAllowance+amount).toString();
    if(oldAllowance>0n)proposal.EXPECTED_EFFECT+=' Existing allowance may be consumed before revocation mines; re-read allowance after confirmation.';
  }
  const fragments=[TESTNET_EXECUTION_ABI.testToken.find(f=>f.startsWith('function approve(')),...TESTNET_EXECUTION_ABI.brainProxy.filter(f=>/^function (depositMargin|withdrawMargin)\(/.test(f)),CAPITAL_EXECUTION_ABI.brainProxy.find(f=>f.startsWith('function claimSettlement('))];
  const abiHash=ethers.keccak256(ethers.toUtf8Bytes(canonical(fragments)));
  if(deployment.abiHash.toLowerCase()!==abiHash)throw new Error('CUSTODY_ABI_HASH_MISMATCH');
  const args=input.action==='approve'?[brain,amount.toString()]:input.action==='claimSettlement'?[positionKey]:[amount.toString()];
  const data=new ethers.Interface(fragments).encodeFunctionData(input.action,args);
  const target=input.action==='approve'?token:brain;
  if(input.spenderAddress!==undefined&&address(input.spenderAddress,'SPENDER')!==brain)throw new Error('BRAIN_SPENDER_MISMATCH');
  if(input.contractAddress!==undefined&&address(input.contractAddress,'CONTRACT')!==target)throw new Error('CUSTODY_TARGET_MISMATCH');
  proposal.CONTRACT=target;if(input.action==='approve')proposal.SPENDER=brain;
  const transaction={chainId:KGEN_CHAIN_ID,type:0,from:wallet,to:target,nonce:nonce.toString(),data,value:'0',gasLimit:gasLimit.toString(),gasPrice:gasPrice.toString()};
  const intentDigest=ethers.keccak256(ethers.toUtf8Bytes(canonical({bindingDigest:digest,transaction})));
  return freeze({schema:'K11520_BSC56_UNSIGNED_CUSTODY_REVIEW_V1',transactionFormat:'ETHERS_STYLE_UNSIGNED_REVIEW_NOT_EIP1193_RPC',bindingVerification:'INPUT_METADATA_ONLY_NOT_CHAIN_VERIFIED',status:'UNSIGNED_REVIEW_ONLY',review:proposal,transaction,bindingDigest:digest,intentDigest,blockers:blocked,replayProtection:'FRESH_WALLET_NONCE_REQUIRED_AT_CONFIRMATION',executionReady:false,signerRequested:false,broadcast:false});
}

// Build a review for the existing OrderTrigger ABI. The separate digest commits
// to a reviewed chain readback, including its market, observation and account.
// The caller must obtain that digest independently of the proposed input.
export function buildBsc56UnsignedOrderReview(input={}, {ethers,expectedBindingDigest,nowMs=Date.now()}={}){
  input=snapshotBsc56ReviewInput(input,[...REVIEW_COMMON_FIELDS,'axis','market','settlementMarket','cWad','lots','triggerPriceWad','triggerUnit','maximumMarginWei','positionId']);
  const {uint,address,hash,canonical,freeze}=bsc56ReviewTools(ethers);
  if(input.chainId!==KGEN_CHAIN_ID)throw new Error('BSC56_CHAIN_REQUIRED');
  const creating=input.action==='createOrder';
  if(!creating&&input.action!=='closePosition')throw new Error('BSC56_ORDER_ACTION_NOT_SUPPORTED');
  const market=assertRealTradingAxisMarket(input);
  assertRealTradingSettlementMarket({axis:input.axis,market:input.settlementMarket,chainId:input.chainId});
  const wallet=address(input.walletAddress,'WALLET');
  const fee=readBsc56Fees(input,uint);
  const amount={market:market.settlement.market,referenceMarket:market.reference.market,
    settlementUnit:market.settlement.quoteCurrency,contractMarket:market.contractMarket,axis:market.axis};
  const exposure={nativeGasFeeWei:fee.gasExposure.toString(),approvedGasFeeCapWei:fee.gasCap.toString(),walletTokenDebitWei:'0'};
  const wad=10n**18n;
  const maxPriceWad=10n**36n;
  let args, margin=0n, magnitude=0n, trigger=0n;
  if(creating){
    if(input.positionId!==undefined)throw new Error('UNEXPECTED_POSITION_ID');
    if(typeof input.cWad!=='string'||!/^[-]?[1-9][0-9]{0,18}$/.test(input.cWad))throw new Error('INVALID_SIGNED_C_WAD');
    magnitude=BigInt(input.cWad.replace('-',''));
    if(magnitude>wad||magnitude%(10n**15n)!==0n)throw new Error('INVALID_SIGNED_C_WAD');
    requireV1TradingC(Number(magnitude/(10n**15n))/1000);
    const lots=uint(input.lots,'LOTS',{max:100n});
    trigger=uint(input.triggerPriceWad,'TRIGGER_PRICE_WAD',{max:maxPriceWad});
    margin=lots*wad;
    const limit=uint(input.maximumMarginWei,'MAXIMUM_MARGIN');
    if(margin>limit)throw new Error('ORDER_MARGIN_CAP_EXCEEDED');
    Object.assign(amount,{cWad:input.cWad,lots:input.lots,triggerPriceWad:input.triggerPriceWad,triggerUnit:input.triggerUnit??'UNCONFIRMED'});
    Object.assign(exposure,{marginAtFillWei:margin.toString(),approvedMarginCapWei:limit.toString()});
    args=[market.contractMarket,input.cWad,input.lots,input.triggerPriceWad];
  }else{
    if(['lots','cWad','triggerPriceWad','triggerUnit','maximumMarginWei'].some(key=>input[key]!==undefined))throw new Error('CLOSE_AMOUNT_IS_POSITION_STATE');
    amount.positionId=uint(input.positionId,'POSITION_ID').toString();
    args=[amount.positionId];
  }
  const review={CHAIN:{chainId:KGEN_CHAIN_ID,name:'BNB Smart Chain Mainnet'},WALLET:wallet,CONTRACT:null,FUNCTION:input.action,
    TOKEN:{address:KGEN_TOKEN_ADDRESS,symbol:'KGEN',decimals:18},AMOUNT:amount,MAXIMUM_EXPOSURE:exposure,
    EXPECTED_EFFECT:creating?'Create a pending order. A later fill may lock isolated KGEN principal.':'Settle this open position to Brain principal or a recorded settlement claim. The wallet balance changes only on withdrawal.'};
  const base={schema:'K11520_BSC56_UNSIGNED_ORDER_REVIEW_V1',transactionFormat:'ETHERS_STYLE_UNSIGNED_REVIEW_NOT_EIP1193_RPC',
    bindingVerification:'INPUT_METADATA_ONLY_NOT_CHAIN_VERIFIED',review,executionReady:false,signerRequested:false,broadcast:false};
  const blockers=BSC56_REVIEW_BLOCKERS;
  const d=input.deployment;
  if(!d||d.status!=='DEPLOYED_CONFIG_VERIFIED'){
    return freeze({...base,status:'PROPOSAL_MISSING_DEPLOYED_BINDING',transaction:null,bindingDigest:null,intentDigest:null,
      blockers:['BSC56_DEPLOYED_BINDING_REQUIRED',...blockers]});
  }
  const digest=ethers.keccak256(ethers.toUtf8Bytes(canonical(d)));
  if(digest!==hash(expectedBindingDigest,'EXPECTED_BINDING_DIGEST'))throw new Error('DEPLOYMENT_BINDING_DIGEST_MISMATCH');
  if(d.schema!=='K11520_BSC56_ORDER_BINDING_V1'||d.chainId!==56||d.testOnly!==false)throw new Error('BSC56_PRODUCTION_BINDING_REQUIRED');
  if(address(d.walletAddress,'BOUND_WALLET')!==wallet||uint(d.pendingNonce,'BOUND_NONCE',{zero:true})!==fee.nonce)throw new Error('WALLET_NONCE_BINDING_MISMATCH');
  if(address(d.tokenAddress,'TOKEN')!==KGEN_TOKEN_ADDRESS)throw new Error('CANONICAL_KGEN_TOKEN_REQUIRED');
  const brain=address(d.brainAddress,'BRAIN'),engine=address(d.positionEngineAddress,'POSITION_ENGINE'),target=address(d.orderTriggerAddress,'ORDER_TRIGGER');
  if(new Set([wallet,KGEN_TOKEN_ADDRESS,brain,engine,target]).size!==5)throw new Error('ORDER_ROLE_ADDRESS_COLLISION');
  if(input.contractAddress!==undefined&&address(input.contractAddress,'CONTRACT')!==target)throw new Error('ORDER_TARGET_MISMATCH');
  const identity=d.identity;
  if(!identity||address(identity.triggerBrain,'TRIGGER_BRAIN')!==brain||address(identity.triggerPosition,'TRIGGER_POSITION')!==engine||
      address(identity.positionExecutor,'POSITION_EXECUTOR')!==target||address(identity.positionBrain,'POSITION_BRAIN')!==brain||
      address(identity.brainToken,'BRAIN_TOKEN')!==KGEN_TOKEN_ADDRESS||identity.positionHasSettlementRole!==true)throw new Error('ORDER_CONTRACT_ROUTING_MISMATCH');
  if(typeof d.reviewedCommit!=='string'||!/^[0-9a-f]{40}$/.test(d.reviewedCommit))throw new Error('REVIEWED_COMMIT_REQUIRED');
  for(const key of ['tokenCodeHash','brainCodeHash','implementationCodeHash','engineCodeHash','triggerCodeHash','sourceBundleHash'])hash(identity[key],key);
  const impl=address(identity.brainImplementation,'BRAIN_IMPLEMENTATION');
  if([wallet,KGEN_TOKEN_ADDRESS,brain,engine,target].includes(impl))throw new Error('ORDER_ROLE_ADDRESS_COLLISION');
  uint(d.blockNumber,'READBACK_BLOCK');
  hash(d.blockHash,'READBACK_BLOCK_HASH');
  const fragments=TESTNET_EXECUTION_ABI.orderTriggerEngine.filter(f=>/^function (createOrder|closePosition)\(/.test(f));
  if(hash(identity.abiHash,'ORDER_ABI_HASH')!==ethers.keccak256(ethers.toUtf8Bytes(canonical(fragments))))throw new Error('ORDER_ABI_HASH_MISMATCH');
  if(creating&&input.triggerUnit!=='USD')throw new Error('EXPLICIT_SETTLEMENT_TRIGGER_UNIT_REQUIRED');
  const q=d.quote;
  if(!q||q.axis!==market.axis||q.market!==market.market||q.settlementMarket!==market.settlement.market||q.contractMarket!==market.contractMarket||
      q.source!=='ONCHAIN_USD_SETTLEMENT_ORACLE'||q.unit!=='USD'||q.validated!==true)throw new Error('BOUND_USD_SETTLEMENT_QUOTE_REQUIRED');
  hash(q.feedSetEvidenceHash,'FEED_SET_EVIDENCE');
  hash(q.usdUsdtBasisEvidenceHash,'USD_USDT_BASIS_EVIDENCE');
  const timestamp=n=>Number.isSafeInteger(n)&&n>0;
  if(!timestamp(nowMs)||!timestamp(d.blockTimeMs)||!timestamp(q.observedAtMs)||!timestamp(q.maxAgeMs)||
      q.observedAtMs>d.blockTimeMs||d.blockTimeMs>nowMs||nowMs-q.observedAtMs>q.maxAgeMs)throw new Error('STALE_OR_FUTURE_SETTLEMENT_OBSERVATION');
  if(!Number.isInteger(q.minimumSources)||!Number.isInteger(q.validSources)||q.minimumSources<2||q.validSources<q.minimumSources||q.validSources>3)throw new Error('SETTLEMENT_SOURCE_QUORUM_REQUIRED');
  const price=uint(q.priceWad,'ORACLE_PRICE_WAD',{max:maxPriceWad});
  const lower=uint(q.minPriceWad,'PRICE_FLOOR',{max:maxPriceWad}),upper=uint(q.maxPriceWad,'PRICE_CEILING',{max:maxPriceWad});
  if(lower>=upper||(creating&&(price<lower||price>upper||trigger<lower||trigger>upper)))throw new Error('ORDER_PRICE_OUT_OF_MARKET_BOUNDS');
  uint(q.sequence,'ORACLE_SEQUENCE');
  review.OBSERVATION={market:market.settlement.market,referenceMarket:market.reference.market,
    priceWad:q.priceWad,unit:q.unit,source:q.source,observedAtMs:q.observedAtMs,blockHash:d.blockHash,sequence:q.sequence};
  if(creating){
    const risk=d.admission;
    if(!risk||risk.state!=='OPEN'||risk.settlementModel!=='FIXED_ENTRY_FLOOR'||risk.custodyEnabled!==true||risk.ordersEnabled!==true||
        !timestamp(risk.capabilityValidUntilMs)||risk.capabilityValidUntilMs<=nowMs)throw new Error('ORDER_ADMISSION_UNAVAILABLE');
    hash(risk.capabilityEvidenceHash,'CAPABILITY_EVIDENCE');
    if(magnitude>uint(risk.maximumCWad,'MARKET_MAX_C'))throw new Error('ORDER_MARKET_C_CAP_EXCEEDED');
    if(margin>uint(risk.availablePrincipalWei,'AVAILABLE_PRINCIPAL',{zero:true}))throw new Error('INSUFFICIENT_MARGIN');
  }else{
    const p=d.position;
    if(!p||p.positionId!==amount.positionId||p.contractMarket!==market.contractMarket||
        address(p.trader,'POSITION_TRADER')!==wallet||p.status!=='OPEN')throw new Error('OPEN_POSITION_OWNER_AND_MARKET_REQUIRED');
    exposure.isolatedPrincipalAtRiskWei=uint(p.collateralWad,'POSITION_COLLATERAL',{zero:true}).toString();
  }
  review.CONTRACT=target;
  const data=new ethers.Interface(fragments).encodeFunctionData(input.action,args);
  const transaction={chainId:56,type:0,from:wallet,to:target,nonce:fee.nonce.toString(),data,value:'0',gasLimit:fee.gasLimit.toString(),gasPrice:fee.gasPrice.toString()};
  const intentDigest=ethers.keccak256(ethers.toUtf8Bytes(canonical({bindingDigest:digest,transaction})));
  return freeze({...base,status:'UNSIGNED_REVIEW_ONLY',transaction,bindingDigest:digest,intentDigest,blockers});
}

// A timed-out wallet prompt cannot be cancelled by JavaScript. Keep its write
// lease across adapter recreation until rejection or mined-receipt reconciliation.
const TESTNET_PENDING_WALLET_REQUESTS=new WeakMap();

/** Public TESTNET only. Caller supplies a repository-reviewed deployment manifest
 * and the vendored ethers v6 codec. No key, arbitrary calldata, keeper/oracle write,
 * mainnet switch, or simulation-ledger mutation is exposed here. Every mutation
 * requires a separate user action invoking one of the named methods below. */
export function createTestnetExecutionAdapter({deployment,ethereum,ethers,receiptTimeoutMs=90000,
  pollMs=1500,rpcTimeoutMs=15000,walletRequestTimeoutMs=120000,onState=()=>{},readOnly=false,exitOnly=false}={}){
  const blank=()=>({mode:'BSC_TESTNET',label:'TESTNET · NO REAL VALUE',status:'NOT_DEPLOYED_OR_AUTHORIZED',
    chainId:97,account:null,wallet:null,orders:[],positions:[],receipts:[],observations:{},transaction:null,
    readOnly:readOnly===true,...readOnly?{readScope:'BALANCES_ONLY',block:null,blockHash:null,rpcReadCount:null,balanceStatus:'UNKNOWN',historyStatus:'NOT_REQUESTED',positionsStatus:'NOT_REQUESTED',pnlStatus:'NOT_REQUESTED',claimsStatus:'NOT_REQUESTED',oracleStatus:'NOT_REQUESTED'}:{},exitOnly:exitOnly===true,deploymentContext:'97:'+String(deployment?.addresses?.brainProxy||'').toLowerCase()});
  let rpcRequestCount=0,state=blank(),busy=false,displayActive=true,generation=0,refreshRevision=0,appliedRefreshRevision=0,refreshFlight=null,lastReadyRefresh=null,legacyPrincipalScope=false,legacyWriteSession=null;
  const copy=value=>JSON.parse(JSON.stringify(value,(_,v)=>typeof v==='bigint'?v.toString():v));
  const snapshot=()=>copy({...state,writeBlocked:readOnly===true||!!ethereum&&TESTNET_PENDING_WALLET_REQUESTS.has(ethereum)});
  const publish=patch=>{state={...state,...patch};try{onState(snapshot())}catch{}return snapshot()};
  const keys=Object.keys(TESTNET_EXECUTION_ABI),validAddress=v=>/^0x[0-9a-fA-F]{40}$/.test(v||'')&&!/^0x0{40}$/i.test(v);
  const a=Object.freeze({...deployment?.addresses}),hashes=Object.freeze({...deployment?.codeHashes});
  const configValid=deployment?.mode==='BSC_TESTNET'&&deployment?.status==='DEPLOYED_CONFIG_VERIFIED'&&deployment?.publicNetwork===true&&deployment?.chainId===97&&deployment?.testOnly===true&&
    deployment?.verified===true&&Number.isSafeInteger(deployment?.deploymentBlock)&&deployment.deploymentBlock>=0&&
    [...keys,'brainImplementation'].every(k=>validAddress(a[k])&&/^0x[0-9a-fA-F]{64}$/.test(hashes[k]||''))&&
    new Set([...keys,'brainImplementation'].map(k=>a[k]?.toLowerCase())).size===keys.length+1&&typeof ethereum?.request==='function'&&typeof ethers?.Interface==='function';
  if(!configValid){
    const blocked=async()=>executionFailure(new Error('EVM_ADAPTER_NOT_DEPLOYED_OR_AUTHORIZED'));
    return Object.freeze({name:'EVM_ADAPTER',mode:'BSC_TESTNET',enabled:false,snapshot,preview:blocked,submit:blocked,
      close:blocked,cancel:blocked,approve:blocked,deposit:blocked,withdraw:blocked,claim:blocked,faucet:blocked,refresh:blocked,recover:blocked,switchChain:blocked,observe:blocked,dispose(){}});
  }
  const capitalEnabled=deployment.capabilities?.settlementCapital==='ISOLATED_V1';
  const pnlModel=deployment.pnlModel||'NOTIONAL_RETURN_V1';
  if(!['NOTIONAL_RETURN_V1','INDEX_DELTA_C_LOTS_V1'].includes(pnlModel))throw new Error('UNSUPPORTED_PNL_MODEL');
  const fromBlock=deployment.deploymentBlock,abi=Object.fromEntries(keys.map(k=>[k,new ethers.Interface([...TESTNET_EXECUTION_ABI[k],...(capitalEnabled?CAPITAL_EXECUTION_ABI[k]||[]:[])])]));
  const req=async(method,params=[],timeoutOverride=null)=>{
    rpcRequestCount++;
    if(readOnly&&!['eth_chainId','eth_accounts','eth_getCode','eth_getStorageAt','eth_blockNumber','eth_getBlockByNumber','eth_getBalance','eth_call','wallet_switchEthereumChain'].includes(method))throw new Error('M1_READ_ONLY_WALLET');
    let timer;
    const timeout=timeoutOverride??(method==='eth_sendTransaction'||method.startsWith('wallet_')?walletRequestTimeoutMs:rpcTimeoutMs);
    let request;
    if(method==='eth_sendTransaction'){
      if(TESTNET_PENDING_WALLET_REQUESTS.has(ethereum))throw new Error('WALLET_REQUEST_UNRESOLVED');
      const lease={from:params[0].from,to:params[0].to,hash:null};TESTNET_PENDING_WALLET_REQUESTS.set(ethereum,lease);
      request=Promise.resolve().then(()=>ethereum.request({method,params})).then(hash=>{lease.hash=hash;return hash},error=>{
        // Only explicit user rejection proves no broadcast. Other errors stay
        // fail-closed: an uncertain provider response is not permission to retry.
        if(Number(error?.code)===4001||error?.code==='ACTION_REJECTED')TESTNET_PENDING_WALLET_REQUESTS.delete(ethereum);
        throw error;
      });
    }else request=ethereum.request({method,params});
    try{return await Promise.race([request,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('RECEIPT_TIMEOUT')),timeout);
    })])}finally{clearTimeout(timer)}
  };
  const hex=n=>`0x${BigInt(n).toString(16)}`,lower=v=>String(v).toLowerCase();
  const wad=v=>BigInt(ethers.parseUnits(String(v),18).toString()),num=v=>Number(ethers.formatUnits(v,18));
  // The repository ships ethers 5; this also accepts ethers 6 test tooling.
  const decoded=value=>{
    if(value?._isBigNumber)return BigInt(value.toString());
    if(Array.isArray(value)){const out=value.map(decoded);let named=value;try{if(value.toObject)named=value.toObject()}catch{}
      for(const key of Object.keys(named))if(!/^\d+$/.test(key))out[key]=decoded(named[key]);return out}
    return value;
  };
  const fail=reason=>{throw new Error(reason)};
  const call=async(k,method,args=[],block='latest')=>decoded(abi[k].decodeFunctionResult(method,
    await req('eth_call',[{to:a[k],data:abi[k].encodeFunctionData(method,args)},block])));
  const identity=async()=>{
    if(BigInt(await req('eth_chainId'))!==97n)fail('WRONG_CHAIN');
    const accounts=await req('eth_accounts');if(!validAddress(accounts?.[0]))fail('DISCONNECTED');return accounts[0];
  };
  const sameSession=async(account,ticket)=>{
    if(ticket!==generation)fail('DISCONNECTED');
    const current=await identity();
    if(ticket!==generation||lower(current)!==lower(account))fail('DISCONNECTED');
  };
  const verify=async(block='latest')=>{
    const account=await identity();
    for(const k of [...keys,'brainImplementation']){const code=await req('eth_getCode',[a[k],block]);if(code==='0x'||lower(ethers.keccak256(code))!==lower(hashes[k]))fail('DEPLOYMENT_CODE_MISMATCH')}
    const implementation=await req('eth_getStorageAt',[a.brainProxy,'0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',block]);
    if(lower(`0x${implementation.slice(-40)}`)!==lower(a.brainImplementation))fail('PROXY_IMPLEMENTATION_MISMATCH');
    const links=await Promise.all([call('brainProxy','kgen',[],block),call('positionEngine','brainSettlement',[],block),call('positionEngine','executor',[],block),
      call('orderTriggerEngine','engine',[],block),call('orderTriggerEngine','brain',[],block),call('testToken','decimals',[],block),call('brainProxy','SETTLEMENT_ROLE',[],block)]);
    if([a.testToken,a.brainProxy,a.orderTriggerEngine,a.positionEngine,a.brainProxy].some((v,i)=>lower(v)!==lower(links[i][0]))||Number(links[5][0])!==18)fail('DEPLOYMENT_LINK_MISMATCH');
    if(!(await call('brainProxy','hasRole',[links[6][0],a.positionEngine],block))[0])fail('SETTLEMENT_ROLE_MISSING');
    return account;
  };
  const marketNames=['BTCUSDT','ETHUSDT','BNBUSDT'],axes=['KX','KY','KZ'];
  const logsFor=async(k,event,topics,to,cache=null)=>{
    const result=[],base=abi[k].encodeFilterTopics(event,topics);
    // One pinned-height event query per refresh, rather than one slow index
    // request per position. Exact indexed-ID filtering remains mandatory below.
    const query=cache&&['OrderFilled','PositionClosed','PositionLiquidated'].includes(event)?base.slice(0,1):base;
    if(to-fromBlock>2000000)fail('RECOVERY_HISTORY_REQUIRES_INDEXER');
    const topicMatch=log=>base.every((expected,i)=>{
      if(expected==null)return true;
      const actual=lower(log.topics?.[i]||'');
      return Array.isArray(expected)?expected.some(v=>lower(v)===actual):lower(expected)===actual;
    });
    const load=async()=>{
      const rows=[];
      const fetchRange=async(start,end)=>{
        try{return await req('eth_getLogs',[{address:a[k],fromBlock:hex(start),toBlock:hex(end),topics:query}])}
        catch(error){
          if(end-start<=2047)throw error;
          const mid=Math.floor((start+end)/2);
          return [...await fetchRange(start,mid),...await fetchRange(mid+1,end)];
        }
      };
      for(let start=fromBlock;start<=to;start+=16384){
        rows.push(...await fetchRange(start,Math.min(to,start+16383)));
      }
      return rows;
    };
    let logs;
    if(cache){
      const key=k+'@'+to+'@'+JSON.stringify(query);
      if(!cache.has(key))cache.set(key,load());
      logs=await cache.get(key);
    }else logs=await load();
    for(const log of logs){
      if(log.removed||lower(log.address)!==lower(a[k])||!topicMatch(log))continue;
      try{const parsed=abi[k].parseLog(log);if(parsed?.name===event)result.push({...log,parsed:{name:parsed.name,args:decoded(parsed.args)}})}catch{}
    }
    return result;
  };
  const txEvidence=async(log,method)=>{
    const r=await req('eth_getTransactionReceipt',[log.transactionHash]);
    if(!r||BigInt(r.status)!==1n||lower(r.blockHash)!==lower(log.blockHash))fail('RECEIPT_NOT_CANONICAL');
    const block=await req('eth_getBlockByNumber',[r.blockNumber,false]);
    if(readOnly&&(!block||lower(block.hash)!==lower(r.blockHash)||lower(r.transactionHash)!==lower(log.transactionHash)||BigInt(r.blockNumber)!==BigInt(log.blockNumber)))fail('RECEIPT_NOT_CANONICAL');
    return {txHash:r.transactionHash,block:Number(BigInt(r.blockNumber)),timestamp:Number(BigInt(block.timestamp))*1000,
      contract:log.address,method,status:'RECEIPT_CONFIRMED',transactionStatus:'RECEIPT_CONFIRMED',executionMode:'BSC_TESTNET'};
  };
  const unknownLegacyPrincipal=()=>({readScope:'LEGACY_PRINCIPAL_ONLY',balanceStatus:'UNKNOWN',historyStatus:'UNKNOWN',historyError:null,
    ordersStatus:'UNKNOWN',positionsStatus:'UNKNOWN',pnlStatus:'UNKNOWN',claimsStatus:'UNKNOWN',oracleStatus:'UNKNOWN'});
  const recoverLegacyPrincipal=async(height,revision,ticket)=>{
    legacyPrincipalScope=true;
    const tag=hex(height),pinned=await req('eth_getBlockByNumber',[tag,false]);
    if(!/^0x[0-9a-f]{64}$/i.test(pinned?.hash||'')||Number(BigInt(pinned.number??-1))!==height)fail('RECOVERY_BLOCK_UNVERIFIED');
    const account=await verify(tag);
    const [native,balance,principal,locked,available]=await Promise.all([req('eth_getBalance',[account,tag]),call('testToken','balanceOf',[account],tag),
      call('brainProxy','principalOf',[account],tag),call('brainProxy','lockedPrincipalOf',[account],tag),call('brainProxy','availablePrincipal',[account],tag)]);
    if(typeof native!=='string'||!/^0x[0-9a-f]{1,64}$/i.test(native))fail('INVALID_NATIVE_BALANCE_RESPONSE');
    if([balance[0],principal[0],locked[0],available[0]].some(v=>typeof v!=='bigint'||v<0n)||locked[0]>principal[0]||available[0]!==principal[0]-locked[0])fail('PRINCIPAL_BALANCE_MISMATCH');
    const lease=TESTNET_PENDING_WALLET_REQUESTS.get(ethereum);let reconciledLease=null;
    if(lease?.hash&&/^0x[0-9a-fA-F]{64}$/.test(lease.hash)){
      const receipt=await req('eth_getTransactionReceipt',[lease.hash]);
      if(receipt&&['0x0','0x1'].includes(receipt.status)&&Number(BigInt(receipt.blockNumber))<=height&&lower(receipt.from)===lower(lease.from)&&lower(receipt.to)===lower(lease.to)&&lower(receipt.transactionHash)===lower(lease.hash)){
        const mined=await req('eth_getBlockByNumber',[receipt.blockNumber,false]);
        if(/^0x[0-9a-f]{64}$/i.test(receipt.blockHash||'')&&lower(mined?.hash)===lower(receipt.blockHash)&&BigInt(mined?.number??-1)===BigInt(receipt.blockNumber))reconciledLease=lease;
      }
    }
    const canonical=await req('eth_getBlockByNumber',[tag,false]);
    if(lower(canonical?.hash)!==lower(pinned.hash)||Number(BigInt(canonical?.number??-1))!==height)fail('RECOVERY_BLOCK_CHANGED');
    await sameSession(account,ticket);
    if(ticket!==generation)fail('DISCONNECTED');
    if(revision<appliedRefreshRevision||height<(state.block??0))return {ok:true,superseded:true,...snapshot()};
    if(reconciledLease&&TESTNET_PENDING_WALLET_REQUESTS.get(ethereum)===reconciledLease)TESTNET_PENDING_WALLET_REQUESTS.delete(ethereum);
    appliedRefreshRevision=revision;lastReadyRefresh=null;
    publish({...unknownLegacyPrincipal(),account,chainId:97,error:null,status:'LEGACY_PRINCIPAL_VERIFIED',balanceStatus:'VERIFIED',
      historyStatus:'INDEXER_REQUIRED',historyError:'RECOVERY_HISTORY_REQUIRES_INDEXER',block:height,blockHash:pinned.hash,
      wallet:{readScope:'LEGACY_PRINCIPAL_ONLY',testBnbBalance:ethers.formatUnits(BigInt(native),18),testBnbBalanceWei:String(BigInt(native)),testTokenBalance:num(balance[0]),testTokenBalanceWei:String(balance[0]),
        principal:num(principal[0]),total:num(principal[0]),principalWei:String(principal[0]),locked:num(locked[0]),lockedMargin:num(locked[0]),lockedWei:String(locked[0]),
        free:num(available[0]),availableWei:String(available[0]),withdrawable:num(available[0]),allowance:null,allowanceWei:null,allowanceUnlimited:null,
        equity:null,unrealizedPnl:null,realizedPnl:null,claimable:null,claimableStatus:'UNKNOWN'},capital:null,claims:[],orders:[],positions:[],receipts:[],observations:{}});
    return {ok:true,executionMode:'BSC_TESTNET',...snapshot()};
  };
  const refreshRead=async()=>{
    const revision=++refreshRevision;
    try{
    if(readOnly){
      const rpcStart=rpcRequestCount,ticket=generation,height=Number(BigInt(await req('eth_blockNumber'))),tag=hex(height);
      const pinned=await req('eth_getBlockByNumber',[tag,false]);
      if(!/^0x[0-9a-f]{64}$/i.test(pinned?.hash||''))fail('RECOVERY_BLOCK_UNVERIFIED');
      const account=await verify(tag);
      const [native,balance]=await Promise.all([req('eth_getBalance',[account,tag]),call('testToken','balanceOf',[account],tag)]);
      if(typeof native!=='string'||!/^0x[0-9a-f]{1,64}$/i.test(native))fail('INVALID_NATIVE_BALANCE_RESPONSE');
      const canonical=await req('eth_getBlockByNumber',[tag,false]);
      if(lower(canonical?.hash)!==lower(pinned.hash))fail('RECOVERY_BLOCK_CHANGED');
      await sameSession(account,ticket);
      if(ticket!==generation)fail('DISCONNECTED');
      if(revision<appliedRefreshRevision||height<(state.block??0))return {ok:true,superseded:true,...snapshot()};
      appliedRefreshRevision=revision;
      publish({account,chainId:97,status:'M1_BALANCES_VERIFIED',rpcReadCount:rpcRequestCount-rpcStart,balanceStatus:'VERIFIED',error:null,block:height,blockHash:pinned.hash,
        wallet:{readScope:'BALANCES_ONLY',testBnbBalance:ethers.formatUnits(BigInt(native),18),testBnbBalanceWei:String(BigInt(native)),testTokenBalance:num(balance[0]),testTokenBalanceWei:String(balance[0]),
          principal:null,total:null,principalWei:null,free:null,availableWei:null,withdrawable:null,allowanceWei:null,allowance:null,allowanceUnlimited:null,claimable:null,claimableStatus:'NOT_REQUESTED',locked:null,lockedMargin:null,lockedWei:null,equity:null,unrealizedPnl:null,realizedPnl:null},
        capital:null,claims:[],orders:[],positions:[],receipts:[],observations:{},transaction:null});
      return {ok:true,executionMode:'BSC_TESTNET',...snapshot()};
    }
    if(exitOnly){
      const ticket=generation,height=Number(BigInt(await req('eth_blockNumber')));
      if(!Number.isSafeInteger(height)||height<fromBlock)fail('RECOVERY_BLOCK_UNVERIFIED');
      // An aged legacy deployment may still expose exact available principal.
      // This branch never substitutes an incomplete book for full history.
      if(height-fromBlock>2000000)return await recoverLegacyPrincipal(height,revision,ticket);
    }
    const ticket=generation,account=await verify(),height=Number(BigInt(await req('eth_blockNumber'))),tag=hex(height),recoveryLogCache=new Map();
    const pinnedBlock=readOnly?await req('eth_getBlockByNumber',[tag,false]):null;
    if(readOnly&&!/^0x[0-9a-f]{64}$/i.test(pinnedBlock?.hash||''))fail('RECOVERY_BLOCK_UNVERIFIED');
    const lf=(...args)=>logsFor(...args,recoveryLogCache);
    const [nativeBalance,balance,principal,locked,available,created,deposits,approvals,mints,allowance,withdrawals]=await Promise.all([
      req('eth_getBalance',[account,tag]),
      call('testToken','balanceOf',[account],tag),call('brainProxy','principalOf',[account],tag),
      call('brainProxy','lockedPrincipalOf',[account],tag),call('brainProxy','availablePrincipal',[account],tag),
      lf('orderTriggerEngine','OrderCreated',[null,account],height),lf('brainProxy','MarginDeposited',[account],height),
      lf('testToken','Approval',[account,a.brainProxy],height),lf('testToken','Transfer',['0x'+'0'.repeat(40),account],height),
      call('testToken','allowance',[account,a.brainProxy],tag),lf('brainProxy','MarginWithdrawn',[account],height)]);
    if(typeof nativeBalance!=='string'||!/^0x[0-9a-f]{1,64}$/i.test(nativeBalance))fail('INVALID_NATIVE_BALANCE_RESPONSE');
    // Some public BSC97 RPC nodes return empty eth_getLogs for old ranges while
    // eth_call and transaction receipts remain available. Recover canonical
    // orders from enumerable contract state instead of treating empty logs as no history.
    if(created.length===0){
      const [nextOrderId]=await call('orderTriggerEngine','nextOrderId',[],tag);
      const upper=BigInt(nextOrderId);if(upper>10001n)fail('RECOVERY_HISTORY_REQUIRES_INDEXER');
      for(let id=1n;id<upper;id++){
        const [o]=await call('orderTriggerEngine','order',[id],tag);
        if(lower(o.trader)!==lower(account))continue;
        created.push({transactionHash:null,blockHash:null,address:a.orderTriggerEngine,parsed:{name:'OrderCreated',args:{orderId:id,trader:o.trader}},stateRecovered:true});
      }
    }
    const orders=[],positions=[],receipts=[],observations={},claims=[];let unrealized=0,realized=0,markUnavailable=false,capital=null;
    if(capitalEnabled){
      const [claimable,funded,reserved,capacity,recorded,paid]=await Promise.all([
        call('brainProxy','playerClaimable',[account],tag),call('brainProxy','settlementCapital',[],tag),
        call('brainProxy','reservedSettlementLiability',[],tag),call('brainProxy','availableRiskCapacity',[],tag),
        lf('brainProxy','SettlementClaimRecorded',[null,account],height),lf('brainProxy','SettlementClaimPaid',[null,account],height)]);
      capital={claimable:num(claimable[0]),claimableWei:String(claimable[0]),settlementCapital:num(funded[0]),reservedSettlementLiability:num(reserved[0]),availableRiskCapacity:num(capacity[0])};
      for(const key of new Set(recorded.map(log=>log.parsed.args.positionKey))){const claim=await call('brainProxy','settlementClaims',[key],tag);
        if(lower(claim.user)!==lower(account))fail('CLAIM_TRADER_MISMATCH');
        claims.push({key,orderId:String(claim.orderId),positionId:String(claim.positionId),due:num(claim.dueWei),paid:num(claim.paidWei),remaining:num(claim.remainingWei)});}
      for(const log of [...recorded,...paid])receipts.push({...await txEvidence(log,log.parsed.name),id:log.transactionHash,receiptId:log.transactionHash,kind:log.parsed.name,
        positionKey:log.parsed.args.positionKey,paid:num(log.parsed.args.paidWei),remaining:num(log.parsed.args.remainingWei)});
    }
    for(let m=0;m<3;m++){
      try{const q=await call('positionEngine','readMarketPrice',[m],tag);observations[marketNames[m]]={price:num(q[0]),at:Number(q[1])*1000,validSources:Number(q[2]),source:'ON_CHAIN_ORACLE'}}
      catch{observations[marketNames[m]]={error:'ORACLE_STALE',source:'ON_CHAIN_ORACLE'}}
    }
    for(const log of [...approvals,...deposits,...mints,...withdrawals])receipts.push({...await txEvidence(log,log.parsed.name),id:log.transactionHash,receiptId:log.transactionHash,kind:log.parsed.name==='Transfer'?'TEST_TOKEN_MINT':log.parsed.name,
      amount:log.parsed.args.amountWei!=null?num(log.parsed.args.amountWei):log.parsed.args.receivedWei!=null?num(log.parsed.args.receivedWei):log.parsed.args.value!=null?num(log.parsed.args.value):null});
    for(const log of created){
      const id=log.parsed.args.orderId,[o]=await call('orderTriggerEngine','order',[id],tag);
      if(lower(o.trader)!==lower(account))fail('ORDER_TRADER_MISMATCH');
      const order={id:String(id),orderId:String(id),axis:axes[Number(o.market)],market:marketNames[Number(o.market)],c:num(o.c),lots:Number(o.lots),
        side:o.c>0n?'LONG':'SHORT',status:['NONE','PENDING','FILLED','CANCELLED','REJECTED'][Number(o.status)],
        triggerPrice:num(o.triggerPrice),createdAt:Number(o.createdAt)*1000,triggeredAt:Number(o.triggeredAt)*1000,
        observedPrice:num(o.observedPrice),fillPrice:num(o.fillPrice),positionId:String(o.positionId)};
      orders.push(order);receipts.push({...log.stateRecovered?{status:'STATE_RECOVERED',transactionStatus:'RPC_LOG_INDEX_UNAVAILABLE',executionMode:'BSC_TESTNET'}:await txEvidence(log,'createOrder'),...order,id:`ORDER-${id}`,receiptId:`ORDER-${id}`,kind:'ORDER_CREATED'});
      if(o.positionId===0n)continue;
      const pid=o.positionId,[p]=await call('positionEngine','positionSnapshot',[pid],tag),terms=await call('positionEngine','orderTerms',[pid],tag);
      if(lower(p.trader)!==lower(account))fail('POSITION_TRADER_MISMATCH');
      const isOpen=Number(p.status)===1;let metrics=[0n],boundary=0n,markError=null;
      if(isOpen){
        try{metrics=await call('positionEngine','markPosition',[pid],tag)}catch{metrics=null;markError='ORACLE_STALE';markUnavailable=true}
        // Boundary is a pure configured reporting calculation, not a fresh quote.
        boundary=(await call('positionEngine','liquidationBoundary',[pid],tag))[0];
      }
      const position={id:String(pid),positionId:String(pid),orderId:String(id),axis:order.axis,market:order.market,side:order.side,c:num(terms.cWad),lots:Number(terms.lots),
        status:['NONE','OPEN','CLOSED','LIQUIDATED'][Number(p.status)],entry:num(p.entryPriceWad),mark:observations[order.market]?.price??null,
        margin:num(p.collateralWad),liquidationPrice:num(boundary),unrealizedPnl:metrics?num(metrics[0]):null,markError,realizedPnl:num(p.realizedPnlWad),
        equity:metrics?num(p.collateralWad)+num(metrics[0]):null,deltaIndex:observations[order.market]?.price==null?null:observations[order.market].price-num(p.entryPriceWad),
        observedAt:observations[order.market]?.at??null,observationSequence:String(terms.observationSequence),pnlModel,
        rawPnl:num(p.rawPnlWad),badDebt:num(p.badDebtWad),openedAt:Number(p.openedAt)*1000,closedAt:Number(p.closedAt)*1000};
      positions.push(position);if(position.unrealizedPnl!==null)unrealized+=position.unrealizedPnl;realized+=position.realizedPnl;
      if(capitalEnabled){
        const [key]=await call('positionEngine','positionKey',[pid],tag);
        if(!claims.some(c=>c.key===key)){const claim=await call('brainProxy','settlementClaims',[key],tag);
          if(claim.dueWei>0n){if(lower(claim.user)!==lower(account))fail('CLAIM_TRADER_MISMATCH');
            claims.push({key,orderId:String(claim.orderId),positionId:String(claim.positionId),due:num(claim.dueWei),paid:num(claim.paidWei),remaining:num(claim.remainingWei),evidence:'CONTRACT_STATE'});}}
      }
      const [fill]=await call('orderTriggerEngine','fillReceipt',[id],tag),fillLogs=await lf('orderTriggerEngine','OrderFilled',[id],height);
      if(fillLogs.length>1)fail('FILL_RECEIPT_INCONSISTENT');
      const fillEvidence=fillLogs.length===1?await txEvidence(fillLogs[0],'observeOrder'):{status:'STATE_RECOVERED',transactionStatus:'RPC_LOG_INDEX_UNAVAILABLE',executionMode:'BSC_TESTNET'};
      receipts.push({...fillEvidence,...order,id:`FILL-${id}`,receiptId:`FILL-${id}`,kind:'FILL',
        walletBefore:num(fill.walletBefore),marginLocked:num(fill.marginLocked),walletAfter:num(fill.walletAfter),previousPrice:num(fill.previousPrice)});
      if(!isOpen){const [s]=await call('positionEngine','settlementReceipt',[pid],tag),event=position.status==='LIQUIDATED'?'PositionLiquidated':'PositionClosed',settled=await lf('positionEngine',event,[pid],height);
        position.liquidationPrice=num(s.liquidationTrigger);
        if(settled.length>1)fail('SETTLEMENT_RECEIPT_INCONSISTENT');
        const settlementEvidence=settled.length===1?await txEvidence(settled[0],event):{status:'STATE_RECOVERED',transactionStatus:'RPC_LOG_INDEX_UNAVAILABLE',executionMode:'BSC_TESTNET'};
        receipts.push({...settlementEvidence,...position,id:`SETTLEMENT-${pid}`,receiptId:`SETTLEMENT-${pid}`,kind:'SETTLEMENT',
          entryPrice:num(s.entryPrice),liquidationTrigger:num(s.liquidationTrigger),
          previousPrice:num(s.previousPrice),observedPrice:num(s.observedPrice),settlementPrice:num(s.settlementPrice),
          marginBefore:num(s.marginBefore),marginAfter:num(s.marginAfter),liquidationPrice:num(s.liquidationTrigger),
          triggeredAt:Number(s.triggeredAt)*1000,settledAt:Number(s.settledAt)*1000});}
    }
    await sameSession(account,ticket);
    if(revision<appliedRefreshRevision||height<(state.block??0))return {ok:true,superseded:true,executionMode:'BSC_TESTNET',...snapshot()};
    const lease=TESTNET_PENDING_WALLET_REQUESTS.get(ethereum);
    if(!readOnly&&lease?.hash&&/^0x[0-9a-fA-F]{64}$/.test(lease.hash)){
      const r=await req('eth_getTransactionReceipt',[lease.hash]);
      if(r&&['0x0','0x1'].includes(r.status)&&Number(BigInt(r.blockNumber))<=height&&
        lower(r.from)===lower(lease.from)&&lower(r.to)===lower(lease.to)&&lower(r.transactionHash)===lower(lease.hash)){
        if(TESTNET_PENDING_WALLET_REQUESTS.get(ethereum)===lease)TESTNET_PENDING_WALLET_REQUESTS.delete(ethereum);
      }
    }
    if(revision<appliedRefreshRevision)return {ok:true,superseded:true,executionMode:'BSC_TESTNET',...snapshot()};
    if(readOnly){
      const canonical=await req('eth_getBlockByNumber',[tag,false]);
      if(canonical?.hash?.toLowerCase()!==pinnedBlock.hash.toLowerCase())fail('RECOVERY_BLOCK_CHANGED');
      await sameSession(account,ticket);
      if(revision<appliedRefreshRevision)return {ok:true,superseded:true,...snapshot()};
    }
    appliedRefreshRevision=revision;
    publish({account,chainId:97,error:null,status:markUnavailable||Object.values(observations).some(q=>q.error)?'ORACLE_STALE':'READY',wallet:{testBnbBalance:ethers.formatUnits(BigInt(nativeBalance),18),testBnbBalanceWei:String(BigInt(nativeBalance)),testTokenBalance:num(balance[0]),testTokenBalanceWei:String(balance[0]),
      principal:num(principal[0]),total:num(principal[0]),principalWei:String(principal[0]),free:num(available[0]),availableWei:String(available[0]),withdrawable:num(available[0]),
      allowanceWei:String(allowance[0]),allowance:num(allowance[0]),allowanceUnlimited:allowance[0]===(1n<<256n)-1n,
      claimable:capital?.claimable??null,claimableStatus:capital?'VERIFIED':'UNSUPPORTED_LEGACY_DEPLOYMENT',locked:num(locked[0]),lockedMargin:num(locked[0]),
      lockedWei:String(locked[0]),equity:markUnavailable?null:num(principal[0])+unrealized+(capital?.claimable||0),unrealizedPnl:markUnavailable?null:unrealized,
      markError:markUnavailable?'ORACLE_STALE':null,realizedPnl:realized},capital,claims,pnlModel,orders,positions,receipts,observations,block:height,blockHash:pinnedBlock?.hash||null});
    lastReadyRefresh=state.status==='READY'?{at:Date.now(),account,ticket}:null;
    return {ok:true,executionMode:'BSC_TESTNET',...snapshot()};
    }catch(error){if(revision<appliedRefreshRevision)return {ok:true,superseded:true,...snapshot()};throw error}
  };
  const refreshInternal=async(force=false)=>{
    if(refreshFlight){if(!force)return refreshFlight;await refreshFlight.catch(()=>{});}
    if(refreshFlight)return refreshInternal(force);
    const flight=refreshRead();refreshFlight=flight;
    try{return await flight}finally{if(refreshFlight===flight)refreshFlight=null}
  };
  const run=async fn=>{try{return await fn()}catch(error){lastReadyRefresh=null;const failure=executionFailure(error),lost=['WRONG_CHAIN','DISCONNECTED'].includes(failure.code);
    const transaction=legacyPrincipalScope&&state.transaction?.status==='RECEIPT_CONFIRMED'?state.transaction:state.transaction?{...state.transaction,status:failure.code}:null;
    publish({...lost||readOnly||legacyPrincipalScope?blank():{},...legacyPrincipalScope?unknownLegacyPrincipal():{},status:failure.code,error:failure.reason,
      transaction});return failure}};
  const previewInternal=async(input,{forceRefresh=false}={})=>{
    assertRealExecutionPriceSource(input);
    const intent=buildExecutionOrderIntent(input),ticket=generation,account=await identity(),recent=lastReadyRefresh;
    // Display-only history reuse avoids repeating a just-completed RPC recovery.
    // Identity and oracle are always live; a write always forces full recovery.
    const age=recent?Date.now()-recent.at:Infinity;
    const reuse=!forceRefresh&&recent&&age>=0&&age<=5000&&recent.ticket===ticket&&state.status==='READY'&&state.wallet&&lower(recent.account)===lower(account)&&lower(state.account)===lower(account);
    if(!reuse)await refreshInternal(forceRefresh);
    await sameSession(account,ticket);if(state.status!=='READY'||!state.wallet)fail(state.status==='ORACLE_STALE'?'ORACLE_STALE':'DISCONNECTED');
    const wallet=state.wallet;
    let quote;try{quote=await call('positionEngine','readMarketPrice',[intent.contractMarket])}catch{fail('ORACLE_STALE')}
    if(quote[0]<=0n)fail('ORACLE_STALE');
    if(intent.stopPrice!==null||intent.takeProfitPrice!==null)fail('ONCHAIN_STOP_TP_NOT_SUPPORTED');
    if(BigInt(wallet.availableWei)<wad(intent.lots))fail('INSUFFICIENT_MARGIN');
    const cfg=await call('positionEngine','marketConfig',[intent.contractMarket]);
    if(!cfg.enabled)fail('MARKET_DISABLED');
    const c=wad(Math.abs(intent.c)),margin=wad(intent.lots);
    if((c*BigInt(intent.lots)*BigInt(cfg.initialMarginBps)+9999n)/10000n>margin)fail('INSUFFICIENT_MARGIN');
    const mm=Number(cfg.maintenanceMarginBps)/10000,leverage=Math.abs(intent.c);
    let estimate=intent.c>0?(leverage<=1?0:intent.triggerPrice*(leverage-1)/(leverage*(1-mm))):intent.triggerPrice*(leverage+1)/(leverage*(1+mm));
    if(pnlModel==='INDEX_DELTA_C_LOTS_V1'){
      if(!capitalEnabled)fail('CAPITAL_CAPABILITY_REQUIRED');
      estimate=num((await call('positionEngine','previewLiquidationBoundary',[intent.contractMarket,wad(intent.c),BigInt(intent.lots),wad(intent.triggerPrice)]))[0]);
    }
    await sameSession(account,ticket);if(state.status!=='READY')fail(state.status==='ORACLE_STALE'?'ORACLE_STALE':'DISCONNECTED');
    return {ok:true,...intent,intent,currentPrice:num(quote[0]),requiredMargin:intent.lots,available:wallet.free,
      estimatedLiquidationPrice:estimate,pnlModel,liquidationModel:'ON_CHAIN_INITIAL_AND_MAINTENANCE_MARGIN_ESTIMATE',executionMode:'BSC_TESTNET'};
  };
  const send=async(k,method,args,expectedEvent)=>{
    const account=await verify(),ticket=legacyWriteSession?.ticket??generation,data=abi[k].encodeFunctionData(method,args);
    if(legacyWriteSession&&lower(account)!==lower(legacyWriteSession.account))fail('DISCONNECTED');
    publish({transaction:{status:'PREFLIGHT',method}});
    // Settlement estimation executes bounded risk/receipt calculations, often
    // repeatedly. Keep a larger but finite budget than ordinary balance reads.
    const preflightTimeout=Math.max(rpcTimeoutMs,60000);
    await req('eth_call',[{from:account,to:a[k],data},'latest'],preflightTimeout); // no mutation
    const estimate=BigInt(await req('eth_estimateGas',[{from:account,to:a[k],data,value:'0x0'}],preflightTimeout));
    if(estimate<=0n||estimate>3000000n)fail('TRANSACTION_GAS_LIMIT');
    await sameSession(account,ticket);publish({transaction:{status:'WALLET_REQUEST',method}});
    const hash=await req('eth_sendTransaction',[{from:account,to:a[k],data,value:'0x0',chainId:'0x61',gas:hex((estimate*12n+9n)/10n)}]);
    if(!/^0x[0-9a-fA-F]{64}$/.test(hash||''))fail('TX_HASH_INVALID');
    publish({transaction:{status:'TX_SUBMITTED',method,txHash:hash}});
    const started=Date.now();let receipt;
    while(Date.now()-started<receiptTimeoutMs){await sameSession(account,ticket);receipt=await req('eth_getTransactionReceipt',[hash]);if(receipt)break;await new Promise(resolve=>setTimeout(resolve,pollMs))}
    if(!receipt)fail('RECEIPT_TIMEOUT');
    if(lower(receipt.to)!==lower(a[k])||lower(receipt.from)!==lower(account)||lower(receipt.transactionHash)!==lower(hash))fail('RECEIPT_IDENTITY_MISMATCH');
    if(BigInt(receipt.status)!==1n){TESTNET_PENDING_WALLET_REQUESTS.delete(ethereum);fail('TX_REVERTED')}
    const eventKey=method==='closePosition'?'positionEngine':k;
    const event=(receipt.logs||[]).filter(l=>lower(l.address)===lower(a[eventKey])).map(l=>{try{return abi[eventKey].parseLog(l)}catch{return null}})
      .find(l=>method==='closePosition'?['PositionClosed','PositionLiquidated'].includes(l?.name)&&String(l.args.positionId)===String(args[0]):l?.name===expectedEvent);
    if(expectedEvent&&!event)fail('RECEIPT_EVENT_MISSING');
    await sameSession(account,ticket);
    if(legacyPrincipalScope&&method==='withdrawMargin'){
      const canonical=await req('eth_getBlockByNumber',[receipt.blockNumber,false]);
      if(!/^0x[0-9a-f]{64}$/i.test(receipt.blockHash||'')||lower(canonical?.hash)!==lower(receipt.blockHash)||BigInt(canonical?.number??-1)!==BigInt(receipt.blockNumber))fail('RECEIPT_NOT_CANONICAL');
      await sameSession(account,ticket);
      const lease=TESTNET_PENDING_WALLET_REQUESTS.get(ethereum);
      if(lease?.hash===hash&&lower(lease.from)===lower(account)&&lower(lease.to)===lower(a[k]))TESTNET_PENDING_WALLET_REQUESTS.delete(ethereum);
      const confirmed={status:'RECEIPT_CONFIRMED',method,txHash:hash,block:Number(BigInt(receipt.blockNumber)),
        account,chainId:97,deploymentContext:'97:'+lower(a.brainProxy),to:a[k]};
      publish({transaction:confirmed});
      try{await refreshInternal(true)}catch(error){
        lastReadyRefresh=null;publish({...blank(),...unknownLegacyPrincipal(),status:'LEGACY_PRINCIPAL_RECHECK_REQUIRED',error:executionFailure(error).reason,transaction:confirmed});
      }
      publish({transaction:confirmed});
      return {ok:true,status:'RECEIPT_CONFIRMED',txHash:hash,orderId:null,executionMode:'BSC_TESTNET'};
    }
    await refreshInternal(true);publish({transaction:{status:'RECEIPT_CONFIRMED',method,txHash:hash,block:Number(BigInt(receipt.blockNumber))}});
    return {ok:true,status:method==='createOrder'?'ON_CHAIN_ORDER_CREATED':'RECEIPT_CONFIRMED',txHash:hash,
      orderId:event?.args?.orderId==null?null:String(event.args.orderId),executionMode:'BSC_TESTNET'};
  };
  const mutate=(fn,operation)=>run(async()=>{if(readOnly)fail('M1_READ_ONLY_WALLET');if(exitOnly&&!['close','cancel','withdraw','claim'].includes(operation))fail('LEGACY_EXIT_ONLY_NO_NEW_RISK');if(busy)fail('TRANSACTION_IN_PROGRESS');if(TESTNET_PENDING_WALLET_REQUESTS.has(ethereum))fail('WALLET_REQUEST_UNRESOLVED');busy=true;try{
    if(exitOnly){
      const ticket=generation,account=await identity(),height=Number(BigInt(await req('eth_blockNumber')));
      if(!Number.isSafeInteger(height)||height<fromBlock)fail('RECOVERY_BLOCK_UNVERIFIED');
      if(height-fromBlock>2000000){
        if(operation!=='withdraw')fail('LEGACY_PRINCIPAL_ONLY_WITHDRAW_REQUIRED');
        await refreshInternal(true);await sameSession(account,ticket);
        legacyWriteSession={account,ticket};
      }
    }
    return await fn();
  }finally{legacyWriteSession=null;busy=false}});
  const invalidate=()=>{lastReadyRefresh=null;generation++;appliedRefreshRevision=++refreshRevision;if(displayActive)publish({...blank(),...legacyPrincipalScope?unknownLegacyPrincipal():{},status:'RECONNECT_REQUIRED'})};
  for(const event of ['accountsChanged','chainChanged','disconnect'])ethereum.on?.(event,invalidate);
  return Object.freeze({name:'EVM_ADAPTER',mode:'BSC_TESTNET',enabled:true,readOnly:readOnly===true,exitOnly:exitOnly===true,snapshot,
    preview:input=>run(()=>{if(readOnly)fail('M1_READ_ONLY_WALLET');if(exitOnly)fail('LEGACY_EXIT_ONLY_NO_NEW_RISK');return previewInternal(input)}),refresh:()=>run(refreshInternal),recover:()=>run(refreshInternal),
    submit:input=>mutate(async()=>{const checked=await previewInternal(input,{forceRefresh:true});return send('orderTriggerEngine','createOrder',
      [checked.contractMarket,wad(checked.c),BigInt(checked.lots),wad(checked.triggerPrice)],'OrderCreated')}),
    approve:(amount,{unlimited=false}={})=>mutate(async()=>{const value=unlimited?(1n<<256n)-1n:wad(finitePositive(amount,'AMOUNT'));return send('testToken','approve',[a.brainProxy,value],'Approval')}),
    faucet:()=>mutate(()=>send('testToken','faucet',[],'Transfer')),
    deposit:amount=>mutate(async()=>{const value=wad(finitePositive(amount,'AMOUNT')),account=await verify();
      if((await call('testToken','balanceOf',[account]))[0]<value)fail('INSUFFICIENT_BALANCE');
      if((await call('testToken','allowance',[account,a.brainProxy]))[0]<value)fail('APPROVAL_REQUIRED');
      return send('brainProxy','depositMargin',[value],'MarginDeposited')}),
    withdraw:amount=>mutate(async()=>{const value=wad(finitePositive(amount,'AMOUNT')),account=await verify();
      if((await call('brainProxy','availablePrincipal',[account]))[0]<value)fail('INSUFFICIENT_MARGIN');
      return send('brainProxy','withdrawMargin',[value],'MarginWithdrawn')},'withdraw'),
    claim:key=>mutate(async()=>{if(!capitalEnabled)fail('CLAIM_NOT_SUPPORTED_BY_DEPLOYMENT');
      if(!/^0x[0-9a-fA-F]{64}$/.test(key||''))fail('INVALID_CLAIM_KEY');
      const account=await verify(),claim=await call('brainProxy','settlementClaims',[key]);
      if(lower(claim.user)!==lower(account)||claim.remainingWei<=0n)fail('CLAIM_NOT_AVAILABLE');
      return send('brainProxy','claimSettlement',[key],'SettlementClaimPaid')},'claim'),
    close:id=>mutate(()=>send('orderTriggerEngine','closePosition',[BigInt(id)],'PositionClosed'),'close'),
    cancel:id=>mutate(()=>send('orderTriggerEngine','cancelOrder',[BigInt(id)],'OrderTerminated'),'cancel'),
    observe:async()=>executionFailure(new Error('KEEPER_OBSERVATION_REQUIRED')),
    switchChain:()=>run(async()=>{await req('wallet_switchEthereumChain',[{chainId:'0x61'}]);if(BigInt(await req('eth_chainId'))!==97n)fail('WRONG_CHAIN');return {ok:true,chainId:97}}),
    // Presentation suspension never grants execution authority. Identity events
    // still fence every pending operation but cannot erase an inactive book.
    setDisplayActive(active){
      if(typeof active!=='boolean')fail('INVALID_DISPLAY_STATE');
      const wasActive=displayActive;displayActive=active;
      if(!active){lastReadyRefresh=null;generation++;appliedRefreshRevision=++refreshRevision}
      else if(!wasActive)invalidate()
    },
    dispose(){generation++;for(const event of ['accountsChanged','chainChanged','disconnect'])ethereum.removeListener?.(event,invalidate)}
  });
}
