/* KGEN_META
VERSION: 1.4.0
REVISION: 2026-12-28.MOBILE-WALLETCONNECT
PRODUCT_CONTEXT: V2.9.14
STATUS: CANDIDATE
LAST_UPDATED: 2026-12-28
UPDATED_BY: Codex / KSTAR mobile integration
REVIEWED_BY: original project checks and device-size browser QA
SOURCE_COMMIT: 99d7178fa4007baf829c07101d549106ce65447f
TASK_ID: 11520-mobile-order
CHANGE_REASON: Connect the original 11520 session from ordinary mobile browsers, retaining the native wallet path and unsigned review.
ANCESTOR: K線西遊記/temples/11520/runtime/real-trading-preflight-ui.mjs @ 99d7178fa4007baf829c07101d549106ce65447f
SOURCE_OF_TRUTH: TRUE
PURPOSE: Player-visible preflight and blocked unsigned custody review. Never signs or broadcasts.
*/
import {getWalletSession11520} from './wallet-game-bridge.mjs';
import {getRealTradingBinding,assertRealTradingAxisMarket,realTradingEligibility} from './real-trading-market-binding.mjs';
import {openMobileWallet,has11520Pairing,releaseMobileWallet,orderWalletLabels,orderWalletProvider,KGEN_TOKEN_ADDRESS,KGEN_CHAIN_ID} from './evm-wallet-runtime.mjs';
import {buildBsc56UnsignedCustodyReview,buildBsc56UnsignedOrderReview} from './real-trading-order-intent.mjs';

import {getPrimaryFeedProvenance,getSecondaryFeedProvenance} from './real-trading-feed-provenance.mjs';
import {KGEN_POOL_REFERENCE_SOURCE,FREE_ORACLE_MAX_AGE_MS} from './public-market-quotes.mjs';

