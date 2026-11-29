import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planeSpec,projectPlanePoint,kSpaceMapModel,kSpaceMapDetails,projectKSpaceMap,projectMarketKMap,createMembraneScene,quoteMembraneTravel,membraneFloorEligibility,projectMembraneMapLayer} from '../runtime/plane-map-runtime.mjs';
import {gameUnitsToK,formatGameDistanceK,signedUniverseAddress,formatUniverseAddress,PRIME_GATE_ALPHA} from '../runtime/spatial-coordinate-runtime.mjs';

test('market overview shares alpha across scales and never plots player XYZ as a price',()=>{
  const playerK={KX:-18.815,KY:-34.2115,KZ:27.9667};
  const market={status:'LIVE',markets:['KX','KY','KZ'].map((axis,i)=>({axis,price:[51111.1,5111.11,511.111][i]}))};
  for(const plane of ['XZ','XY','YZ'])for(const [width,height] of [[106,80],[340,180]]){
    const model=kSpaceMapModel({playerK,monsterK:{...playerK,KZ:playerK.KZ+1},target:{id:'guardian'},market,selection:{sign:-1}},plane),p=projectMarketKMap(model,width,height);
    for(const v of p.points){assert.ok(v.x>=0&&v.x<=width&&v.y>=0&&v.y<=height,JSON.stringify(v));assert.ok(Math.abs(v.x-p.gateX)<1e-9)}
    assert.deepEqual(p.points.map(v=>v.universe.k),[4,3,2]);
    assert.equal(p.player,undefined);assert.equal(p.monster,undefined);
  }
});

test('plane specs follow controller and normal-axis canon',()=>{
  assert.deepEqual(planeSpec('XZ'),{h:'X',v:'Z',depth:'Y',normal:'KY'});
  assert.deepEqual(planeSpec('XY'),{h:'X',v:'Y',depth:'Z',normal:'KZ'});
  assert.deepEqual(planeSpec('YZ'),{h:'Y',v:'Z',depth:'X',normal:'KX'});
});

test('XY projects X/Y and preserves Z as signed depth',()=>{
  const p=projectPlanePoint({x:10,y:5,z:-7},{x:0,y:0,z:-2},'XY',{width:100,height:100,range:10});
  assert.equal(p.px,100);
  assert.equal(p.py,25);
  assert.equal(p.depth,-5);
  assert.equal(p.depthAxis,'Z');
});

test('YZ projects Y/Z and preserves X as signed depth',()=>{
  const p=projectPlanePoint({x:9,y:-4,z:6},{x:4,y:-4,z:1},'YZ',{width:120,height:80,range:10});
  assert.equal(p.px,60);
  assert.equal(p.py,20);
  assert.equal(p.depth,5);
  assert.equal(p.depthAxis,'X');
});

const sample={playerK:{KX:1,KY:-.5,KZ:1},monsterK:{KX:1,KY:-.5,KZ:2},playerLocal:{x:31,y:0,z:3},target:{id:'guardian'},selection:{sign:1}};
test('shared map keeps each quote status and source time through an outage and recovery',()=>{
  const start=Date.UTC(2026,10,26,23,59,59),next=start+5000;
  const live=(axis,price,observedAt)=>({axis,price,observedAt,status:'LIVE'});
  const btc=live('KX',83000,next),eth=live('KY',2800,next+1000),bnb=live('KZ',750,start);
  const model=markets=>kSpaceMapModel({...sample,market:{status:'LIVE',receivedAt:next+9000,markets}});
  const staleModel=model([btc,eth,{...bnb,status:'STALE'}]);
  const details=kSpaceMapDetails(staleModel);
  assert.ok(details.includes('KX/BTC · LIVE · $83000.00 USDT\n最後更新 2026-11-27 00:00:04 UTC'));
  assert.ok(details.includes('KY/ETH · LIVE · $2800.00 USDT\n最後更新 2026-11-27 00:00:05 UTC'));
  assert.ok(details.includes('KZ/BNB · STALE · 上次有效價 $750.00 USDT\n最後更新 2026-11-26 23:59:59 UTC'));
  assert.doesNotMatch(details,/^LIVE\b/m);
  assert.deepEqual(projectMarketKMap(staleModel,340,180),projectMarketKMap(model([btc,eth,bnb]),340,180));
  const recovered=kSpaceMapDetails(model([btc,eth,live('KZ',751,next+2000)]));
  assert.ok(recovered.includes('KZ/BNB · LIVE · $751.00 USDT\n最後更新 2026-11-27 00:00:06 UTC'));
  assert.doesNotMatch(recovered,/上次有效價/);
  const partial=model([bnb]);
  assert.match(kSpaceMapDetails(partial),/KX\/BTC · WAIT · —\n最後更新 —\nKY\/ETH · WAIT · —\n最後更新 —/);
  assert.deepEqual(projectMarketKMap(partial,340,180).points,[projectMarketKMap(staleModel,340,180).points[2]]);
});

test('K map uses only normalized snapshot K, not local XYZ or world attack distance',()=>{
  const m=kSpaceMapModel({...sample,distance:900},'YZ');
  assert.equal(m.phase,'KX+');assert.equal(m.h,'KY');assert.equal(m.v,'KZ');
  assert.deepEqual(m.delta,{KX:0,KY:0,KZ:1});assert.equal(m.distance,1);
  assert.deepEqual(m.player,sample.playerK);assert.equal(m.local.x,31);
  assert.equal(kSpaceMapModel({...sample,selection:{sign:-1}},'XZ').phase,'KY−');
  assert.equal(kSpaceMapModel({...sample,selection:{sign:0}},'XY').phase,'KZ0');
});
test('depth rail preserves a monster coincident in XY projection without fake planar displacement',()=>{
  const m=kSpaceMapModel(sample,'XY'),p=projectKSpaceMap(m,104,80);
  assert.deepEqual(p.player,p.monster);assert.notEqual(p.depthPlayer,p.depthMonster);
});
test('target change and missing target cannot reuse stale marker/delta',()=>{
  const next=kSpaceMapModel({...sample,target:{id:'next'},monsterK:{KX:4,KY:1,KZ:1}},'YZ');
  assert.equal(next.targetId,'next');assert.deepEqual(next.delta,{KX:3,KY:1.5,KZ:0});
  const missing=kSpaceMapModel({...sample,target:null},'YZ');
  assert.equal(missing.monster,null);assert.equal(missing.delta,null);assert.equal(missing.distance,null);
  assert.equal(kSpaceMapModel({...sample,playerK:{KX:NaN,KY:0,KZ:0}}),null);
});

