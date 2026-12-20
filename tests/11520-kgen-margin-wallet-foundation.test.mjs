import assert from 'node:assert/strict';
import test from 'node:test';
import {createKgenLedger,requiredMargin,reserveOrder,cancelReservedOrder,activateMargin,closeMargin,snapshot,pnlForMove,maxAdversePoints,positionRisk,MAX_C_LEVERAGE,normalizeSignedC,signedCFromLegacyMagnitude,C_PNL_MODEL,LEGACY_SIMULATION_PNL_MODEL} from '../K線西遊記/temples/11520/runtime/kgen-margin-runtime.mjs';
import {formatUnits,readNativeBalance,readErc20Balance,readK11520MaterialBalances,assertExecutableOrder,createWalletSession,PUBLIC_WALLET_IDENTITY_KEY,bindTempleReturnWalletContinuity,KGEN_TOKEN_ADDRESS,KGEN_CHAIN_ID} from '../K線西遊記/temples/11520/runtime/evm-wallet-runtime.mjs';
import {placeSimulationOrder,cancelSimulationOrder,observeSimulationPrice,closeSimulationPosition,simulationSnapshot,touchedOrCrossed} from '../K線西遊記/temples/11520/runtime/kgen-margin-runtime.mjs';
import {C_DETENTS} from '../K線西遊記/temples/11520/controls/nonlinear-controls.mjs';
import {createPreviewSimulationExecutionAdapter} from '../K線西遊記/temples/11520/runtime/real-trading-order-intent.mjs';
import {createDigitalAnt,createDeliveryMission,assignDelivery,loadCargo,planCargoHedge,createDigitalAntPersistenceEnvelope,restoreDigitalAntPersistenceEnvelope,tickDigitalAntDelivery,acceptSimulatedAtmDeliveryReceipt} from '../K線西遊記/temples/11520/runtime/digital-ant-logistics-runtime.mjs';

assert.equal(MAX_C_LEVERAGE,100);
assert.equal(requiredMargin({lots:8}),8);
assert.equal(requiredMargin({lots:100}),100);
assert.equal(C_PNL_MODEL,'UNIVERSE_ENTRY_FLOOR_DELTA_C_LOTS_V1');
assert.equal(LEGACY_SIMULATION_PNL_MODEL,'INDEX_DELTA_C_LOTS_V1');
assert.equal(pnlForMove({entry:100,mark:101,side:'多',lots:100,c:100}),100);
assert.equal(pnlForMove({entry:100,mark:99,side:'多',lots:100,c:100}),-100);
assert.equal(pnlForMove({entry:100,mark:101,side:'空',lots:100,c:-100}),-100);
assert.equal(signedCFromLegacyMagnitude(100,'空'),-100);
assert.equal(normalizeSignedC(-0,{allowNeutral:true}),0);
for(const c of C_DETENTS){
  assert.equal(normalizeSignedC(c,{allowNeutral:true}),c);
  if(c!==0)assert.ok(Math.abs(pnlForMove({entry:100,mark:101,lots:1,c})-.01*c)<1e-12);
}
for(const c of [.0001,-.0001,.3,-.3,3.742,-3.742,17.382,-17.382,99.6,-99.6]){
  assert.throws(()=>normalizeSignedC(c),/INVALID_C_DETENT/);
  assert.throws(()=>maxAdversePoints(c,100),/INVALID_C_DETENT/);
  assert.throws(()=>signedCFromLegacyMagnitude(Math.abs(c),c<0?'SHORT':'LONG'),/INVALID_C_DETENT/);
  assert.equal(assertExecutableOrder({wallet:{account:'0x1',chainId:56},chainId:56,marketAdapter:{preview(){},submit(){}},order:{axis:'KX',side:c<0?'SHORT':'LONG',notional:1,c,lots:1}}).reason,'INVALID_C_DETENT');
}
for(const c of [100.001,-100.001,1000,-1000])assert.throws(()=>normalizeSignedC(c),/C_LEVERAGE_OUT_OF_RANGE/);
for(const c of [0,-0,101,-101,1000,-1000,NaN,Infinity])assert.throws(()=>pnlForMove({entry:100,mark:101,lots:1,c}),/C_/);
for(const lots of [0,-1,.5,100.1,101,NaN,Infinity])assert.throws(()=>requiredMargin({lots}),/LOTS_OUT_OF_RANGE/);
for(const [c,side] of [[100,'SHORT'],[-100,'LONG'],[1,'invalid']])assert.throws(()=>pnlForMove({entry:100,mark:101,lots:1,c,side}),/C_SIDE_MISMATCH|SIDE_NOT_SUPPORTED/);
for(const c of [-100,100])for(const lots of [1,100])for(const change of [-.02,-.01,-.005,-.001,.001,.005,.01,.02]){
  const r=positionRisk({entry:10000,mark:10000*(1+change),c,lots});
  assert.ok(Math.abs(r.rawPnl-change*c*lots)<1e-9);
  assert.equal(r.remaining,Math.max(0,lots+r.pnl));
  assert.ok(r.pnl>=-lots,'isolated loss cannot consume other principal');
}
assert.equal(maxAdversePoints(100,100),1);
assert.equal(maxAdversePoints(50,100),2);
assert.throws(()=>pnlForMove({entry:100,mark:101,side:'多',lots:1,c:1000}),/C_LEVERAGE_OUT_OF_RANGE/);
assert.throws(()=>pnlForMove({entry:100,mark:101,side:'多',lots:1,c:'not-a-number'}),/C_LEVERAGE_OUT_OF_RANGE/);
assert.throws(()=>pnlForMove({entry:100,mark:Infinity,side:'多',lots:1,c:1}),/MARK_PRICE_MUST_BE_POSITIVE/);
assert.throws(()=>pnlForMove({entry:100,mark:101,side:'多',lots:Infinity,c:1}),/LOTS_OUT_OF_RANGE/);
assert.throws(()=>positionRisk({entry:100,mark:NaN,side:'多',lots:1,c:1}),/MARK_PRICE_MUST_BE_POSITIVE/);
const blown=positionRisk({entry:100,mark:99,side:'多',lots:100,c:100});
assert.equal(blown.principal,100);assert.equal(blown.pnl,-100);assert.equal(blown.remaining,0);assert.equal(blown.liquidated,true);assert.equal(blown.liquidationMark,99);
const safe=positionRisk({entry:100,mark:99,side:'多',lots:100,c:50});
assert.ok(Math.abs(safe.pnl+50)<1e-8);assert.ok(Math.abs(safe.remaining-50)<1e-8);assert.equal(safe.liquidated,false);assert.equal(safe.liquidationMark,98);

// K11520-BNB-LIQUIDATION-STATUS-20261007: the risk flag follows the same
// exact price boundary as the existing lifecycle, without rounding PnL.
const marketRiskFixtures=[['KX','BTCUSDT',60000.0004,10000],['KY','ETHUSDT',3000.0004,1000],['KZ','BNBUSDT',600.0004,100]];
function adjacentPositivePrice(value,up){
  const bytes=new ArrayBuffer(8),price=new Float64Array(bytes),bits=new BigUint64Array(bytes);
  price[0]=value;bits[0]+=up?1n:-1n;return price[0];
}
for(const [axis,market,entry,unit] of marketRiskFixtures)for(const c of C_DETENTS.filter(c=>c!==0))for(const lots of [1,100]){
  const boundary=entry-unit/c;
  assert.equal(positionRisk({entry,mark:entry,c,lots}).liquidationMark,boundary);
  if(boundary<=0){
    assert.equal(positionRisk({entry,mark:Number.MIN_VALUE,c,lots}).liquidated,false,'positive prices cannot reach a nonpositive LONG boundary');
    continue;
  }
  for(const mark of [adjacentPositivePrice(boundary,false),boundary,adjacentPositivePrice(boundary,true)]){
    const risk=positionRisk({entry,mark,c,lots}),liquidated=c>0?mark<=boundary:mark>=boundary;
    assert.equal(risk.entryFloorUnit,unit);assert.equal(risk.pnlModel,C_PNL_MODEL);
    assert.equal(risk.liquidated,liquidated,`${market} ${c}C ${lots} lots at ${mark}`);
    assert.equal(risk.liquidationMark,boundary);
    assert.equal(risk.rawPnl,pnlForMove({entry,mark,c,lots}),'risk status must not round raw PnL');
    assert.equal(risk.pnl,Math.max(-lots,risk.rawPnl));
    assert.equal(risk.remaining,Math.max(0,lots+risk.pnl));
    if(lots!==1||Math.abs(c)>1)continue;
    const l=createKgenLedger(10),observe=(price,at)=>observeSimulationPrice(l,{market,price,observedAt:at,now:at,productV1:true});
    assert.equal(observe(entry-1,1000).ok,true);
    assert.equal(placeSimulationOrder(l,{axis,market,c,lots,triggerPrice:entry,now:1001}).ok,true);
    assert.equal(observe(entry,1002).events[0].status,'FILLED');
    const outcome=observe(mark,1003),state=simulationSnapshot(l);
    assert.equal(state.positions[0].status,liquidated?'LIQUIDATED':'OPEN');
    assert.equal(state.receipts.length,liquidated?2:1);
    if(liquidated){
      assert.equal(outcome.events[0].status,'LIQUIDATED');assert.equal(outcome.events[0].realizedPnl,-1);
      assert.equal(l.free,9);assert.equal(l.lockedMargin,0);
    }else{assert.equal(outcome.events.length,0);assert.equal(l.free,9);assert.equal(l.lockedMargin,1);}
  }
}
{
  const l=createKgenLedger(100),positions=new Map();
  const observe=(market,price,at)=>observeSimulationPrice(l,{market,price,observedAt:at,now:at,sequence:at,productV1:true});
  for(const [i,[axis,market,entry]] of marketRiskFixtures.entries()){
    const c=i===2?-.001:i===1?-1:1,lots=i+1;
    observe(market,entry-1,1000);assert.equal(placeSimulationOrder(l,{axis,market,c,lots,triggerPrice:entry,now:1001}).ok,true);observe(market,entry,1002);
    positions.set(market,simulationSnapshot(l).positions.find(p=>p.market===market));
  }
  const bnb=positions.get('BNBUSDT'),boundary=positionRisk(bnb).liquidationMark;
  assert.equal(positionRisk({...bnb,mark:boundary}).liquidated,true,'BNB -0.001C exact-boundary regression');
  const others=simulationSnapshot(l).positions.filter(p=>p.market!=='BNBUSDT');
  const receipt=observe('BNBUSDT',boundary,1003).events[0];
  assert.equal(receipt.status,'LIQUIDATED');assert.equal(receipt.market,'BNBUSDT');assert.equal(receipt.axis,'KZ');assert.equal(receipt.realizedPnl,-3);
  assert.deepEqual(simulationSnapshot(l).positions.filter(p=>p.market!=='BNBUSDT'),others,'one market liquidation cannot change other positions');
  assert.equal(l.free,94);assert.equal(l.lockedMargin,3);
  for(const market of ['BTCUSDT','ETHUSDT'])assert.equal(closeSimulationPosition(l,positions.get(market).positionId,{now:1004}).receipt.status,'CLOSED');
  assert.equal(l.free,97);assert.equal(l.lockedMargin,0);assert.equal(l.realizedPnl,-3);
  const state=simulationSnapshot(l),before=structuredClone(l);
  assert.equal(state.receipts.length,6);assert.equal(new Set(state.receipts.map(r=>r.receiptId)).size,6);
  assert.equal(closeSimulationPosition(l,bnb.positionId,{now:1005}).reason,'POSITION_NOT_OPEN');assert.deepEqual(l,before);
}
console.log('11520 exact liquidation risk flag + three-market receipt isolation PASS');

const ledger=createKgenLedger(100);
assert.equal(reserveOrder(ledger,10).ok,true);
assert.deepEqual(snapshot(ledger),{total:100,free:90,lockedMargin:0,reservedOrders:10,unrealizedPnl:0,realizedPnl:0,equity:100});
assert.equal(cancelReservedOrder(ledger,10).ok,true);
assert.equal(reserveOrder(ledger,10).ok,true);
assert.equal(activateMargin(ledger,10).amount,10);
closeMargin(ledger,{margin:10,pnl:-20});
assert.equal(snapshot(ledger).free,90);
assert.equal(snapshot(ledger).realizedPnl,-10);

assert.equal(formatUnits(1234500000000000000n,18),'1.2345');
const mock={request:async ({method})=>method==='eth_call'?'0x'+(10n**18n).toString(16).padStart(64,'0'):null};
const balance=await readErc20Balance({provider:mock,token:'0x0000000000000000000000000000000000000001',account:'0x0000000000000000000000000000000000000002'});
assert.equal(balance.formatted,'1');
assert.equal(assertExecutableOrder({wallet:{account:'0x1',chainId:56},chainId:56,marketAdapter:{preview(){},submit(){}},order:{axis:'KX',side:'LONG',notional:1,c:1,lots:1}}).ok,true);
for(const order of [{axis:'KX',side:'LONG',notional:1},{axis:'KX',side:'LONG',notional:1,c:-1,lots:1},{axis:'KX',side:'LONG',notional:1,c:1000,lots:1},{axis:'KX',side:'LONG',notional:1,c:1,lots:-1}])assert.equal(assertExecutableOrder({wallet:{account:'0x1',chainId:56},chainId:56,marketAdapter:{preview(){},submit(){}},order}).ok,false);
assert.equal(assertExecutableOrder({wallet:{account:'0x1',chainId:56},chainId:56,marketAdapter:null,order:{axis:'KX',side:'LONG',notional:1}}).reason,'NO_VERIFIED_MARKET_ADAPTER');
console.log('11520 KGEN 100C leverage cap + isolated wallet foundation PASS');