// Read-only evidence for the order review. A single USD observation has no
// settlement authority. Neither the provider nor the user may replace the feed.
export async function readOrderUsd(axis,{provider,withSecondary=false,fetchImpl=globalThis.fetch,now=Date.now}={}){
  const feed=getPrimaryFeedProvenance(axis),source=KGEN_POOL_REFERENCE_SOURCE;
  const requireUsd=(ok,code)=>{if(!ok)throw new Error('USD_'+code)};
  requireUsd(feed.provider==='CHAINLINK_DATA_FEEDS'&&feed.chainId===56&&source.chainId===56&&
    feed.provenanceStatus==='PRIMARY_FEED_IDENTITY_VERIFIED'&&feed.decimals===8,'FEED_IDENTITY_INVALID');
  const controller=new AbortController();
  // Both samples share one immutable block tag. Budget the entire round trip
  // separately from the age of the block and from each feed's timestamp.
  const pending=new Set();
  let sequence=0,timer;
  const deadline=new Promise((_,reject)=>{
    timer=setTimeout(()=>{
      const stage=[...pending].join('_AND_')||'READ';
      reject(new Error('USD_'+stage+'_TIMEOUT'));controller.abort()
    },20000);
  });
  const remoteError=(stage,code)=>new Error('USD_'+stage+'_'+
    (Number.isSafeInteger(code)&&Math.abs(code)<100000?'RPC_'+code:'UNAVAILABLE'));
  async function rpc(stage,method,params){
    pending.add(stage);
    try{return await request(stage,method,params)}
    finally{pending.delete(stage)}
  }
  async function request(stage,method,params){
    requireUsd(!controller.signal.aborted,stage+'_TIMEOUT');
    if(provider!=null){
      try{return await provider.request({method,params})}
      catch(e){throw remoteError(stage,e?.code)}
    }
    const id=++sequence;
    let response,payload;
    try{
      response=await fetchImpl(source.rpc,{method:'POST',mode:'cors',cache:'no-store',
        credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,
        headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
    }catch{throw remoteError(stage)}
    requireUsd(response?.ok&&!response.redirected,stage+'_HTTP_'+(Number.isInteger(response?.status)?response.status:'ERROR'));
    try{payload=await response.json()}catch{throw new Error('USD_'+stage+'_INVALID_JSON')}
    requireUsd(payload?.jsonrpc==='2.0'&&payload.id===id,stage+'_RPC_RESPONSE_INVALID');
    if(payload.error)throw remoteError(stage,payload.error.code);
    requireUsd(Object.hasOwn(payload,'result'),stage+'_RPC_RESULT_MISSING');
    return payload.result;
  }
  const quantity=(value,stage)=>{
    requireUsd(typeof value==='string'&&/^0x(?:0|[1-9a-f][0-9a-f]{0,63})$/i.test(value),stage+'_INVALID');
    return BigInt(value);
  };
  const checkChain=async stage=>requireUsd(quantity(await rpc(stage,'eth_chainId',[]),stage)===56n,stage+'_WRONG_CHAIN');
  async function observe(){
    await checkChain('CHAIN');
    const tag=await rpc('BLOCK','eth_blockNumber',[]),number=quantity(tag,'BLOCK');
    requireUsd(number>0n,'BLOCK_INVALID');
    const header=async stage=>{
      const b=await rpc(stage,'eth_getBlockByNumber',[tag,false]);
      requireUsd(quantity(b?.number,stage)===number&&typeof b.hash==='string'&&
        /^0x[0-9a-f]{64}$/i.test(b.hash)&&!/^0x0{64}$/i.test(b.hash),stage+'_INVALID');
      const time=quantity(b.timestamp,stage+'_TIME');
      requireUsd(time>0n&&time*1000n<=BigInt(Number.MAX_SAFE_INTEGER),stage+'_TIME_INVALID');
      return {hash:b.hash.toLowerCase(),time};
    };
    const h=await header('HEADER'),blockTime=Number(h.time)*1000;
    async function sample(feed,prefix=''){
      const code=await rpc(prefix+'CODE','eth_getCode',[feed.address,tag]);
      requireUsd(typeof code==='string'&&/^0x(?:[0-9a-f]{2})+$/i.test(code)&&!/^0x0+$/i.test(code),prefix+'CODE_MISSING');
      const call=(stage,data)=>rpc(prefix+stage,'eth_call',[{to:feed.address,data},tag]);
      const decimals=await call('DECIMALS','0x313ce567');
      requireUsd(typeof decimals==='string'&&/^0x[0-9a-f]{64}$/i.test(decimals)&&
        BigInt(decimals)>0n&&BigInt(decimals)<=18n&&(prefix||BigInt(decimals)===BigInt(feed.decimals)),prefix+'DECIMALS_MISMATCH');
      const precision=Number(BigInt(decimals));
      const raw=await call('ROUND','0xfeaf968c');
      requireUsd(typeof raw==='string'&&/^0x[0-9a-f]{320}$/i.test(raw),prefix+'ROUND_ABI_INVALID');
      const [round,answer,start,update,completed]=raw.slice(2).match(/.{64}/g).map(w=>BigInt('0x'+w));
      requireUsd(round>0n&&completed>=round&&completed<(1n<<80n),prefix+'ROUND_INCOMPLETE');
      requireUsd(answer>0n&&answer<(1n<<255n),prefix+'ROUND_PRICE_INVALID');
      requireUsd(update>0n&&update<=h.time&&start<=update,prefix+'ROUND_TIME_INVALID');
      const digits=answer.toString().padStart(precision+1,'0');
      return Object.freeze({price:digits.slice(0,-precision)+'.'+digits.slice(-precision),
        updatedAt:Number(update)*1000,blockTime,block:number.toString(),
        source:prefix?'RedStone':'Chainlink',pair:feed.pair,address:feed.address});
    }
    async function secondarySample(){
      const second=getSecondaryFeedProvenance(axis);
      requireUsd(second.chainId===56&&second.provider==='REDSTONE_PUSH'&&second.pair===feed.pair&&
        second.address.toLowerCase()!==feed.address.toLowerCase()&&second.interfaceCompatibility==='CHAINLINK_AGGREGATOR_V3_COMPATIBLE'&&
        second.provenanceStatus==='SECONDARY_FEED_IDENTITY_REVIEWED','SECONDARY_FEED_IDENTITY_INVALID');
      try{return {secondary:await sample(second,'SECONDARY_'),secondaryError:null}}
      catch(e){return {secondary:null,secondaryError:/^USD_SECONDARY_[A-Z0-9_-]+$/.test(e.message)?e.message:'USD_SECONDARY_UNAVAILABLE'}}
    }
    const [primary,{secondary,secondaryError}]=await Promise.all([
      sample(feed),withSecondary?secondarySample():{secondary:null,secondaryError:null}
    ]);
    const final=await header('RECHECK');
    requireUsd(h.hash===final.hash&&h.time===final.time,'BLOCK_CHANGED_DURING_READ');
    await checkChain('RECHECK_CHAIN');
    const at=typeof now==='function'?now():now;
    requireUsd(Number.isSafeInteger(at)&&at>=blockTime,'BLOCK_TIME_IN_FUTURE');
    requireUsd(at-blockTime<=source.maxBlockAgeMs,'BLOCK_STALE');
    return Object.freeze({...primary,secondary,secondaryError,settlementReady:false});
  }
  try{return await Promise.race([observe(),deadline])}
  finally{clearTimeout(timer);controller.abort()}
}

const $=s=>document.querySelector(s);

export const BSC56_REVIEW_FIELDS=Object.freeze(['CHAIN','WALLET','CONTRACT','FUNCTION','TOKEN','AMOUNT','EXPECTED_EFFECT','MAXIMUM_EXPOSURE']);
const BSC56_REVIEW_ACTIONS=Object.freeze(['approve','depositMargin','withdrawMargin','claimSettlement','createOrder','closePosition']);
const draftLimits=Object.freeze({action:32,amountWei:78,positionKey:66,axis:2,cWad:21,lots:3,triggerPriceUsd:40,positionId:78});
const orderAction=action=>action==='createOrder'||action==='closePosition';
function orderArguments(draft){
  const {market}=getRealTradingBinding(draft.axis);
  if(draft.action==='closePosition')return {axis:draft.axis,market,positionId:draft.positionId};
  if(!/^(?:[1-9][0-9]?|100)$/.test(draft.lots))throw new Error('LOTS_OUT_OF_RANGE');
  if(!/^(?:0|[1-9][0-9]*)(?:\.[0-9]{1,18})?$/.test(draft.triggerPriceUsd))throw new Error('EXACT_USD_TRIGGER_REQUIRED');
  const [whole,fraction='']=draft.triggerPriceUsd.split('.');
  const wad=10n**18n;
  return {axis:draft.axis,market,cWad:draft.cWad,lots:draft.lots,triggerUnit:'USD',
    triggerPriceWad:(BigInt(whole)*wad+BigInt(fraction.padEnd(18,'0'))).toString(),
    maximumMarginWei:(BigInt(draft.lots)*wad).toString()};
}

// View state only. The callback is an existing trusted readback/registry owner,
// not page storage, an event payload, or a request to connect/sign/broadcast.
// The current page has no deployed binding owner and therefore defaults blocked.
export function createBsc56UnsignedReviewController({getWalletSnapshot,getReviewContext=()=>null,codec=()=>globalThis.ethers?.utils||globalThis.ethers,build=buildBsc56UnsignedCustodyReview,buildOrder=buildBsc56UnsignedOrderReview,now=Date.now,onChange=()=>{}}={}){
  if(typeof getWalletSnapshot!=='function')throw new Error('EXISTING_WALLET_SNAPSHOT_REQUIRED');
  let generation=0,opened=false,disposed=false,currentKey=null,result=null,status='CLOSED',reason='REVIEW_CLOSED';
  let draft={action:'',amountWei:'',positionKey:'',axis:'KX',cWad:'1000000000000000000',lots:'',triggerPriceUsd:'',positionId:''};
  const own=(object,key)=>{const d=object&&Object.getOwnPropertyDescriptor(object,key);if(d&&!Object.hasOwn(d,'value'))throw new Error('REVIEW_CONTEXT_ACCESSOR_FORBIDDEN');return d?.value};
  const text=value=>typeof value==='string'&&value.length<=256?value:'';
  // Bounded data-only context: hashing/rendering never invokes getters/toJSON.
  // All source fields participate in invalidation, including gas and allowance.
  function dataSnapshot(value){
    let nodes=0,bytes=0;const ancestors=new Set(),encoder=new TextEncoder();
    function copy(v,depth){
      if(++nodes>512||depth>10)throw new Error('REVIEW_CONTEXT_BUDGET_EXCEEDED');
      if(v===null||typeof v==='boolean')return v;
      if(typeof v==='string'){bytes+=encoder.encode(v).length;if(v.length>2048||bytes>32768)throw new Error('REVIEW_CONTEXT_BUDGET_EXCEEDED');return v}
      if(typeof v==='number'&&Number.isSafeInteger(v))return v;
      if(!v||typeof v!=='object'||ancestors.has(v)||(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null))throw new Error('REVIEW_CONTEXT_DATA_REQUIRED');
      const keys=Reflect.ownKeys(v);if(keys.length>65||keys.some(k=>typeof k!=='string'))throw new Error('REVIEW_CONTEXT_DATA_REQUIRED');
      ancestors.add(v);const result=Array.isArray(v)?[]:{};
      if(Array.isArray(v)&&(v.length>64||keys.length!==v.length+1))throw new Error('REVIEW_CONTEXT_DATA_REQUIRED');
      for(const key of keys.sort()){
        if(Array.isArray(v)&&key==='length')continue;
        const d=Object.getOwnPropertyDescriptor(v,key);if(!d||!Object.hasOwn(d,'value')||!d.enumerable)throw new Error('REVIEW_CONTEXT_ACCESSOR_FORBIDDEN');
        bytes+=encoder.encode(key).length;if(bytes>32768)throw new Error('REVIEW_CONTEXT_BUDGET_EXCEEDED');
        if(Array.isArray(v)&&!/^(0|[1-9][0-9]*)$/.test(key))throw new Error('REVIEW_CONTEXT_DATA_REQUIRED');
        Object.defineProperty(result,key,{value:copy(d.value,depth+1),enumerable:true,writable:true,configurable:true});
      }
      ancestors.delete(v);return result;
    }return copy(value,0);
  }
  function context(){
    const w=getWalletSnapshot()||{},wallet={account:text(own(w,'account')),chainId:own(w,'chainId'),status:text(own(w,'status'))};
    const r=getReviewContext(Object.freeze({...draft}),Object.freeze({...wallet}));
    const source=r==null?null:dataSnapshot(r);
    const values={account:wallet.account.toLowerCase(),chainId:Number.isSafeInteger(wallet.chainId)?wallet.chainId:null,status:wallet.status,
      sourceHead:text(own(source,'sourceHead')),bindingDigest:text(own(source,'bindingDigest')),blockHash:text(own(source,'blockHash')),blockNumber:text(own(source,'blockNumber')),pendingNonce:text(own(source,'pendingNonce')),
      ...draft};
    return {wallet,values,source,key:JSON.stringify({values,source})};
  }
  let latestContext=null;
  function reconcile(){
    if(disposed)return;
    try{
      const ctx=context();latestContext=ctx;
      const observation=result?.review?.OBSERVATION;
      const at=now();
      if(observation&&(at<observation.observedAtMs||at>=expiresAt(ctx))){
        generation++;result=null;status='STALE';reason='SETTLEMENT_OBSERVATION_EXPIRED';
      }
      if(currentKey!==ctx.key){const before=currentKey;currentKey=ctx.key;generation++;result=null;
        if(opened){status=before===null?'BLOCKED':'STALE';reason=before===null?'REVIEW_INPUTS_REQUIRED':'REVIEW_CONTEXT_CHANGED'}}
    }catch{latestContext=null;currentKey=null;generation++;result=null;if(opened){status='BLOCKED';reason='REVIEW_CONTEXT_INVALID'}}
  }
  function fields(ctx){
    const rows={CHAIN:`BNB Smart Chain · ${KGEN_CHAIN_ID} / wallet ${ctx?.values.chainId??'UNKNOWN'}`,WALLET:ctx?.wallet.account||'未連線 / UNKNOWN',CONTRACT:'NOT_DEPLOYED / UNKNOWN',FUNCTION:draft.action||'NOT_SELECTED',TOKEN:`KGEN · ${KGEN_TOKEN_ADDRESS} · 18 decimals`,AMOUNT:'NOT_PROVIDED / UNKNOWN',EXPECTED_EFFECT:'候選資訊不足，尚未建立未簽署交易',MAXIMUM_EXPOSURE:'UNKNOWN · 缺少可信部署、nonce 或 gas cap'};
    if(result){const r=result.review;rows.CHAIN=`${r.CHAIN.name} · ${r.CHAIN.chainId}`;rows.WALLET=r.WALLET;rows.CONTRACT=r.CONTRACT||'NOT_DEPLOYED / UNKNOWN';rows.FUNCTION=r.FUNCTION;rows.TOKEN=`${r.TOKEN.symbol} · ${r.TOKEN.address} · ${r.TOKEN.decimals} decimals`;rows.AMOUNT=JSON.stringify(r.AMOUNT);rows.EXPECTED_EFFECT=r.EXPECTED_EFFECT;rows.MAXIMUM_EXPOSURE=JSON.stringify(r.MAXIMUM_EXPOSURE,null,2)}
    if(!result&&orderAction(draft.action)){
      const market=getRealTradingBinding(draft.axis).market;
      rows.AMOUNT=draft.action==='createOrder'?`${market} · USD 觸價 ${draft.triggerPriceUsd||'未輸入'} · ${draft.lots||'未輸入'} 口`:`${market} · 持倉 ID ${draft.positionId||'未輸入'}`;
    }
    return Object.freeze(rows);
  }
  function expiresAt(ctx){
    const q=ctx?.source?.deployment?.quote;
    if(!result?.review?.OBSERVATION||!q)return null;
    const quoteExpiry=q.observedAtMs+q.maxAgeMs+1;
    return draft.action==='createOrder'?Math.min(quoteExpiry,ctx.source.deployment.admission?.capabilityValidUntilMs??0):quoteExpiry;
  }
  function snapshot(){reconcile();return Object.freeze({status,reason,opened,generation,draft:Object.freeze({...draft}),fields:fields(latestContext),bindingDigest:result?.bindingDigest||null,intentDigest:result?.intentDigest||null,observation:result?.review?.OBSERVATION||null,expiresAtMs:expiresAt(latestContext),calldata:result?.transaction?.data||null,hasTransaction:!!result?.transaction,executionReady:false,signerRequested:false,broadcast:false,scope:'UNSIGNED_INPUT_METADATA_ONLY_NOT_EXECUTABLE'})}
  const publish=()=>{const state=snapshot();try{onChange(state)}catch{}return state};
  function invalidate(nextReason,nextStatus='STALE'){generation++;result=null;status=nextStatus;reason=nextReason;return publish()}
  const sync=()=>publish();
  return Object.freeze({snapshot,sync,
    open(){if(disposed)return snapshot();opened=true;currentKey=null;return sync()},
    close(){opened=false;return invalidate('REVIEW_CLOSED','CLOSED')},
    setDraft(patch={}){
      const next={...draft};
      for(const [key,limit] of Object.entries(draftLimits)){
        const value=own(patch,key);if(value===undefined)continue;
        if(typeof value!=='string'||value.length>limit)throw new Error('REVIEW_DRAFT_INVALID');
        next[key]=value;
      }
      if(next.action&&!BSC56_REVIEW_ACTIONS.includes(next.action))throw new Error('REVIEW_ACTION_NOT_SUPPORTED');
      getRealTradingBinding(next.axis);
      draft=next;return sync();
    },
    async prepare(){
      if(disposed||!opened)return snapshot();reconcile();const ctx=latestContext;if(!ctx)return publish();
      const ticket=++generation,key=ctx.key;result=null;status='BUILDING';reason='UNSIGNED_REVIEW_ONLY';publish();if(ticket!==generation)return snapshot();
      const finishBlocked=code=>{if(ticket!==generation||!opened||disposed)return snapshot();status='BLOCKED';reason=code;return publish()};
      if(ctx.wallet.status!=='CONNECTED'||ctx.wallet.chainId!==KGEN_CHAIN_ID||!/^0x[0-9a-fA-F]{40}$/.test(ctx.wallet.account))return finishBlocked('ACTIVE_CHAIN56_SESSION_REQUIRED');
      if(!draft.action)return finishBlocked('CUSTODY_ACTION_REQUIRED');
      if(!ctx.source||! /^[0-9a-f]{40}$/.test(ctx.values.sourceHead)||! /^0x[0-9a-fA-F]{64}$/.test(ctx.values.bindingDigest)||! /^0x[0-9a-fA-F]{64}$/.test(ctx.values.blockHash)||! /^(0|[1-9][0-9]*)$/.test(ctx.values.blockNumber)||! /^(0|[1-9][0-9]*)$/.test(ctx.values.pendingNonce))return finishBlocked('DEPLOYED_BINDING_AND_READBACK_REQUIRED');
      try{
        const deployment=own(ctx.source,'deployment');
        if(own(deployment,'reviewedCommit')!==ctx.values.sourceHead||own(deployment,'blockHash')?.toLowerCase()!==ctx.values.blockHash.toLowerCase()||own(deployment,'blockNumber')!==ctx.values.blockNumber||own(deployment,'pendingNonce')!==ctx.values.pendingNonce)throw new Error('REVIEW_CONTEXT_BINDING_MISMATCH');
        const order=orderAction(draft.action);
        const args=order?orderArguments(draft):draft.action==='claimSettlement'?{positionKey:draft.positionKey}:{amountWei:draft.amountWei};
        const input={action:draft.action,chainId:KGEN_CHAIN_ID,walletAddress:ctx.wallet.account,nonce:ctx.values.pendingNonce,gasLimit:own(ctx.source,'gasLimit'),gasPriceWei:own(ctx.source,'gasPriceWei'),maximumGasFeeWei:own(ctx.source,'maximumGasFeeWei'),deployment,...args};
        const built=await (order?buildOrder:build)(input,{ethers:codec(),expectedBindingDigest:ctx.values.bindingDigest,nowMs:now()});
        if(disposed||!opened||ticket!==generation)return snapshot();
        const latest=context();if(latest.key!==key){currentKey=latest.key;return invalidate('REVIEW_CONTEXT_CHANGED')}
        const schema=order?'K11520_BSC56_UNSIGNED_ORDER_REVIEW_V1':'K11520_BSC56_UNSIGNED_CUSTODY_REVIEW_V1';
        if(built?.schema!==schema||built.executionReady!==false||built.signerRequested!==false||built.broadcast!==false||built.bindingVerification!=='INPUT_METADATA_ONLY_NOT_CHAIN_VERIFIED'||built.transactionFormat!=='ETHERS_STYLE_UNSIGNED_REVIEW_NOT_EIP1193_RPC'||built.bindingDigest!==ctx.values.bindingDigest)throw new Error('UNSIGNED_REVIEW_BOUNDARY_REQUIRED');
        if(built.review?.WALLET?.toLowerCase()!==ctx.wallet.account.toLowerCase()||built.review?.CHAIN?.chainId!==KGEN_CHAIN_ID||built.review?.FUNCTION!==draft.action)throw new Error('UNSIGNED_REVIEW_CONTEXT_MISMATCH');
        result=built;status='UNSIGNED_REVIEW';reason='FRESH_READBACK_AND_WALLET_OWNER_CONFIRMATION_REQUIRED';return publish();
      }catch(error){return finishBlocked(/^[A-Z][A-Z0-9_]{0,95}$/.test(error?.message||'')?error.message:'UNSIGNED_REVIEW_UNAVAILABLE')}
    },
    dispose(){disposed=true;opened=false;return invalidate('REVIEW_CLOSED','CLOSED')}
  });
}

const bsc56ReviewMounts=new WeakMap();
export function installBsc56UnsignedReviewUi({getReviewContext,getSession=getWalletSession11520}={}){
  if(new URLSearchParams(globalThis.location?.search).get('preview')==='server'||document.querySelector('meta[name="k11520-private-preview"]'))return null;
  const panel=$('#walletPanel');if(!panel)return null;if(bsc56ReviewMounts.has(panel))return bsc56ReviewMounts.get(panel);
  const root=document.createElement('details');root.id='k11520Bsc56UnsignedReview';root.className='card';
  const title=document.createElement('summary');title.textContent='BSC56 未簽署審核';title.style.minHeight='44px';root.appendChild(title);
  const notice=document.createElement('p');notice.textContent='僅檢視候選資訊；不會簽署、送出交易或變更交易模式。部署／readback 尚未齊備時維持封鎖。';root.appendChild(notice);
  const select=document.createElement('select');select.id='bsc56ReviewAction';select.setAttribute('aria-label','未簽署審核操作');select.style.minHeight='44px';select.style.maxWidth='100%';
  for(const [value,label] of [['','選擇審核操作'],['approve','授權／撤銷 KGEN'],['depositMargin','存入保證金'],['createOrder','建立多空委託'],['closePosition','平倉結算'],['claimSettlement','領取結算債權'],['withdrawMargin','提領可用 KGEN']]){const option=document.createElement('option');option.value=value;option.textContent=label;select.appendChild(option)}root.appendChild(select);
  const amount=document.createElement('input');amount.type='text';amount.inputMode='numeric';amount.maxLength=78;amount.placeholder='KGEN 最小單位整數（wei）';amount.setAttribute('aria-label','審核用 KGEN 最小單位整數');amount.style.cssText='box-sizing:border-box;max-width:100%;min-height:44px';root.appendChild(amount);
  const claim=document.createElement('input');claim.type='text';claim.maxLength=66;claim.placeholder='Claim position key（bytes32）';claim.setAttribute('aria-label','Claim position key');claim.style.cssText='box-sizing:border-box;max-width:100%;min-height:44px';claim.hidden=true;root.appendChild(claim);
  function orderControl(caption,tag,options){
    const label=document.createElement('label'),field=document.createElement(tag);
    label.textContent=caption;label.appendChild(field);root.appendChild(label);label.hidden=true;
    if(options)for(const [value,text] of options){const item=document.createElement('option');item.value=value;item.textContent=text;field.appendChild(item)}
    field.style.cssText='box-sizing:border-box;max-width:100%;min-height:44px';
    return {label,field};
  }
  const axis=orderControl('交易市場','select',[['KX','BTC'],['KY','ETH'],['KZ','BNB']]);
  const detents=['0.001','0.01','0.1','1'];
  const leverage=orderControl('方向與 C','select',detents.flatMap(v=>{
    const wad=BigInt(v.replace('.',''))*10n**BigInt(18-(v.split('.')[1]||'').length);
    return [[wad.toString(),`做多 +${v} C`],[(-wad).toString(),`做空 −${v} C`]];
  }));
  leverage.field.value='1000000000000000000';
  const lots=orderControl('口數（每口最多鎖定 1 KGEN）','input');lots.field.inputMode='numeric';lots.field.maxLength=3;
  const trigger=orderControl('USD 觸發價（美元，最多 18 位小數）','input');trigger.field.inputMode='decimal';trigger.field.maxLength=40;
  const position=orderControl('原持倉 ID','input');position.field.inputMode='numeric';position.field.maxLength=78;
  const refresh=document.createElement('button');refresh.type='button';refresh.className='btn';refresh.textContent='更新審核資訊';refresh.style.minHeight='44px';root.appendChild(refresh);
  const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');root.appendChild(status);
  const rows=document.createElement('dl');rows.className='exchangeRows';const values={};for(const field of BSC56_REVIEW_FIELDS){const row=document.createElement('div'),label=document.createElement('dt'),value=document.createElement('dd');label.textContent=field;value.dataset.bsc56ReviewField=field;value.style.whiteSpace='pre-wrap';row.append(label,value);rows.appendChild(row);values[field]=value}root.appendChild(rows);
  const proof=document.createElement('details'),proofTitle=document.createElement('summary'),proofBody=document.createElement('pre');
  proofTitle.textContent='報價來源與交易資料';proof.append(proofTitle,proofBody);proof.hidden=true;root.appendChild(proof);
  let expiryTimer;
  const session=getSession(),controller=createBsc56UnsignedReviewController({getWalletSnapshot:()=>session.snapshot(),getReviewContext,onChange:model=>{
    root.dataset.reviewState=model.status;root.dataset.executionReady='false';
    const reasonText={DEPLOYED_BINDING_AND_READBACK_REQUIRED:'尚缺正式部署綁定與鏈上讀回',ACTIVE_CHAIN56_SESSION_REQUIRED:'請先確認目前錢包在 BNB Smart Chain 56',SETTLEMENT_OBSERVATION_EXPIRED:'報價或開倉許可已到期，請重新核對'};
    status.textContent=reasonText[model.reason]||`${model.status} · ${model.reason}`;
    for(const field of BSC56_REVIEW_FIELDS)values[field].textContent=model.fields[field];
    proof.hidden=!model.hasTransaction;proofBody.textContent=model.hasTransaction?JSON.stringify({observation:model.observation,bindingDigest:model.bindingDigest,intentDigest:model.intentDigest,calldata:model.calldata},null,2):'';
    proofBody.style.whiteSpace='pre-wrap';refresh.disabled=model.status==='BUILDING';
    clearTimeout(expiryTimer);
    if(model.expiresAtMs!==null)expiryTimer=setTimeout(()=>controller.sync(),Math.min(2147483647,Math.max(0,model.expiresAtMs-Date.now())));
  }});
  const draft=()=>controller.setDraft({action:select.value,amountWei:amount.value,positionKey:claim.value,
    axis:axis.field.value,cWad:leverage.field.value,lots:lots.field.value,triggerPriceUsd:trigger.field.value,positionId:position.field.value});
  const showFields=()=>{
    const create=select.value==='createOrder',close=select.value==='closePosition';
    claim.hidden=select.value!=='claimSettlement';amount.hidden=create||close||!claim.hidden||!select.value;
    axis.label.hidden=!create&&!close;position.label.hidden=!close;
    for(const control of [leverage,lots,trigger])control.label.hidden=!create;
  };
  showFields();
  select.addEventListener('change',()=>{showFields();draft()});
  for(const control of [amount,claim,lots.field,trigger.field,position.field])control.addEventListener('input',draft);
  for(const control of [axis.field,leverage.field])control.addEventListener('change',draft);
  refresh.addEventListener('click',()=>{draft();void controller.prepare()});root.addEventListener('toggle',()=>{if(root.open)controller.open();else controller.close()});
  let phone;
  const unsubscribe=session.subscribe(()=>controller.sync()),syncVisibility=()=>{if($('#orderDesk')?.open)return;root.hidden=panel.classList.contains('collapsed');if(root.hidden){root.open=false;controller.close()}};
  const observer=new MutationObserver(syncVisibility);observer.observe(panel,{attributes:true,attributeFilter:['class']});
  const mounted=Object.freeze({controller,root,session,fields:{select,axis,leverage,lots,trigger,showFields,draft},
    openPhone(options){if(!phone)phone=installPhoneOrder(mounted);phone.open(options)},
    dispose(){phone?.dispose();clearTimeout(expiryTimer);unsubscribe();observer.disconnect();controller.dispose();root.remove();bsc56ReviewMounts.delete(panel)}});bsc56ReviewMounts.set(panel,mounted);
  const existing=$('#walletSimulation');if(existing?.parentElement===panel)existing.after(root);else panel.appendChild(root);controller.close();syncVisibility();return mounted;
}

// Offline package inspection only. A digest proves content identity, not Human
// approval, deployed bytecode, oracle independence, funding or permission to sign.
// This function deliberately cannot make the live UI/Mainnet adapter ready.
function canonicalPackageJson(value){
  if(value===null||typeof value==='string'||typeof value==='boolean')return JSON.stringify(value);
  if(typeof value==='number'&&Number.isFinite(value))return JSON.stringify(value);
  if(Array.isArray(value))return '['+value.map(canonicalPackageJson).join(',')+']';
  if(value&&Object.getPrototypeOf(value)===Object.prototype)return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonicalPackageJson(value[k])).join(',')+'}';
  throw new Error('NON_JSON_PACKAGE');
}

export async function inspectMainnetUnsignedPackage(candidate,{expectedDigest}={}){
  const errors=[];
  const check=(ok,code)=>{if(!ok)errors.push(code)};
  const address=v=>typeof v==='string'&&/^0x[0-9a-fA-F]{40}$/.test(v)&&!/^0x0{40}$/i.test(v);
  const decimal=v=>typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v);
  let digest=null;
  try{
    const p=JSON.parse(canonicalPackageJson(candidate));
    const {packageDigest,...payload}=p;
    const bytes=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonicalPackageJson(payload)));
    digest='sha256:'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    check(digest===packageDigest,'PACKAGE_DIGEST_MISMATCH');
    check(typeof expectedDigest==='string'&&digest===expectedDigest,'EXPECTED_PACKAGE_DIGEST_REQUIRED_OR_MISMATCH');
    check(p.documentType==='K11520_MAINNET_UNSIGNED_EXECUTION_PACKAGE'&&p.schemaVersion===1,'PACKAGE_SCHEMA_INVALID');
    check(p.chainId===56&&p.mode==='BUILD_ONLY'&&p.broadcast===false&&p.executionAuthorized===false,'BUILD_ONLY_MAINNET_BOUNDARY_REQUIRED');
    check(p.status==='UNSIGNED_REQUIRES_HUMAN_APPROVAL'&&Array.isArray(p.blockers)&&p.blockers.length===0,'PACKAGE_INPUTS_BLOCKED');
    check(p.deploymentReadbacks==='NOT_PERFORMED','UNSIGNED_PACKAGE_CANNOT_CLAIM_DEPLOYMENT');
    check(!p.signature&&!p.signedTransaction&&!p.approvalReceipt,'UNSIGNED_PACKAGE_REQUIRED');
    const input=p.input||{},token=input.token||{},gas=input.gas||{},funding=input.funding||{};
    check(input.chainId===56&&token.chainId===56&&token.testOnly===false&&token.decimals===18&&address(token.address),'PRODUCTION_TOKEN_METADATA_REQUIRED');
    check(/^0x[0-9a-fA-F]{64}$/.test(token.codeHash||'')&&typeof token.provenance==='string'&&token.provenance.length>0,'TOKEN_CODE_PROVENANCE_REQUIRED');
    check(address(funding.account)&&['settlementCapitalWei','insuranceWei','totalKgenWei'].every(k=>decimal(funding[k])),'EXPLICIT_FUNDING_REQUIRED');
    if(['settlementCapitalWei','insuranceWei','totalKgenWei'].every(k=>decimal(funding[k])))check(BigInt(funding.totalKgenWei)===BigInt(funding.settlementCapitalWei)+BigInt(funding.insuranceWei),'FUNDING_SUM_MISMATCH');
    check(decimal(gas.maximumGasPriceWei)&&BigInt(gas.maximumGasPriceWei)>0n&&decimal(gas.totalGasCostCapWei)&&BigInt(gas.totalGasCostCapWei)>0n&&gas.nativeValuePerTransactionWei==='0','EXPLICIT_GAS_VALUE_CAPS_REQUIRED');
    const predicted=p.predictedAddresses||{};
    check(address(predicted.brainProxy)&&address(predicted.brainImplementation)&&predicted.brainProxy.toLowerCase()!==predicted.brainImplementation.toLowerCase(),'BRAIN_PROXY_IMPLEMENTATION_SEPARATION_REQUIRED');
    check(p.sourceHashes&&Object.keys(p.sourceHashes).length>0&&p.artifactDigests&&Object.keys(p.artifactDigests).length>0,'SOURCE_BYTECODE_BINDING_REQUIRED');
    check(Array.isArray(p.transactions)&&p.transactions.length>=4,'UNSIGNED_TRANSACTIONS_REQUIRED');
    const nonces=new Map();let totalGas=0n;
    for(const tx of p.transactions||[]){
      check(tx.chainId===56&&tx.type===0&&tx.value==='0'&&address(tx.from)&&(tx.to===null||address(tx.to)),'TRANSACTION_BOUNDARY_INVALID');
      check(typeof tx.data==='string'&&/^0x(?:[0-9a-fA-F]{2})+$/.test(tx.data),'CALLDATA_REQUIRED');
      check(!tx.signature&&!tx.signedTransaction&&!tx.r&&!tx.s,'SIGNED_TRANSACTION_FORBIDDEN');
      check(decimal(tx.gasLimit)&&BigInt(tx.gasLimit)>0n&&decimal(tx.gasPrice)&&tx.gasPrice===gas.maximumGasPriceWei,'TRANSACTION_GAS_INVALID');
      if(decimal(tx.gasLimit)&&decimal(tx.gasPrice))totalGas+=BigInt(tx.gasLimit)*BigInt(tx.gasPrice);
      const sender=String(tx.from).toLowerCase(),expected=nonces.get(sender)??input.startingNonces?.[sender];
      check(Number.isSafeInteger(tx.nonce)&&tx.nonce>=0&&tx.nonce===expected,'TRANSACTION_NONCE_SEQUENCE_INVALID');
      nonces.set(sender,tx.nonce+1);
    }
    if(decimal(gas.totalGasCostCapWei))check(totalGas<=BigInt(gas.totalGasCostCapWei),'TOTAL_GAS_CAP_EXCEEDED');
  }catch{errors.push('PACKAGE_INVALID_OR_DIGEST_UNAVAILABLE')}
  return Object.freeze({reviewable:errors.length===0,ready:false,packageDigest:digest,
    blockers:Object.freeze([...new Set(errors),'HUMAN_EXACT_MANIFEST_APPROVAL_REQUIRED','FRESH_CHAIN_CODE_NONCE_ORACLE_FUNDING_READBACK_REQUIRED']),
    signerRequested:false,transactionPayload:null,broadcast:false});
}