test('local physical distances and XYZ K never reuse market-normalized delta',()=>{
  const m=kSpaceMapModel({...sample,distance:900},'YZ');
  assert.equal(m.distance,1);
  assert.equal(m.localDistance,900);
  assert.equal(m.localDistanceK,gameUnitsToK(900));
  assert.equal(m.localK.x,gameUnitsToK(31));
  assert.equal(m.marketPhysicalTransform,'NOT_CONFIGURED');
  const text=kSpaceMapDetails(m);
  assert.doesNotMatch(text,/NORM DIST|norm|正規化/);
  assert.match(text,/WORLD 11520 花果山/);
  assert.ok(text.includes(`LOCAL DIST: ${formatGameDistanceK(900,{detail:true})}`));
  assert.ok(text.includes(`LOCAL XYZ K: X ${formatGameDistanceK(31,{detail:true})}`));
  assert.match(text,/市場 → 物理距離轉換：未設定/);
  assert.doesNotMatch(text,/\bKu\b/);
  const missing=kSpaceMapModel({...sample,target:null,distance:900});
  assert.equal(missing.localDistance,null);
  assert.equal(missing.localDistanceK,null);
  assert.match(kSpaceMapDetails(missing),/LOCAL DIST: —/);
});

test('canonical signed address: shared alpha, scale boundaries, mirror and K0',()=>{
  for(const k of [-12,-4,-1,0,1,2,4,5,12]){
    for(const alpha of [1,1.152,5.11111,9.999999])for(const sign of [-1,1]){
      const u=signedUniverseAddress(sign*alpha*10**k);
      assert.equal(u.k,k);assert.ok(Math.abs(u.alpha-alpha)<1e-12);
      assert.equal(u.theta,sign<0?Math.PI:0);assert.ok(u.alpha>=1&&u.alpha<10);
    }
  }
  for(const x of [Number.MIN_VALUE,1e-323,Number.MAX_VALUE,999.9999999999999,0.09999999999999999]){
    const u=signedUniverseAddress(x);assert.ok(u.alpha>=1&&u.alpha<10,JSON.stringify(u));
  }
  assert.equal(signedUniverseAddress(999.9999999999999).k,2);
  assert.deepEqual(signedUniverseAddress(-0),{kind:'ORIGIN',k:'ORIGIN',alpha:'ORIGIN',theta:'ORIGIN'});
  assert.equal(formatUniverseAddress(signedUniverseAddress(0)),'K0 / ORIGIN');
  assert.equal(PRIME_GATE_ALPHA,5.11111);
  for(const bad of [NaN,Infinity,-Infinity,'11520',null])assert.throws(()=>signedUniverseAddress(bad));
  assert.deepEqual(signedUniverseAddress(11520),{kind:'SIGNED_UNIVERSE',k:4,alpha:1.152,theta:0});
  assert.equal(signedUniverseAddress(-37.63).theta,Math.PI);
});

// Exercise the same governed data the browser loads; no second scene fixture or
// market source is introduced for this isolated, transaction-free candidate.
const membraneConfig=JSON.parse(readFileSync(new URL('../assets/world-pack.json',import.meta.url),'utf8')).membraneR0;
const membraneBaseMap=JSON.parse(readFileSync(new URL('../../../../docs/maps/UniverseMap_V10_2_DISTANCE_COMPLETE_ALL_POINTS.json',import.meta.url),'utf8'));
const membraneManifest=JSON.parse(readFileSync(new URL('../../../../docs/maps/UniverseMap_V10_3_COMPLETE_ALL_POINTS.json',import.meta.url),'utf8'));
const membraneScene=()=>createMembraneScene(structuredClone(membraneConfig),structuredClone(membraneBaseMap),structuredClone(membraneManifest));
const selectedMembraneScene=()=>{const scene=membraneScene(),id=scene.snapshot().worlds[0].id;assert.equal(scene.dispatch({type:'SELECT',id}).ok,true);return scene};
const enteredMembraneScene=()=>{const scene=selectedMembraneScene();assert.equal(scene.dispatch({type:'ENTER'}).ok,true);return scene};
const rejectedMembraneAction=(scene,action)=>{const before=scene.snapshot(),result=scene.dispatch(action);assert.equal(result.ok,false,JSON.stringify(action));assert.deepEqual(result.state,before);assert.deepEqual(scene.snapshot(),before);return result};

test('R0 starts with one outer KGEN scene, governed map worlds and Mainnet HOLD',()=>{
  const scene=membraneScene(),state=scene.snapshot();
  assert.equal(state.layer,'OUTER');assert.equal(state.selectedId,null);assert.equal(state.worldId,null);
  assert.deepEqual(state.local,{x:0,y:0,z:0});assert.equal(state.plane,'XZ');assert.equal(state.direction,1);assert.equal(state.floor,null);
  assert.equal(state.massKgPerKgen,1000);assert.equal(state.safety.mainnet,'HOLD');assert.equal(state.safety.chainWrite,false);
  assert.equal(state.universeId,'KGEN');assert.deepEqual(state.resources.map(r=>r.symbol),['KGEN','KAIOS','KUFO','KSHIP']);
  assert.ok(state.resources.every(r=>r.universeId===state.universeId));assert.ok(state.worlds.every(w=>w.universeId===state.universeId));
  assert.equal(state.complete,false);assert.ok(state.worlds.length>=3);
  assert.equal(new Set(state.worlds.map(w=>w.id)).size,state.worlds.length);
  for(const world of state.worlds){
    const point=membraneBaseMap.layers.main_universe.points.find(p=>p.id===world.pointId);
    assert.ok(point,'world must resolve an existing governed point by ID');assert.equal(world.coord,point.coord);
    const override=membraneManifest.canonical_overrides.find(p=>p.target_id===point.id);
    assert.equal(world.name,override?.name||point.name);
  }
});

test('R0 mass config follows the current scale while recording the preserved superseded rule',()=>{
  const physics=readFileSync(new URL('../../../../docs/physics/KGEN_Universe_Physics_Runtime_CURRENT.md',import.meta.url),'utf8');
  const currentScale=physics.slice(physics.indexOf('## 235. 現行質量尺度'),physics.indexOf('## 236. 金融方向與物理方向分離'));
  assert.match(currentScale,/1 KGEN\s*=\s*1000 kg/);assert.match(currentScale,/SUPERSEDED_SCALE_RULE/);
  assert.equal(membraneConfig.mass.kgPerKgen,1000);assert.equal(membraneConfig.mass.legacyKgPerKgen,1);assert.equal(membraneConfig.mass.legacyStatus,'SUPERSEDED_SCALE_RULE');
  assert.equal(membraneScene().snapshot().massKgPerKgen,membraneConfig.mass.kgPerKgen);
});