assert.equal(touchedOrCrossed(99900,100000,100050),true);
assert.equal(touchedOrCrossed(100050,100000,99900),true);
assert.equal(touchedOrCrossed(99900,100000,100000),true);
assert.equal(touchedOrCrossed(99900,100000,99950),false);
assert.equal(touchedOrCrossed(100000,100000,100050),false,'a pre-existing touch moving away is not a new fill');
assert.equal(touchedOrCrossed(100000,100000,99900),false,'moving away downward also requires a later new touch/cross');
const tick=(l,price,at)=>observeSimulationPrice(l,{market:'BTCUSDT',price,observedAt:at,now:at});
const order=(l,params={})=>placeSimulationOrder(l,{axis:'KX',market:'BTCUSDT',c:100,lots:100,triggerPrice:100,now:1001,...params});
// Every legal signed detent survives pending -> fill -> mark -> close -> receipt
// without integer rounding, clamping, loss of sub-C precision or wallet mixing.
for(const c of C_DETENTS.filter(c=>c!==0)){
  const l=createKgenLedger(1000);tick(l,99,1000);
  assert.equal(order(l,{c,lots:1}).ok,true);
  assert.equal(tick(l,100,1002).ok,true);
  const filled=simulationSnapshot(l);
  assert.equal(filled.orders[0].c,c);assert.equal(filled.positions[0].c,c);assert.equal(filled.receipts[0].c,c);
  assert.equal(l.free,999);assert.equal(l.lockedMargin,1);
  tick(l,100.001,1003);
  assert.ok(Math.abs(l.unrealizedPnl-.00001*c)<1e-10);
  assert.equal(closeSimulationPosition(l,filled.positions[0].positionId,{now:1004}).ok,true);
  const closed=simulationSnapshot(l);
  assert.equal(closed.receipts[1].c,c);assert.equal(closed.receipts[1].status,'CLOSED');
  assert.equal(l.lockedMargin,0);assert.ok(Math.abs(l.free-(1000+.00001*c))<1e-10);
}
for(const c of [.3,-.3,3.742,17.382,99.6,100.001,-100.001,1000,-1000]){
  const l=createKgenLedger(1000);tick(l,99,1000);const before=structuredClone(l);
  assert.equal(order(l,{c,lots:1}).ok,false);assert.deepEqual(l,before);
}
{
  const l=createKgenLedger(1000);tick(l,99,1000);order(l,{c:1,lots:1});
  l.simulation.orders[0].c=17.382;const before=structuredClone(l);
  assert.equal(tick(l,100,1002).reason,'INVALID_C_DETENT');assert.deepEqual(l,before,'noncanonical persisted record cannot lock margin or emit a fill');
}
for(const c of [100,-100])for(const lots of [1,100]){
  const l=createKgenLedger(1000);assert.equal(tick(l,99,1000).ok,true);
  const created=order(l,{c,lots});assert.equal(created.order.status,'PENDING');assert.equal(l.free,1000);assert.equal(l.lockedMargin,0);
  assert.equal(tick(l,99.5,1002).events.length,0);
  assert.equal(tick(l,100,1003).events[0].status,'FILLED');
  const filled=simulationSnapshot(l),position=filled.positions[0];
  assert.equal(l.free,1000-lots);assert.equal(l.lockedMargin,lots);assert.equal(filled.receipts.length,1);
  assert.equal(filled.receipts[0].walletBefore,1000);assert.equal(filled.receipts[0].walletAfter,1000-lots);
  assert.equal(filled.receipts[0].previousPrice,99.5);assert.equal(filled.receipts[0].marginLocked,lots);
  assert.throws(()=>{l.simulation.receipts[0].walletAfter=9999},TypeError);
  filled.receipts[0].walletAfter=9999;assert.equal(simulationSnapshot(l).receipts[0].walletAfter,1000-lots);
  const before=structuredClone(l);assert.equal(tick(l,100,1003).reason,'OUT_OF_ORDER_PRICE');assert.deepEqual(l,before);
  assert.equal(observeSimulationPrice(l,{market:'BTCUSDT',price:101,observedAt:1004,now:17005}).reason,'STALE_PRICE');assert.deepEqual(l,before);
  const gap=c>0?98:102;assert.equal(tick(l,gap,1004).events[0].status,'LIQUIDATED');
  const dead=simulationSnapshot(l),receipt=dead.receipts[1];
  assert.equal(dead.positions[0].margin,0);assert.equal(dead.positions[0].status,'LIQUIDATED');
  assert.equal(receipt.marginBefore,lots);assert.equal(receipt.marginAfter,0);assert.equal(receipt.badDebt,lots);
  assert.equal(receipt.liquidationTrigger,c>0?99:101,'receipt boundary remains based on the fixed entry floor and C after margin is zeroed');
  assert.equal(receipt.pnlModel,C_PNL_MODEL);assert.equal(receipt.entryFloorUnit,100);
  assert.equal(l.free,1000-lots);assert.equal(l.lockedMargin,0);assert.equal(l.realizedPnl,-lots);assert.equal(l.unrealizedPnl,0);
  assert.equal(tick(l,100,1005).events.length,0);assert.equal(simulationSnapshot(l).receipts.length,2);
  assert.equal(closeSimulationPosition(l,position.positionId,{now:1006}).reason,'POSITION_NOT_OPEN');
}
{
  const l=createKgenLedger(1000);tick(l,100,1000);order(l);tick(l,100.5,1002);
  assert.equal(simulationSnapshot(l).orders[0].status,'PENDING');assert.equal(l.lockedMargin,0);assert.equal(l.free,1000);
  tick(l,99.5,1003);assert.equal(simulationSnapshot(l).orders[0].status,'FILLED');assert.equal(simulationSnapshot(l).receipts[0].previousPrice,100.5);
}
{
  const l=createKgenLedger(1000);tick(l,100,1000);const o=order(l,{triggerPrice:101});
  assert.equal(cancelSimulationOrder(l,o.order.orderId).ok,true);tick(l,102,1002);assert.equal(simulationSnapshot(l).receipts.length,0);assert.equal(l.free,1000);
}
{
  const l=createKgenLedger(1000);tick(l,100,1000);order(l,{stopPrice:99.5,takeProfitPrice:101});tick(l,100,1002);tick(l,99.5,1003);
  assert.equal(simulationSnapshot(l).positions[0].status,'STOPPED');assert.ok(Math.abs(l.free-950)<1e-8);
}
{
  const l=createKgenLedger(1000);tick(l,100,1000);order(l,{c:-100,takeProfitPrice:99.5});tick(l,100,1002);tick(l,99.5,1003);
  assert.equal(simulationSnapshot(l).positions[0].status,'TAKE_PROFIT');assert.ok(Math.abs(l.free-1050)<1e-8);
}
{
  const l=createKgenLedger(1000);tick(l,100,1000);order(l);tick(l,100,1002);tick(l,100.1,1003);
  const p=simulationSnapshot(l).positions[0];assert.ok(l.unrealizedPnl>0);assert.equal(closeSimulationPosition(l,p.positionId,{now:1004}).ok,true);assert.equal(l.lockedMargin,0);assert.equal(l.unrealizedPnl,0);
  assert.equal(simulationSnapshot(l).receipts[1].status,'CLOSED');
}
{
  const l=createKgenLedger(1000);tick(l,100,1000);order(l);l.free=0;
  tick(l,100,1002);assert.equal(simulationSnapshot(l).orders[0].status,'REJECTED');assert.equal(l.lockedMargin,0);assert.equal(simulationSnapshot(l).receipts.length,0);
}
console.log('11520 existing-ledger simulation pending/cross/one-shot/isolated receipts PASS');

test('gap fills retain the actual-fill floor through a mark in the previous decade and JSON restart',()=>{
  for(const [axis,market,whole,unit] of [['KX','BTCUSDT',10000,10000],['KY','ETHUSDT',1000,1000],['KZ','BNBUSDT',100,100]])for(const c of [-1,1]){
    let book=createKgenLedger(10);
    const observe=(price,at)=>observeSimulationPrice(book,{market,price,observedAt:at,now:at,productV1:true});
    assert.equal(observe(whole-1,1000).ok,true);
    assert.equal(placeSimulationOrder(book,{axis,market,c,lots:2,triggerPrice:whole-.5,now:1001}).ok,true);
    const fill=observe(whole+.25,1002).events[0];
    assert.equal(fill.status,'FILLED');assert.equal(fill.fillPrice,whole+.25);
    assert.equal(fill.pnlModel,C_PNL_MODEL);assert.equal(fill.entryFloorUnit,unit,'trigger is in the lower decade, but actual fill owns the floor');
    assert.equal(book.free,8);assert.equal(book.lockedMargin,2);
    book=JSON.parse(JSON.stringify(book));
    const fillReceipt=structuredClone(simulationSnapshot(book).receipts[0]);
    assert.equal(observe(whole-.25,1003).events.length,0);
    const position=simulationSnapshot(book).positions[0],risk=positionRisk(position);
    assert.equal(position.pnlModel,C_PNL_MODEL);assert.equal(risk.entryFloorUnit,unit);
    assert.equal(risk.rawPnl,-c/unit,'mark crossing a decade cannot change the fixed financial distance');
    assert.equal(book.unrealizedPnl,-c/unit);
    const closed=closeSimulationPosition(book,position.positionId,{now:1004});
    assert.equal(closed.ok,true);assert.equal(closed.receipt.status,'CLOSED');
    assert.equal(closed.receipt.pnlModel,C_PNL_MODEL);assert.equal(closed.receipt.entryFloorUnit,unit);
    assert.equal(closed.receipt.rawPnl,-c/unit);assert.equal(closed.receipt.realizedPnl,-c/unit);
    assert.equal(book.free,10-c/unit);assert.equal(book.lockedMargin,0);assert.equal(book.unrealizedPnl,0);
    assert.deepEqual(simulationSnapshot(book).receipts[0],fillReceipt,'closing cannot rewrite the original fill receipt');
  }
});

test('untagged legacy OPEN positions keep raw-index settlement after restart without retagging saved state',()=>{
  for(const c of [-1,1])for(const liquidate of [false,true]){
    let book=createKgenLedger(10);
    const observe=(price,at)=>observeSimulationPrice(book,{market:'BTCUSDT',price,observedAt:at,now:at,productV1:true});
    observe(149,1000);
    assert.equal(placeSimulationOrder(book,{axis:'KX',market:'BTCUSDT',c,lots:2,triggerPrice:150,now:1001}).ok,true);
    assert.equal(observe(150,1002).events[0].status,'FILLED');
    // Restore the pre-model saved shape, not a new fill incorrectly labeled legacy.
    book=JSON.parse(JSON.stringify(book));
    delete book.simulation.positions[0].pnlModel;
    delete book.simulation.receipts[0].pnlModel;delete book.simulation.receipts[0].entryFloorUnit;
    const beforeSnapshot=structuredClone(book),legacyView=simulationSnapshot(book);
    assert.equal(legacyView.positions[0].pnlModel,LEGACY_SIMULATION_PNL_MODEL);
    assert.deepEqual(book,beforeSnapshot,'read-only compatibility labels cannot mutate saved history');
    const fillReceipt=structuredClone(legacyView.receipts[0]);
    const outcome=observe(150-c*(liquidate?2:.25),1003);
    assert.equal(outcome.ok,true);
    const position=simulationSnapshot(book).positions[0];
    const closed=liquidate?outcome.events[0]:closeSimulationPosition(book,position.positionId,{now:1004}).receipt;
    assert.equal(closed.status,liquidate?'LIQUIDATED':'CLOSED');
    assert.equal(closed.pnlModel,LEGACY_SIMULATION_PNL_MODEL);assert.equal(closed.entryFloorUnit,1);
    assert.equal(closed.liquidationTrigger,150-c);
    assert.equal(closed.rawPnl,liquidate?-4:-.5);assert.equal(closed.realizedPnl,liquidate?-2:-.5);
    assert.equal(closed.badDebt,liquidate?2:0);
    assert.equal(book.free,liquidate?8:9.5);assert.equal(book.lockedMargin,0);assert.equal(book.unrealizedPnl,0);
    assert.equal(Object.hasOwn(book.simulation.positions[0],'pnlModel'),false,'settlement preserves the historical position shape');
    assert.deepEqual(simulationSnapshot(book).receipts[0],fillReceipt);
    const settled=structuredClone(book);
    assert.equal(closeSimulationPosition(book,position.positionId,{now:1005}).reason,'POSITION_NOT_OPEN');assert.deepEqual(book,settled);
  }
});