const BLOCKER_TEXT=Object.freeze({
  PRODUCTION_FEED_PROVENANCE_REQUIRED:'正式價格來源尚未驗證',
  BRAIN_DEPLOYED_ADDRESS_REQUIRED:'Brain 真實交易合約尚未部署/綁定',
  POSITION_ENGINE_DEPLOYED_ADDRESS_REQUIRED:'Position Engine 尚未部署/綁定',
  HUMAN_MAINNET_EXECUTION_AUTHORIZATION_REQUIRED:'等待 Mainnet 最終執行授權',
  MAINNET_EXECUTION_MANIFEST_AND_ADAPTER_REQUIRED:'尚缺經核准的主網執行清單與可用下單通道'
});

export function inspectRealTradingUiPreflight({axis,market,chainId=56,walletIdentity=null,feedProvenanceVerified=false,brainAddress=null,positionEngineAddress=null,humanMainnetAuthorization=false}={}){
  const binding=assertRealTradingAxisMarket({axis,market,chainId});
  const blockers=[];
  if(!walletIdentity?.address)blockers.push('WALLET_PUBLIC_IDENTITY_REQUIRED');
  const eligibility=realTradingEligibility({axis,market,chainId,feedProvenanceVerified,brainAddress,positionEngineAddress,humanMainnetAuthorization});
  blockers.push(...eligibility.blockers,'MAINNET_EXECUTION_MANIFEST_AND_ADAPTER_REQUIRED');
  return Object.freeze({
    binding,
    ready:false,
    blockers:Object.freeze(blockers),
    signerRequested:false,
    transactionPayload:null,
    broadcast:false
  });
}