test('R0 world selection is distinct from entry and keeps market addresses separate from local XYZ',()=>{
  const scene=membraneScene(),world=scene.snapshot().worlds[0],expected=signedUniverseAddress(world.coord);
  const selected=scene.dispatch({type:'SELECT',id:world.id});
  assert.equal(selected.ok,true);assert.equal(selected.state.layer,'OUTER');assert.equal(selected.state.selectedId,world.id);assert.equal(selected.state.worldId,null);
  assert.equal(selected.state.floor,expected.k);assert.equal(selected.state.alpha,expected.alpha);assert.equal(selected.state.coordinate,world.coord);
  assert.deepEqual(selected.state.local,{x:0,y:0,z:0});
  const entered=scene.dispatch({type:'ENTER'});assert.equal(entered.ok,true);assert.equal(entered.state.layer,'INNER');assert.equal(entered.state.worldId,world.id);assert.equal(entered.state.progress.entered,true);
  rejectedMembraneAction(scene,{type:'SELECT',id:world.id});
});

test('R0 rejects unavailable transitions and malformed input without changing state',()=>{
  const outer=membraneScene();
  for(const action of [{type:'ENTER'},{type:'RETURN'},{type:'SELECT',id:'unknown-world'},{type:'MOVE',axis:'x',value:1},{type:'DIRECTION',value:-1},{type:'ELEVATOR',value:3},{type:'PLANE',value:'XY'},{type:'UNKNOWN'},null])rejectedMembraneAction(outer,action);
  const inner=enteredMembraneScene();
  for(const action of [{type:'ENTER'},{type:'DIRECTION',value:0},{type:'DIRECTION',value:'-1'},{type:'DIRECTION',value:Infinity},{type:'MOVE',axis:'k',value:1},{type:'MOVE',axis:'x',value:'1'},{type:'MOVE',axis:'x',value:NaN},{type:'MOVE',axis:'x',value:2},{type:'PLANE',value:'ZX'},{type:'ELEVATOR',value:2.5},{type:'ELEVATOR',value:'3'},{type:'ELEVATOR',value:Infinity},{type:'ELEVATOR',value:-3},{type:'ELEVATOR',value:7}])rejectedMembraneAction(inner,action);
});

test('R0 local XYZ movement is reversible and bounded by the small membrane radius',()=>{
  const scene=enteredMembraneScene(),coordinate=scene.snapshot().coordinate;
  for(const axis of ['x','y','z']){
    const plus=scene.dispatch({type:'MOVE',axis,value:1});assert.equal(plus.ok,true);assert.equal(plus.state.local[axis],1);
    assert.equal(plus.state.coordinate,coordinate,'local movement cannot become market price or K address');
    const minus=scene.dispatch({type:'MOVE',axis,value:-1});assert.equal(minus.ok,true);assert.deepEqual(minus.state.local,{x:0,y:0,z:0});
  }
  for(let i=0;i<4;i++)assert.equal(scene.dispatch({type:'MOVE',axis:'x',value:1}).ok,true);
  assert.equal(scene.snapshot().local.x,4);
  assert.equal(rejectedMembraneAction(scene,{type:'MOVE',axis:'x',value:1}).reason,'MEMBRANE_BOUNDARY');
  assert.equal(rejectedMembraneAction(scene,{type:'MOVE',axis:'y',value:1}).reason,'MEMBRANE_BOUNDARY','radius checks all XYZ components');
});

test('R0 elevator changes scale and direction changes sign independently of XYZ and plane',()=>{
  const scene=enteredMembraneScene(),initial=scene.snapshot();
  assert.equal(scene.dispatch({type:'MOVE',axis:'z',value:-1}).ok,true);
  const mirrored=scene.dispatch({type:'DIRECTION',value:-1}).state;
  assert.equal(mirrored.coordinate,-initial.coordinate);assert.equal(mirrored.floor,initial.floor);assert.equal(mirrored.alpha,initial.alpha);assert.deepEqual(mirrored.local,{x:0,y:0,z:-1});
  for(const floor of [-2,6]){
    const moved=scene.dispatch({type:'ELEVATOR',value:floor});assert.equal(moved.ok,true);assert.equal(moved.state.floor,floor);assert.equal(moved.state.coordinate,-initial.alpha*10**floor);assert.deepEqual(moved.state.local,mirrored.local);
  }
  for(const plane of ['XY','YZ','XZ']){const before=scene.snapshot(),changed=scene.dispatch({type:'PLANE',value:plane});assert.equal(changed.ok,true);assert.equal(changed.state.plane,plane);assert.deepEqual(changed.state.local,before.local);assert.equal(changed.state.coordinate,before.coordinate)}
  const forward=scene.dispatch({type:'DIRECTION',value:1}).state;assert.equal(forward.coordinate,initial.alpha*10**6);assert.equal(forward.floor,6);
});

test('R0 return and reset are reproducible and never enable chain writes',()=>{
  const scene=enteredMembraneScene(),world=scene.snapshot().worldId;
  scene.dispatch({type:'MOVE',axis:'x',value:1});scene.dispatch({type:'DIRECTION',value:-1});scene.dispatch({type:'ELEVATOR',value:3});
  const inner=scene.snapshot(),returned=scene.dispatch({type:'RETURN'});
  assert.equal(returned.ok,true);assert.equal(returned.state.layer,'OUTER');assert.equal(returned.state.worldId,null);assert.equal(returned.state.selectedId,world);
  assert.deepEqual(returned.state.local,inner.local);assert.equal(returned.state.floor,inner.floor);assert.equal(returned.state.direction,inner.direction);
  for(const key of ['entered','moved','mirror','elevator','returned'])assert.equal(returned.state.progress[key],true,key);
  assert.equal(returned.state.complete,true);assert.equal(returned.state.safety.mainnet,'HOLD');assert.equal(returned.state.safety.chainWrite,false);
  assert.equal(scene.dispatch({type:'ENTER'}).state.worldId,world,'selected world remains usable after return');
  const reset=scene.dispatch({type:'RESET'});assert.equal(reset.ok,true);assert.deepEqual(reset.state,membraneScene().snapshot());
  const replay=membraneScene();
  const actions=[{type:'SELECT',id:world},{type:'ENTER'},{type:'MOVE',axis:'x',value:1},{type:'DIRECTION',value:-1},{type:'ELEVATOR',value:3},{type:'RETURN'}];
  for(const action of actions){assert.equal(scene.dispatch(action).ok,true);assert.equal(replay.dispatch(action).ok,true)}
  assert.deepEqual(scene.snapshot(),replay.snapshot());assert.equal(scene.snapshot().complete,true);
});