// EIP-1193 wallet connection is public-address/read-only balance state, not a ledger.
const accountA='0x0000000000000000000000000000000000000001';
const accountB='0x0000000000000000000000000000000000000002';
const abiBalance=value=>'0x'+(BigInt(value)*10n**18n).toString(16).padStart(64,'0');
for(const invalid of ['0x','',null,undefined,'garbage','0xwrong',0]){
  await assert.rejects(()=>readNativeBalance({provider:{request:async()=>invalid},account:accountA}),/INVALID_BALANCE_RESPONSE/,'invalid native response must not become zero');
}
assert.equal((await readNativeBalance({provider:{request:async()=>'0x0'},account:accountA})).formatted,'0');
function walletProvider(){
  const listeners=new Map(),calls=[];
  const provider={accounts:[accountA],chain:'0x38',token:abiBalance(123),calls,handler:null,
    async request(args){calls.push(args);if(provider.handler){const handled=provider.handler(args);if(handled!==undefined)return handled}switch(args.method){case 'eth_requestAccounts':case 'eth_accounts':return provider.accounts;case 'eth_chainId':return provider.chain;case 'eth_getBalance':return '0xde0b6b3a7640000';case 'eth_call':return provider.token;default:throw new Error('Forbidden request '+args.method)}},
    on(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn)},
    removeListener(name,fn){listeners.get(name)?.delete(fn)},
    emit(name,value){for(const fn of [...(listeners.get(name)||[])])fn(value)},
    listenerCount(){return [...listeners.values()].reduce((sum,set)=>sum+set.size,0)}
  };return provider;
}
const microtasks=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};
{
  const previousDocument=globalThis.document;
  try{
    const link={dataset:{kaiosReturn:'PORTAL'}},status={},p=walletProvider(),data=new Map();
    const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
    globalThis.document={getElementById:id=>id==='return-to-11520'?link:status};
    await bindTempleReturnWalletContinuity({sourceWorld:'K12345',returnTitle:'回 KAIOS',ethereum:p,storage});
    assert.equal(link.title,'回 KAIOS');assert.equal(link.dataset.walletContinuity,'retained');
    p.accounts=[accountB];p.emit('accountsChanged',p.accounts);await microtasks();
    assert.equal(link.title,'回 KAIOS','account changes must not overwrite the Portal tooltip');
    assert.equal(JSON.parse(data.get(PUBLIC_WALLET_IDENTITY_KEY)).address,accountB,'tooltip cannot change wallet continuity');
    assert.ok(status.textContent.includes('0002'));
    await bindTempleReturnWalletContinuity({sourceWorld:'K16888',ethereum:walletProvider(),storage});
    assert.match(link.title,/返回 KAIOS 總世界 並保留公開錢包識別/,'other worlds retain their default tooltip');
    assert.ok(p.calls.every(({method})=>['eth_accounts','eth_chainId'].includes(method)),'tooltip change is read-only');
  }finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
}
{
  const p=walletProvider(),data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const s=createWalletSession({ethereum:p,storage}),states=[];const unsubscribe=s.subscribe(value=>states.push(value));
  assert.equal(p.calls.length,0,'construction and subscription cannot request wallet access');
  assert.equal(s.snapshot().status,'DISCONNECTED');
  const connected=await s.connect();assert.equal(connected.status,'CONNECTED');assert.equal(connected.account,accountA);assert.equal(connected.chainId,56);
  assert.equal(connected.kgen,'123');assert.equal(connected.bnb,'1');assert.equal(connected.balanceReadOnly,true);assert.equal(connected.executionMode,'SIMULATION');
  assert.equal(JSON.parse(data.get(PUBLIC_WALLET_IDENTITY_KEY)).address,accountA,'public identity continuity remains compatible');
  assert.equal(p.listenerCount(),3);assert.ok(Object.isFrozen(connected));
  p.accounts=[accountB];p.token=abiBalance(9);p.emit('accountsChanged',p.accounts);
  assert.equal(s.snapshot().kgen,null,'old address balance is cleared synchronously');await microtasks();
  assert.equal(s.snapshot().account,accountB);assert.equal(s.snapshot().kgen,'9');
  p.chain='0x1';p.emit('chainChanged',p.chain);assert.equal(s.snapshot().kgen,null);await microtasks();
  assert.equal(s.snapshot().status,'WRONG_CHAIN');assert.equal(s.snapshot().chainId,1);assert.equal(s.snapshot().kgen,null);assert.equal(s.snapshot().bnb,null);
  p.chain='0x38';p.emit('chainChanged',p.chain);await microtasks();assert.equal(s.snapshot().status,'CONNECTED');
  p.emit('disconnect',{code:4900});assert.equal(s.snapshot().status,'DISCONNECTED');assert.equal(s.snapshot().account,null);assert.equal(s.snapshot().kgen,null);assert.equal(p.listenerCount(),0);
  await s.connect();s.disconnect();assert.equal(p.listenerCount(),0);p.emit('accountsChanged',[accountA]);await microtasks();assert.equal(s.snapshot().account,null,'logical disconnect detaches events');
  assert.ok(p.calls.every(({method})=>['eth_requestAccounts','eth_accounts','eth_chainId','eth_getBalance','eth_call'].includes(method)),'no chain switch/sign/send');
  assert.ok(states.some(value=>value.status==='READING'));unsubscribe();s.dispose();
}
{
  const p=walletProvider(),s=createWalletSession({ethereum:p});await s.connect();
  p.handler=({method})=>method==='eth_requestAccounts'?Promise.reject({code:4001,message:'provider text must not be exposed'}):undefined;
  assert.equal((await s.connect()).error,'USER_REJECTED');assert.equal(s.snapshot().account,null);assert.equal(s.snapshot().kgen,null);
  p.handler=null;p.accounts=['not-an-address'];assert.equal((await s.connect()).error,'INVALID_ACCOUNT');assert.equal(s.snapshot().kgen,null);
  p.accounts=[accountA];p.token='0x';assert.equal((await s.connect()).error,'INVALID_BALANCE_RESPONSE');assert.equal(s.snapshot().kgen,null,'empty eth_call is unknown, never fake zero');
  p.token=abiBalance(0);assert.equal((await s.refresh()).kgen,'0','proper ABI zero is a verified zero');
  p.handler=({method})=>method==='eth_getBalance'?'0x':undefined;
  assert.equal((await s.refresh()).error,'INVALID_BALANCE_RESPONSE');assert.equal(s.snapshot().bnb,null);assert.equal(s.snapshot().kgen,null,'invalid native read cannot retain a stale verified wallet');p.handler=null;
  p.chain='0x38garbage';assert.equal((await s.refresh()).error,'INVALID_CHAIN_ID');assert.equal(s.snapshot().account,null);s.dispose();
}
{
  const p=walletProvider(),s=createWalletSession({ethereum:p});await s.connect();
  let release;let started=false;
  p.handler=({method})=>method==='eth_call'&&!started?(started=true,new Promise(resolve=>{release=resolve})):undefined;
  const oldRead=s.refresh();await microtasks();assert.equal(started,true);
  p.accounts=[accountB];p.token=abiBalance(7);p.emit('accountsChanged',p.accounts);await microtasks();
  assert.equal(s.snapshot().account,accountB);assert.equal(s.snapshot().kgen,'7');
  release(abiBalance(999));await oldRead;assert.equal(s.snapshot().kgen,'7','late previous-account response cannot overwrite new account');
  started=false;const disconnectedRead=s.refresh();await microtasks();s.disconnect();release(abiBalance(888));await disconnectedRead;
  assert.equal(s.snapshot().status,'DISCONNECTED');assert.equal(s.snapshot().account,null);assert.equal(s.snapshot().kgen,null,'late response cannot resurrect disconnected state');s.dispose();
}
{
  const p=walletProvider(),s=createWalletSession({ethereum:p});await s.connect();let release,started=false;
  p.handler=({method})=>method==='eth_call'&&!started?(started=true,new Promise(resolve=>{release=resolve})):undefined;
  const read=s.refresh();await microtasks();p.chain='0x61';p.emit('chainChanged',p.chain);await microtasks();
  assert.equal(s.snapshot().status,'WRONG_CHAIN');release(abiBalance(999));await read;
  assert.equal(s.snapshot().chainId,97);assert.equal(s.snapshot().kgen,null,'BSC balance cannot survive a Testnet chain change');s.dispose();
}
{
  const p=walletProvider(),s=createWalletSession({ethereum:p,timeoutMs:5});
  p.handler=({method})=>method==='eth_requestAccounts'?new Promise(()=>{}):undefined;
  assert.equal((await s.connect()).error,'WALLET_TIMEOUT');assert.equal(s.snapshot().kgen,null);
  p.handler=null;assert.equal((await s.connect()).status,'CONNECTED','timeout is recoverable');s.dispose();assert.equal(p.listenerCount(),0);
}
console.log('11520 read-only EIP-1193 connect/account/chain/disconnect/race/rejection/timeout PASS');

// K11520-CT-XYZ-AUTO-CARGO-COMBAT-20261009-001 / bounded M0 acceptance.
// Exposure notional, trading lots and cargo principal retain separate units.
// These explicit fixture orders do not infer a notional-to-lots or FX conversion.
const cargoMarkets=[['KX','BTCUSDT','BTC'],['KY','ETHUSDT','ETH'],['KZ','BNBUSDT','BNB']];
for(let directions=0;directions<8;directions++){
  test(`cargo custody survives three-market LONG/SHORT losses and JSON restart (matrix ${directions})`,t=>{
    t.mock.method(Date,'now',()=>1000);
    const ant=createDigitalAnt({lifeId:'SIM-CARGO-QA',capital:100,cargoCapacity:2000});
    const atm={atmId:'SIM-DESTINATION',x:1,y:1,z:1,online:true};
    const mission=createDeliveryMission({missionId:'SIM-CARGO-001',amount:1000,unit:'KAIOS',destinationAtmId:atm.atmId,freightOffer:10,demand:1});
    assert.equal(assignDelivery(ant,mission,[atm]).ok,true);
    assert.equal(loadCargo(ant).ok,true);
    const custody=structuredClone(ant);
    let book=createKgenLedger(6);
    const signs=cargoMarkets.map((_,i)=>directions&(1<<i)?-1:1);
    for(const [i,[axis,market,asset]] of cargoMarkets.entries()){
      const c=signs[i],exposure={asset,notional:10,market,type:c>0?'PAYABLE':'RECEIVABLE'};
      const originalExposure=structuredClone(exposure);
      const plan=planCargoHedge({cargoAsset:'KAIOS',cargoAmount:1000,deliveryLiabilityAsset:'KAIOS',variableCostExposure:exposure,marketAvailable:true,authorized:true,operatingRiskReserve:2,maxHedgeRatio:.5,maxOrderLeverage:1});
      assert.equal(plan.action,'HEDGE_CANDIDATE');
      assert.equal(plan.hedge.side,c>0?'LONG':'SHORT');
      assert.equal(plan.hedgeNotional,2);
      assert.equal(plan.cargoPrincipalAsMargin,false);
      assert.equal(plan.realOrderCreated,false);
      assert.deepEqual(exposure,originalExposure,'planning cannot consume the cost exposure');
      assert.equal(observeSimulationPrice(book,{market,price:149,observedAt:1000,now:1000,productV1:true}).ok,true);
      const order=placeSimulationOrder(book,{axis,market,c,side:plan.hedge.side,lots:2,triggerPrice:150,now:1001});
      assert.equal(order.ok,true);
      const fill=observeSimulationPrice(book,{market,price:150,observedAt:1002,now:1002,productV1:true}).events[0];
      assert.equal(fill.status,'FILLED');assert.equal(fill.pnlModel,C_PNL_MODEL);assert.equal(fill.entryFloorUnit,100);
    }
    assert.equal(book.free,0);
    assert.equal(book.lockedMargin,6);
    assert.deepEqual(ant,custody,'orders cannot move, deliver or debit cargo');
    book=JSON.parse(JSON.stringify(book));
    const recovered=restoreDigitalAntPersistenceEnvelope(JSON.parse(JSON.stringify(createDigitalAntPersistenceEnvelope(ant,{revision:1,savedAt:1002}))),{expectedLifeId:ant.lifeId});
    assert.deepEqual(recovered,custody);
    for(const [i,[axis,market]] of cargoMarkets.entries()){
      const before=structuredClone(book);
      assert.equal(observeSimulationPrice(book,{market,price:150,observedAt:1002,now:1002,productV1:true}).reason,'OUT_OF_ORDER_PRICE');
      assert.deepEqual(book,before,'restart must not replay a fill');
      const peers=simulationSnapshot(book).positions.filter(p=>p.market!==market);
      // Positive raw USDT gaps beyond the fixed floor's 50/250 liquidation marks.
      const outcome=observeSimulationPrice(book,{market,price:signs[i]>0?40:260,observedAt:1003,now:1003,productV1:true});
      assert.equal(outcome.ok,true);
      assert.equal(outcome.events.length,1);
      assert.equal(outcome.events[0].status,'LIQUIDATED');
      assert.equal(outcome.events[0].axis,axis);
      assert.equal(outcome.events[0].realizedPnl,-2);
      assert.deepEqual(simulationSnapshot(book).positions.filter(p=>p.market!==market),peers,'one market cannot settle another');
      assert.deepEqual(recovered,custody,'market losses cannot change cargo, freight, salary or position');
    }
    assert.equal(book.free,0);assert.equal(book.lockedMargin,0);assert.equal(book.realizedPnl,-6);
    const receipts=simulationSnapshot(book).receipts;
    assert.equal(receipts.length,6);
    assert.equal(new Set(receipts.map(r=>r.receiptId)).size,6);
    assert.ok(receipts.every(r=>r.simulationOnly===true));
    assert.equal(recovered.cargo.amount,1000);
    assert.equal(recovered.finance.freight,0);assert.equal(recovered.payroll.paid,0);
    // Insolvent trading funds do not halt an independently funded cargo mission.
    let arrived=false;
    for(let i=0;i<80;i++){
      arrived=tickDigitalAntDelivery(recovered,{deltaMs:100,speed:.02}).arrived===true;
      if(arrived)break;
    }
    assert.equal(arrived,true);
    assert.equal(recovered.cargo.amount,1000,'arrival alone does not transfer custody');
    const beforeAcceptance=structuredClone(recovered);
    assert.equal(acceptSimulatedAtmDeliveryReceipt(recovered,{destinationAtmId:atm.atmId,now:1004}).reason,'SIMULATION_DESTINATION_ACCEPTANCE_REQUIRED');
    assert.deepEqual(recovered,beforeAcceptance);
    const acceptance=acceptSimulatedAtmDeliveryReceipt(recovered,{destinationAtmId:atm.atmId,accepted:true,now:1004});
    assert.equal(acceptance.ok,true);
    assert.equal(recovered.cargo.amount,0);
    assert.equal(recovered.mission.status,'DELIVERED');
    assert.equal(recovered.finance.freight,10);
    assert.equal(recovered.payroll.paid,0,'delivery creates no real salary payment');
    const delivered=structuredClone(recovered);
    assert.equal(acceptSimulatedAtmDeliveryReceipt(recovered,{destinationAtmId:atm.atmId,accepted:true,now:1005}).replayed,true);
    assert.deepEqual(recovered,delivered,'duplicate receipt cannot duplicate freight');
  });
}
test('three-market cargo hedge rejects missing market, reserve and stale order data without debiting principal',()=>{
  for(const [axis,market,asset] of cargoMarkets){
    const parameters={cargoAsset:'KAIOS',cargoAmount:1000,deliveryLiabilityAsset:'KAIOS',variableCostExposure:{asset,notional:10,market,type:'PAYABLE'},marketAvailable:true,authorized:true,operatingRiskReserve:2};
    assert.equal(planCargoHedge({...parameters,marketAvailable:false}).reason,'HEDGE_MARKET_UNAVAILABLE');
    assert.equal(planCargoHedge({...parameters,operatingRiskReserve:0}).reason,'OPERATING_RISK_RESERVE_REQUIRED');
    const book=createKgenLedger(2);
    assert.equal(observeSimulationPrice(book,{market,price:99,observedAt:1000,now:1000,productV1:true}).ok,true);
    const before=structuredClone(book);
    assert.equal(placeSimulationOrder(book,{axis,market,c:1,lots:2,triggerPrice:100,now:16001}).reason,'STALE_PRICE');
    assert.deepEqual(book,before);
    assert.equal(placeSimulationOrder(book,{axis,market,c:1,lots:3,triggerPrice:100,now:1001}).reason,'INSUFFICIENT_FREE_KGEN');
    assert.deepEqual(book,before);
  }
});