export function classify11520OrderRoute({preflight=null,localSimulationAvailable=true,execution=null}={}){
  // Reporting only: this does not construct an adapter, sign, or authorize a
  // Mainnet path. The actual adapter still verifies manifest/code/chain/receipt.
  if(execution?.mode==='BSC_TESTNET'&&execution?.chainId===97)return Object.freeze({route:'TESTNET_EXPLICIT_WALLET_ACTION',label:'BSC TESTNET 97 · NO REAL VALUE',status:execution.status,signerRequested:false,broadcast:false});
  // The BSC56 wallet panel builds unsigned reviews. Client flags cannot supply a live adapter.
  if(localSimulationAvailable)return Object.freeze({route:'LOCAL_SIMULATION_REAL_BLOCKED',localSimulationAvailable:true,signerRequested:false,broadcast:false,blockers:Object.freeze([...(preflight?.blockers||[])])});
  return Object.freeze({route:'ORDER_BLOCKED',localSimulationAvailable:false,signerRequested:false,broadcast:false,blockers:Object.freeze([...(preflight?.blockers||[])])});
}


// Keep the wallet's single unsigned-order form. Its controls are temporarily
// reparented to a native top-layer dialog, including when WebGL cannot boot.
export function phoneOrderTerms({axis,cWad,lots,triggerPriceUsd}){
  const binding=getRealTradingBinding(axis);
  if(!/^(?:[1-9][0-9]?|100)$/.test(lots))throw Error('口數請填 1 至 100 的整數');
  if(!/^-?10{15,18}$/.test(cWad))throw Error('請選擇方向與 C');
  if(typeof triggerPriceUsd!=='string'||triggerPriceUsd.length>40)throw Error('EXACT_USD_TRIGGER_REQUIRED');
  if(triggerPriceUsd){
    const detail=orderArguments({action:'createOrder',axis,cWad,lots,triggerPriceUsd});
    if(BigInt(detail.triggerPriceWad)<=0n)throw Error('觸發價必須大於零')
  }
  return Object.freeze({market:binding.market,axis:binding.axis,lots,triggerPriceUsd,cWad,
    maximumMarginWei:(BigInt(lots)*10n**18n).toString(),executionReady:false,broadcast:false});
}