test('R0 snapshots and input objects cannot mutate another scene or governed source',()=>{
  const config=structuredClone(membraneConfig),base=structuredClone(membraneBaseMap),manifest=structuredClone(membraneManifest);
  const scene=createMembraneScene(config,base,manifest),expected=scene.snapshot(),other=membraneScene(),copy=scene.snapshot();
  copy.worlds[0].name='tampered';copy.worlds.length=0;copy.local.x=999;copy.safety.mainnet='LIVE';copy.progress.entered=true;
  base.layers.main_universe.points[0].name='tampered';manifest.canonical_overrides.length=0;
  assert.deepEqual(scene.snapshot(),expected);assert.deepEqual(other.snapshot(),expected);
  const result=scene.dispatch({type:'SELECT',id:expected.worlds[0].id});result.state.local.x=999;result.state.safety.chainWrite=true;
  assert.deepEqual(scene.snapshot().local,{x:0,y:0,z:0});assert.equal(scene.snapshot().safety.chainWrite,false);
});

test('R0 resolves current manifest labels and preserves distinct point IDs at one coordinate',()=>{
  const config=structuredClone(membraneConfig),base=structuredClone(membraneBaseMap),override=membraneManifest.canonical_overrides[0];
  const point=base.layers.main_universe.points.find(p=>p.id===override.target_id);assert.ok(point);
  point.name='歷史標籤';config.worlds[0].pointId=point.id;
  const resolved=createMembraneScene(config,base,membraneManifest).snapshot();assert.equal(resolved.worlds[0].name,override.name);assert.equal(point.name,'歷史標籤','manifest resolution must not rewrite its base source');
  const twins=structuredClone(membraneConfig);twins.worlds.push({...twins.worlds[1],id:'small-five-finger',pointId:'P_12345p0_小五指山_Rjson',layout:[50,55]});
  const duplicateCoordinate=createMembraneScene(twins,membraneBaseMap,membraneManifest).snapshot().worlds.filter(w=>w.coord===12345);
  assert.equal(duplicateCoordinate.length,2);assert.notEqual(duplicateCoordinate[0].pointId,duplicateCoordinate[1].pointId);assert.notEqual(duplicateCoordinate[0].id,duplicateCoordinate[1].id);
});

test('R0 rejects malformed constants, duplicate IDs and unresolved or mismatched map sources',()=>{
  const badConfig=mutate=>{const config=structuredClone(membraneConfig);mutate(config);assert.throws(()=>createMembraneScene(config,membraneBaseMap,membraneManifest),RangeError)};
  for(const value of [null,undefined])assert.throws(()=>createMembraneScene(value,membraneBaseMap,membraneManifest),RangeError);
  for(const value of [0,-1,NaN,Infinity,'4'])badConfig(c=>{c.radius=value});
  for(const value of [0,-1,NaN,Infinity,'1'])badConfig(c=>{c.step=value});
  badConfig(c=>{c.floor.min=-2.5});badConfig(c=>{c.floor.max=Infinity});badConfig(c=>{c.floor.min=7});
  badConfig(c=>{c.mass.kgPerKgen=0});badConfig(c=>{c.mass.kgPerKgen=NaN});
  badConfig(c=>{c.worlds=[]});badConfig(c=>{c.worlds[1].id=c.worlds[0].id});badConfig(c=>{c.worlds[0].pointId='MISSING_CANONICAL_POINT'});
  const badBase=mutate=>{const base=structuredClone(membraneBaseMap);mutate(base);assert.throws(()=>createMembraneScene(membraneConfig,base,membraneManifest),RangeError)};
  assert.throws(()=>createMembraneScene(membraneConfig,null,membraneManifest),RangeError);
  badBase(base=>{base.layers.main_universe.points.push(structuredClone(base.layers.main_universe.points[0]))});
  badBase(base=>{const points=base.layers.main_universe.points;points[1].id=points[0].id});
  badBase(base=>{base.layers.main_universe.points.find(p=>p.id===membraneConfig.worlds[0].pointId).coord=NaN});
  assert.throws(()=>createMembraneScene(membraneConfig,membraneBaseMap,null),RangeError);
  const manifest=structuredClone(membraneManifest);manifest.base_version='MISMATCHED_BASE';assert.throws(()=>createMembraneScene(membraneConfig,membraneBaseMap,manifest),RangeError);
  const duplicateOverride=structuredClone(membraneManifest);duplicateOverride.canonical_overrides.push(structuredClone(duplicateOverride.canonical_overrides[0]));assert.throws(()=>createMembraneScene(membraneConfig,membraneBaseMap,duplicateOverride),RangeError);
});