const K11520_TEST_EPOCH = 1790000000000;
const K11520_TEST_MARKETS = Object.freeze({
  BTCUSDT: {axis:'KX', price:65000},
  ETHUSDT: {axis:'KY', price:3400},
  BNBUSDT: {axis:'KZ', price:620},
});

async function makeK11520BackendFixture(t, {legacy, pollIntervalMs = 0, lanPreview} = {}) {
  const {mkdtemp, readFile, writeFile, unlink, rmdir} = await import('node:fs/promises');
  const {join} = await import('node:path');
  const {tmpdir} = await import('node:os');
  const {createK11520Server, BINANCE_AGGREGATE_SOURCE, BYBIT_TRADES_SOURCE} =
    await import('../K線西遊記/temples/11520/backend/server.mjs');
  const directory = await mkdtemp(join(tmpdir(), 'k11520-offline-api-test-'));
  const dataFile = join(directory, 'players.json');
  const nextBatches = new Map();
  const unavailable = new Set();
  const independent = new Map();
  let currentTime = K11520_TEST_EPOCH;
  let service = null;
  let origin;

  async function stop() {
    if (!service) return;
    const previous = service;
    service = null;
    origin = null;
    await previous.close();
  }
  t.after(async () => {
    await stop();
    try {
      await unlink(dataFile);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    await rmdir(directory);
  });

  async function start(requestedPort = 0) {
    assert.equal(service, null);
    service = await createK11520Server({
      dataFile,
      now: () => currentTime,
      readMarket: async ({market}) => {
        if (unavailable.has(market)) throw new Error('FIXTURE_SOURCE_UNAVAILABLE');
        const observations = nextBatches.get(market) ?? [];
        nextBatches.delete(market);
        return observations;
      },
      readIndependent: async ({market}) => independent.get(market) ?? null,
      pollIntervalMs,
      lanPreview,
    });
    const {port} = await service.listen({port: requestedPort});
    origin = 'http://127.0.0.1:' + port;
  }

  async function request(path, {method = 'GET', token, body} = {}) {
    assert.ok(origin);
    const response = await fetch(origin + path, {
      method,
      headers: {
        ...(token ? {authorization: 'Bearer ' + token} : {}),
        ...(body !== undefined ? {'content-type': 'application/json'} : {}),
      },
      ...(body !== undefined ? {body: JSON.stringify(body)} : {}),
      signal: AbortSignal.timeout(5000),
    });
    return {status: response.status, body: await response.json()};
  }

  function quote(market, price, sequence, {age = 0, corroborates = null, quoteSource} = {}) {
    const updatedAt = currentTime - age;
    nextBatches.set(market, [{market, price, updatedAt, sequence, source: quoteSource ?? BINANCE_AGGREGATE_SOURCE}]);
    if (corroborates === null) independent.delete(market);
    else independent.set(market, {market, price: corroborates, updatedAt, sequence, source: BYBIT_TRADES_SOURCE});
  }
  function prime() {
    for (const [market, {price}] of Object.entries(K11520_TEST_MARKETS)) quote(market, price, 1);
  }
  async function login(body = {}) {
    const response = await request('/api/v1/login', {method: 'POST', body});
    assert.equal(response.status, 200, JSON.stringify(response.body));
    assert.equal(response.body.ok, true);
    assert.equal(typeof response.body.token, 'string');
    assert.ok(response.body.player?.id);
    return response.body;
  }
  async function book(token) {
    const response = await request('/api/v1/orders', {token});
    assert.equal(response.status, 200, JSON.stringify(response.body));
    assert.equal(response.body.ok, true);
    return response.body;
  }

  if (legacy) await writeFile(dataFile, JSON.stringify(legacy), 'utf8');
  await start();
  return {
    request, login, book, prime, quote, unavailable,
    get origin() { return origin; },
    now: () => currentTime,
    poll: () => service.poll(),
    advance: (ms = 1000) => currentTime += ms,
    restart: async () => {
      const port = Number(new URL(origin).port);
      await stop();
      await start(port);
    },
    readDatabase: () => readFile(dataFile, 'utf8').then(JSON.parse),
  };
}

function k11520OrderRequest(market, requestId, extra = {}) {
  return {
    requestId,
    market,
    axis: K11520_TEST_MARKETS[market].axis,
    c: 1,
    side: 'LONG',
    lots: 2,
    ...extra,
  };
}

test('K11520 server admits only fresh verified quotes for the selected market', async t => {
  const f = await makeK11520BackendFixture(t);
  const {token} = await f.login({name: '報價驗收'});
  const post = body => f.request('/api/v1/order', {method: 'POST', token, body});
  const draft = k11520OrderRequest('BTCUSDT', 'quote-test-cold-btc-001', {triggerPrice: 65000});
  const cold = await post({...draft, price: 100000});
  assert.ok(cold.status >= 400, 'caller price cannot bypass missing server quote');
  assert.equal((await f.book(token)).orders.length, 0);

  f.prime();
  await f.poll();
  const ready = (await f.request('/api/v1/markets')).body;
  for (const [market, {price}] of Object.entries(K11520_TEST_MARKETS)) {
    assert.equal(ready.statuses[market].status, 'READY');
    assert.equal(ready.observations[market].price, price);
  }
  f.unavailable.add('BTCUSDT');
  f.advance();
  f.quote('ETHUSDT', 3401, 2);
  f.quote('BNBUSDT', 621, 2, {quoteSource: 'UNRECOGNIZED_FIXTURE_SOURCE'});
  await f.poll();
  const split = (await f.request('/api/v1/markets')).body;
  assert.notEqual(split.statuses.BTCUSDT.status, 'READY');
  assert.equal(split.statuses.ETHUSDT.status, 'READY');
  assert.equal(split.observations.ETHUSDT.price, 3401);
  assert.equal(split.statuses.BNBUSDT.reason, 'INVALID_OBSERVATION');
  assert.ok((await post(k11520OrderRequest('BNBUSDT', 'quote-test-invalid-bnb-001', {triggerPrice: 625}))).status >= 400);
  assert.ok((await post(draft)).status >= 400, 'fresh-looking prior quote cannot bypass known disconnection');
  const selected = await post(k11520OrderRequest('ETHUSDT', 'quote-test-healthy-eth-001'));
  assert.equal(selected.body.ok, true, JSON.stringify(selected.body));
  assert.equal(selected.body.order.triggerPrice, 3401, 'default comes from the selected ready market');
  assert.equal((await f.book(token)).orders.length, 1);

  f.advance(61000);
  f.quote('BNBUSDT', 621, 2, {age: 61000});
  await f.poll();
  const aged = (await f.request('/api/v1/markets')).body;
  assert.notEqual(aged.statuses.ETHUSDT.status, 'READY', 'empty feed expires the accepted observation');
  assert.equal(aged.statuses.BNBUSDT.reason, 'STALE_PRICE', 'receiving an old response does not refresh the price');
  assert.ok((await post(k11520OrderRequest('BNBUSDT', 'quote-test-stale-bnb-001', {triggerPrice: 625}))).status >= 400);
  const book = await f.book(token);
  assert.equal(book.orders.length, 1);
  assert.equal(book.orders[0].status, 'PENDING');
  assert.equal(book.receipts.length, 0);
});

test('K11520 server persists idempotent orders and isolated settlement across client absence and service restart', async t => {
  const f = await makeK11520BackendFixture(t);
  f.prime();
  await f.poll();
  const {token, player} = await f.login({name: '離線委託驗收'});
  const post = body => f.request('/api/v1/order', {method: 'POST', token, body});
  const before = await f.book(token);
  const btc = k11520OrderRequest('BTCUSDT', 'order-test-offline-btc-001', {triggerPrice: 65100});
  const placed = await post(btc);
  assert.equal(placed.body.ok, true, JSON.stringify(placed.body));
  const {orderId} = placed.body.order;
  assert.ok(orderId);
  assert.equal(placed.body.order.status, 'PENDING');
  const duplicate = await post(btc);
  assert.equal(duplicate.body.ok, true, JSON.stringify(duplicate.body));
  assert.equal(duplicate.body.replayed, true);
  assert.equal(duplicate.body.order.orderId, orderId);
  assert.ok((await post({...btc, triggerPrice: 65101})).status >= 400);
  const eth = k11520OrderRequest('ETHUSDT', 'order-test-offline-eth-001', {triggerPrice: 3410, stopPrice: 3390});
  assert.equal((await post(eth)).body.ok, true);

  // No API consumer is attached while these polls feed the owner ledger.
  const unconfirmedAt = f.advance();
  f.quote('BTCUSDT', 130000, 2);
  f.quote('ETHUSDT', 3410, 2);
  await f.poll();
  const whilePaused = await f.book(token);
  const evidence = (await f.request('/api/v1/markets')).body;
  assert.notEqual(evidence.statuses.BTCUSDT.status, 'READY');
  assert.equal(whilePaused.orders.find(o => o.orderId === orderId).status, 'PENDING');
  assert.equal(whilePaused.receipts.some(r => r.market === 'BTCUSDT'), false);
  assert.equal(whilePaused.receipts.find(r => r.market === 'ETHUSDT').triggeredAt, unconfirmedAt);

  f.advance();
  f.quote('BTCUSDT', 65200, 3);
  await f.poll();
  assert.equal((await f.book(token)).orders.find(o => o.orderId === orderId).status, 'PENDING',
    'a reconnect price beyond the trigger cannot establish a crossing through the source gap');

  const touchAt = f.advance();
  f.quote('BTCUSDT', 65100, 4);
  await f.poll();
  const withFill = await f.book(token);
  const fill = withFill.receipts.find(r => r.kind === 'FILL' && r.orderId === orderId);
  assert.ok(fill, JSON.stringify(withFill.receipts));
  assert.equal(fill.fillPrice, 65100);
  assert.equal(fill.triggeredAt, touchAt);
  assert.equal(fill.pnlModel, C_PNL_MODEL);
  assert.equal(fill.entryFloorUnit, 10000);
  assert.equal(fill.walletBefore - fill.walletAfter, btc.lots);
  assert.equal(fill.priceSource, evidence.observations.ETHUSDT.source);
  assert.equal(fill.priceObservedAt, touchAt);
  assert.equal(fill.priceSequence, 4);
  const fillSnapshot = structuredClone(fill);

  f.advance();
  f.quote('BTCUSDT', 65100, 4, {age: 1000});
  await f.poll();
  assert.equal((await f.book(token)).receipts.filter(r => r.orderId === orderId).length, 1);
  const liquidationAt = f.advance();
  f.quote('BTCUSDT', 51000, 5, {corroborates: 51001});
  await f.poll();
  const settled = await f.book(token);
  const liquidation = settled.receipts.find(r => r.orderId === orderId && r.kind === 'SETTLEMENT');
  assert.ok(liquidation, JSON.stringify(settled.receipts));
  assert.equal(liquidation.status, 'LIQUIDATED');
  assert.equal(liquidation.settlementPrice, 51000);
  assert.equal(liquidation.settledAt, liquidationAt);
  assert.equal(liquidation.realizedPnl, -btc.lots);
  assert.ok(liquidation.badDebt > 0);
  assert.equal(settled.wallet.free, before.wallet.free - btc.lots - eth.lots);
  assert.ok(settled.wallet.free >= 0);
  assert.equal(settled.wallet.lockedMargin, eth.lots);
  assert.equal(settled.positions.find(p => p.market === 'ETHUSDT').status, 'OPEN');
  assert.deepEqual(settled.receipts.find(r => r.receiptId === fill.receiptId), fillSnapshot);

  const stopAt = f.advance();
  f.quote('ETHUSDT', 3390, 3);
  await f.poll();
  const afterStops = await f.book(token);
  const stop = afterStops.receipts.find(r => r.market === 'ETHUSDT' && r.kind === 'SETTLEMENT');
  assert.ok(stop, JSON.stringify(afterStops.receipts));
  assert.equal(stop.status, 'STOPPED');
  assert.equal(stop.settlementPrice, 3390);
  assert.equal(stop.settledAt, stopAt);
  assert.equal(stop.realizedPnl, -0.04);
  assert.equal(afterStops.wallet.lockedMargin, 0);
  assert.deepEqual(afterStops.receipts.find(r => r.receiptId === liquidation.receiptId), liquidation);

  await f.restart();
  const resumed = await f.login({token});
  assert.equal(resumed.player.id, player.id);
  assert.equal(resumed.token, token);
  const readback = await f.book(token);
  assert.deepEqual(readback.receipts, afterStops.receipts);
  assert.deepEqual(readback.wallet, afterStops.wallet);
  const replayAfterRestart = await post(btc);
  assert.equal(replayAfterRestart.body.ok, true, JSON.stringify(replayAfterRestart.body));
  assert.equal(replayAfterRestart.body.replayed, true);
  assert.equal(replayAfterRestart.body.order.orderId, orderId);
  assert.equal((await f.book(token)).receipts.filter(r => r.orderId === orderId).length, 2);
});

test('K11520 reopened page recovers an accepted order and a manual close exactly once after a feed outage and restart', async t => {
  const f = await makeK11520BackendFixture(t);
  const saved = new Map();
  const storage = {getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value)};
  const origin = f.origin;
  function openPage(fetchImpl = fetch) {
    return createPreviewSimulationExecutionAdapter({origin, storage, fetchImpl, now: f.now});
  }
  const beforeReload = openPage(async (url, options) => {
    const response = await fetch(url, options);
    if (new URL(url).pathname === '/api/v1/order' && options.method === 'POST') {
      assert.equal(response.status, 200);
      await response.arrayBuffer();
      throw new Error('Fixture dropped the accepted order response');
    }
    return response;
  });

  f.prime();
  await f.poll();
  assert.equal((await beforeReload.refresh()).ok, true);
  const startingWallet = beforeReload.snapshot().wallet;
  const draft = {axis: 'KX', market: 'BTCUSDT', c: 1, lots: 2, triggerPrice: 65100, clientRequestId: 'manual-reopen-01'};
  assert.equal(beforeReload.preview(draft).ok, true);
  assert.equal((await beforeReload.submit(draft)).reason, 'PREVIEW_ORDER_UNRESOLVED');

  f.unavailable.add('BTCUSDT');
  f.advance();
  await f.poll();
  const reopened = openPage();
  assert.equal((await reopened.refresh()).ok, true);
  assert.equal(reopened.marketSnapshot().statuses.BTCUSDT.available, false);
  assert.equal(reopened.pendingOrder().clientRequestId, draft.clientRequestId);
  const replay = await reopened.retryPendingOrder();
  assert.equal(replay.replayed, true);
  assert.equal(reopened.snapshot().orders.length, 1);
  assert.equal(reopened.snapshot().receipts.length, 0);

  // No page requests occur while the source returns and the backend fills the order.
  await f.restart();
  assert.equal(f.origin, origin);
  f.unavailable.delete('BTCUSDT');
  const filledAt = f.advance();
  f.quote('BTCUSDT', 65100, 2);
  await f.poll();
  const closeAt = f.advance();
  f.quote('BTCUSDT', 75100, 3, {corroborates: 75100});
  await f.poll();

  const returning = openPage();
  assert.equal((await returning.refresh()).ok, true);
  const {positions, receipts: [fill]} = returning.snapshot();
  assert.equal(positions.length, 1);
  assert.equal(fill.orderId, replay.order.orderId);
  assert.equal(fill.triggeredAt, filledAt);
  const closed = await returning.close(positions[0].positionId);
  assert.equal(closed.ok, true, closed.reason);
  const settled = returning.snapshot();
  assert.deepEqual(settled.receipts.map(row => row.kind), ['FILL', 'SETTLEMENT']);
  const settlement = settled.receipts[1];
  assert.equal(settlement.status, 'CLOSED');
  assert.equal(settlement.orderId, fill.orderId);
  assert.equal(settlement.settlementPrice, 75100);
  assert.equal(settlement.settledAt, closeAt);
  assert.equal(settlement.realizedPnl, 2);
  assert.equal(settled.wallet.free, startingWallet.free + 2);
  assert.equal(settled.wallet.lockedMargin, 0);

  assert.equal((await returning.close(positions[0].positionId)).reason, 'POSITION_NOT_OPEN');
  await f.restart();
  const finalPage = openPage();
  assert.equal((await finalPage.refresh()).ok, true);
  assert.deepEqual(finalPage.snapshot().receipts, settled.receipts);
  assert.deepEqual(finalPage.snapshot().wallet, settled.wallet);
  assert.deepEqual(finalPage.snapshot().orders, settled.orders);
});