function installPhoneOrder(review){
  const {root,controller,session,fields}=review;
  const {select,axis,leverage,lots,trigger,showFields,draft}=fields;
  const modal=document.createElement('dialog');modal.id='orderDesk';modal.setAttribute('aria-labelledby','deskTitle');
  modal.innerHTML='<header><div><small>11520　／　悟空交易所　 ·　BSC 56</small><h2 id="deskTitle">建立委託</h2></div><button type="button" id="deskClose" aria-label="關閉委託">×</button></header>'+
   '<main><div id="deskEdit">'+
   '<div class="deskPair" id="deskTerms"></div><div class="deskPair" id="deskPrices"></div>'+
   '<section><div class="deskLine"><b>美元行情</b><button id="deskRead" type="button">更新報價</button></div><output id="deskPrice" aria-live="polite"></output>'+
   '<small id="deskTime"></small><button type="button" id="deskUse" hidden>填入此價</button></section>'+
   '<section><div class="deskLine"><label for="deskWallet">本人錢包</label><a id="deskBridge" rel="noopener" target="_blank">12345 錢包中心 ↗</a></div>'+
   '<div class="deskConnectRow"><select id="deskWallet" aria-label="選擇錢包"></select><button type="button" id="deskConnect">連接錢包</button></div>'+
   '<output role="status" id="deskState"></output><div id="deskBalance"></div>'+
   '<button type="button" id="deskMobile" hidden>改用 WalletConnect 選錢包</button>'+
   '<button type="button" id="deskCancel" hidden>取消連線</button><button type="button" id="deskDisconnect" hidden>中斷連線</button></section>'+
   '</div><div id="deskReview" hidden><dl id="deskSummary"></dl><p id="deskBlock"></p>'+
   '<details><summary>正式送單還缺什麼</summary><p>正式報價需驗證 Chainlink Data Streams、Pyth Pro 和 RedStone Production Pull 的簽署資料。另缺 Brain、Position Engine、Order Trigger Engine 的正式部署與鏈上核對，以及執行授權。</p><a id="deskManifest" target="_blank" rel="noopener">查原部署清單 ↗</a></details></div>'+
   '<p class="deskNote">報價僅供核對。正式結算尚未接通，這裡不簽名、不扣款。</p></main>'+
   '<footer><div id="deskProblem" role="alert"></div><button type="button" id="deskNext">查看下單確認</button>'+
   '<div class="deskPair" id="deskFinish" hidden><button type="button" id="deskBack">返回修改</button><button type="button" disabled>送單未開放</button></div></footer>';
  document.body.appendChild(modal);
  const el=id=>modal.querySelector('#desk'+id);
  const wallet=el('Wallet'),market=axis.field,quantity=lots.field,price=trigger.field,side=leverage.field;
  wallet.add(new Option('WalletConnect','walletconnect'));
  const appGroup=document.createElement('optgroup');appGroup.label='在錢包 App 內開啟時使用';
  for(const [key,label] of Object.entries(orderWalletLabels))appGroup.append(new Option(label,key));
  wallet.append(appGroup);
  wallet.value=orderWalletProvider()&&!has11520Pairing()?'auto':'walletconnect';
  el('Bridge').href=new URL('../../../../wallet-12345.html?source=11520&from=game-5d&bridge=1',import.meta.url).href;
  el('Manifest').href=new URL('../../../../docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json',import.meta.url).href;
  const labels=[axis,leverage,lots,trigger];
  const locations=labels.map(({label})=>{const slot=document.createComment('11520 order control');label.before(slot);return slot});
  let prior,terms=null,observation=null,quoteId=0,lastIdentity='',inflight=false,attempt='',selectedProvider=null,expiry,clock;
  const walletName=()=>wallet.value==='walletconnect'?'WalletConnect':orderWalletLabels[wallet.value]||orderWalletLabels.auto;
  const moneyTime=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false});
  const identity=w=>[w.status,w.account,w.chainId,w.kgen,w.bnb].join('|');
  const currentWallet=()=>session.snapshot();
  const bound=()=>!!selectedProvider&&session.usesProvider(selectedProvider)&&currentWallet().status==='CONNECTED'&&currentWallet().chainId===56;
  const walletSummary=()=>{const detail=walletView();return detail.startsWith(walletName()+' · ')?detail:walletName()+' · '+detail};
  const fresh=q=>!!q&&Date.now()>=q.updatedAt&&Date.now()-q.updatedAt<=FREE_ORACLE_MAX_AGE_MS&&Date.now()-q.blockTime<=KGEN_POOL_REFERENCE_SOURCE.maxBlockAgeMs;
  const observationText=q=>{
    const limit=q.source==='RedStone'?getSecondaryFeedProvenance(market.value).heartbeatSeconds*1000:FREE_ORACLE_MAX_AGE_MS;
    const age=Date.now()-q.updatedAt;
    return q.source+' '+q.pair+' $'+q.price+' · '+moneyTime(q.updatedAt)+(age<0||age>limit?' · 超過參考時限':'');
  };
  const orderDraft=()=>({axis:market.value,cWad:side.value,lots:quantity.value.trim(),triggerPriceUsd:price.value.trim()});
  const currentPair=()=>getPrimaryFeedProvenance(market.value).pair;
  function walletView(){
    const w=currentWallet(),connected=bound();
    const mobile=wallet.value==='walletconnect',active=selectedProvider&&session.usesProvider(selectedProvider);
    const identityOnly=active&&w.chainId===56&&w.account&&w.status==='ERROR'&&['WALLET_READ_FAILED','WALLET_TIMEOUT','INVALID_BALANCE_RESPONSE'].includes(w.error);
    const text=connected||identityOnly?'BSC 56 · '+w.account:attempt||(mobile?'在手機錢包批准連線後，回到這個分頁。':'尚未連接。可先核對委託，無法送單。');
    el('State').textContent=text;
    if(connected||identityOnly){
      const address=document.createElement('span');address.textContent=w.account;
      el('State').replaceChildren('BSC 56 · '+(identityOnly?'餘額尚未讀取':'已連線'),address)
    }
    el('Balance').textContent=connected?'KGEN '+w.kgen+'　·　BNB '+w.bnb:identityOnly?w.error+' · 可再試一次':'';
    el('Connect').textContent=connected||identityOnly?'更新餘額':inflight?'連線中…':'連接錢包';
    el('Disconnect').hidden=!active;
    el('Mobile').hidden=inflight||mobile||!attempt.includes('NO_INJECTED_WALLET');
    return text
  }
  function switchStep(next){
    const reviewing=!!next;terms=next;
    el('Edit').hidden=reviewing;el('Next').hidden=reviewing;el('Finish').hidden=!reviewing;
    el('Review').hidden=!reviewing;el('Title').textContent=reviewing?'下單確認':'建立委託';
    el('Problem').textContent='';modal.querySelector('main').scrollTop=0;
    if(reviewing)el('Back').focus({preventScroll:true});
  }
  function invalidate(reason){
    if(terms){switchStep(null);el('Problem').textContent=reason||'資料已變更，請重新核對'}
  }
  function resetQuote(text){
    ++quoteId;clearTimeout(expiry);clearInterval(clock);observation=null;
    el('Price').textContent=text||currentPair()+'　尚未讀取';
    el('Time').textContent='Chainlink / RedStone · 行情核對，非正式結算價';
    el('Read').disabled=false;el('Use').hidden=true
  }
  async function read(){
    invalidate();resetQuote(currentPair()+'　正在核對 BSC 56…');
    const id=quoteId,k=market.value,provider=bound()?selectedProvider:null;
    el('Read').disabled=true;
    try{
      const q=await readOrderUsd(k,{provider,withSecondary:true});
      if(id!==quoteId||!modal.open||market.value!==k)return;
      const ttl=q.blockTime+KGEN_POOL_REFERENCE_SOURCE.maxBlockAgeMs-Date.now();
      if(ttl<=0)throw Error('USD_BLOCK_STALE');
      observation=q;
      el('Price').textContent=q.pair+'　Chainlink $'+q.price;
      const update=()=>{
        const line=q.secondary?observationText(q.secondary):'RedStone '+q.secondaryError;
        if(terms&&el('Primary'))el('Primary').textContent=observationText(q);
        if(terms&&el('Secondary'))el('Secondary').textContent=line;
        el('Time').textContent=moneyTime(q.updatedAt)+' 台灣時間 · 區塊 '+q.block+(fresh(q)?'':' · 超過參考時限')+' ｜ '+line;
        el('Use').hidden=!fresh(q)
      };
      update();clock=setInterval(update,1000);
      expiry=setTimeout(()=>{resetQuote('區塊已逾讀取期限，請更新報價');invalidate('報價已過期，請重新核對')},ttl);

    }catch(e){
      if(id!==quoteId||!modal.open)return;
      resetQuote(currentPair()+'　'+(/^USD_[A-Z0-9_-]+$/.test(e.message)?e.message:'USD_READ_FAILED'));
      el('Time').textContent=(provider?'錢包 RPC':'BSC 公開 RPC')+' 未取得有效美元報價。可手填觸發價核對。'
    }finally{if(id===quoteId)el('Read').disabled=false}
  }
  el('Read').onclick=read;
  el('Use').textContent='填入 Chainlink 參考價';
  el('Use').onclick=()=>{
    if(!fresh(observation))return resetQuote('行情已過期，請更新報價');
    price.value=observation.price;draft();price.focus()
  };
  let pairing=null;
  function lockWallet(busy){
    inflight=busy;el('Connect').disabled=wallet.disabled=el('Next').disabled=busy;
    el('Disconnect').disabled=busy;
    el('Cancel').hidden=!busy||!pairing
  }
  function detachWallet(){
    if(selectedProvider&&session.usesProvider(selectedProvider))session.disconnect();
    selectedProvider=null;
  }
  function chooseWallet(){
    const previous=bound();
    detachWallet();attempt='';walletView();invalidate();
    if(previous)void read()
  }
  wallet.onchange=chooseWallet;
  el('Disconnect').onclick=()=>{
    if(inflight)return;
    detachWallet();attempt='已中斷連線。可重新選擇錢包。';walletView();void read()
  };
  el('Cancel').onclick=()=>pairing?.abort();
  el('Mobile').onclick=()=>{wallet.value='walletconnect';chooseWallet();void connectWallet()};
  const wcMessages={
    WC_CANCELLED:'已取消連線，可以重新選擇錢包。',
    WC_SESSION_INVALID:'連線已過期或不屬於 11520，請重新連線。',
    WC_BSC_ACCOUNT_REQUIRED:'這次連線沒有 BSC 56 帳戶，請重新選擇網路。',
    WC_SDK_UNAVAILABLE:'無法載入 WalletConnect，請檢查網路後重試。',
    WC_CONFIG_UNAVAILABLE:'無法取得原站錢包設定，請稍後重試。',
    WC_CONFIG_INVALID:'原站的 BSC 56 錢包設定不完整。',
    WC_RELAY_UNAVAILABLE:'無法連上 WalletConnect 中繼服務，請稍後重試。',
    WC_TIMEOUT:'等待錢包逾時，請重新連線。'
  };
  async function connectWallet(restore=false){
    if(inflight)return;
    const mobile=wallet.value==='walletconnect';
    const name=walletName();
    let provider=mobile?session.mobileProvider():orderWalletProvider(wallet.value);
    if(!mobile&&!provider){
      selectedProvider=null;
      attempt=name+' · NO_INJECTED_WALLET｜未偵測到 App 內建錢包，請改用 WalletConnect。';
      walletView();return
    }
    const same=!!provider&&session.usesProvider(provider);
    const startMobile=mobile&&!same;
    if(startMobile)pairing=new AbortController();
    lockWallet(true);
    attempt=restore?'正在核對 11520 上次的連線…':'正在等待 '+name+'…';walletView();
    let chooser=false;
    const showDesk=()=>{
      if(!chooser)return;
      chooser=false;
      modal.classList.remove('choosing');
      if(modal.open){modal.close();modal.showModal()}
    };
    try{
      if(startMobile){
        const signal=pairing.signal;
        try{
          provider=await openMobileWallet({restore,signal,onChooser:()=>{
            // The SDK mounts its own picker in body. Do not leave it inert
            // behind showModal(). Keep the controls mounted and their draft.
            if(!modal.open||signal.aborted)throw Error('WC_CANCELLED');
            chooser=true;modal.classList.add('choosing');modal.close();modal.show();
            attempt='請選擇手機錢包，批准連線後返回這個分頁。';walletView()
          }});
        }finally{showDesk()}
        if(!modal.open||signal.aborted){releaseMobileWallet(provider);return}
        pairing=null;el('Cancel').hidden=true
      }
      selectedProvider=provider;
      const w=await (same?session.refresh():mobile?session.connectMobile(provider):session.connectSelected(provider));
      if(!modal.open||selectedProvider!==provider)return;
      attempt=w.chainId&&w.chainId!==56?name+' · WRONG_CHAIN｜目前鏈 '+w.chainId+'，請在錢包切至 BSC 56。':
        w.status==='CONNECTED'?'':name+' · '+(w.error||w.status)+'｜請檢查錢包並重試。';
      if(bound()||mobile)void read()
    }catch(e){
      if(startMobile&&provider&&!session.usesProvider(provider))releaseMobileWallet(provider);
      const code=mobile&&Object.hasOwn(wcMessages,e.message)?e.message:mobile?'WC_CONNECT_FAILED':'WALLET_REQUEST_FAILED';
      attempt=name+' · '+code+'｜'+(wcMessages[code]||'無法完成連線，請檢查錢包與網路後重試。')
    }finally{
      pairing=null;lockWallet(false);walletView();
      if(mobile&&modal.open)el('State').scrollIntoView({block:'nearest'})
    }
  }
  el('Connect').onclick=()=>connectWallet();

  el('Next').onclick=async()=>{
    el('Problem').textContent='';
    let data;
    try{data=phoneOrderTerms(orderDraft());draft()}catch(e){el('Problem').textContent=e.message==='EXACT_USD_TRIGGER_REQUIRED'?'請輸入正確的美元觸發價，最多 18 位小數。':e.message;return}
    if(observation&&Date.now()-observation.blockTime>KGEN_POOL_REFERENCE_SOURCE.maxBlockAgeMs)resetQuote();
    if(el('Read').disabled)resetQuote('未取得報價');
    switchStep(data);
    const summary=el('Summary');summary.replaceChildren();
    for(const [caption,value,field] of [
      ['交易市場',data.axis+' · '+data.market],['方向與 C',side.selectedOptions[0].textContent],['口數',data.lots+' 口'],
      ['觸發價',data.triggerPriceUsd?data.triggerPriceUsd+' USD':'待填寫'],['保證金上限',data.lots+' KGEN'],
      ['美元行情',observation?observationText(observation):el('Price').textContent,'Primary'],
      ...(observation?[['第二來源',observation.secondary?observationText(observation.secondary):'RedStone '+observation.secondaryError,'Secondary']]:[]),
      ['錢包',walletSummary()],['正式結算價','尚未取得']
    ]){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      if(field)dd.id='desk'+field;dt.textContent=caption;dd.textContent=value;summary.append(dt,dd)
    }
    if(!data.triggerPriceUsd){el('Block').textContent='尚缺美元觸發價，請返回填寫。委託尚未建立。';return}
    if(!bound()){el('Block').textContent='待連接 BSC 56 錢包。正式委託尚未建立。';return}
    el('Block').textContent='正在核對原交易接口…';
    try{
      const state=await controller.prepare();if(terms!==data)return;
      el('Block').textContent=state.reason==='ACTIVE_CHAIN56_SESSION_REQUIRED'?'待連接 BSC 56 錢包。正式委託尚未建立。':
       state.reason==='DEPLOYED_BINDING_AND_READBACK_REQUIRED'?'缺少正式合約綁定與鏈上讀回，委託尚未建立。':'未送單 · '+state.reason
    }catch{if(terms===data)el('Block').textContent='核對服務未接通，委託尚未建立。'}
  };
  const onIdentity=()=>{
    if(!modal.open)return;
    const w=currentWallet(),key=identity(w);
    if(key===lastIdentity)return;lastIdentity=key;
    invalidate('錢包或網路已變更，請重新核對');if(selectedProvider)resetQuote();
    if(!inflight&&selectedProvider)attempt=w.status==='WRONG_CHAIN'?walletName()+' · WRONG_CHAIN｜請切至 BSC 56。':w.error||'請重新連接錢包';
    walletView();
    if(!inflight&&selectedProvider&&!terms&&w.status==='CONNECTED'&&bound())void read();
    if(!inflight&&selectedProvider&&!session.usesProvider(selectedProvider)){
      selectedProvider=null;attempt='錢包連線已中斷，請重新連接。';walletView();void read()
    }
  };
  const unsubscribe=session.subscribe(onIdentity);
  market.addEventListener('change',()=>{if(modal.open){price.value='';draft();void read()}});
  for(const f of [quantity,price])f.addEventListener('input',()=>{if(modal.open)el('Problem').textContent=''});
  el('Back').onclick=()=>switchStep(null);
  el('Close').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{
    if(modal.open)return; // temporarily moved between native and SDK layers
    pairing?.abort();
    resetQuote();terms=null;controller.close();
    labels.forEach(({label,field},i)=>{locations[i].after(label);field.removeAttribute('id')});
    select.value=prior.action;showFields();draft();if(root.open&&!root.hidden)controller.open();
    if(location.hash==='#order')history.replaceState(null,'',location.pathname+location.search);
  });
  return {open({walletConnect=false}={}){
    if(modal.open||inflight)return;
    prior={action:select.value};select.value='createOrder';showFields();
    labels.forEach(({field,label},i)=>{field.id='desk'+['Market','Side','Lots','Trigger'][i];el(i<2?'Terms':'Prices').append(label)});
    if(!quantity.value)quantity.value='1';
    if(!price.value){
      const axis=activeAxisMarket().axis;
      if(['KX','KY','KZ'].includes(axis))market.value=axis
    }
    if(walletConnect||session.mobileProvider()||has11520Pairing())wallet.value='walletconnect';
    const current=wallet.value==='walletconnect'?session.mobileProvider():orderWalletProvider(wallet.value);
    selectedProvider=current&&session.usesProvider(current)?current:null;
    attempt='';lastIdentity=identity(currentWallet());walletView();switchStep(null);controller.open();draft();
    modal.showModal();void read();
    if(!current&&wallet.value==='walletconnect'&&has11520Pairing())void connectWallet(true);
    else if(walletConnect){
      el('State').scrollIntoView({block:'center'});
      if(!current)void connectWallet()
    }
  },dispose(){pairing?.abort();unsubscribe();clearInterval(clock);clearTimeout(expiry);modal.remove()}};
}