test('carried-mass candidate quotes Human-confirmed 300, 1200 and 10200 KSHIP exactly',()=>{
  for(const [margin,fare] of [['100','300'],['1000','1200'],['10000','10200']]){
    const q=quoteMembraneTravel({orderLots:'100',carriedMarginKgen:margin,healthKaios:'100000'});
    assert.equal(q.orderMassKgen,'100');assert.equal(q.healthMassKgen,'100');
    assert.equal(q.grossMassKgen,fare);assert.equal(q.fareKship,fare);
    assert.equal(q.grossMassKg,(BigInt(fare)*1000n).toString());
    assert.equal(q.fareAtoms,(BigInt(fare)*10n**18n).toString());assert.equal(q.status,'QUOTED_CANDIDATE');
  }
});
test('carried mass uses actual KAIOS and no extra pill, guessed HP percentage or legacy fuel grant',()=>{
  const input={orderLots:100,carriedMarginKgen:100,healthKaios:100000,legacyEnergy:50,kshipBalance:'999999'};
  const before=structuredClone(input),q=quoteMembraneTravel(input);
  assert.deepEqual(input,before);assert.equal(q.fareKship,'300');assert.equal(q.fareAtoms,'300000000000000000000');
  assert.equal(q.fundingStatus,'NOT_CHECKED');assert.equal(q.fuelChannel,'NOT_CLASSIFIED');
  assert.equal(q.paymentStatus,'NOT_REQUESTED');assert.equal(q.chainWrite,false);
  for(const extra of [{hpPercent:100},{healthPercent:100}])assert.throws(()=>quoteMembraneTravel({...input,...extra}),RangeError);
  assert.throws(()=>quoteMembraneTravel({orderLots:100,carriedMarginKgen:100,hpPercent:100}),RangeError);
});
test('carried-mass decimals are exact and finer inputs may sum to representable KSHIP atoms',()=>{
  const q=quoteMembraneTravel({orderLots:'0.1',carriedMarginKgen:'0.200000000000000001',healthKaios:'0'});
  assert.equal(q.fareKship,'0.300000000000000001');assert.equal(q.fareAtoms,'300000000000000001');
  const summed=quoteMembraneTravel({orderLots:'0.0000000000000000001',carriedMarginKgen:'0.0000000000000000009',healthKaios:'0'});
  assert.equal(summed.fareKship,'0.000000000000000001');assert.equal(summed.fareAtoms,'1');
  const healthAtom=quoteMembraneTravel({orderLots:'0',carriedMarginKgen:'0',healthKaios:'0.000000000000001'});
  assert.equal(healthAtom.fareAtoms,'1');assert.equal(healthAtom.healthMassKgen,'0.000000000000000001');
  const huge=quoteMembraneTravel({orderLots:'9007199254740993',carriedMarginKgen:'0',healthKaios:'0'});
  assert.equal(huge.fareKship,'9007199254740993');assert.doesNotThrow(()=>JSON.stringify(huge));
});
test('unrepresentable fractional KSHIP requires policy and never silently rounds or supplies zero atoms',()=>{
  const q=quoteMembraneTravel({orderLots:'0',carriedMarginKgen:'0',healthKaios:'0.0000000000000001'});
  assert.equal(q.grossMassKgen,'0.0000000000000000001');assert.equal(q.fareKship,q.grossMassKgen);
  assert.equal(q.fareRepresentable,false);assert.equal(q.status,'POLICY_REQUIRED');assert.equal(q.fareAtoms,null);
  assert.equal(q.reason,'KSHIP_DECIMAL_PRECISION_EXCEEDS_18');assert.equal(q.rounding,'NOT_APPLIED');
});
test('carried mass rejects invalid, negative, fractional Number and unsafe financial inputs',()=>{
  const valid={orderLots:'100',carriedMarginKgen:'100',healthKaios:'100000'};
  for(const key of Object.keys(valid))for(const bad of [-1,'-1','-0',NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER+1,0.1,null,undefined,true,{},'1e3','0x10',' 100','100 ','','1.2.3','9'.repeat(513)]){
    assert.throws(()=>quoteMembraneTravel({...valid,[key]:bad}),RangeError,`${key}: ${String(bad)}`);
  }
  for(const bad of [null,undefined,[],100,'100'])assert.throws(()=>quoteMembraneTravel(bad),RangeError);
});
test('margin eligibility is exact, independent of KSHIP funds and does not consume the margin',()=>{
  for(const [floor,threshold] of [[1,'100'],[2,'1000'],[3,'10000']]){
    const yes=membraneFloorEligibility({floor,carriedMarginKgen:threshold,kshipBalance:'0'});
    assert.equal(yes.eligible,true);assert.equal(yes.requiredMarginKgen,threshold);assert.equal(yes.marginConsumed,false);
    const insufficient=(BigInt(threshold)-1n)+'.9999999999999999999';
    const no=membraneFloorEligibility({floor,carriedMarginKgen:insufficient,kshipBalance:'999999999999999999'});
    assert.equal(no.eligible,false);assert.equal(no.status,'INSUFFICIENT_MARGIN');
  }
  assert.equal(membraneFloorEligibility({floor:2,carriedMarginKgen:'100'}).eligible,false);
  assert.equal(membraneFloorEligibility({floor:3,carriedMarginKgen:'1000'}).eligible,false);
  assert.equal(quoteMembraneTravel({orderLots:'100',carriedMarginKgen:'100',healthKaios:'100000'}).fareKship,'300');
});
test('ground floor needs no elevator and unspecified floor eligibility is never invented',()=>{
  const ground=membraneFloorEligibility({floor:0,carriedMarginKgen:'0'});
  assert.equal(ground.status,'GROUND_NO_ELEVATOR');assert.equal(ground.requiresElevator,false);assert.equal(ground.requiredMarginKgen,null);
  for(const floor of [-2,4,6]){const q=membraneFloorEligibility({floor,carriedMarginKgen:'9999999999'});assert.equal(q.status,'FLOOR_POLICY_REQUIRED');assert.equal(q.eligible,false);assert.equal(q.requiredMarginKgen,null)}
  for(const floor of [NaN,Infinity,1.5,'3',null,101])assert.throws(()=>membraneFloorEligibility({floor,carriedMarginKgen:'10000'}),RangeError);
  for(const carriedMarginKgen of [-1,'-1',NaN,0.1,null])assert.throws(()=>membraneFloorEligibility({floor:1,carriedMarginKgen}),RangeError);
});
test('each layer contains the complete canonical map and fixed Earth alpha, with source data unchanged',()=>{
  const beforeBase=JSON.stringify(membraneBaseMap),beforeManifest=JSON.stringify(membraneManifest);
  const earth=membraneBaseMap.layers.main_universe.points.find(p=>p.coord===280);
  const ids=membraneBaseMap.layers.main_universe.points.map(p=>p.id);
  for(const [layer,display] of [[0,'2.8'],[1,'28'],[2,'280'],[3,'2800'],[4,'28000']]){
    const map=projectMembraneMapLayer(membraneBaseMap,membraneManifest,layer),point=map.points.find(p=>p.pointId===earth.id);
    assert.deepEqual(map.points.map(p=>p.pointId),ids);assert.equal(map.points.length,123);
    assert.equal(point.sourceK,'280');assert.equal(point.canonicalK,'280');assert.equal(point.alpha,'2.8');assert.equal(point.canonicalFloor,2);
    assert.equal(point.displayK,display);assert.equal(map.chainWrite,false);
  }
  assert.equal(JSON.stringify(membraneBaseMap),beforeBase);assert.equal(JSON.stringify(membraneManifest),beforeManifest);
});
test('different canonical points that collide after scale projection retain their identities and source K',()=>{
  const base=structuredClone(membraneBaseMap),manifest=structuredClone(membraneManifest),original=base.layers.main_universe.points.find(p=>p.coord===11520);
  const twin={...original,id:'TEST_SCALE_TWIN_1152',coord:1152};base.layers.main_universe.points.push(twin);manifest.total_points++;
  const points=projectMembraneMapLayer(base,manifest,1).points,one=points.find(p=>p.pointId===original.id),two=points.find(p=>p.pointId===twin.id);
  assert.equal(one.displayK,'11.52');assert.equal(two.displayK,'11.52');assert.notEqual(one.pointId,two.pointId);
  assert.equal(one.sourceK,'11520');assert.equal(two.sourceK,'1152');assert.equal(points.length,124);
});
test('exact layer addresses enforce half-open floor boundaries and preserve signed phase',()=>{
  const base=structuredClone(membraneBaseMap),manifest=structuredClone(membraneManifest),sample=base.layers.main_universe.points[0];
  const cases=[['0.099',-2,'9.9'],['0.1',-1,'1'],['1',0,'1'],['10',1,'1'],['1000',3,'1'],['9999.999999999999999999',3,'9.999999999999999999999'],['10000',4,'1'],['-37.63',1,'3.763']];
  for(let i=0;i<cases.length;i++)base.layers.main_universe.points.push({...sample,id:'TEST_BOUNDARY_'+i,coord:cases[i][0]});manifest.total_points=base.layers.main_universe.points.length;
  const projected=projectMembraneMapLayer(base,manifest,2).points;
  for(let i=0;i<cases.length;i++){const p=projected.find(p=>p.pointId==='TEST_BOUNDARY_'+i);assert.equal(p.canonicalFloor,cases[i][1]);assert.equal(p.alpha,cases[i][2])}
  const mirror=projected.find(p=>p.pointId==='TEST_BOUNDARY_7');assert.equal(mirror.displayK,'-376.3');assert.equal(mirror.phase,'MIRROR');
});
test('Genesis zero remains an explicit origin in every complete map layer',()=>{
  const zero=membraneBaseMap.layers.main_universe.points.find(p=>p.coord===0);assert.ok(zero);
  for(const layer of [-100,-2,0,3,100]){
    const point=projectMembraneMapLayer(membraneBaseMap,membraneManifest,layer).points.find(p=>p.pointId===zero.id);
    assert.equal(point.kind,'ORIGIN');assert.equal(point.alpha,null);assert.equal(point.canonicalFloor,null);
    assert.equal(point.sourceK,'0');assert.equal(point.displayK,'0');assert.equal(point.phase,'ORIGIN');assert.equal(point.name,zero.name);
  }
});
test('layer-map validation rejects corrupt identity, manifest, coordinate and layer inputs',()=>{
  for(const layer of [NaN,Infinity,1.5,'3',null,-101,101])assert.throws(()=>projectMembraneMapLayer(membraneBaseMap,membraneManifest,layer),RangeError);
  for(const coord of [NaN,Infinity,Number.MAX_SAFE_INTEGER+1,null,{},'bad']){
    const base=structuredClone(membraneBaseMap);base.layers.main_universe.points[0].coord=coord;
    assert.throws(()=>projectMembraneMapLayer(base,membraneManifest,3),RangeError);
  }
  const duplicate=structuredClone(membraneBaseMap);duplicate.layers.main_universe.points[1].id=duplicate.layers.main_universe.points[0].id;
  assert.throws(()=>projectMembraneMapLayer(duplicate,membraneManifest,3),RangeError);
  const wrong=structuredClone(membraneManifest);wrong.total_points--;
  assert.throws(()=>projectMembraneMapLayer(membraneBaseMap,wrong,3),RangeError);
});