test('K11520 server keeps legacy records private and preserves their historical balance', async t => {
  const legacyPlayer = {
    id: 'legacy-fixture-id',
    name: '舊帳戶',
    xyz: {x: 1, y: 2, z: 3},
    kgen: 4.5,
    kaios: 80,
    kufo: 1,
    hp: 70,
    home: null,
    updatedAt: '2026-11-01T00:00:00.000Z',
    orders: [{id: 'old-order-1', price: 100000, priceSource: 'HISTORICAL', status: 'CLOSED'}],
  };
  const legacy = {[legacyPlayer.id]: legacyPlayer};
  const f = await makeK11520BackendFixture(t, {legacy});
  const attempted = await f.request('/api/v1/login', {method: 'POST', body: {playerId: legacyPlayer.id}});
  assert.ok(attempted.status >= 400);
  const unauthorized = await f.request('/api/v1/orders');
  assert.equal(unauthorized.status, 401);
  const {token, player} = await f.login({name: '新帳戶'});
  assert.notEqual(player.id, legacyPlayer.id);
  const fresh = await f.book(token);
  assert.equal(fresh.orders.length, 0);
  assert.equal(fresh.receipts.length, 0);
  function findLegacy(value) {
    if (value === null || typeof value !== 'object') return undefined;
    if (value.id === legacyPlayer.id) return value;
    return Object.values(value).map(findLegacy).find(Boolean);
  }
  assert.deepEqual(findLegacy(await f.readDatabase()), legacyPlayer);
  await f.restart();
  assert.deepEqual(findLegacy(await f.readDatabase()), legacyPlayer);
});

test('K11520 background poll persists a single touch without a connected player page', async t => {
  const {setTimeout: wait} = await import('node:timers/promises');
  const f = await makeK11520BackendFixture(t, {pollIntervalMs: 20});
  const {token, player} = await f.login({name: '排程驗收'});
  async function eventuallyRead(read, label) {
    const expires = performance.now() + 5000;
    do {
      const result = await read();
      if (result) return result;
      await wait(20);
    } while (performance.now() < expires);
    const {body: marketState} = await f.request('/api/v1/markets');
    const orderBook = await f.book(token);
    assert.fail(label + ' ' + JSON.stringify({marketState, orders: orderBook.orders, receipts: orderBook.receipts}));
  }
  f.prime();
  await eventuallyRead(async () => {
    const {body} = await f.request('/api/v1/markets');
    return body.statuses.BNBUSDT.status === 'READY';
  }, 'background polling should warm the public quote');
  const response = await f.request('/api/v1/order', {
    method: 'POST', token,
    body: k11520OrderRequest('BNBUSDT', 'order-test-background-bnb-001', {triggerPrice: 621}),
  });
  assert.equal(response.body.ok, true, JSON.stringify(response.body));
  const {orderId} = response.body.order;

  // After submission, no HTTP request occurs until the scheduler has committed the receipt.
  const touchedAt = f.advance();
  f.quote('BNBUSDT', 621, 2);
  const persisted = await eventuallyRead(async () => {
    const state = await f.readDatabase();
    return state.players[player.id]?.ledger?.simulation?.receipts?.find(r => r.orderId === orderId);
  }, 'background polling should commit a fill without a browser page');
  assert.equal(persisted.kind, 'FILL');
  assert.equal(persisted.fillPrice, 621);
  assert.equal(persisted.triggeredAt, touchedAt);

  await f.restart();
  assert.deepEqual((await f.book(token)).receipts, [persisted]);
});