export function open11520OrderDesk({walletConnect=false}={}){
  if(!$('#walletPanel')||document.querySelector('meta[name="k11520-private-preview"]')||new URLSearchParams(location.search).get('preview')==='server')return;
  const mode=globalThis.__K11520_EXECUTION__?.snapshot?.()?.mode;
  if(mode&&!['SIMULATION','SIMULATION_WALLET'].includes(mode))return;
  ensureStyle();
  const ui=installBsc56UnsignedReviewUi();
  if(!ui)return false;
  if(walletConnect&&location.hash!=='#order')history.replaceState(null,'',location.pathname+location.search+'#order');
  ui.openPhone({walletConnect});
  return !!$('#orderDesk')?.open
}

function activeAxisMarket(){
  const active=document.querySelector('[data-axis].active')||document.querySelector('[data-axis]');
  const axis=active?.dataset?.axis||'KX';
  const select=document.querySelector(`[data-market="${axis}"]`);
  const market=(select?.value||getRealTradingBinding(axis).market).replace('/','');
  return {axis,market};
}

function blockerLabel(code){if(code==='WALLET_PUBLIC_IDENTITY_REQUIRED')return'請先連接/恢復公開錢包識別';return BLOCKER_TEXT[code]||code}

function ensureStyle(){
  if($('#k11520RealTradePreflightStyle'))return;
  const style=document.createElement('style');style.id='k11520RealTradePreflightStyle';style.textContent=`
/* Native dialog keeps the shared controls above both the WebGL HUD and the dock. */
#orderDesk{color-scheme:dark;color:#edf6ff;background:linear-gradient(145deg,#132432,#07121f 70%);border:1px solid #3d586c;border-radius:22px;box-shadow:0 16px 72px #0009;width:min(94vw,490px);max-width:100%;max-height:calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom));padding:0;margin:auto;overflow:hidden;font:400 16px/1.5 system-ui,sans-serif;touch-action:manipulation}
#orderDesk::backdrop{background:rgba(1,7,14,.86)}
#orderDesk[open]{display:flex;flex-direction:column}
#orderDesk [hidden]{display:none!important}
#orderDesk header,#orderDesk .deskLine{display:flex;justify-content:space-between;align-items:center;gap:8px}
#orderDesk header{padding:14px 17px;border-bottom:1px solid #314655;flex:none}
#orderDesk small,#orderDesk output,#orderDesk label{display:block;color:#bdcede;font-size:14px;overflow-wrap:anywhere}
#orderDesk header small{font-size:13px;color:#83e9e2;letter-spacing:.075em}
#orderDesk h2{margin:1px 0 0;font-size:23px;color:#f9fcff;line-height:1.3}
#orderDesk main{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding:15px 16px 5px}
#orderDesk footer{padding:10px 16px 14px;flex:none;border-top:1px solid #294255}
#orderDesk .deskPair,#orderDesk .deskConnectRow{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#orderDesk .deskConnectRow{grid-template-columns:minmax(0,1fr) minmax(105px,38%);margin-top:7px}
#orderDesk #deskPrices{margin-top:12px;grid-template-columns: .8fr 1.2fr}
#orderDesk #deskPrices label{font-size:0}
#orderDesk #deskPrices label::before{font-size:14px}
#orderDesk #deskPrices label:first-child::before{content:"口數　1–100"}
#orderDesk #deskPrices label:last-child::before{content:"觸發價　USD"}
#orderDesk :is(select,input,button){position:static;min-width:0;width:100%;max-width:100%;font:600 16px/1.3 system-ui,sans-serif;color:#f4f8ff;background:#091725;border:1px solid #53758a;border-radius:11px;padding:9px 10px;min-height:46px;touch-action:manipulation;cursor:pointer}
#orderDesk :is(select,input):focus-visible,#orderDesk button:focus-visible{outline:2px solid #80ede4;outline-offset:1px}
#orderDesk select option{background:#091725;color:#f4f8ff}
#orderDesk label :is(select,input){margin-top:4px}
#orderDesk button{color:#9df0e9;background:#143443;border:1px solid #32606a;font-size:15px}
#orderDesk button:disabled{background:#172835;color:#b8c5cf;cursor:default;border-color:#3b5365}
#orderDesk #deskClose{width:44px;min-height:44px;font-size:24px;line-height:1;padding:6px;flex:none;border-radius:50%;background:transparent;color:#eef4ff}
#orderDesk section{position:static;margin-top:14px;border-top:1px solid #314957;padding-top:12px}
#orderDesk #deskRead{width:auto;font-size:14px;padding:7px 14px;min-height:44px}
#orderDesk #deskPrice{color:#f4d296;font-weight:700;font-size:16px;margin:4px 0}
#orderDesk #deskState{font-size:14px;margin-top:9px}
#orderDesk #deskState span{display:block;color:#e6fcfd;font:500 clamp(12px,3.24vw,15px)/1.7 ui-monospace,monospace;user-select:text;overflow-wrap:anywhere}
#orderDesk :is(#deskDisconnect,#deskCancel,#deskMobile){margin-top:9px;min-height:44px}
#orderDesk #deskDisconnect{background:transparent;color:#b8d6e7}
#orderDesk.choosing{position:fixed;inset:0;z-index:9000;box-shadow:0 0 0 100vmax #050b14fa}
body>w3m-modal,body>wcm-modal{--w3m-z-index:2147483647;--wcm-z-index:2147483647}
#orderDesk #deskBalance{overflow-wrap:anywhere;color:#9df0e9}
#orderDesk #deskUse{margin-top:6px}
#orderDesk a{font-size:14px;color:#99e7f6;padding-block:10px}
#orderDesk #deskNext{background:linear-gradient(100deg,#ffe0a3,#efb559);font-size:17px;min-height:49px;color:#261705;border:0}
#orderDesk p{font-size:15px;margin:10px 0 8px;overflow-wrap:anywhere}
#orderDesk .deskNote{font-size:14px;color:#b7c7da}
#orderDesk #deskSummary{margin:0;display:grid;grid-template-columns: auto minmax(0,1fr);gap:12px}
#orderDesk dt{color:#b6c7d8;font-size:15px}
#orderDesk dd{margin:0;font-weight:650;text-align:right;overflow-wrap:anywhere}
#orderDesk #deskProblem:not(:empty),#orderDesk #deskBlock{padding:10px 12px;border-radius:10px;background:#3a2b1c;color:#ffda9e;margin:10px 0;font-size:15px}
#orderDesk summary{min-height:44px;color:#9df0e9;line-height:44px;cursor:pointer}
@media(max-height:520px){#orderDesk header{padding:5px 14px}#orderDesk footer{padding:6px 14px}#orderDesk h2{font-size:19px}#orderDesk main{padding-top:10px}}
@media(min-width:861px) and (min-height:541px){body #k11520RealTradePreflight{right:125px!important}#k11520RealTradePreflight #k11520RealTradePreflightBtn{font-size:13px;min-height:44px}}


#k11520Bsc56UnsignedReview{min-width:0;max-width:100%;overflow-wrap:anywhere}\n#k11520Bsc56UnsignedReview summary{cursor:pointer}\n#k11520Bsc56UnsignedReview input,#k11520Bsc56UnsignedReview select{display:block;width:100%;margin:8px 0;background:#08131e;color:#e6f4ff;border:1px solid #456477;border-radius:4px;padding:8px;font:inherit}
#k11520Bsc56UnsignedReview option{background:#08131e;color:#e6f4ff}
#k11520Bsc56UnsignedReview input::placeholder{color:#abbcc8;opacity:1}
#k11520Bsc56UnsignedReview input:focus-visible,#k11520Bsc56UnsignedReview select:focus-visible,#k11520Bsc56UnsignedReview button:focus-visible{outline:2px solid #8ceaff;outline-offset:2px}
#k11520Bsc56UnsignedReview input:disabled,#k11520Bsc56UnsignedReview select:disabled,#k11520Bsc56UnsignedReview button:disabled{background:#142332;color:#abbcc8;opacity:1;border-color:#456477;cursor:not-allowed}\n#k11520Bsc56UnsignedReview[hidden],#k11520Bsc56UnsignedReview [hidden]{display:none}
#k11520Bsc56UnsignedReview .exchangeRows dt,#k11520Bsc56UnsignedReview .exchangeRows dd{min-width:0;overflow-wrap:anywhere;word-break:break-word}\n#k11520RealTradePreflight{position:fixed;z-index:475;right:58px;bottom:366px;display:grid;gap:4px;justify-items:end;pointer-events:none}
#k11520RealTradePreflight button{pointer-events:auto;border:1px solid #f1ca7377;background:#111923ee;color:#f5de9c;border-radius:10px;padding:7px 9px;font-size:8px;font-weight:900;touch-action:manipulation;box-shadow:0 6px 20px #0008}
#k11520RealTradePreflight .state{max-width:190px;padding:5px 7px;border-radius:8px;background:#071018e8;border:1px solid #ffffff16;color:#aebdca;font-size:7px;text-align:right;line-height:1.2}
#k11520RealTradePreflight[data-ready="1"] .state{color:#73e7a7;border-color:#73e7a744}
@media(max-width:420px){#k11520RealTradePreflight{right:58px;bottom:366px}.game-clean-mode #k11520RealTradePreflight{display:none!important}}
`;document.head.appendChild(style)
}