const fundedTravelScene=(fuel='20000')=>{const scene=enteredMembraneScene();assert.equal(scene.dispatch({type:'LOAD_TRAVEL_EXAMPLE',syntheticExample:true,fuelKship:fuel}).ok,true);return scene};
const travelRequest=(overrides={})=>({type:'PREPARE_TRAVEL',journeyId:'DEMO-JOURNEY-1',floor:3,orderLots:'100',carriedMarginKgen:'10000',healthKaios:'100000',...overrides});
test('demonstration KSHIP-minus starts at zero and only an explicit labelled example can allocate it',()=>{
  const scene=enteredMembraneScene();assert.equal(scene.snapshot().travel.fuelBalanceKship,'0');assert.equal(scene.snapshot().travel.currentFloor,0);
  for(const syntheticExample of [undefined,false,'true',1])rejectedMembraneAction(scene,{type:'LOAD_TRAVEL_EXAMPLE',syntheticExample,fuelKship:'20000'});
  for(const fuelKship of ['-1',NaN,'bad','0.0000000000000000001'])rejectedMembraneAction(scene,{type:'LOAD_TRAVEL_EXAMPLE',syntheticExample:true,fuelKship});
  assert.equal(scene.dispatch({type:'LOAD_TRAVEL_EXAMPLE',syntheticExample:true,fuelKship:'20000'}).state.travel.fuelBalanceKship,'20000');
});
test('travel rejects insufficient margin or fuel and unknown floors without changing scene or fuel',()=>{
  const scene=fundedTravelScene();
  assert.equal(rejectedMembraneAction(scene,travelRequest({carriedMarginKgen:'100'})).reason,'INSUFFICIENT_MARGIN');
  assert.equal(rejectedMembraneAction(scene,travelRequest({floor:4})).reason,'FLOOR_POLICY_REQUIRED');
  assert.equal(rejectedMembraneAction(scene,travelRequest({floor:0})).reason,'GROUND_NO_ELEVATOR');
  const poor=fundedTravelScene('10000');assert.equal(rejectedMembraneAction(poor,travelRequest()).reason,'INSUFFICIENT_SYNTHETIC_FUEL');
  rejectedMembraneAction(scene,travelRequest({healthKaios:''}));rejectedMembraneAction(scene,travelRequest({orderLots:-1}));
  assert.equal(rejectedMembraneAction(scene,travelRequest({healthKaios:'0.0000000000000001'})).reason,'FUEL_PRECISION_POLICY_REQUIRED');
});
test('unknown journeys and nonboolean arrival evidence cannot spend a prepared trip',()=>{
  const scene=fundedTravelScene();rejectedMembraneAction(scene,{type:'TRAVEL',journeyId:'DEMO-JOURNEY-UNKNOWN',arrivalVerified:true});
  assert.equal(scene.dispatch(travelRequest()).ok,true);
  for(const arrivalVerified of [undefined,false,'true',1,{},[]])rejectedMembraneAction(scene,{type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified});
  rejectedMembraneAction(scene,{type:'TRAVEL',journeyId:'DEMO-JOURNEY-UNKNOWN',arrivalVerified:true});
});
test('atomic local travel charges 10200 once, keeps body health and local identity, and advances the paid floor',()=>{
  const scene=fundedTravelScene();scene.dispatch({type:'MOVE',axis:'x',value:1});scene.dispatch({type:'DIRECTION',value:-1});
  const request=travelRequest(),inputBefore=structuredClone(request),before=scene.snapshot();assert.equal(scene.dispatch(request).ok,true);
  const result=scene.dispatch({type:'TRAVEL',journeyId:request.journeyId,arrivalVerified:true}),s=result.state;
  assert.equal(result.ok,true);assert.equal(s.travel.fuelBalanceKship,'9800');assert.equal(s.travel.currentFloor,3);assert.equal(s.floor,3);
  assert.equal(s.worldId,before.worldId);assert.equal(s.alpha,before.alpha);assert.deepEqual(s.local,before.local);assert.equal(s.direction,-1);
  assert.equal(result.receipt.sourcePointId,before.worlds.find(w=>w.id===before.worldId).pointId);assert.equal(result.receipt.fuelSpentKship,'10200');
  assert.equal(result.receipt.quote.actualHealthKaios,'100000');assert.equal(result.receipt.healthChanged,false);assert.equal(result.receipt.ageChanged,false);assert.equal(result.receipt.lifeHistoryChanged,false);assert.equal(result.receipt.realTimeTravel,false);
  assert.equal(result.receipt.fromEra,'UNCHANGED_CURRENT');assert.equal(result.receipt.toEra,'UNCHANGED_CURRENT');assert.deepEqual(result.receipt.returnAnchor,{floor:0,pointId:result.receipt.sourcePointId,alpha:before.alpha,local:before.local});
  assert.equal(result.receipt.txHash,null);assert.equal(result.receipt.chainWrite,false);assert.equal(s.travel.receipts.length,1);assert.deepEqual(request,inputBefore);
});
test('replaying the same local receipt never spends fuel twice and a new journey needs fuel again',()=>{
  const scene=fundedTravelScene();scene.dispatch(travelRequest());const first=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true}),before=scene.snapshot();
  const replay=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});assert.equal(replay.replayed,true);assert.deepEqual(replay.receipt,first.receipt);assert.deepEqual(scene.snapshot(),before);
  assert.equal(rejectedMembraneAction(scene,travelRequest({journeyId:'DEMO-JOURNEY-2',floor:2})).reason,'INSUFFICIENT_SYNTHETIC_FUEL');
  replay.receipt.fuelSpentKship='0';assert.equal(scene.snapshot().travel.receipts[0].fuelSpentKship,'10200');
});
test('a repeated arrival-floor request with a new ID cannot double-charge, while a different floor is a new paid leg',()=>{
  const scene=fundedTravelScene('50000');scene.dispatch(travelRequest());scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});
  assert.equal(scene.snapshot().travel.fuelBalanceKship,'39800');
  assert.equal(rejectedMembraneAction(scene,travelRequest({journeyId:'DEMO-JOURNEY-2'})).reason,'ALREADY_AT_FLOOR');
  assert.equal(scene.snapshot().travel.receipts.length,1);assert.equal(scene.snapshot().travel.fuelBalanceKship,'39800');
  assert.equal(scene.dispatch(travelRequest({journeyId:'DEMO-JOURNEY-2',floor:2})).ok,true);
  const second=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-2',arrivalVerified:true});assert.equal(second.ok,true);assert.equal(second.state.travel.currentFloor,2);assert.equal(second.state.travel.fuelBalanceKship,'29600');
});
test('view scale, return to outer and ordinary reset cannot grant fuel or bypass the paid floor',()=>{
  const scene=fundedTravelScene();scene.dispatch(travelRequest());scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});
  const travel=scene.snapshot().travel;scene.dispatch({type:'ELEVATOR',value:1});assert.deepEqual(scene.snapshot().travel,travel);
  scene.dispatch({type:'RETURN'});assert.deepEqual(scene.snapshot().travel,travel);scene.dispatch({type:'RESET'});assert.deepEqual(scene.snapshot().travel,travel);
  scene.dispatch({type:'SELECT',id:scene.snapshot().worlds[0].id});scene.dispatch({type:'ENTER'});assert.deepEqual(scene.snapshot().travel,travel);
});
test('changed local context invalidates a pending journey with no partial fuel or floor mutation',()=>{
  const scene=fundedTravelScene();scene.dispatch(travelRequest());scene.dispatch({type:'MOVE',axis:'z',value:1});
  assert.equal(rejectedMembraneAction(scene,{type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true}).reason,'TRAVEL_CONTEXT_CHANGED');
});
test('fractional travel fuel is charged in exact atoms and explicit example reset is separate from replay',()=>{
  const scene=fundedTravelScene('101');const request=travelRequest({floor:1,orderLots:'0.5',carriedMarginKgen:'100',healthKaios:'250'});
  scene.dispatch(request);const result=scene.dispatch({type:'TRAVEL',journeyId:request.journeyId,arrivalVerified:true});
  assert.equal(result.receipt.fuelSpentKship,'100.75');assert.equal(result.state.travel.fuelBalanceKship,'0.25');assert.equal(result.state.travel.fuelBalanceAtoms,'250000000000000000');
  const reset=scene.dispatch({type:'LOAD_TRAVEL_EXAMPLE',syntheticExample:true,fuelKship:'0'});assert.equal(reset.state.travel.fuelBalanceKship,'0');assert.equal(reset.state.travel.receipts.length,0);assert.equal(reset.state.travel.currentFloor,0);
});