test('K11520 LAN preview pairs the device and shares only the authenticated simulation book', async t => {
  const {randomBytes} = await import('node:crypto');
  const {request} = await import('node:http');
  const {networkInterfaces} = await import('node:os');
  const address = Object.values(networkInterfaces()).flat().find(entry =>
    entry?.family === 'IPv4' && !entry.internal &&
    /^(?:10\.|172\.(?:1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(entry.address)
  )?.address;
  if (!address) {
    t.skip('No assigned private IPv4 interface');
    return;
  }

  const accessCode = randomBytes(24).toString('hex');
  const f = await makeK11520BackendFixture(t, {lanPreview: {address, accessCode}});
  const lanOrigin = 'http://' + address + ':' + new URL(f.origin).port;
  const gamePath = encodeURI('/K線西遊記/temples/11520/game-5d.html');
  const gameUrl = gamePath + '?world=88888&preview=server';
  const previewMarker = '<meta name="k11520-private-preview" content="lan">';

  function send(path, {method = 'GET', headers, body} = {}) {
    return new Promise((resolve, reject) => {
      const req = request(new URL(path, lanOrigin), {
        method, headers, signal: AbortSignal.timeout(5000),
      }, res => {
        let text = '';
        res.setEncoding('utf8');
        res.on('data', chunk => { text += chunk; });
        res.on('error', reject);
        res.on('end', () => resolve({status: res.statusCode, headers: res.headers, text}));
      });
      req.on('error', reject);
      req.end(body);
    });
  }

  function pair(code, origin = lanOrigin) {
    return send('/preview/access', {
      method: 'POST',
      headers: {origin, 'content-type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({code, world: '88888'}).toString(),
    });
  }

  const unpaired = await send(gameUrl);
  assert.equal(unpaired.status, 401);
  assert.match(unpaired.headers['content-type'], /^text\/html\b/);
  assert.match(unpaired.text, /action="\/preview\/access"/);
  assert.match(unpaired.text, /name="world" value="88888"/);
  assert.equal(unpaired.text.includes(previewMarker), false);
  assert.equal(unpaired.text.includes(accessCode), false);
  assert.equal((await send('/api/v1/markets')).status, 401);

  const wrongCode = await pair('0'.repeat(accessCode.length));
  assert.equal(wrongCode.status, 401);
  assert.equal(wrongCode.headers['set-cookie'], undefined);
  const wrongOrigin = await pair(accessCode, f.origin);
  assert.equal(wrongOrigin.status, 403);
  assert.equal(wrongOrigin.headers['set-cookie'], undefined);

  const paired = await pair(accessCode);
  assert.equal(paired.status, 303);
  assert.equal(paired.headers.location, gameUrl);
  assert.equal(paired.headers['set-cookie']?.length, 1);
  const [setCookie] = paired.headers['set-cookie'];
  assert.match(setCookie, /;\s*HttpOnly(?:;|$)/i);
  assert.match(setCookie, /;\s*SameSite=Strict(?:;|$)/i);
  assert.equal(setCookie.includes(accessCode), false);
  const [cookie] = setCookie.split(';', 1);

  const shell = await send(gameUrl, {headers: {cookie}});
  assert.equal(shell.status, 200);
  assert.ok(shell.text.includes(previewMarker));
  const localShell = await fetch(f.origin + gameUrl, {signal: AbortSignal.timeout(5000)});
  assert.equal(localShell.status, 200);
  assert.equal((await localShell.text()).includes(previewMarker), false);
  assert.equal((await send(gameUrl, {headers: {cookie, host: 'unrelated.invalid'}})).status, 403);
  assert.equal((await send('/api/v1/markets', {headers: {cookie, origin: f.origin}})).status, 403);
  assert.equal((await send('/api/v1/orders', {headers: {cookie}})).status, 401);

  const jsonHeaders = {cookie, origin: lanOrigin, 'content-type': 'application/json'};
  const login = await send('/api/v1/login', {
    method: 'POST', headers: jsonHeaders, body: JSON.stringify({name: '區網試玩'}),
  });
  assert.equal(login.status, 200);
  const {ok, token} = JSON.parse(login.text);
  assert.equal(ok, true);
  assert.equal(typeof token, 'string');
  assert.ok(token.length > 0);
  const authorization = 'Bearer ' + token;
  assert.equal((await send('/api/v1/orders', {headers: {authorization}})).status, 401);

  f.prime();
  await f.poll();
  const posted = await send('/api/v1/order', {
    method: 'POST', headers: {...jsonHeaders, authorization},
    body: JSON.stringify(k11520OrderRequest('BTCUSDT', 'lan-preview-btc-order-001', {triggerPrice: 65100})),
  });
  assert.equal(posted.status, 200, posted.text);
  const {order} = JSON.parse(posted.text);
  assert.equal(order.status, 'PENDING');
  assert.deepEqual((await f.book(token)).orders, [order]);

  const touchedAt = f.advance();
  f.quote('BTCUSDT', 65100, 2);
  await f.poll();
  const filled = await send('/api/v1/orders', {headers: {cookie, authorization}});
  assert.equal(filled.status, 200);
  const {receipts} = JSON.parse(filled.text);
  assert.equal(receipts.length, 1);
  assert.equal(receipts[0].kind, 'FILL');
  assert.equal(receipts[0].orderId, order.orderId);
  assert.equal(receipts[0].fillPrice, 65100);
  assert.equal(receipts[0].triggeredAt, touchedAt);
  assert.deepEqual((await f.book(token)).receipts, receipts);

  await f.restart();
  assert.deepEqual((await f.book(token)).receipts, receipts);
});

test('BSC56 wallet panel reads one withdrawal without replay and clears stale account results', async () => {
  const {bindTradingReceiptLookup} = await import('../K線西遊記/temples/11520/runtime/wallet-game-bridge.mjs');
  const input = new EventTarget(), button = new EventTarget(), status = {};
  input.value = '0x' + 'ab'.repeat(32);
  let walletListener, pendingRead, signalStarted;
  let started = new Promise(resolve => { signalStarted = resolve; });
  const evidence = {status:'CREDIT_CONFIRMED', requestedWei:'1000000000000000000', receivedWei:'997000000000000000', feeWei:'3000000000000000', blockNumber:'0x12'};
  const checked = [];
  const session = {
    subscribe(fn) { walletListener = fn; fn({status:'CONNECTED',chainId:56}); return () => {}; },
    async readWithdrawalReceipt({manifest, txHash}) {
      assert.equal(manifest.fixture, true);
      checked.push(txHash);
      signalStarted();
      return new Promise(resolve => { pendingRead = resolve; });
    }
  };
  const dispose = bindTradingReceiptLookup({session, input, button, status, fetchManifest:async (url, options) => {
    assert.ok(url.pathname.endsWith('/docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json'));
    assert.equal(options.redirect, 'error');
    return {ok:true,json:async () => ({fixture:true})};
  }});
  button.dispatchEvent(new Event('click'));
  button.dispatchEvent(new Event('click'));
  await started;
  walletListener({status:'DISCONNECTED',chainId:null});
  pendingRead(evidence);
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(status.textContent, /請連接/);
  assert.equal(button.disabled, true);
  walletListener({status:'CONNECTED',chainId:56});
  started = new Promise(resolve => { signalStarted = resolve; });
  button.dispatchEvent(new Event('click'));
  await started;
  pendingRead(evidence);
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(checked, [input.value,input.value]);
  assert.match(status.textContent, /錢包實收 0\.997 KGEN。提款 1 KGEN，費用 0\.003 KGEN。區塊 18/);
  input.value = '';
  input.dispatchEvent(new Event('input'));
  assert.equal(status.textContent, '');
  assert.equal(button.disabled, true);
  dispose();
});

test('BSC56 reopens the original order by account and validates each receipt page again', async () => {
  const {bindTradingReceiptLookup} = await import('../K線西遊記/temples/11520/runtime/wallet-game-bridge.mjs');
  const account='0x'+'11'.repeat(20), other='0x'+'22'.repeat(20), txHash='0x'+'ef'.repeat(32);
  const records=new Map(), storage={getItem:key=>records.get(key),setItem:(key,value)=>records.set(key,value)};
  const checked=[], cursor={nextBlock:'0x42'};
  const session={
    subscribe(fn){fn({status:'CONNECTED',chainId:56,account:this.account});return ()=>{};},account,
    async readTradingReceipt(options){
      checked.push(options);
      if(checked.length===1)return {status:'UNKNOWN',reason:'SEARCH_WINDOW_INCOMPLETE',lastKnown:{status:'ORDER_CREATED',orderId:'2'},nextCursor:cursor};
      return {status:'POSITION_CLOSED',orderId:'2',positionId:'5',realizedPnlWei:'-100000000000000',fillTxHash:txHash,closeTxHash:txHash};
    }
  };
  const mount=()=>{
    const input=new EventTarget(),button=new EventTarget(),kind=new EventTarget(),status={},hashLabel={};
    input.value=''; kind.value='withdrawal';
    const dispose=bindTradingReceiptLookup({session,input,button,kind,status,hashLabel,storage,
      fetchManifest:async()=>({ok:true,json:async()=>({})})});
    return {input,kind,button,status,hashLabel,dispose};
  };
  const first=mount();first.input.value=txHash;first.kind.value='order';first.kind.dispatchEvent(new Event('change'));
  first.button.dispatchEvent(new Event('click'));await new Promise(resolve=>setImmediate(resolve));
  assert.match(first.status.textContent,/已建立委託.*後續狀態尚未核實/);
  assert.match(first.button.textContent,/繼續查/);first.dispose();
  session.account=other;const different=mount();assert.equal(different.input.value,'');different.dispose();
  session.account=account;const reopened=mount();
  assert.equal(reopened.input.value,txHash);assert.equal(reopened.kind.value,'order');
  assert.equal(reopened.status.textContent,'');assert.equal(checked.length,1);
  reopened.button.dispatchEvent(new Event('click'));await new Promise(resolve=>setImmediate(resolve));
  assert.equal(checked[1].txHash,txHash);assert.deepEqual(checked[1].cursor,cursor);
  assert.match(reopened.status.textContent,/已平倉.*合約實現損益 −0\.0001 KGEN/);
  checked.length=0;
  session.readTradingReceipt=async()=>({status:'POSITION_CLOSED',orderId:'2',realizedPnlWei:'2000000000000000000',claimStatus:'VERIFIED_AT_CLOSE',paidWei:'500000000000000000',remainingClaimWei:'1500000000000000000'});
  reopened.button.dispatchEvent(new Event('click'));await new Promise(resolve=>setImmediate(resolve));
  assert.match(reopened.status.textContent,/本筆撥入合約本金 0.5 KGEN.*平倉時仍待清償 1.5 KGEN/);
  reopened.dispose();
});

// Explicit four-material reads share the existing session; every provider below
// is deterministic and local. No RPC endpoint, signer or real asset is used.
const {createRequire:materialCreateRequire}=await import('node:module');
const materialEthers=materialCreateRequire(import.meta.url)('../K線西遊記/temples/12345/assets/ethers-5.7.2.umd.min.js').utils;
const materialAddresses={kgen:'0xBA3d3810e58735cb6813bC1CDc5458C0d71432Be',kaios:'0xD4E67B3a69e41524c424150E6b6e921b01D036db',registry:'0xA9e7CbF161E39E556f4B5b8E41397Ac4B87a932D',furnace:'0x'+'11'.repeat(20),kufo:'0x'+'22'.repeat(20),converter:'0x'+'33'.repeat(20),kship:'0x'+'44'.repeat(20)};
const materialIface=new materialEthers.Interface(['function balanceOf(address) view returns(uint256)','function organ(bytes32) view returns(address)',
  'function canonicalKufo() view returns(address)','function kship() view returns(address)','function kaios() view returns(address)',
  'function kgen() view returns(address)','function organRegistry() view returns(address)','function kufo() view returns(address)',
  'function symbol() view returns(string)','function decimals() view returns(uint8)']);
const materialConfig={chainId:56,decimals:18,maxAgeMs:60000,sourcePath:'K線西遊記/temples/18911/contracts.json',
  dependencies:Object.fromEntries(['kgen','kaios','registry'].map(key=>[key,{address:materialAddresses[key],codeHash:materialEthers.keccak256('0x6001')}])),
  organLabels:{furnace:'KAIOS.ORGAN.FURNACE.18911',converter:'KAIOS.ORGAN.KSHIP.CONVERTER'}};
function materialProvider(){
  const events=new Map();
  const p={calls:[],accounts:[accountA],chain:'0x38',handler:null,values:{KGEN:0n,KAIOS:1234500000000000001n,KUFO:2n**256n-1n,KSHIP:7n},
    on(name,fn){events.set(name,fn)},removeListener(name,fn){if(events.get(name)===fn)events.delete(name)},emit(name,value){events.get(name)?.(value)},
    async request(args){
      p.calls.push(structuredClone(args));if(p.handler){const value=p.handler(args);if(value!==undefined)return value;}
      const {method,params=[]}=args;
      if(method==='eth_requestAccounts'||method==='eth_accounts')return [...p.accounts];
      if(method==='eth_chainId')return p.chain;
      if(method==='eth_getBalance')return '0x0';
      if(method==='eth_getBlockByNumber')return {number:'0x123',hash:'0x'+'ab'.repeat(32)};
      if(method==='eth_getCode')return '0x6001';
      assert.equal(method,'eth_call','mock rejects every write or unexpected RPC');
      const to=params[0].to.toLowerCase(),parsed=materialIface.parseTransaction({data:params[0].data}),name=parsed.name;
      const key=Object.keys(materialAddresses).find(k=>materialAddresses[k].toLowerCase()===to);
      if(name==='organ')return materialIface.encodeFunctionResult(name,[parsed.args[0]===materialEthers.id(materialConfig.organLabels.furnace)?materialAddresses.furnace:materialAddresses.converter]);
      if(name==='canonicalKufo'||name==='kufo')return materialIface.encodeFunctionResult(name,[materialAddresses.kufo]);
      if(name==='kship'||name==='kaios'||name==='kgen')return materialIface.encodeFunctionResult(name,[materialAddresses[name]]);
      if(name==='organRegistry')return materialIface.encodeFunctionResult(name,[materialAddresses.registry]);
      if(name==='symbol')return materialIface.encodeFunctionResult(name,[key.toUpperCase()]);
      if(name==='decimals')return materialIface.encodeFunctionResult(name,[18]);
      if(name==='balanceOf')return materialIface.encodeFunctionResult(name,[p.values[key.toUpperCase()]]);
      assert.fail('unexpected getter '+name);
    }};return p;
}
const materialRead=(provider,extra={})=>readK11520MaterialBalances({provider,account:accountA,config:materialConfig,ethers:materialEthers,now:()=>1000,...extra});
const materialRow=(result,symbol)=>result.items.find(item=>item.symbol===symbol);
const materialIsCall=(args,key,name)=>args.method==='eth_call'&&args.params[0].to.toLowerCase()===materialAddresses[key].toLowerCase()&&args.params[0].data.startsWith(materialIface.getSighash(name));
const materialTurn=()=>new Promise(resolve=>setImmediate(resolve));
async function materialWait(check){for(let n=0;n<30&&!check();n++)await materialTurn();assert.ok(check(),'deferred read reached expected stage')}

test('material inventory reads four exact balances at one canonical block and preserves verified zero',async()=>{
  const p=materialProvider(),result=await materialRead(p);
  assert.equal(result.status,'VERIFIED_READ_ONLY');assert.equal(result.account,accountA);assert.equal(result.chainId,56);
  assert.equal(result.blockNumber,'0x123');assert.equal(result.observedAt,1000);assert.equal(result.expiresAt,61000);
  assert.equal(materialRow(result,'KGEN').raw,'0');assert.equal(materialRow(result,'KGEN').formatted,'0');
  assert.equal(materialRow(result,'KAIOS').formatted,'1.234500000000000001');
  assert.equal(materialRow(result,'KUFO').raw,(2n**256n-1n).toString());assert.equal(materialRow(result,'KUFO').formatted,formatUnits(2n**256n-1n));
  assert.equal(result.negativeChannelStatus,'UNCONFIGURED');assert.ok(Object.isFrozen(result.items[0]));
  assert.equal(result.headFreshness,'PROVIDER_REPORTED_NOT_INDEPENDENTLY_VERIFIED');
  assert.throws(()=>{result.items[0].raw='999'},TypeError);assert.doesNotThrow(()=>JSON.stringify(result));
  assert.ok(p.calls.every(call=>['eth_accounts','eth_chainId','eth_getBlockByNumber','eth_getCode','eth_call'].includes(call.method)));
  for(const call of p.calls.filter(call=>['eth_getCode','eth_call'].includes(call.method)))assert.equal(call.params.at(-1),'0x123');
  assert.equal(p.calls.filter(call=>call.method==='eth_accounts').length,2);assert.equal(p.calls.filter(call=>call.method==='eth_chainId').length,2);
});
test('bad token balances and metadata stay unknown without suppressing independently valid materials',async()=>{
  for(const bad of ['0x','0x0','0x'+'00'.repeat(31),'0x'+'00'.repeat(33),null]){
    const p=materialProvider();p.handler=args=>materialIsCall(args,'kship','balanceOf')?bad:undefined;
    const result=await materialRead(p);assert.equal(result.status,'PARTIAL');assert.equal(materialRow(result,'KSHIP').status,'UNKNOWN');
    assert.equal(materialRow(result,'KSHIP').raw,null);assert.equal(materialRow(result,'KSHIP').formatted,null);assert.equal(materialRow(result,'KGEN').formatted,'0');
  }
  for(const name of ['symbol','decimals']){
    const p=materialProvider();p.handler=args=>materialIsCall(args,'kaios',name)?materialIface.encodeFunctionResult(name,[name==='symbol'?'OTHER':6]):undefined;
    const result=await materialRead(p);assert.equal(materialRow(result,'KAIOS').status,'UNKNOWN');assert.equal(materialRow(result,'KSHIP').status,'VERIFIED_READ_ONLY');
  }
});
test('dependency pins, strict organ words, nonempty code and route crosslinks govern dynamic inventory',async()=>{
  const cases=[
    args=>args.method==='eth_getCode'&&args.params[0].toLowerCase()===materialAddresses.registry.toLowerCase()?'0x6002':undefined,
    args=>materialIsCall(args,'registry','organ')?'0x01'+'00'.repeat(11)+materialAddresses.furnace.slice(2):undefined,
    args=>args.method==='eth_getCode'&&args.params[0].toLowerCase()===materialAddresses.furnace?'0x':undefined,
    args=>materialIsCall(args,'furnace','canonicalKufo')?'0x'+'00'.repeat(32):undefined,
    args=>materialIsCall(args,'converter','kufo')?materialIface.encodeFunctionResult('kufo',[materialAddresses.kship]):undefined
  ];
  for(const handler of cases){const p=materialProvider();p.handler=handler;const result=await materialRead(p);
    assert.equal(materialRow(result,'KSHIP').raw,null);assert.equal(materialRow(result,'KGEN').status,'VERIFIED_READ_ONLY');assert.equal(materialRow(result,'KAIOS').status,'VERIFIED_READ_ONLY');}
});
test('final account, chain or block-hash changes invalidate the whole material observation',async()=>{
  for(const which of ['account','chain','block','zeroHash']){
    const p=materialProvider();let identity=0;
    p.handler=args=>{if(args.method==='eth_getBlockByNumber'&&which==='zeroHash')return {number:'0x123',hash:'0x'+'0'.repeat(64)};
      if(args.method==='eth_accounts'&&++identity===2&&which==='account')return [accountB];
      if(args.method==='eth_chainId'&&identity===2&&which==='chain')return '0x61';
      if(args.method==='eth_getBlockByNumber'&&args.params[0]==='0x123'&&which==='block')return {number:'0x123',hash:'0x'+'cd'.repeat(32)};};
    const result=await materialRead(p);assert.equal(result.status,'UNKNOWN');assert.ok(result.items.every(item=>item.raw===null&&item.formatted===null));
  }
  const p=materialProvider();assert.equal((await materialRead(p,{config:{...materialConfig,decimals:6}})).status,'UNKNOWN');assert.equal(p.calls.length,0);
});
test('material total deadline terminates an unresponsive provider and ignores its late completion',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});let release;
  const p=materialProvider();p.handler=args=>args.method==='eth_getBlockByNumber'?new Promise(resolve=>{release=resolve}):undefined;
  const pending=materialRead(p);await materialWait(()=>!!release);t.mock.timers.tick(20000);
  const result=await pending;assert.equal(result.status,'UNKNOWN');assert.equal(result.reason,'MATERIAL_READ_TIMEOUT');
  release({number:'0x123',hash:'0x'+'ab'.repeat(32)});await materialTurn();assert.equal(p.calls.filter(call=>call.method==='eth_getCode').length,0);
  t.mock.timers.reset();
});
test('existing wallet construction, subscription and refresh do not start material discovery',async()=>{
  const p=materialProvider(),session=createWalletSession({ethereum:p}),unsub=session.subscribe(()=>{});
  assert.equal(p.calls.length,0);assert.equal(session.snapshot().materials.status,'NOT_REQUESTED');await session.connect();
  assert.equal(p.calls.filter(args=>materialIsCall(args,'registry','organ')).length,0);
  const result=await session.readMaterials({config:materialConfig,ethers:materialEthers});assert.equal(result.status,'VERIFIED_READ_ONLY');
  assert.equal(session.snapshot().materials,result);assert.ok(Object.isFrozen(session.snapshot().materials.items));
  p.accounts=[accountB];p.emit('accountsChanged',p.accounts);assert.equal(session.snapshot().materials.status,'NOT_REQUESTED');
  await materialTurn();assert.equal(session.snapshot().materials.items[0].raw,null);unsub();session.dispose();
});
test('material requests cannot outlive account/chain ABA changes, disconnect or disposal',async()=>{
  for(const change of ['account','chain','disconnect','dispose']){
    const p=materialProvider(),session=createWalletSession({ethereum:p});await session.connect();let release;
    p.handler=args=>materialIsCall(args,'kship','balanceOf')?new Promise(resolve=>{release=resolve}):undefined;
    const pending=session.readMaterials({config:materialConfig,ethers:materialEthers});await materialWait(()=>!!release);
    if(change==='account'){p.accounts=[accountB];p.emit('accountsChanged',p.accounts);await materialTurn();p.accounts=[accountA];p.emit('accountsChanged',p.accounts);}
    else if(change==='chain'){p.chain='0x61';p.emit('chainChanged',p.chain);await materialTurn();p.chain='0x38';p.emit('chainChanged',p.chain);}
    else session[change]();
    await materialTurn();release(materialIface.encodeFunctionResult('balanceOf',[999n]));await pending;
    assert.equal(session.snapshot().materials.status,'NOT_REQUESTED');assert.ok(session.snapshot().materials.items.every(item=>item.raw===null));session.dispose();
  }
});
test('latest material read wins and an expired provider reply cannot replace its successor',async()=>{
  const p=materialProvider(),session=createWalletSession({ethereum:p,timeoutMs:5});await session.connect();let release,once=false;
  p.handler=args=>materialIsCall(args,'kship','balanceOf')&&!once?(once=true,new Promise(resolve=>{release=resolve})):undefined;
  const first=session.readMaterials({config:materialConfig,ethers:materialEthers});await materialWait(()=>!!release);
  const second=await session.readMaterials({config:materialConfig,ethers:materialEthers});assert.equal(second.status,'VERIFIED_READ_ONLY');
  release(materialIface.encodeFunctionResult('balanceOf',[999n]));await first;assert.equal(materialRow(session.snapshot().materials,'KSHIP').raw,'7');
  once=false;const timed=session.readMaterials({config:materialConfig,ethers:materialEthers});await materialWait(()=>!!release);
  const timeout=await timed;assert.equal(materialRow(timeout,'KSHIP').status,'UNKNOWN');release(materialIface.encodeFunctionResult('balanceOf',[888n]));await materialTurn();
  assert.equal(materialRow(session.snapshot().materials,'KSHIP').raw,null);session.dispose();
});
test('disconnect during synchronous READING publication prevents every material RPC',async()=>{
  const p=materialProvider(),session=createWalletSession({ethereum:p});await session.connect();p.calls.length=0;
  session.subscribe(value=>{if(value.materials.status==='READING')session.disconnect()});
  await session.readMaterials({config:materialConfig,ethers:materialEthers});assert.equal(p.calls.length,0);assert.equal(session.snapshot().materials.status,'NOT_REQUESTED');session.dispose();
  const queuedProvider=materialProvider(),queuedSession=createWalletSession({ethereum:queuedProvider});await queuedSession.connect();queuedProvider.calls.length=0;
  const queued=queuedSession.readMaterials({config:materialConfig,ethers:materialEthers});queuedSession.disconnect();await queued;
  assert.equal(queuedProvider.calls.length,0,'disconnect before the provider microtask prevents queued reads');queuedSession.dispose();
});