function renderPreflight(){
  const host=$('#k11520RealTradePreflight');if(!host)return null;
  let axis,market,binding;
  try{({axis,market}=activeAxisMarket());binding=getRealTradingBinding(axis)}catch{return null}
  const session=getWalletSession11520().snapshot();
  const identity=session.account?{address:session.account,chainId:session.chainId}:null;
  let result;
  try{result=inspectRealTradingUiPreflight({axis,market,chainId:identity?.chainId??56,walletIdentity:identity})}
  catch(error){result={ready:false,blockers:[String(error?.message||error)],binding,signerRequested:false,transactionPayload:null,broadcast:false}}
  host.dataset.ready=result.ready?'1':'0';
  const state=host.querySelector('.state');
  if(state){
    // Identity comes only from the existing live session; no ownership/signature claim.
    const wallet=identity?.address?`錢包帳戶 ${identity.address.slice(0,6)}…${identity.address.slice(-4)}`:'錢包未連接';
    const expected=`${binding.axis}=${binding.display}`;
    const execution=globalThis.__K11520_EXECUTION__?.snapshot?.();
    const mode=execution?.mode==='BSC_TESTNET'&&execution.chainId===97?`BSC97 TESTNET · ${execution.status||'UNKNOWN'}`:'SIMULATION';
    state.textContent=`${mode} · ${expected} · ${wallet}`;
    state.title=result.blockers.map(blockerLabel).join('；');
  }
  host.dataset.walletIdentityScope=identity?'ACTIVE_SESSION':'DISCONNECTED';
  host.dataset.walletAddress=identity?.address||'';
  host.dataset.blockers=result.blockers.join(',');
  globalThis.__K11520_REAL_TRADING_PREFLIGHT__={...result,walletAddress:identity?.address||null,walletIdentityScope:identity?'ACTIVE_SESSION':'DISCONNECTED',checkedAt:new Date().toISOString()};
  return result
}