test('Human game-era catalog has exactly twelve destinations, ranks and thirteen subtypes within tier ten',()=>{
  const state=membraneScene().snapshot(),eras=state.gameEras.catalog;
  assert.deepEqual(eras.map(era=>era.id),['WEST_JOURNEY','THREE_KINGDOMS','TRUMP',...Array.from({length:9},(_,i)=>'CT_PLUS_'+(i+1))]);
  assert.deepEqual(eras.map(era=>era.rank),Array.from({length:12},(_,i)=>i+1));
  assert.deepEqual(eras.map(era=>era.rankLabel),['修練佛','魔王','凡人','龍','神仙','神明','神君（玉皇大帝）','外星人','變形金剛','十三生肖','人類','萬靈']);
  assert.deepEqual(eras.map(era=>era.ctOffsetDays),[null,null,null,1,2,3,4,5,6,7,8,9]);
  assert.match(eras[2].styleLabel,/遊戲諷刺/);assert.equal(eras[2].rank,3);assert.equal(eras[10].rankLabel,'人類');
  assert.deepEqual(eras[9].subtypes,['鼠','牛','虎','兔','龍','蛇','馬','羊','猴','雞','狗','豬','AI類']);
  assert.equal(state.travel.currentEra,'UNCHANGED_CURRENT');assert.equal(state.gameEras.playerRankMutation,false);assert.equal(state.gameEras.dateMapping,'NOT_CONFIGURED');assert.equal(state.gameEras.futureMarketState,'UNKNOWN');
});
test('game-era config rejects missing, reordered, duplicate, wrong-offset or unsafe catalogs',()=>{
  for(const mutate of [c=>delete c.gameEras,c=>c.gameEras.catalog.pop(),c=>c.gameEras.catalog.reverse(),c=>c.gameEras.catalog[11].id='CT_PLUS_8',c=>c.gameEras.catalog[11].ctOffsetDays=10,c=>c.gameEras.catalog[2].rank=11,c=>c.gameEras.catalog[9].subtypes.push('第十三級'),c=>c.gameEras.dateMapping='EARTH_DATE',c=>c.gameEras.playerRankMutation=true]){
    const config=structuredClone(membraneConfig);mutate(config);assert.throws(()=>createMembraneScene(config,membraneBaseMap,membraneManifest),RangeError);
  }
  const config=structuredClone(membraneConfig),scene=createMembraneScene(config,membraneBaseMap,membraneManifest),before=scene.snapshot();config.gameEras.catalog[0].label='改寫';config.gameEras.catalog[9].subtypes[0]='改寫';assert.deepEqual(scene.snapshot(),before);
});
test('unknown or non-string explicit era destinations cannot change fuel, paid floor or game context',()=>{
  const scene=fundedTravelScene('50000');
  for(const toEra of [undefined,null,'',true,1,{},[],'STONE_AGE','CAMBRIAN','CT_PLUS_0','CT_PLUS_10','TRUMP ']){
    assert.equal(rejectedMembraneAction(scene,travelRequest({toEra})).reason,'INVALID_GAME_ERA');
  }
});
test('controlled cross-floor era travel commits exact fuel, source anchor and scenario metadata together',()=>{
  const scene=fundedTravelScene('20000');scene.dispatch({type:'MOVE',axis:'x',value:1});scene.dispatch({type:'DIRECTION',value:-1});const before=scene.snapshot();
  assert.equal(scene.dispatch(travelRequest({toEra:'TRUMP',fromEra:'CT_PLUS_9'})).ok,true);
  const result=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true}),s=result.state;
  assert.equal(s.travel.currentEra,'TRUMP');assert.equal(s.travel.currentFloor,3);assert.equal(s.travel.fuelBalanceKship,'9800');
  assert.equal(result.receipt.fromEra,'UNCHANGED_CURRENT');assert.equal(result.receipt.toEra,'TRUMP');assert.equal(result.receipt.eraContext.rank,3);assert.equal(result.receipt.eraContext.actualDate,null);assert.equal(result.receipt.eraContext.playerRankChanged,false);
  assert.equal(result.receipt.returnAnchor.era,'UNCHANGED_CURRENT');assert.equal(result.receipt.returnAnchor.direction,-1);assert.deepEqual(result.receipt.returnAnchor.local,before.local);assert.equal(result.receipt.returnAnchor.floor,0);
  assert.equal(s.worldId,before.worldId);assert.equal(s.alpha,before.alpha);assert.deepEqual(s.local,before.local);assert.equal(s.direction,before.direction);
  assert.equal(result.receipt.quote.actualHealthKaios,'100000');assert.equal(result.receipt.healthChanged,false);assert.equal(result.receipt.ageChanged,false);assert.equal(result.receipt.lifeHistoryChanged,false);assert.equal(result.receipt.realTimeTravel,false);assert.equal(result.receipt.txHash,null);
});
test('same-floor different-era is one new paid leg, same destination is blocked, old receipt replay preserves the later era',()=>{
  const scene=fundedTravelScene('50000');scene.dispatch(travelRequest({toEra:'WEST_JOURNEY'}));const first=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});
  scene.dispatch(travelRequest({journeyId:'DEMO-JOURNEY-2',toEra:'THREE_KINGDOMS'}));const second=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-2',arrivalVerified:true});
  assert.equal(second.state.travel.fuelBalanceKship,'29600');assert.equal(second.state.travel.currentFloor,3);assert.equal(second.state.travel.currentEra,'THREE_KINGDOMS');assert.equal(second.receipt.fromEra,'WEST_JOURNEY');
  assert.equal(second.receipt.returnAnchor.era,'WEST_JOURNEY');assert.equal(second.receipt.returnAnchor.floor,3);assert.equal(second.state.travel.receipts.length,2);
  assert.equal(rejectedMembraneAction(scene,travelRequest({journeyId:'DEMO-JOURNEY-3',toEra:'THREE_KINGDOMS'})).reason,'ALREADY_AT_FLOOR');
  const before=scene.snapshot(),replay=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});assert.equal(replay.replayed,true);assert.deepEqual(replay.receipt,first.receipt);assert.deepEqual(scene.snapshot(),before);
});
test('all twelve scenario destinations are reachable and CT day offsets keep one origin without inventing dates or future prices',()=>{
  const scene=fundedTravelScene('200000'),before=scene.snapshot();let previous='UNCHANGED_CURRENT';
  for(const [index,era] of before.gameEras.catalog.entries()){
    const journeyId='DEMO-JOURNEY-ERA'+index;assert.equal(scene.dispatch(travelRequest({journeyId,toEra:era.id})).ok,true);
    const result=scene.dispatch({type:'TRAVEL',journeyId,arrivalVerified:true});assert.equal(result.ok,true);assert.equal(result.receipt.fromEra,previous);assert.equal(result.receipt.toEra,era.id);assert.equal(result.receipt.eraContext.ctOffsetDays,era.ctOffsetDays);assert.equal(result.receipt.eraContext.ctReference,'SCENE_ORIGIN_CT');assert.equal(result.receipt.eraContext.actualDate,null);assert.equal(result.receipt.eraContext.futureMarketState,'UNKNOWN');assert.equal(result.receipt.eraContext.rank,era.rank);
    assert.equal(result.state.worldId,before.worldId);assert.equal(result.state.alpha,before.alpha);assert.deepEqual(result.state.local,before.local);previous=era.id;
  }
  assert.equal(scene.snapshot().travel.fuelBalanceKship,'77600');assert.equal(scene.snapshot().travel.currentEra,'CT_PLUS_9');assert.equal(scene.snapshot().travel.receipts.length,12);
});
test('era targets are frozen by preparation, snapshots cannot rewrite them and a direction context change cannot spend',()=>{
  const scene=fundedTravelScene();scene.dispatch(travelRequest({toEra:'CT_PLUS_9'}));const copy=scene.snapshot();copy.travel.pending.toEra='TRUMP';copy.gameEras.catalog[11].rank=1;
  const result=scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});assert.equal(result.receipt.toEra,'CT_PLUS_9');assert.equal(result.receipt.eraContext.rank,12);
  const changed=fundedTravelScene();changed.dispatch(travelRequest({toEra:'WEST_JOURNEY'}));changed.dispatch({type:'DIRECTION',value:-1});assert.equal(rejectedMembraneAction(changed,{type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true}).reason,'TRAVEL_CONTEXT_CHANGED');
});
test('era routes retain margin and fuel gates, preserve context on view reset and reset only through explicit example allocation',()=>{
  const scene=fundedTravelScene('50000');assert.equal(rejectedMembraneAction(scene,travelRequest({toEra:'CT_PLUS_9',carriedMarginKgen:'100'})).reason,'INSUFFICIENT_MARGIN');
  assert.equal(rejectedMembraneAction(scene,travelRequest({toEra:'CT_PLUS_9',floor:0})).reason,'GROUND_NO_ELEVATOR');assert.equal(rejectedMembraneAction(scene,travelRequest({toEra:'CT_PLUS_9',floor:4})).reason,'FLOOR_POLICY_REQUIRED');
  scene.dispatch(travelRequest({toEra:'CT_PLUS_9'}));scene.dispatch({type:'TRAVEL',journeyId:'DEMO-JOURNEY-1',arrivalVerified:true});const travel=scene.snapshot().travel;
  scene.dispatch({type:'ELEVATOR',value:1});scene.dispatch({type:'RETURN'});scene.dispatch({type:'RESET'});assert.deepEqual(scene.snapshot().travel,travel);
  assert.equal(scene.dispatch({type:'LOAD_TRAVEL_EXAMPLE',syntheticExample:true,fuelKship:'0'}).state.travel.currentEra,'UNCHANGED_CURRENT');assert.equal(scene.snapshot().travel.fuelBalanceKship,'0');
});