// BSC56 identity evidence only. This test seam is not a wallet/execution adapter.
// Ported from PR #524 a678437d435e2b7f58704e81782b1db542716692.
// Public evidence is opt-in for the dedicated identity CI job; default runs use
// deterministic read-only transports and preserve all earlier financial guards.
const bsc56Test=(await import('node:test')).default;
const bsc56Codec=(await import('node:module')).createRequire(import.meta.url)('../K線西遊記/assets/ethers-5.7.2.umd.min.js').ethers.utils;
const bsc56Kgen=KGEN_TOKEN_ADDRESS;
const bsc56Endpoint='https://bsc-dataseed.bnbchain.org';
const bsc56ProxySlots={implementation:'0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',admin:'0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103',beacon:'0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50'};
const bsc56Abi=new bsc56Codec.Interface(['function name() view returns(string)','function symbol() view returns(string)','function decimals() view returns(uint8)','function owner() view returns(address)']);

async function inspectBsc56PinnedKgen({transport,expected,now=Date.now()}={}){
 const evidence={schema:'K11520_BSC56_PINNED_KGEN_IDENTITY_V1',scope:'KGEN_IDENTITY_ONLY_NOT_TRADING_READINESS',status:'UNKNOWN',failureCode:null,endpoint:bsc56Endpoint,requests:[],block:null,readback:null,sourceBinding:expected?.sourceBinding||null,signatures:0,transactionsSent:0,executionReady:false,candidateContractsVerified:false};
 const hash=v=>typeof v==='string'&&/^0x[0-9a-fA-F]{64}$/.test(v)&&!/^0x0{64}$/i.test(v);
 const quantity=v=>typeof v==='string'&&v.length<=66&&/^0x(?:0|[1-9a-f][0-9a-f]*)$/.test(v);
 const fail=(code,status='UNKNOWN')=>{const error=new Error(code);error.evidenceStatus=status;throw error};
 const batch=async requests=>{
  if(requests.length>10||requests.some(r=>!['eth_chainId','eth_getBlockByNumber','eth_getCode','eth_call','eth_getStorageAt'].includes(r.method)))fail('READ_ONLY_RPC_ALLOWLIST');
  evidence.requests.push(...requests.map(r=>({id:r.id,method:r.method,params:structuredClone(r.params)})));
  let responses;try{responses=await transport(requests)}catch{fail('RPC_TRANSPORT_UNAVAILABLE')}
  if(!Array.isArray(responses)||responses.length!==requests.length)fail('RPC_BATCH_INCOMPLETE');
  const ids=new Set(),byId=new Map();for(const r of responses){if(r?.jsonrpc!=='2.0'||!Number.isInteger(r.id)||ids.has(r.id)||!requests.some(q=>q.id===r.id))fail('RPC_BATCH_ID_MISMATCH');ids.add(r.id);byId.set(r.id,r)}
  return requests.map(q=>{const r=byId.get(q.id);if(!r)fail('RPC_BATCH_INCOMPLETE');if(r.error){evidence.rpcFailure={method:q.method,code:Number.isInteger(r.error.code)?r.error.code:null};fail('RPC_RESULT_UNAVAILABLE')}if(!Object.hasOwn(r,'result')||r.result===null)fail('RPC_RESULT_MISSING');return r.result});
 };
 try{
  if(expected?.address!==bsc56Kgen||expected.chainId!==KGEN_CHAIN_ID||expected.decimals!==18||!hash(expected.codeHash)||! /^[0-9a-f]{64}$/.test(expected.sourceBinding?.manifestSha256||'')||! /^[0-9a-f]{64}$/.test(expected.sourceBinding?.tokenSourceSha256||'')||expected.sourceBinding.tokenSourceSha256!==expected.sourceBinding.expectedTokenSourceSha256)fail('REVIEWED_CANON_SOURCE_BINDING_REQUIRED');
  const [chain,head]=await batch([{jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]},{jsonrpc:'2.0',id:2,method:'eth_getBlockByNumber',params:['latest',false]}]);
  if(chain!=='0x38')fail('BSC56_CHAIN_ID_MISMATCH','CANON_CONFLICT');
  if(!quantity(head?.number)||!hash(head?.hash)||!quantity(head?.timestamp))fail('BLOCK_IDENTITY_MISSING');
  const stamp=BigInt(head.timestamp),nowSeconds=BigInt(Math.floor(now/1000));
  if(!Number.isSafeInteger(now)||stamp>nowSeconds+30n||nowSeconds-stamp>180n)fail('LATEST_HEAD_TIME_UNVERIFIED');
  evidence.block={number:head.number,hash:head.hash.toLowerCase(),timestampSeconds:stamp.toString()};
  // EIP-1898 hash references prevent cross-fork state mixing. Unsupported/hash-
  // pruned RPC results stay UNKNOWN; never retry as an unpinned latest read.
  const blockRef={blockHash:evidence.block.hash,requireCanonical:true};
  const calls=['decimals','symbol','name','owner'].map((name,index)=>({jsonrpc:'2.0',id:index+4,method:'eth_call',params:[{to:bsc56Kgen,data:bsc56Abi.encodeFunctionData(name,[])},blockRef]}));
  const values=await batch([{jsonrpc:'2.0',id:3,method:'eth_getCode',params:[bsc56Kgen,blockRef]},...calls,...Object.values(bsc56ProxySlots).map((slot,index)=>({jsonrpc:'2.0',id:index+10,method:'eth_getStorageAt',params:[bsc56Kgen,slot,blockRef]})),{jsonrpc:'2.0',id:8,method:'eth_getBlockByNumber',params:[head.number,false]},{jsonrpc:'2.0',id:9,method:'eth_chainId',params:[]}]);
  const [code,decimalsRaw,symbolRaw,nameRaw,ownerRaw,implementationSlot,adminSlot,beaconSlot,confirmed,finalChain]=values;
  if(finalChain!=='0x38')fail('BSC56_CHAIN_CHANGED','CANON_CONFLICT');
  if(confirmed?.number!==head.number||confirmed?.hash?.toLowerCase()!==evidence.block.hash||confirmed?.timestamp!==head.timestamp)fail('PINNED_BLOCK_CHANGED');
  if(code==='0x')fail('CANONICAL_KGEN_CODE_ABSENT','NOT_DEPLOYED');
  if(typeof code!=='string'||!/^0x(?:[0-9a-fA-F]{2})+$/.test(code)||code.length>131074)fail('CONTRACT_CODE_INVALID');
  const codeHash=bsc56Codec.keccak256(code);let decimals,symbol,name,owner;
  try{if([decimalsRaw,symbolRaw,nameRaw,ownerRaw].some(raw=>typeof raw!=='string'||raw.length>1024))fail('TOKEN_GETTER_RESPONSE_INVALID');decimals=Number(bsc56Abi.decodeFunctionResult('decimals',decimalsRaw)[0]);symbol=bsc56Abi.decodeFunctionResult('symbol',symbolRaw)[0];name=bsc56Abi.decodeFunctionResult('name',nameRaw)[0];owner=bsc56Abi.decodeFunctionResult('owner',ownerRaw)[0]}catch{fail('TOKEN_GETTER_RESPONSE_INVALID')}
  evidence.readback={address:bsc56Kgen,codeBytes:(code.length-2)/2,codeHash,decimals,symbol,name,owner};
  const slots={implementation:implementationSlot,admin:adminSlot,beacon:beaconSlot};
  if(Object.values(slots).some(value=>typeof value!=='string'||!/^0x[0-9a-fA-F]{64}$/.test(value)))fail('TOKEN_PROXY_SLOT_RESPONSE_INVALID');
  evidence.readback.proxyInspection={standard:'EIP1967',slots,interpretation:'Zero standard slots alone do not prove absence of every possible proxy design'};
  if(Object.values(slots).some(value=>!/^0x0{64}$/i.test(value)))fail('UNEXPECTED_TOKEN_PROXY_BINDING','CANON_CONFLICT');
  if(codeHash!==expected.codeHash.toLowerCase()||decimals!==18||symbol!=='KGEN'||name!=='KLINE GENESIS')fail('CANONICAL_KGEN_IDENTITY_MISMATCH','CANON_CONFLICT');
  evidence.status='READY';return evidence;
 }catch(error){evidence.status=error.evidenceStatus||'UNKNOWN';evidence.failureCode=/^[A-Z][A-Z0-9_]+$/.test(error.message||'')?error.message:'READBACK_UNAVAILABLE';return evidence}
}