function notifyOrderRoute(){
  const preflight=renderPreflight();
  const route=classify11520OrderRoute({preflight,localSimulationAvailable:true,execution:globalThis.__K11520_EXECUTION__?.snapshot?.()});
  // The active order handler owns validation, confirmation and receipt feedback.
  globalThis.__K11520_ORDER_ROUTE__={...route,checkedAt:new Date().toISOString()};
  return route
}

export function install11520RealTradingPreflightUi(){
  ensureStyle();
  if($('#walletPanel'))installBsc56UnsignedReviewUi();
  let host=$('#k11520RealTradePreflight');
  if(!host){host=document.createElement('div');host.id='k11520RealTradePreflight';host.innerHTML='<button type="button" id="k11520RealTradePreflightBtn">⚡ 交易模式</button><div class="state">SIMULATION</div>';document.body.appendChild(host)}
  const btn=$('#k11520RealTradePreflightBtn');if(btn&&!btn.dataset.bound){btn.dataset.bound='1';btn.addEventListener('click',()=>{open11520OrderDesk();const result=renderPreflight();const message='主網下單待核：'+(result?.blockers||[]).map(blockerLabel).join('、');const toast=$('#toast');if(toast){toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2600)}})}
  // The combat button belongs to the game. A blocked attack must leave the
  // next joystick or attack gesture reachable. The desk has its own entry.
  const order=$('#orderFire');if(order&&!order.dataset.realTradeRouteBound){order.dataset.realTradeRouteBound='1';order.addEventListener('click',()=>setTimeout(notifyOrderRoute,0))}
  for(const el of document.querySelectorAll('[data-market]'))el.addEventListener('change',renderPreflight);
  for(const el of document.querySelectorAll('[data-axis]'))el.addEventListener('click',()=>setTimeout(renderPreflight,0));
  addEventListener('k11520:wallet',renderPreflight);
  renderPreflight();
  return host
}