function bsc56IdentityFixture(change=()=>{}){
 const code='0x60006000',hash='0x'+'12'.repeat(32),timestamp=1791344245;
 const expected={address:bsc56Kgen,chainId:56,decimals:18,codeHash:bsc56Codec.keccak256(code),sourceBinding:{manifestSha256:'a'.repeat(64),tokenSourceSha256:'b'.repeat(64),expectedTokenSourceSha256:'b'.repeat(64),classification:'SYNTHETIC_LOCAL_TEST_NOT_DEPLOYED'}};
 const requests=[];const transport=async batch=>{requests.push(...structuredClone(batch));const header={number:'0x7855f83',hash,timestamp:'0x'+timestamp.toString(16)};
  const result={1:'0x38',2:header,3:code,4:bsc56Abi.encodeFunctionResult('decimals',[18]),5:bsc56Abi.encodeFunctionResult('symbol',['KGEN']),6:bsc56Abi.encodeFunctionResult('name',['KLINE GENESIS']),7:bsc56Abi.encodeFunctionResult('owner',['0x'+'34'.repeat(20)]),8:header,9:'0x38',10:'0x'+'00'.repeat(32),11:'0x'+'00'.repeat(32),12:'0x'+'00'.repeat(32)};
  const responses=batch.map(q=>({jsonrpc:'2.0',id:q.id,result:structuredClone(result[q.id])}));change(responses,batch);return responses.reverse()};
 return {expected,transport,now:(timestamp+1)*1000,requests,hash};
}

bsc56Test('BSC56 pinned identity uses exactly two bounded batches and hash-bound read-only state',async()=>{
 const f=bsc56IdentityFixture(),r=await inspectBsc56PinnedKgen(f);assert.equal(r.status,'READY');assert.equal(f.requests.length,12);assert.equal(r.executionReady,false);assert.equal(r.candidateContractsVerified,false);
 assert.equal(r.schema,'K11520_BSC56_PINNED_KGEN_IDENTITY_V1');assert.equal(r.scope,'KGEN_IDENTITY_ONLY_NOT_TRADING_READINESS');
 for(const q of f.requests.filter(q=>['eth_call','eth_getCode','eth_getStorageAt'].includes(q.method)))assert.deepEqual(q.params.at(-1),{blockHash:f.hash,requireCanonical:true});
 assert.ok(f.requests.every(q=>['eth_chainId','eth_getBlockByNumber','eth_getCode','eth_call','eth_getStorageAt'].includes(q.method)));assert.equal(r.signatures,0);assert.equal(r.transactionsSent,0);
});
bsc56Test('BSC56 transport, missing/pruned state and malformed batches remain UNKNOWN with no latest fallback',async()=>{
 const cases=[r=>r.splice(0,1),r=>{r[0].id=r[1].id},r=>{r[0].id=999},r=>{r[0].error={code:-32000,message:'missing trie node'}}];
 for(const change of cases){const f=bsc56IdentityFixture((r,b)=>{if(b[0].id===3)change(r)}),v=await inspectBsc56PinnedKgen(f);assert.equal(v.status,'UNKNOWN');assert.equal(f.requests.length,12);assert.equal(v.executionReady,false)}
 const f=bsc56IdentityFixture();f.transport=async()=>{throw new Error('secret/credential-bearing provider text must not be exposed')};const v=await inspectBsc56PinnedKgen(f);assert.equal(v.failureCode,'RPC_TRANSPORT_UNAVAILABLE');assert.ok(!JSON.stringify(v).includes('credential-bearing'));
});
bsc56Test('BSC56 chain, canonical code, ABI identity and source binding mismatches never pass',async()=>{
 for(const [id,value,status] of [[1,'0x61','CANON_CONFLICT'],[9,'0x61','CANON_CONFLICT'],[3,'0x','NOT_DEPLOYED'],[3,'0x6001','CANON_CONFLICT'],[10,'0x'+'00'.repeat(12)+'11'.repeat(20),'CANON_CONFLICT'],[12,'0x','UNKNOWN'],[4,bsc56Abi.encodeFunctionResult('decimals',[6]),'CANON_CONFLICT'],[5,bsc56Abi.encodeFunctionResult('symbol',['tKGEN']),'CANON_CONFLICT']]){
  const f=bsc56IdentityFixture(r=>{const q=r.find(v=>v.id===id);if(q)q.result=value});assert.equal((await inspectBsc56PinnedKgen(f)).status,status);
 }
 const f=bsc56IdentityFixture();f.expected.codeHash=null;const r=await inspectBsc56PinnedKgen(f);assert.equal(r.status,'UNKNOWN');assert.equal(r.failureCode,'REVIEWED_CANON_SOURCE_BINDING_REQUIRED');assert.equal(f.requests.length,0);
 const changed=bsc56IdentityFixture();changed.expected.sourceBinding.tokenSourceSha256='c'.repeat(64);assert.equal((await inspectBsc56PinnedKgen(changed)).failureCode,'REVIEWED_CANON_SOURCE_BINDING_REQUIRED');assert.equal(changed.requests.length,0);
});
bsc56Test('BSC56 hash/time/roundtrip block inconsistency remains UNKNOWN rather than fabricated evidence',async()=>{
 for(const change of [r=>{const x=r.find(v=>v.id===8);if(x)x.result.hash='0x'+'56'.repeat(32)},r=>{const x=r.find(v=>v.id===4);if(x)x.result='0x'},r=>{const x=r.find(v=>v.id===2);if(x)x.result.timestamp='0x1'}]){
  const f=bsc56IdentityFixture(change),r=await inspectBsc56PinnedKgen(f);assert.equal(r.status,'UNKNOWN');assert.equal(r.executionReady,false);
 }
});

bsc56Test('BSC56 missing reviewed source pins fail before every RPC request',async()=>{
 for(const change of [
  f=>{delete f.expected.sourceBinding.manifestSha256},
  f=>{delete f.expected.sourceBinding.tokenSourceSha256},
  f=>{delete f.expected.sourceBinding.expectedTokenSourceSha256},
  f=>{f.expected.sourceBinding.manifestSha256='not-a-reviewed-file-hash'},
  f=>{f.expected.sourceBinding.tokenSourceSha256='0'.repeat(64);f.expected.sourceBinding.expectedTokenSourceSha256='b'.repeat(64)},
  f=>{f.expected.chainId='56'},
  f=>{f.expected.address='0x'+'00'.repeat(20)}
 ]){
  const f=bsc56IdentityFixture();change(f);const r=await inspectBsc56PinnedKgen(f);
  assert.equal(r.status,'UNKNOWN');assert.equal(r.failureCode,'REVIEWED_CANON_SOURCE_BINDING_REQUIRED');
  assert.equal(f.requests.length,0);assert.equal(r.requests.length,0);assert.equal(r.executionReady,false);
  assert.equal(r.candidateContractsVerified,false);assert.equal(r.signatures,0);assert.equal(r.transactionsSent,0);
 }
});

bsc56Test('BSC56 public pinned KGEN identity evidence (no signer or transactions)',{skip:process.env.K11520_RUN_BSC56_READONLY!=='1'},async()=>{
 const {readFileSync,mkdirSync,writeFileSync}=await import('node:fs'),{createHash}=await import('node:crypto');
 const manifestPath=new URL('../docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json',import.meta.url),tokenSourcePath=new URL('../KGEN/contracts/KGEN_Token_V7_5_2.sol',import.meta.url);
 const bytes=readFileSync(manifestPath),manifest=JSON.parse(bytes),source=manifest.nonOraclePreparation20260930?.publicReadback;
 const sourceBinding={manifestPath:'docs/K11520_MAINNET_DEPLOYMENT_MANIFEST.json',manifestSha256:createHash('sha256').update(bytes).digest('hex'),codeHashField:'nonOraclePreparation20260930.publicReadback.tokenCodeHash',tokenSourcePath:'KGEN/contracts/KGEN_Token_V7_5_2.sol',tokenSourceSha256:createHash('sha256').update(readFileSync(tokenSourcePath)).digest('hex'),expectedTokenSourceSha256:manifest.productDecision20261007?.readOnlyIdentityGate?.tokenSourceSha256,sourceToBytecodeRecompilation:'NOT_PERFORMED_BY_THIS_IDENTITY_PROBE',sourceRef:process.env.K11520_REVIEWED_COMMIT||null,sourceRefVerification:process.env.CI==='true'?'CI_EXACT_CHECKOUT_GUARD_REQUIRED':'LOCAL_UNCOMMITTED_CANDIDATE',probeSourceSha256:createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex')};
 let httpRequests=0;
 const transport=async requests=>{
  assert.equal(process.env.K11520_BSC56_RPC_URL||bsc56Endpoint,bsc56Endpoint,'Only the public credential-free Canon endpoint is allowed');assert.ok(++httpRequests<=2,'bounded HTTP request budget');
  const response=await fetch(bsc56Endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(requests),signal:AbortSignal.timeout(15000)});assert.ok(response.ok,'RPC HTTP status unavailable');
  const reader=response.body.getReader(),chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1048576){await reader.cancel();throw new Error('RPC_RESPONSE_TOO_LARGE')}chunks.push(value)}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
 };
 const result=await inspectBsc56PinnedKgen({transport,expected:{address:manifest.KGEN_TOKEN,chainId:manifest.CHAIN_ID,decimals:source?.tokenDecimals,codeHash:source?.tokenCodeHash,sourceBinding}});
 result.httpRequests=httpRequests;result.observedAt=new Date().toISOString();mkdirSync('artifacts/bsc56-readonly',{recursive:true});writeFileSync('artifacts/bsc56-readonly/kgen-identity.json',JSON.stringify(result,null,2)+'\n');
 assert.equal(result.status,'READY',`BSC56 identity ${result.status}: ${result.failureCode||'UNAVAILABLE'}`);
});

