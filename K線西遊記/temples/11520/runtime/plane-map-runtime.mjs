/* KGEN_META
STATUS: ACTIVE
FORMAL_ORGAN_NAME: XYZ Plane Map
VERSION: 1.4.0
REVISION: 2026-09-25.PHYSICAL-K-SEPARATION
PURPOSE: Project the validated public-market/combat K snapshot and local XYZ in separate views. Presentation only; never parse display text as coordinate authority.
R0_ORIGINAL_BASE: f887ac0405d2f3f774d348b1b77395933d806571
R0_CANDIDATE_BASE: c5cc66e5d2dc7e193bb21a57b9a4e5b7dc70fde3
R0_ACTUAL_AUTHOR: Codex / thread 01a199a1-bf9e-7141-be84-f89d058937f0
R0_OWNER: Existing #608 Owner retained; candidate only, no claim or release authority.
CANDIDATE_REVISION: 2026-11-29.COCKPIT-MATERIALS-ERA-NAVIGATION
CANDIDATE_AUTHOR: Codex / thread 01a199a1-bf9e-7141-be84-f89d058937f0 / source_review_1125
CANDIDATE_HUMAN_AUTHORITY: Human explicitly requested this page implement and test the shared official cockpit, four-material read-only stock and existing elevator entry.
CANDIDATE_SOURCE_BASE: 1985932894c7939ca6d8ea717fce97645d445755
CANDIDATE_PRODUCT_VERSION: V2.9.13
CANDIDATE_OWNER: Original #608 and shared-organ Owners retained; no identity or Writer takeover.
CANDIDATE_SCOPE: Read-only material observation and local scenario candidate; real KSHIP payment interface remains UNCONFIGURED.
*/

import {KSPACE_REFERENCE,WORLD_OBJECTS,formatKCoordinate} from './world-runtime.mjs';
import {install11520XyzMapNavigation,stopWorldNavigation3D} from './xyz-map-navigation-runtime.mjs';
import {formatGameDistanceK,gameUnitsToK,localPositionToK,signedUniverseAddress,formatUniverseAddress,PRIME_GATE_ALPHA} from './spatial-coordinate-runtime.mjs';

const MODE_SPECS=Object.freeze({
  XZ:Object.freeze({h:'X',v:'Z',depth:'Y',normal:'KY'}),
  XY:Object.freeze({h:'X',v:'Y',depth:'Z',normal:'KZ'}),
  YZ:Object.freeze({h:'Y',v:'Z',depth:'X',normal:'KX'}),
});
const RANGE=34;
const overlays=new WeakMap();

// Human-confirmed local candidate policy, 2026-11-29. These pure calculations
// are not a fuel balance, channel allocation, receipt, payment or chain action.
const MEMBRANE_MASS_POLICY='HUMAN-VOICE-FLOORS-MASS-20261129';
const MEMBRANE_KSHIP_DECIMALS=18;
function membraneDecimal(value,{canonical=false}={}){
  const invalid=()=>{throw new RangeError('INVALID_MEMBRANE_DECIMAL')};
  if(typeof value==='number'){
    if(!Number.isFinite(value)||Math.abs(value)>Number.MAX_SAFE_INTEGER||(!canonical&&!Number.isSafeInteger(value)))invalid();
    // Canonical JSON coordinates retain their declared Number string. Money
    // inputs require exact strings or safe integers, never fractional Numbers.
    value=String(value);
  }else if(typeof value==='bigint')value=value.toString();
  if(typeof value!=='string'||value.length===0||value.length>512)invalid();
  if(!canonical&&(value.startsWith('-')||/[eE]/.test(value)))invalid();
  const m=/^(-?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(value);
  if(!m)invalid();
  const exponent=Number(m[5]||0);
  if(!Number.isSafeInteger(exponent)||Math.abs(exponent)>512)invalid();
  const fraction=m[3]??m[4]??'';
  let units=BigInt((m[2]||'0')+fraction)*(m[1]? -1n:1n),scale=fraction.length-exponent;
  if(scale<0){units*=10n**BigInt(-scale);scale=0}
  return membraneNormalizeDecimal({units,scale});
}
function membraneNormalizeDecimal({units,scale}){
  if(units===0n)return {units:0n,scale:0};
  while(scale>0&&units%10n===0n){units/=10n;scale--}
  return {units,scale};
}
function membraneDecimalText(value){
  const {units,scale}=membraneNormalizeDecimal(value),sign=units<0n?'-':'',digits=(units<0n?-units:units).toString();
  if(scale<=0)return sign+digits+'0'.repeat(-scale);
  if(digits.length<=scale)return sign+'0.'+'0'.repeat(scale-digits.length)+digits;
  return sign+digits.slice(0,-scale)+'.'+digits.slice(-scale);
}
function membraneAddDecimals(values){
  const scale=Math.max(...values.map(v=>v.scale));
  return membraneNormalizeDecimal({units:values.reduce((sum,v)=>sum+v.units*10n**BigInt(scale-v.scale),0n),scale});
}
function membraneAtLeast(a,b){
  const scale=Math.max(a.scale,b.scale);
  return a.units*10n**BigInt(scale-a.scale)>=b.units*10n**BigInt(scale-b.scale);
}
export function quoteMembraneTravel(input){
  if(!input||typeof input!=='object'||Array.isArray(input)||'hpPercent' in input||'healthPercent' in input)throw new RangeError('ACTUAL_HEALTH_KAIOS_REQUIRED');
  const lots=membraneDecimal(input.orderLots),margin=membraneDecimal(input.carriedMarginKgen),health=membraneDecimal(input.healthKaios);
  const healthMass=membraneNormalizeDecimal({units:health.units,scale:health.scale+3});
  const gross=membraneAddDecimals([lots,margin,healthMass]),representable=gross.scale<=MEMBRANE_KSHIP_DECIMALS;
  return Object.freeze({
    policy:MEMBRANE_MASS_POLICY,status:representable?'QUOTED_CANDIDATE':'POLICY_REQUIRED',
    reason:representable?null:'KSHIP_DECIMAL_PRECISION_EXCEEDS_18',
    orderMassKgen:membraneDecimalText(lots),carriedMarginKgen:membraneDecimalText(margin),
    actualHealthKaios:membraneDecimalText(health),healthMassKgen:membraneDecimalText(healthMass),
    grossMassKgen:membraneDecimalText(gross),grossMassKg:membraneDecimalText({units:gross.units*1000n,scale:gross.scale}),
    fareKship:membraneDecimalText(gross),fareRepresentable:representable,
    fareAtoms:representable?(gross.units*10n**BigInt(MEMBRANE_KSHIP_DECIMALS-gross.scale)).toString():null,
    fareDecimals:MEMBRANE_KSHIP_DECIMALS,rounding:'NOT_APPLIED',fundingStatus:'NOT_CHECKED',
    fuelChannel:'NOT_CLASSIFIED',paymentStatus:'NOT_REQUESTED',chainWrite:false,
    scope:'CANDIDATE_QUOTE_NO_PAYMENT_AUTHORITY'
  });
}
export function membraneFloorEligibility(input){
  if(!input||typeof input!=='object'||!Number.isInteger(input.floor)||Math.abs(input.floor)>100)throw new RangeError('INVALID_MEMBRANE_FLOOR');
  const margin=membraneDecimal(input.carriedMarginKgen),floor=input.floor;
  const base={policy:MEMBRANE_MASS_POLICY,floor,carriedMarginKgen:membraneDecimalText(margin),marginConsumed:false,chainWrite:false};
  if(floor===0)return Object.freeze({...base,status:'GROUND_NO_ELEVATOR',eligible:true,requiresElevator:false,requiredMarginKgen:null});
  if(![1,2,3].includes(floor))return Object.freeze({...base,status:'FLOOR_POLICY_REQUIRED',eligible:false,requiresElevator:true,requiredMarginKgen:null});
  const required={units:10n**BigInt(floor+1),scale:0},eligible=membraneAtLeast(margin,required);
  return Object.freeze({...base,status:eligible?'ELIGIBLE':'INSUFFICIENT_MARGIN',eligible,requiresElevator:true,requiredMarginKgen:membraneDecimalText(required)});
}
export function projectMembraneMapLayer(baseMap,manifest,layer){
  const requireValue=ok=>{if(!ok)throw new RangeError('INVALID_MEMBRANE_LAYER_MAP')};
  requireValue(Number.isInteger(layer)&&layer>=-100&&layer<=100);
  const points=baseMap?.layers?.main_universe?.points;
  requireValue(Array.isArray(points)&&points.length>0&&manifest?.status==='ACTIVE'&&manifest.base_version===baseMap.version&&manifest.total_points===points.length);
  requireValue(points.every(p=>p&&typeof p.id==='string'&&p.id.length>0)&&new Set(points.map(p=>p.id)).size===points.length);
  requireValue(Array.isArray(manifest.canonical_overrides)&&manifest.canonical_overrides.every(o=>o&&points.some(p=>p.id===o.target_id))&&new Set(manifest.canonical_overrides.map(o=>o.target_id)).size===manifest.canonical_overrides.length);
  const projected=points.map(source=>{
    const override=manifest.canonical_overrides.find(o=>o.target_id===source.id),point={...source,...override};
    requireValue(typeof point.name==='string');
    const sourceValue=membraneDecimal(source.coord,{canonical:true}),value=membraneDecimal(point.coord,{canonical:true});
    const sourceK=membraneDecimalText(sourceValue),canonicalK=membraneDecimalText(value);
    if(value.units===0n)return Object.freeze({pointId:source.id,name:point.name,sourceK,canonicalK,canonicalFloor:null,alpha:null,layer,displayK:'0',kind:'ORIGIN',phase:'ORIGIN'});
    const magnitude=value.units<0n?-value.units:value.units,canonicalFloor=magnitude.toString().length-value.scale-1;
    const alpha=membraneDecimalText({units:magnitude,scale:value.scale+canonicalFloor});
    const displayK=membraneDecimalText({units:value.units,scale:value.scale+canonicalFloor-layer});
    return Object.freeze({pointId:source.id,name:point.name,sourceK,canonicalK,canonicalFloor,alpha,layer,displayK,kind:'SIGNED_UNIVERSE',phase:value.units<0n?'MIRROR':'MATTER'});
  });
  return Object.freeze({layer,points:Object.freeze(projected),sourceVersion:baseMap.version,manifestVersion:manifest.version,
    policy:MEMBRANE_MASS_POLICY,scope:'COMPLETE_CANONICAL_MAP_AT_FIXED_ALPHA',chainWrite:false});
}

// R0 is an in-memory map organ candidate, not another Universe Runtime or save.
// Coordinates come from the shared map; geometry and scale policy come from JSON.
export function createMembraneScene(config,baseMap,manifest){
  const requireValue=(ok)=>{if(!ok)throw new RangeError('INVALID_MEMBRANE_SCENE_DATA')};
  requireValue(config?.universeId==='KGEN'&&config.mass?.kgPerKgen>0&&Number.isFinite(config.mass.kgPerKgen));
  requireValue(Number.isFinite(config.mass.legacyKgPerKgen)&&config.mass.legacyKgPerKgen>0&&config.mass.legacyStatus==='SUPERSEDED_SCALE_RULE');
  requireValue(Number.isFinite(config.radius)&&config.radius>0&&Number.isFinite(config.step)&&config.step>0&&config.step<=config.radius);
  requireValue(Number.isInteger(config.floor?.min)&&Number.isInteger(config.floor?.max)&&config.floor.min<=config.floor.max&&config.floor.min>=-100&&config.floor.max<=100);
  const points=baseMap?.layers?.main_universe?.points;
  requireValue(Array.isArray(points)&&manifest?.status==='ACTIVE'&&manifest.base_version===baseMap.version&&manifest.total_points===points.length);
  requireValue(points.every(p=>p&&typeof p.id==='string')&&new Set(points.map(p=>p.id)).size===points.length);
  requireValue(Array.isArray(manifest.canonical_overrides)&&manifest.canonical_overrides.every(p=>p&&points.some(point=>point.id===p.target_id))&&new Set(manifest.canonical_overrides.map(p=>p.target_id)).size===manifest.canonical_overrides.length);
  requireValue(Array.isArray(config.worlds)&&config.worlds.length>0&&new Set(config.worlds.map(w=>w.id)).size===config.worlds.length);
  requireValue(new Set(config.worlds.map(w=>w.pointId)).size===config.worlds.length);
  const worlds=config.worlds.map(w=>{
    const matches=points.filter(p=>p.id===w.pointId);requireValue(typeof w.id==='string'&&w.id.length>0&&matches.length===1);
    const point={...matches[0],...(manifest.canonical_overrides||[]).find(p=>p.target_id===w.pointId)};
    requireValue(typeof point.coord==='number'&&Number.isFinite(point.coord)&&point.coord!==0&&typeof point.name==='string');
    requireValue(/^#[\da-f]{6}$/i.test(w.color)&&Array.isArray(w.layout)&&w.layout.length===2&&w.layout.every(n=>Number.isFinite(n)&&n>=20&&n<=80));
    const address=signedUniverseAddress(point.coord);requireValue(address.k>=config.floor.min&&address.k<=config.floor.max);
    return {id:w.id,pointId:w.pointId,name:point.name,coord:point.coord,color:w.color,layout:[...w.layout],universeId:config.universeId,address};
  });
  // Copy configuration so a caller cannot mutate the rules after validation.
  const radius=config.radius,step=config.step,floorBounds={...config.floor},massKgPerKgen=config.mass.kgPerKgen;
  requireValue(Array.isArray(config.resources)&&config.resources.length>0&&config.resources.every(r=>typeof r==='string'&&r.length>0));
  const massRule={...config.mass},resources=[...config.resources];

  // Human-approved game destinations. This does not replace the formal nine-era
  // Timeline Runtime or assign a player's species, realm, age or assets.
  const eraConfig=config.gameEras,eraIds=['WEST_JOURNEY','THREE_KINGDOMS','TRUMP',...Array.from({length:9},(_,i)=>'CT_PLUS_'+(i+1))];
  requireValue(eraConfig?.policy==='HUMAN-GAME-ERAS-20261129'&&eraConfig.status==='LOCAL_SCENARIO_CANDIDATE'&&eraConfig.initialEraId==='UNCHANGED_CURRENT');
  requireValue(eraConfig.ctReference==='SCENE_ORIGIN_CT'&&eraConfig.dateMapping==='NOT_CONFIGURED'&&eraConfig.futureMarketState==='UNKNOWN'&&eraConfig.playerRankMutation===false);
  requireValue(Array.isArray(eraConfig.catalog)&&eraConfig.catalog.length===12);
  const eraCatalog=eraConfig.catalog.map((era,i)=>{
    requireValue(era&&era.id===eraIds[i]&&era.rank===i+1&&typeof era.label==='string'&&era.label.length>0&&era.label.length<=80&&typeof era.rankLabel==='string'&&era.rankLabel.length>0&&era.rankLabel.length<=80);
    requireValue(era.ctOffsetDays===(i<3?null:i-2));
    requireValue(era.styleLabel===undefined||(era.id==='TRUMP'&&typeof era.styleLabel==='string'&&era.styleLabel.length<=120));
    requireValue(i===9?Array.isArray(era.subtypes)&&era.subtypes.length===13&&new Set(era.subtypes).size===13&&era.subtypes.includes('AI類')&&era.subtypes.every(s=>typeof s==='string'&&s.length>0&&s.length<=20):era.subtypes===undefined);
    return {id:era.id,label:era.label,rank:era.rank,rankLabel:era.rankLabel,ctOffsetDays:era.ctOffsetDays,...(era.styleLabel?{styleLabel:era.styleLabel}:{}),...(era.subtypes?{subtypes:[...era.subtypes]}:{})};
  });
  const gameEras={policy:eraConfig.policy,status:eraConfig.status,initialEraId:eraConfig.initialEraId,ctReference:eraConfig.ctReference,dateMapping:eraConfig.dateMapping,futureMarketState:eraConfig.futureMarketState,playerRankMutation:false,catalog:eraCatalog};
  const eraContext=id=>{
    const era=eraCatalog.find(era=>era.id===id);
    return {id,label:era?.label??'目前情境（未指定）',rank:era?.rank??null,rankLabel:era?.rankLabel??null,ctOffsetDays:era?.ctOffsetDays??null,ctReference:gameEras.ctReference,actualDate:null,futureMarketState:'UNKNOWN',playerRankChanged:false};
  };
  const initial=()=>({layer:'OUTER',selectedId:null,worldId:null,local:{x:0,y:0,z:0},plane:'XZ',direction:1,floor:null,alpha:null,progress:{entered:false,moved:false,mirror:false,elevator:false,returned:false}});
  let state=initial();
  // Demonstration fuel is allocated only by an explicit labelled example action.
  // It is not restored from legacy CT energy, an ERC20 balance or a wallet.
  const emptyTravel=()=>({kind:'LOCAL_SYNTHETIC_TRAVEL',fuelChannel:'KSHIP_MINUS',fuelSource:'UNFUNDED_SYNTHETIC_EXAMPLE',fuelBalanceAtoms:'0',fuelBalanceKship:'0',currentFloor:0,currentEra:gameEras.initialEraId,pending:null,receipts:[]});
  let travelState=emptyTravel();

  const snapshot=()=>JSON.parse(JSON.stringify({...state,universeId:'KGEN',worlds,radius,step,floorBounds,massKgPerKgen,massRule,gameEras,travel:travelState,
    resources:resources.map(symbol=>({symbol,universeId:'KGEN'})),coordinate:state.floor===null?null:state.direction*state.alpha*10**state.floor,
    complete:Object.values(state.progress).every(Boolean),safety:{mainnet:'HOLD',chainWrite:false},scope:'LOCAL_MAP_SCENE_NO_FINANCIAL_AUTHORITY'}));
  function dispatch(action={}){
    const reject=reason=>({ok:false,reason,state:snapshot()});
    if(!action||typeof action!=='object')return reject('INVALID_ACTION');

    const journeyValid=id=>typeof id==='string'&&/^DEMO-JOURNEY-[A-Za-z0-9_-]{1,64}$/.test(id);
    if(action.type==='LOAD_TRAVEL_EXAMPLE'){
      if(action.syntheticExample!==true)return reject('EXPLICIT_SYNTHETIC_EXAMPLE_REQUIRED');
      let fuel;try{fuel=membraneDecimal(action.fuelKship)}catch{return reject('INVALID_SYNTHETIC_FUEL')}
      if(fuel.scale>18)return reject('FUEL_PRECISION_POLICY_REQUIRED');
      travelState={...emptyTravel(),fuelSource:'EXPLICIT_SYNTHETIC_EXAMPLE',fuelBalanceAtoms:(fuel.units*10n**BigInt(18-fuel.scale)).toString(),fuelBalanceKship:membraneDecimalText(fuel)};
      if(state.layer==='INNER')state={...state,floor:0};
    }else if(action.type==='PREPARE_TRAVEL'){
      if(!journeyValid(action.journeyId))return reject('INVALID_JOURNEY_ID');
      if(state.layer!=='INNER'||!state.worldId)return reject('ENTER_WORLD_FIRST');
      if(travelState.pending)return reject('TRAVEL_PENDING');
      if(travelState.receipts.some(r=>r.journeyId===action.journeyId))return reject('JOURNEY_ALREADY_FINALIZED');
      if(travelState.receipts.length>=1000)return reject('DEMO_HISTORY_LIMIT');
      const explicitEra=Object.prototype.hasOwnProperty.call(action,'toEra'),toEra=explicitEra?action.toEra:travelState.currentEra;
      if(explicitEra&&(typeof toEra!=='string'||!eraCatalog.some(era=>era.id===toEra)))return reject('INVALID_GAME_ERA');
      let eligibility,quote;
      try{eligibility=membraneFloorEligibility({carriedMarginKgen:action.carriedMarginKgen,floor:action.floor});quote=quoteMembraneTravel(action)}catch{return reject('INVALID_TRAVEL_INPUT')}
      if(!eligibility.requiresElevator)return reject('GROUND_NO_ELEVATOR');
      if(eligibility.status==='FLOOR_POLICY_REQUIRED')return reject('FLOOR_POLICY_REQUIRED');
      if(!eligibility.eligible)return reject('INSUFFICIENT_MARGIN');
      if(action.floor===travelState.currentFloor&&toEra===travelState.currentEra)return reject('ALREADY_AT_FLOOR');
      if(quote.status!=='QUOTED_CANDIDATE')return reject('FUEL_PRECISION_POLICY_REQUIRED');
      if(BigInt(travelState.fuelBalanceAtoms)<BigInt(quote.fareAtoms))return reject('INSUFFICIENT_SYNTHETIC_FUEL');
      const selected=worlds.find(w=>w.id===state.worldId);
      const pending={journeyId:action.journeyId,fromFloor:travelState.currentFloor,toFloor:action.floor,fromEra:travelState.currentEra,toEra,explicitEra,direction:state.direction,worldId:state.worldId,sourcePointId:selected.pointId,alpha:state.alpha,local:{...state.local},quote:{...quote}};
      travelState={...travelState,pending};
    }else if(action.type==='TRAVEL'){
      if(!journeyValid(action.journeyId))return reject('INVALID_JOURNEY_ID');
      if(action.arrivalVerified!==true)return reject('SYNTHETIC_ARRIVAL_NOT_CONFIRMED');
      const previous=travelState.receipts.find(r=>r.journeyId===action.journeyId);
      if(previous)return {ok:true,replayed:true,receipt:JSON.parse(JSON.stringify(previous)),state:snapshot()};
      const pending=travelState.pending;
      if(!pending||pending.journeyId!==action.journeyId)return reject('UNKNOWN_JOURNEY');
      if(state.layer!=='INNER'||state.worldId!==pending.worldId||state.alpha!==pending.alpha||travelState.currentFloor!==pending.fromFloor||travelState.currentEra!==pending.fromEra||state.direction!==pending.direction||['x','y','z'].some(a=>state.local[a]!==pending.local[a]))return reject('TRAVEL_CONTEXT_CHANGED');
      const balance=BigInt(travelState.fuelBalanceAtoms),cost=BigInt(pending.quote.fareAtoms);
      if(balance<cost)return reject('INSUFFICIENT_SYNTHETIC_FUEL');
      const remaining=balance-cost,remainingKship=membraneDecimalText({units:remaining,scale:18});
      const eraAware=pending.explicitEra||pending.fromEra!=='UNCHANGED_CURRENT';
      const receipt={kind:'LOCAL_SYNTHETIC_TRAVEL_RECEIPT',journeyId:pending.journeyId,fromFloor:pending.fromFloor,toFloor:pending.toFloor,sourcePointId:pending.sourcePointId,alpha:pending.alpha,local:{...pending.local},returnAnchor:{floor:pending.fromFloor,pointId:pending.sourcePointId,alpha:pending.alpha,local:{...pending.local},...(eraAware?{era:pending.fromEra,ctOffsetDays:eraContext(pending.fromEra).ctOffsetDays,ctReference:gameEras.ctReference,direction:pending.direction}:{})},fromEra:pending.fromEra,toEra:pending.toEra,...(eraAware?{eraContext:eraContext(pending.toEra)}:{}),fuelChannel:'KSHIP_MINUS',fuelSpentKship:pending.quote.fareKship,fuelSpentAtoms:pending.quote.fareAtoms,fuelRemainingKship:remainingKship,quote:{...pending.quote},healthChanged:false,ageChanged:false,lifeHistoryChanged:false,realTimeTravel:false,chainWrite:false,txHash:null};
      const nextTravel={...travelState,fuelBalanceAtoms:remaining.toString(),fuelBalanceKship:remainingKship,currentFloor:pending.toFloor,currentEra:pending.toEra,pending:null,receipts:[...travelState.receipts,receipt]};
      const nextState={...state,floor:pending.toFloor,progress:{...state.progress,elevator:true}};
      // All validation precedes this synchronous in-memory commit.
      state=nextState;travelState=nextTravel;
      return {ok:true,replayed:false,receipt:JSON.parse(JSON.stringify(receipt)),state:snapshot()};
    }else if(action.type==='RESET'){state=initial();travelState={...travelState,pending:null}}

    else if(action.type==='SELECT'){
      if(state.layer!=='OUTER')return reject('RETURN_TO_OUTER_FIRST');
      const w=worlds.find(w=>w.id===action.id);if(!w)return reject('UNKNOWN_WORLD');
      state={...state,selectedId:w.id,local:{x:0,y:0,z:0},plane:'XZ',direction:w.coord<0?-1:1,floor:w.address.k,alpha:w.address.alpha};
    }else if(action.type==='ENTER'){
      if(state.layer!=='OUTER'||!state.selectedId)return reject('SELECT_WORLD_FIRST');
      state={...state,layer:'INNER',worldId:state.selectedId,progress:{...state.progress,entered:true}};
    }else if(action.type==='RETURN'){
      if(state.layer!=='INNER')return reject('ENTER_WORLD_FIRST');
      state={...state,layer:'OUTER',worldId:null,progress:{...state.progress,returned:true}};
    }else{
      if(!['MOVE','DIRECTION','ELEVATOR','PLANE'].includes(action.type))return reject('UNKNOWN_ACTION');
      if(state.layer!=='INNER')return reject('ENTER_WORLD_FIRST');
      if(action.type==='MOVE'){
        if(!['x','y','z'].includes(action.axis)||![1,-1].includes(action.value))return reject('INVALID_MOVEMENT');
        const local={...state.local,[action.axis]:state.local[action.axis]+action.value*step};
        if(Math.hypot(local.x,local.y,local.z)>radius+Number.EPSILON)return reject('MEMBRANE_BOUNDARY');
        state={...state,local,progress:{...state.progress,moved:true}};
      }else if(action.type==='DIRECTION'){
        if(![1,-1].includes(action.value))return reject('INVALID_DIRECTION');
        state={...state,direction:action.value,progress:{...state.progress,mirror:state.progress.mirror||action.value===-1}};
      }else if(action.type==='ELEVATOR'){
        if(!Number.isInteger(action.value)||action.value<floorBounds.min||action.value>floorBounds.max)return reject('INVALID_FLOOR');
        state={...state,floor:action.value,progress:{...state.progress,elevator:state.progress.elevator||action.value!==state.floor}};
      }else{
        if(!['XZ','XY','YZ'].includes(action.value))return reject('INVALID_PLANE');
        state={...state,plane:action.value};
      }
    }
    return {ok:true,state:snapshot()};
  }
  return Object.freeze({snapshot,dispatch});
}

let membraneScene=null,membraneLoad=null,membraneMapSources=null;
async function loadMembraneScene(){
  if(membraneScene)return membraneScene;
  if(membraneLoad)return membraneLoad;
  const read=async path=>{const r=await fetch(new URL(path,import.meta.url));if(!r.ok)throw new Error('MEMBRANE_DATA_UNAVAILABLE');return r.json()};
  membraneLoad=(async()=>{
    const config=(await read('../assets/world-pack.json')).membraneR0;
    const [base,manifest]=await Promise.all([read(config.baseMap),read(config.mapManifest)]);
    membraneScene=createMembraneScene(config,base,manifest);membraneMapSources={base,manifest};return membraneScene;
  })();
  try{return await membraneLoad}finally{membraneLoad=null}
}
function paintMembrane(canvas,s){
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,globalThis.devicePixelRatio||1);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  c.fillStyle='#07121f';c.fillRect(0,0,w,h);
  // Fixed stars make screenshots and navigation replays reproducible.
  for(let i=0;i<64;i++){c.fillStyle=i%3?'#56728f':'#c4dbea';c.fillRect((i*83+19)%w,(i*47+13)%h,1,1)}
  const inner=s.layer==='INNER',cx=w/2,cy=h/2,r=Math.min(w,h)*.44;
  const g=c.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);
  g.addColorStop(0,inner?'#244c68':'#173854');g.addColorStop(.8,'#0b2036');g.addColorStop(1,'#173651');
  c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fill();
  c.strokeStyle=s.direction===1?'#60dcce':'#bea2ff';c.lineWidth=1.5;c.stroke();
  c.lineWidth=1;c.strokeStyle='#618eb777';
  for(const ratio of [.35,.7]){c.beginPath();c.ellipse(cx,cy,r,r*ratio,0,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(cx,cy,r*ratio,r,0,0,Math.PI*2);c.stroke()}
  c.font='bold 12px system-ui';c.textAlign='center';c.fillStyle='#d6e8f5';c.fillText(inner?'XYZ 小宇宙球膜':'KGEN · 外層大 K 球膜',cx,18);
  if(inner){
    const spec=planeSpec(s.plane),a=spec.h.toLowerCase(),b=spec.v.toLowerCase(),d=spec.depth.toLowerCase();
    c.strokeStyle='#90bfd299';c.setLineDash([3,4]);c.beginPath();c.moveTo(cx-r,cy);c.lineTo(cx+r,cy);c.moveTo(cx,cy-r);c.lineTo(cx,cy+r);c.stroke();c.setLineDash([]);
    c.fillStyle='#b8d3e2';c.fillText(`${spec.h}+`,cx+r-10,cy-5);c.fillText(`${spec.v}+`,cx+14,cy-r+20);
    const depth=s.local[d]/s.radius,scale=.76+depth*.12;
    const px=cx+s.local[a]/s.radius*r*scale,py=cy-s.local[b]/s.radius*r*scale;
    c.strokeStyle='#ffdf87';c.beginPath();c.moveTo(cx,cy);c.lineTo(px,py);c.stroke();
    c.fillStyle='#ffdf87';c.beginPath();c.arc(px,py,6+depth*2,0,Math.PI*2);c.fill();
    c.fillStyle='#b8d3e2';c.fillText(`${spec.depth} 深度 ${s.local[d]} · ${s.direction===1?'+K 正向':'−K 鏡向'}`,cx,h-8);
  }
  canvas.setAttribute('aria-label',inner?`${s.plane} 投影；X ${s.local.x} Y ${s.local.y} Z ${s.local.z}；${s.direction===1?'正向':'鏡向'}`:'一個外層 KGEN 大球膜，內含三個可選取的 XYZ 小宇宙');
}

function mountMembraneCandidateTools(host,sources,scene,onSceneChange){
  const panel=document.createElement('section');panel.id='membraneCandidateTools';
  panel.innerHTML=`<style>
  #membraneCandidateTools{min-width:0;max-width:100%;margin-top:10px;overflow-wrap:anywhere}
  #membraneCandidateTools details{margin-top:8px;padding:8px;border:1px solid #35556d;border-radius:12px;min-width:0}
  #membraneCandidateTools summary{min-height:44px;display:flex;align-items:center;gap:8px;cursor:pointer;font-size:14px;font-weight:650}
  #membraneCandidateTools summary::before{content:'＋'}#membraneCandidateTools details[open]>summary::before{content:'−'}
  #membraneCandidateTools label{display:block;font-size:12px;margin:8px 0}
  #membraneCandidateTools input,#membraneCandidateTools select{display:block;min-height:44px;width:100%;min-width:0;max-width:100%;font:inherit;color:#e4f2fa;background:#10243a;border:1px solid #54728a;border-radius:9px;padding:8px}
  #membraneCandidateTools .membraneExamples{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:8px 0}
  #membraneCandidateTools .membraneExamples button{font-size:12px;min-width:0;overflow-wrap:anywhere;padding:6px 4px}
  #membraneCandidateTools .membraneQuote{border-left:3px solid #79dcca;padding:6px 9px;margin:10px 0;font-size:13px}
  #membraneCandidateTools .membraneQuote output{font-weight:700;color:#c1f5e8}
  #membraneCandidateTools .membranePointRows{max-height:300px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;border:1px solid #35556d;border-radius:8px;margin-top:8px}
  #membraneCandidateTools table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px}
  #membraneCandidateTools th,#membraneCandidateTools td{padding:7px 5px;text-align:left;vertical-align:top;border-bottom:1px solid #29445b;overflow-wrap:anywhere;word-break:break-word}
  #membraneCandidateTools th:first-child{width:44%}#membraneCandidateTools th{color:#b7d7e7;background:#10243a}
  #membraneCandidateTools small{display:block;font-size:10px;color:#9db7ca;overflow-wrap:anywhere}
  #membraneCandidateTools :is(input,select,summary):focus-visible{outline:2px solid #ffdf87;outline-offset:2px}
  </style>
  <details id="membraneFarePanel"><summary id="membraneFareSummary">載重與 KSHIP 費用試算</summary>
  <p class="membraneSafety">手動範例 · 候選試算，不扣款</p>
  <label for="membraneOrderLots">下單本體（口；每口 1 KGEN）<input id="membraneOrderLots" type="text" inputmode="decimal" maxlength="512" value="100" autocomplete="off"></label>
  <label for="membraneMarginKgen">實帶保證金（KGEN）<input id="membraneMarginKgen" type="text" inputmode="decimal" maxlength="512" value="10000" autocomplete="off"></label>
  <label for="membraneHealthKaios">實際血量（KAIOS）<input id="membraneHealthKaios" type="text" inputmode="decimal" maxlength="512" value="100000" autocomplete="off"></label>
  <label for="membraneFareFloor">試算目的樓層<select id="membraneFareFloor"><option value="0">0 樓 · 地面</option><option value="1">1 樓</option><option value="2">2 樓</option><option value="3" selected>3 樓</option><option value="4">4 樓 · 門檻待確認</option></select></label>
  <div class="membraneExamples"><button type="button" data-mass-example="300">300 KSHIP 範例</button><button type="button" data-mass-example="1200">1200 KSHIP 範例</button><button type="button" data-mass-example="10200">10200 KSHIP 範例</button></div>
  <div class="membraneQuote" aria-live="polite"><p>總載重：<output id="membraneGrossKgen">—</output> KGEN／公噸</p><p>重量：<output id="membraneGrossKg">—</output> kg</p><p>候選通行費：<output id="membraneFareKship">—</output> KSHIP</p><p id="membraneQuoteStatus" role="status"></p></div>
  <p id="membraneMarginStatus" role="status" aria-live="polite"></p><p id="membraneMarginRequired" class="membraneNote"></p>
  <p class="membraneNote">載重＝口數＋實帶保證金＋實際血量÷1000。每公噸 1 KSHIP；保證金另作樓層資格，不在試算中扣除。此處沒有連接玩家餘額或付款。</p>

  <div class="membraneQuote"><p class="membraneSafety">本地示範搭乘 · 不連接真實錢包</p>
  <label for="membraneDemoFuel">載入示範 KSHIP− 燃料（非真實餘額）<input id="membraneDemoFuel" type="text" inputmode="decimal" maxlength="512" value="20000" autocomplete="off"></label>
  <button type="button" id="membraneLoadDemoFuel" style="width:100%">載入示範燃料並重設搭乘紀錄</button>
  <p>示範燃料餘額：<output id="membraneFuelBalance">0</output> KSHIP−</p><p>已搭乘樓層：<output id="membranePaidFloor">0</output></p>

  <label for="membraneEraTarget">年代目的地（固定 12 個）<select id="membraneEraTarget"><option value="" disabled selected>請選擇年代目的地</option></select></label>
  <p id="membraneEraTargetDescription" class="membraneNote">先選取一個年代目的地；選取本身不扣料或改變目前年代。</p>
  <p class="membraneNote">年代對應等級是遊戲情境設定，不會把玩家強制升等。等級是目的地分類，不表示歷史先後或等距時間；當地時鐘倍率尚未接入。本候選 CT+1～9 組沿相對日尺度；跨朝代節點可按年 K 跨度計，+1 不普遍等於一天。年份錨點與當地時鐘另定；九未來日仍以同一場景 CT 原點為準，未提供未來行情。本 R0 提供同引擎的本地情境導航，沒有三套完整戰役。</p>
  <button type="button" id="membraneTravel" style="width:100%">搭電梯前往</button><button type="button" id="membraneReplayTravel" style="width:100%;margin-top:6px">重播上次示範收據</button>
  <p id="membraneTravelStatus" role="status" aria-live="polite">先選取並進入小球膜，再明確載入示範燃料。</p><p id="membraneTravelReceipt" class="membraneNote"></p>
  <p id="membraneEraStatus" class="membraneNote"></p><p id="membraneReturnAnchor" class="membraneNote"></p>
  <button type="button" id="membraneRealPayment" style="width:100%;min-height:44px">真 KSHIP 付款 · 查看接線狀態</button><p id="membraneRealPaymentStatus" class="membraneNote" role="status">收費對象：聚寶盆引擎（接線核對中）；目前沒有已設定的收費方法與負通道存量。</p>
  <p class="membraneNote">示範搭乘按載重扣一次示範燃料，不扣血、不改年齡或生命歷史；一般重玩與返回外層不補燃料。以上不是鏈上收據。</p></div>
  </details>
  <details id="membraneLayerPanel"><summary id="membraneLayerSummary">各樓層完整宇宙地圖</summary>
  <p class="membraneNote">每層保留完整地圖與點位，只按固定 α 切換顯示尺度。地圖瀏覽與通行資格分開計算。</p>
  <label for="membraneMapLayer">瀏覽地圖樓層<select id="membraneMapLayer"><option value="0">0 樓</option><option value="1">1 樓</option><option value="2">2 樓</option><option value="3">3 樓</option><option value="4">4 樓</option></select></label>
  <p id="membraneEarthProjection" role="status"></p><p id="membraneMapCount"></p>
  <div class="membranePointRows" tabindex="0" aria-label="完整宇宙點位清單"><table><thead><tr><th>點位／α</th><th>本層 K</th><th>原始 K</th></tr></thead><tbody id="membraneMapPoints"></tbody></table></div>
  </details>`;
  host.append(panel);
  const find=id=>panel.querySelector('#'+id),amounts=['membraneOrderLots','membraneMarginKgen','membraneHealthKaios'];
  function renderQuote(){
    const margin=find('membraneMarginKgen').value,floor=Number(find('membraneFareFloor').value);
    try{
      const eligibility=membraneFloorEligibility({carriedMarginKgen:margin,floor});
      panel.dataset.eligibilityStatus=eligibility.status;
      find('membraneMarginStatus').textContent=eligibility.status==='GROUND_NO_ELEVATOR'?'0 樓是地面，不需搭電梯。':eligibility.status==='FLOOR_POLICY_REQUIRED'?`${floor} 樓的保證金門檻待確認。`:eligibility.eligible?`${floor} 樓：保證金門檻已達。`:`${floor} 樓：保證金不足。`;
      find('membraneMarginRequired').textContent=eligibility.requiredMarginKgen===null?'':`需實帶 ${eligibility.requiredMarginKgen} KGEN 保證金；KSHIP 費用另計。`;
    }catch{
      panel.dataset.eligibilityStatus='INVALID_INPUT';find('membraneMarginStatus').textContent='請填寫有效的非負保證金數量。';find('membraneMarginRequired').textContent='';
    }
    try{
      const quote=quoteMembraneTravel({orderLots:find(amounts[0]).value,carriedMarginKgen:margin,healthKaios:find(amounts[2]).value});
      panel.dataset.quoteStatus=quote.status;
      find('membraneGrossKgen').textContent=quote.grossMassKgen;find('membraneGrossKg').textContent=quote.grossMassKg;find('membraneFareKship').textContent=quote.fareKship;
      find('membraneQuoteStatus').textContent=quote.status==='POLICY_REQUIRED'?'金額小於 KSHIP 的最小單位，需先確認計價方式；未四捨五入、未扣款。':floor===0?'以上為載重費率試算；0 樓不搭電梯，未產生搭乘或扣款。':'候選試算完成，未檢查餘額、未扣款。';
    }catch{
      panel.dataset.quoteStatus='INVALID_INPUT';for(const id of ['membraneGrossKgen','membraneGrossKg','membraneFareKship'])find(id).textContent='—';
      find('membraneQuoteStatus').textContent='請填寫三項非負數量；血量請用實際 KAIOS 數量。';
    }
  }
  function renderMap(){
    const map=projectMembraneMapLayer(sources.base,sources.manifest,Number(find('membraneMapLayer').value)),rows=document.createDocumentFragment();
    for(const point of map.points){
      const row=document.createElement('tr');row.dataset.pointId=point.pointId;row.dataset.sourceK=point.sourceK;row.dataset.projectedK=point.displayK;row.dataset.kind=point.kind;
      const name=document.createElement('td');name.append(document.createTextNode(point.name));
      const alpha=document.createElement('small');alpha.textContent=point.kind==='ORIGIN'?'原點 · 不套用樓層公式':`α ${point.alpha}`;name.append(alpha);
      const identity=document.createElement('small');identity.textContent=point.pointId;name.append(identity);
      const display=document.createElement('td');display.textContent=point.displayK;const source=document.createElement('td');source.textContent=point.sourceK;
      row.append(name,display,source);rows.append(row);
    }
    find('membraneMapPoints').replaceChildren(rows);find('membraneMapCount').textContent=`完整 ${map.points.length} 個點位 · 第 ${map.layer} 樓`;
    const earth=map.points.find(point=>point.canonicalK==='280'&&point.phase==='MATTER');
    find('membraneEarthProjection').textContent=earth?`地球：α ${earth.alpha} · 本層 K${earth.displayK} · 原始 K${earth.sourceK}`:'此地圖未找到地球點位。';
    panel.dataset.mapLayer=String(map.layer);panel.dataset.mapPoints=String(map.points.length);
  }
  for(const id of amounts)find(id).addEventListener('input',renderQuote);
  find('membraneFareFloor').addEventListener('change',renderQuote);find('membraneMapLayer').addEventListener('change',renderMap);
  for(const button of panel.querySelectorAll('[data-mass-example]'))button.onclick=()=>{
    find('membraneOrderLots').value='100';find('membraneHealthKaios').value='100000';find('membraneMarginKgen').value=button.dataset.massExample==='300'?'100':button.dataset.massExample==='1200'?'1000':'10000';renderQuote();
  };
  renderQuote();renderMap();

  const catalog=scene.snapshot().gameEras.catalog;
  const eraLabel=id=>catalog.find(era=>era.id===id)?.label??'目前情境（未指定）';
  for(const era of catalog){const option=document.createElement('option');option.value=era.id;option.textContent=`${era.label} · 第 ${era.rank} 等 ${era.rankLabel}`;find('membraneEraTarget').append(option)}
  function renderEraTarget(){
    const era=catalog.find(era=>era.id===find('membraneEraTarget').value);
    find('membraneEraTargetDescription').textContent=era?`目的年代：${era.label}；年代對應等級：第 ${era.rank} 等 ${era.rankLabel}。${era.ctOffsetDays===null?'敘事情境，未指定實際年份。':`相對日：CT+${era.ctOffsetDays}（同一場景原點）；未來市場狀態未知。`}${era.styleLabel?` ${era.styleLabel}。`:''}${era.subtypes?' 本等有十二生肖與 AI 類共十三子類，並非十三級。':''}`:'先選取一個年代目的地；選取本身不扣料或改變目前年代。';
  }
  find('membraneEraTarget').addEventListener('change',renderEraTarget);
  renderEraTarget();
  function renderTravel(){
    const state=scene.snapshot().travel,last=state.receipts.at(-1);
    find('membraneFuelBalance').textContent=state.fuelBalanceKship;find('membranePaidFloor').textContent=String(state.currentFloor);
    panel.dataset.fuelBalance=state.fuelBalanceKship;panel.dataset.paidFloor=String(state.currentFloor);panel.dataset.travelReceipts=String(state.receipts.length);
    find('membraneReplayTravel').disabled=!last;
    const era=catalog.find(era=>era.id===state.currentEra),context=last?.eraContext;
    panel.dataset.currentEra=state.currentEra;panel.dataset.eraRank=era?String(era.rank):'';panel.dataset.ctOffsetDays=era?.ctOffsetDays===null||!era?'':String(era.ctOffsetDays);
    find('membraneEraStatus').textContent=era?`目前年代：${era.label} · 年代對應等級：第 ${era.rank} 等 ${era.rankLabel}。${era.ctOffsetDays===null?'敘事情境；實際年份未指定。':`相對日 CT+${era.ctOffsetDays}；實際日期未指定。`}`:'目前年代：未指定；不會依電腦日期指定川普或其他年代。';
    const anchor=last?.returnAnchor;
    find('membraneReturnAnchor').textContent=anchor?`回程來源錨點：${eraLabel(last.fromEra)} · 第 ${anchor.floor} 樓 · ${anchor.pointId} · α ${anchor.alpha} · XYZ (${anchor.local.x}, ${anchor.local.y}, ${anchor.local.z})。錨點只記錄來源，不授予免費回程。`:'回程來源錨點：完成示範搭乘後記錄；返回外層仍只是檢視操作。';

    find('membraneTravelReceipt').textContent=last?`本地示範收據 ${last.journeyId}：${last.fromFloor} 樓 ${eraLabel(last.fromEra)} → ${last.toFloor} 樓 ${eraLabel(last.toEra)}；扣 ${last.fuelSpentKship} KSHIP−；餘 ${last.fuelRemainingKship}。`:'';
  }
  function travelMessage(result){
    const messages={INVALID_GAME_ERA:'請從固定十二個年代中選擇目的地；沒有扣料或改變年代。',ENTER_WORLD_FIRST:'請先選取並進入小球膜。',ALREADY_AT_FLOOR:'已在這一樓與同一年代，沒有再扣燃料。',INSUFFICIENT_MARGIN:'保證金不足，沒有扣燃料或改樓層。',INSUFFICIENT_SYNTHETIC_FUEL:'示範 KSHIP− 燃料不足，沒有扣料或改樓層。',FLOOR_POLICY_REQUIRED:'此樓層門檻待確認，沒有扣料或改樓層。',GROUND_NO_ELEVATOR:'0 樓是地面，不搭電梯。',FUEL_PRECISION_POLICY_REQUIRED:'燃料數量需先確認最小單位計價，沒有扣料。',INVALID_TRAVEL_INPUT:'請先填妥實際載重資料。',INVALID_SYNTHETIC_FUEL:'請填寫非負的示範燃料數量。',TRAVEL_PENDING:'已有待完成的示範搭乘；可明確重設示範後再試。'};
    find('membraneTravelStatus').textContent=result.ok?(result.replayed?'已重播同一示範收據，沒有重複扣料。':`示範搭乘完成：已扣 ${result.receipt.fuelSpentKship} KSHIP−，到達 ${result.receipt.toFloor} 樓 ${eraLabel(result.receipt.toEra)}。`):(messages[result.reason]||'無法完成示範搭乘，燃料與已搭乘樓層未變。');
    panel.dataset.travelStatus=result.ok?(result.replayed?'REPLAYED':'ARRIVED_SYNTHETIC'):result.reason;
  }
  find('membraneLoadDemoFuel').onclick=()=>{
    const result=scene.dispatch({type:'LOAD_TRAVEL_EXAMPLE',syntheticExample:true,fuelKship:find('membraneDemoFuel').value});
    if(result.ok){find('membraneTravelStatus').textContent='已明確載入示範燃料並重設本次示範搭乘紀錄；沒有真實資產變動。';panel.dataset.travelStatus='EXAMPLE_LOADED';onSceneChange();find('membraneMapLayer').value='0';renderMap()}else travelMessage(result);
    renderTravel();
  };
  find('membraneTravel').onclick=()=>{
    const journeyId='DEMO-JOURNEY-'+(scene.snapshot().travel.receipts.length+1);
    const prepared=scene.dispatch({type:'PREPARE_TRAVEL',journeyId,floor:Number(find('membraneFareFloor').value),toEra:find('membraneEraTarget').value,orderLots:find('membraneOrderLots').value,carriedMarginKgen:find('membraneMarginKgen').value,healthKaios:find('membraneHealthKaios').value});
    const result=prepared.ok?scene.dispatch({type:'TRAVEL',journeyId,arrivalVerified:true}):prepared;
    travelMessage(result);renderTravel();
    if(result.ok){find('membraneMapLayer').value=String(result.state.travel.currentFloor);renderMap();onSceneChange()}
  };
  find('membraneReplayTravel').onclick=()=>{
    const receipt=scene.snapshot().travel.receipts.at(-1);if(!receipt)return;
    const result=scene.dispatch({type:'TRAVEL',journeyId:receipt.journeyId,arrivalVerified:true});travelMessage(result);renderTravel();
  };
  find('membraneRealPayment').onclick=()=>{find('membraneRealPaymentStatus').textContent='真付款尚未接通：聚寶盆引擎的收費合約／方法、KSHIP− 存量與授權額度仍待核對；本次沒有送出交易、approve、transfer 或 burn。';panel.dataset.realPaymentStatus='UNCONFIGURED'};
  renderTravel();

}

export async function openMembraneScene(){
  let dialog=document.querySelector('#kMembraneR0');
  if(dialog){if(!dialog.open)dialog.showModal();return}
  stopWorldNavigation3D();document.dispatchEvent(new CustomEvent('k11520:controls-cancel-input'));
  dialog=document.createElement('dialog');dialog.id='kMembraneR0';dialog.setAttribute('aria-labelledby','membraneTitle');
  dialog.innerHTML=`<style>
  #kMembraneR0{box-sizing:border-box;width:min(560px,calc(100vw - 16px));max-height:calc(100dvh - 16px);margin:auto;padding:14px;border:1px solid #567d96;border-radius:18px;background:#0a1726;color:#e4f2fa;font:14px/1.45 system-ui;overflow:auto;box-shadow:0 20px 90px #000b}
  #kMembraneR0::backdrop{background:#020810e8}#kMembraneR0 *{box-sizing:border-box}#kMembraneR0 button,#kMembraneR0 select{font:inherit;color:inherit;min-height:44px;border:1px solid #4b687e;border-radius:10px;background:#14283b;padding:6px 10px;cursor:pointer}#kMembraneR0 button:focus-visible{outline:2px solid #ffdf87;outline-offset:2px}#kMembraneR0 button:disabled{opacity:.4;cursor:default}#kMembraneR0 button[aria-pressed=true]{border-color:#79ebd0;background:#214d50}#kMembraneR0 h2{font-size:18px;margin:0}#kMembraneR0 p{margin:6px 0}#kMembraneR0 [hidden]{display:none!important}
  #kMembraneR0 .membraneHead{display:flex;align-items:center;justify-content:space-between;gap:8px}#kMembraneR0 .membraneSafety{color:#f6d78e;font-size:11px}#kMembraneR0 .membraneStage{height:270px;position:relative;margin:10px 0;border:1px solid #2f5069;border-radius:14px;overflow:hidden}#kMembraneR0 canvas{width:100%;height:100%;display:block}#kMembraneR0 .membraneWorld{position:absolute;transform:translate(-50%,-50%);width:82px;height:82px;border-radius:50%;font-size:12px;line-height:1.4;background:radial-gradient(circle at 30% 25%,#376378,#122c45 65%,#061321);box-shadow:0 0 20px #51c3c422;padding:4px}#kMembraneR0 .membraneRow{display:flex;gap:6px;margin:7px 0;align-items:center}#kMembraneR0 .membraneRow>*{flex:1;min-width:0}#kMembraneR0 .membraneMoves{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#kMembraneR0 input[type=range]{width:100%;min-height:44px;accent-color:#76dbc8}#kMembraneR0 .membraneStatus{color:#b7d7e7;font-size:12px;min-height:20px}#kMembraneR0 .membraneNote{font-size:11px;color:#9db7ca}#kMembraneR0 .membraneProgress{font-size:11px;color:#7ce1b9}
  #kMembraneR0:has(#membraneInner:not([hidden])) .membraneStage{height:170px}
  </style><header class="membraneHead"><h2 id="membraneTitle">大小 K 球膜宇宙 R0</h2><button id="membraneClose" type="button" aria-label="關閉球膜場景">關閉</button></header>
  <p class="membraneSafety">候選場景 · MAINNET HOLD · 無錢包操作</p><div id="membraneContent"><p role="status">讀取共用宇宙地圖…</p></div>`;
  document.body.append(dialog);
  // Bubble isolation leaves native range/keyboard behavior intact; no global input hook.
  for(const event of ['pointerdown','pointerup','pointermove','click','keydown'])dialog.addEventListener(event,e=>e.stopPropagation());
  const close=()=>{dialog.close();dialog.remove();document.querySelector('#membraneOpen')?.focus()};
  dialog.querySelector('#membraneClose').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.showModal();
  const host=dialog.querySelector('#membraneContent');
  try{
    const scene=await loadMembraneScene();if(!dialog.isConnected)return;
    host.innerHTML=`<p id="membraneLocation"></p><div class="membraneStage"><canvas id="membraneCanvas" role="img"></canvas><div id="membraneWorlds"></div></div>
    <div id="membraneOuter"><p id="membraneSelected">點選一個 XYZ 小球膜</p><button id="membraneEnter" type="button" style="width:100%">進入選取世界</button></div>
    <div id="membraneInner" hidden><p id="membraneCoords"></p><div class="membraneRow" id="membranePlanes"></div><div class="membraneMoves" id="membraneMoves"></div>
    <div class="membraneRow"><button type="button" id="membranePositive">+K 正向</button><button type="button" id="membraneMirror">−K 鏡向</button></div>
    <label for="membraneFloor">尺度檢視 · <span id="membraneFloorValue"></span></label><input id="membraneFloor" type="range" step="1">
    <button type="button" id="membraneReturn" style="width:100%">返回外層大 K 世界</button></div>
    <p class="membraneStatus" id="membraneFeedback" role="status" aria-live="polite">選取 → 進入 → XYZ 移動 → 鏡向 → 電梯 → 返回</p><p class="membraneProgress" id="membraneProgress"></p>
    <details class="membraneNote"><summary>尺度與物理依據</summary><p id="membraneMass"></p><p>XYZ 表示相對小球球心的示意偏移，不是正式球面弧長或地心半徑；±K 為獨立方向。場景電梯保留 α、切換尺度 k；不改移動速度、槓桿或委託。地圖只讀取點位，歷史 Z-KZ 損益欄不採用。球大小與 1 格為示意，非地籍或市場報價。</p><p>KGEN、KAIOS、KUFO、KSHIP 同屬 KGEN 宇宙資源。此處不建立資產、訂單、獎勵或存檔；原遊戲背景模擬仍運行。</p></details><button type="button" id="membraneReset" style="margin-top:6px">重玩視圖（保留搭乘紀錄）</button>`;
    const find=id=>host.querySelector('#'+id),worldButtons=[];
    mountMembraneCandidateTools(host,membraneMapSources,scene,()=>render());
    function act(action){const result=scene.dispatch(action);render();find('membraneFeedback').textContent=result.ok?(scene.snapshot().complete?'R0 路線完成 · 可重玩或關閉返回原遊戲':`${action.type==='RETURN'?'已返回外層':action.type==='MOVE'?'XYZ 位置已更新':action.type==='ELEVATOR'?'尺度樓層已切換':action.type==='DIRECTION'?'方向已切換':'場景已更新'} · 無交易`):result.reason==='MEMBRANE_BOUNDARY'?'已到小球膜邊界，請向內移動':'請先選取並進入小球膜';}
    for(const w of scene.snapshot().worlds){const b=document.createElement('button');b.type='button';b.className='membraneWorld';b.dataset.worldId=w.id;b.style.left=w.layout[0]+'%';b.style.top=w.layout[1]+'%';b.style.borderColor=w.color;b.textContent=w.name+'\nXYZ';b.setAttribute('aria-label','選取 '+w.name+' XYZ 小球膜');b.onclick=()=>act({type:'SELECT',id:w.id});find('membraneWorlds').append(b);worldButtons.push(b)}
    for(const plane of ['XZ','XY','YZ']){const b=document.createElement('button');b.type='button';b.textContent=plane;b.dataset.plane=plane;b.onclick=()=>act({type:'PLANE',value:plane});find('membranePlanes').append(b)}
    for(const sign of [1,-1])for(const axis of ['x','y','z']){const b=document.createElement('button');b.type='button';b.textContent=axis.toUpperCase()+(sign===1?'+':'−');b.dataset.axis=axis;b.dataset.sign=String(sign);b.setAttribute('aria-label','移動 '+b.textContent);b.onclick=()=>act({type:'MOVE',axis,value:sign});find('membraneMoves').append(b)}
    find('membraneEnter').onclick=()=>act({type:'ENTER'});find('membraneReturn').onclick=()=>act({type:'RETURN'});
    find('membranePositive').onclick=()=>act({type:'DIRECTION',value:1});find('membraneMirror').onclick=()=>act({type:'DIRECTION',value:-1});
    find('membraneFloor').oninput=e=>act({type:'ELEVATOR',value:Number(e.target.value)});find('membraneReset').onclick=()=>act({type:'RESET'});
    function render(){
      const s=scene.snapshot(),inner=s.layer==='INNER',selected=s.worlds.find(w=>w.id===s.selectedId);
      find('membraneOuter').hidden=inner;find('membraneInner').hidden=!inner;find('membraneWorlds').hidden=inner;
      find('membraneLocation').textContent=inner?`KGEN › ${selected.name} › XYZ 小球膜`:'KGEN 外層 · 選擇內部世界';
      find('membraneSelected').textContent=selected?`${selected.name} · 地圖座標 K${selected.coord}`:'點選一個 XYZ 小球膜';find('membraneEnter').disabled=!selected;
      find('membraneCoords').textContent=`球心偏移 XYZ (${s.local.x}, ${s.local.y}, ${s.local.z}) · ${s.plane} 投影`;
      find('membraneFloor').min=s.floorBounds.min;find('membraneFloor').max=s.floorBounds.max;find('membraneFloor').value=s.floor??s.floorBounds.min;
      find('membraneFloorValue').textContent=`k=${s.floor??'—'} · α=${s.alpha===null?'—':Number(s.alpha.toPrecision(7))} · ${s.direction===1?'+K':'−K'}`;
      find('membraneMass').textContent=`現行 CURRENT V3.8 §235：1 KGEN＝${s.massRule.kgPerKgen} kg。歷史 PART 1 的 ${s.massRule.legacyKgPerKgen} kg 已標為 ${s.massRule.legacyStatus}，保留原文。`;
      const stage=find('membraneCanvas'),diameter=Math.min(stage.clientWidth,stage.clientHeight)*.88;
      for(const b of worldButtons){
        b.setAttribute('aria-pressed',String(b.dataset.worldId===s.selectedId));
        const w=s.worlds.find(w=>w.id===b.dataset.worldId);
        b.style.left=`${stage.clientWidth/2+(w.layout[0]-50)/100*diameter}px`;
        b.style.top=`${stage.clientHeight/2+(w.layout[1]-50)/100*diameter}px`;
      }
      for(const b of find('membranePlanes').children)b.setAttribute('aria-pressed',String(b.dataset.plane===s.plane));
      find('membranePositive').setAttribute('aria-pressed',String(s.direction===1));find('membraneMirror').setAttribute('aria-pressed',String(s.direction===-1));
      find('membraneProgress').textContent=s.complete?'✓ R0 路線完成':`探索進度 ${Object.values(s.progress).filter(Boolean).length}/5 · 進入／移動／鏡向／電梯／返回`;
      dialog.dataset.layer=s.layer;dialog.dataset.complete=String(s.complete);paintMembrane(find('membraneCanvas'),s);
    }
    globalThis.__K11520_MEMBRANE_R0__=Object.freeze({snapshot:scene.snapshot});
    const observer=new ResizeObserver(()=>{if(dialog.isConnected)render()});observer.observe(dialog);dialog.addEventListener('close',()=>observer.disconnect(),{once:true});render();
  }catch{
    if(!dialog.isConnected)return;host.innerHTML='<p role="alert">場景資料無法載入或不一致，未建立預設宇宙。</p><button type="button" id="membraneRetry">重試載入</button>';
    host.querySelector('#membraneRetry').onclick=()=>{close();openMembraneScene()};
  }
}
// Navigation is the default again; the separate K button retains canonical market details.
let miniView='XYZ';

const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
export function planeSpec(mode='XZ'){return MODE_SPECS[mode]||MODE_SPECS.XZ}
export function projectPlanePoint(point={},center={},mode='XZ',{width=1,height=1,range=RANGE}={}){
  const s=planeSpec(mode),r=Math.max(Number.EPSILON,Math.abs(finite(range,RANGE)));
  const h=s.h.toLowerCase(),v=s.v.toLowerCase(),d=s.depth.toLowerCase();
  return {
    px:width/2+((finite(point[h])-finite(center[h]))/r)*(width/2),
    py:height/2-((finite(point[v])-finite(center[v]))/r)*(height/2),
    depth:finite(point[d])-finite(center[d]),
    h:s.h,v:s.v,depthAxis:s.depth,normal:s.normal,
  };
}

function mode(){return globalThis.__K11520_3D_CONTROL__?.mode||globalThis.__K11520_WORLD_COORDS__?.mode||'XZ'}
function coords(){return globalThis.__K11520_WORLD_COORDS__?.physical||{x:0,y:0,z:0}}
function zoom(){return 1.3}
// Compatibility export now reads normalized simulation coordinates, never UI prices.
export function liveMarketOrigin(){const k=globalThis.__K11520_KSPACE_API__?.snapshot?.()?.playerK;return{x:k?.KX??0,y:k?.KY??0,z:k?.KZ??0}}
function cleanLegacyMiniChrome(base){
  const wrap=base?.closest?.('.minimapWrap');if(!wrap)return;
  for(const n of [...wrap.children]){
    if(n===base||n.classList?.contains('k11520PlaneMapOverlay')||n.id==='kspaceMapViews')continue;
    n.style.setProperty('display','none','important');
    n.setAttribute('aria-hidden','true');
  }
  wrap.dataset.k11520PlaneMapChrome='clean';
}
function ensureOverlay(base){
  if(!base)return null;cleanLegacyMiniChrome(base);
  let c=overlays.get(base);
  if(c&&document.body.contains(c))return c;
  const parent=base.parentElement;if(!parent)return null;
  const ps=getComputedStyle(parent);if(ps.position==='static')parent.style.position='relative';
  c=document.createElement('canvas');c.className='k11520PlaneMapOverlay';c.width=base.width;c.height=base.height;
  Object.assign(c.style,{position:'absolute',pointerEvents:'none',zIndex:'4',borderRadius:'8px'});
  parent.appendChild(c);overlays.set(base,c);cleanLegacyMiniChrome(base);return c;
}
function placeOverlay(base,canvas){
  canvas.style.left=`${base.offsetLeft}px`;canvas.style.top=`${base.offsetTop}px`;
  canvas.style.width=`${base.clientWidth}px`;canvas.style.height=`${base.clientHeight}px`;
}
function depthLabel(n){const x=finite(n);return `${x>=0?'+':'−'}${formatGameDistanceK(Math.abs(x))}`}
function drawGrid(ctx,w,h){ctx.strokeStyle='#204355';ctx.lineWidth=1;for(let i=0;i<=8;i++){const x=i*w/8,y=i*h/8;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}}
export function kSpaceMapModel(snapshot,plane='XZ'){
  const spec=planeSpec(plane),axes=['KX','KY','KZ'];
  const valid=p=>p&&axes.every(a=>Number.isFinite(p[a]));
  if(!valid(snapshot?.playerK))return null;
  const player={...snapshot.playerK},monster=snapshot.target&&valid(snapshot.monsterK)?{...snapshot.monsterK}:null;
  const delta=monster?Object.fromEntries(axes.map(a=>[a,monster[a]-player[a]])):null;
  const sign=snapshot.selection?.sign===1?1:snapshot.selection?.sign===-1?-1:0;
  const local=snapshot.playerLocal&&['x','y','z'].every(a=>Number.isFinite(snapshot.playerLocal[a]))?{...snapshot.playerLocal}:null;
  const localDistance=snapshot.target&&Number.isFinite(snapshot.distance)&&snapshot.distance>=0?snapshot.distance:null;
  return {plane,h:'K'+spec.h,v:'K'+spec.v,normal:spec.normal,player,monster,delta,
    distance:delta?Math.hypot(...axes.map(a=>delta[a])):null,
    phase:spec.normal+(sign>0?'+':sign<0?'−':'0'),neutral:sign===0,
    targetId:monster?snapshot.target.id:null,local,localK:local?localPositionToK(local):null,
    localDistance,localDistanceK:localDistance===null?null:gameUnitsToK(localDistance),
    marketPhysicalTransform:'NOT_CONFIGURED',market:snapshot.market||{status:'WAIT',markets:[]},
    range:delta?Math.max(1,...axes.map(a=>Math.abs(delta[a])))*1.5:1.5};
}
export function projectKSpaceMap(model,width,height){
  const cx=width*.4,cy=height*.55,sx=width*.24/model.range,sy=height*.24/model.range;
  const point=k=>({x:cx+(k[model.h]-model.player[model.h])*sx,y:cy-(k[model.v]-model.player[model.v])*sy});
  return {player:point(model.player),monster:model.monster?point(model.monster):null,
    depthPlayer:cy,depthMonster:model.delta?cy-model.delta[model.normal]*sy:null,depthX:width-13};
}
function arrow(ctx,a,b){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<1)return;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();const ux=dx/len,uy=dy/len;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-ux*5+uy*3,b.y-uy*5-ux*3);ctx.lineTo(b.x-ux*5-uy*3,b.y-uy*5+ux*3);ctx.closePath();ctx.fill()}
function kMarker(ctx,p,monster){if(!p)return;ctx.fillStyle=monster?'#ffca69':'#60edff';ctx.strokeStyle='#06131c';ctx.lineWidth=1.5;ctx.beginPath();if(monster){ctx.moveTo(p.x,p.y-5);ctx.lineTo(p.x+5,p.y);ctx.lineTo(p.x,p.y+5);ctx.lineTo(p.x-5,p.y);ctx.closePath()}else ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();ctx.stroke()}
function paintKMap(canvas,model){
  const w=canvas.clientWidth||300,h=canvas.clientHeight||180,ratio=Math.min(3,globalThis.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#06131c';ctx.fillRect(0,0,w,h);
  ctx.font='bold 10px system-ui';ctx.textBaseline='top';ctx.fillStyle='#d5eaf7';
  if(!model){ctx.fillText('K-SPACE · 等待',4,4);canvas.setAttribute('aria-label','K-space unavailable');return}
  const p=projectKSpaceMap(model,w,h),large=w>180;
  ctx.fillStyle=model.neutral?'#c4cbd5':'#ffd27c';if(!large)ctx.fillText(`${model.phase} ${model.neutral?'中性':'相位'}`,4,2);
  ctx.strokeStyle='#537082';ctx.lineWidth=1;
  arrow(ctx,{x:8,y:p.player.y},{x:w*.71,y:p.player.y});arrow(ctx,{x:p.player.x,y:h-18},{x:p.player.x,y:21});
  ctx.fillStyle='#b8d5e9';ctx.fillText(model.h,w*.54,h-24);ctx.fillText(model.v,4,18);ctx.fillText(model.normal,w-25,large?15:2);
  ctx.setLineDash([2,2]);ctx.beginPath();ctx.moveTo(p.depthX,28);ctx.lineTo(p.depthX,h-18);ctx.stroke();ctx.setLineDash([]);
  if(p.monster){ctx.strokeStyle='#ffca69';ctx.fillStyle='#ffca69';arrow(ctx,p.player,p.monster);arrow(ctx,{x:p.depthX,y:p.depthPlayer},{x:p.depthX,y:p.depthMonster});kMarker(ctx,p.monster,true);kMarker(ctx,{x:p.depthX,y:p.depthMonster},true)}
  // Concentric circle/diamond truthfully show coincident planar points; the depth rail separates them.
  kMarker(ctx,p.player,false);kMarker(ctx,{x:p.depthX,y:p.depthPlayer},false);
  ctx.fillStyle='#60edff';ctx.fillText('P',p.player.x-12,p.player.y+2);
  if(p.monster){ctx.fillStyle='#ffca69';ctx.fillText('M',p.monster.x+6,p.monster.y-12)}
  ctx.fillStyle='#cde8ef';ctx.fillText(model.distance===null?'無市場目標':`相對差 ${model.distance.toFixed(1)} pp（非正典座標）`,4,h-12);
  if(large){ctx.fillStyle='#60edff';ctx.fillText('● PLAYER',8,3);ctx.fillStyle='#ffca69';ctx.fillText('◆ MONSTER',100,3);ctx.fillStyle='#e6dbbb';ctx.fillText(`${model.phase} · ${model.neutral?'NO ATTACK PHASE':'ACTIVE'}`,w-170,3);ctx.fillStyle='#adc4d5';ctx.fillText('normal / depth',w-93,h-12)}
  canvas.setAttribute('aria-label',`Market normalized K-space ${model.plane}: ${model.h} horizontal, ${model.v} vertical, ${model.normal} depth; ${model.phase}; ${model.targetId||'no target'}; normalized delta ${model.distance??'unavailable'}; not physical K distance`);
}
// All markets share alpha [1,10); rows only separate labels, never create P0 maps.
const marketAxes=['KX','KY','KZ'];

function mapQuoteRows(market){
  return marketAxes.map(axis=>{
    const row=market.markets.find(m=>m.axis===axis);
    const symbol=KSPACE_REFERENCE[axis].market.replace('USDT','');
    const status=row?.status||'WAIT';
    const time=Number.isFinite(row?.observedAt)?new Date(row.observedAt).toISOString().slice(0,19).replace('T',' ')+' UTC':'—';
    return {axis,symbol,status,time,row};
  });
}

export function projectMarketKMap(model,width,height){
  const alphaX=alpha=>10+(alpha-1)/9*(width-20);
  return {gateX:alphaX(PRIME_GATE_ALPHA),points:model.market.markets.map(m=>{
    const universe=m.universe||signedUniverseAddress(m.price);
    return {axis:m.axis,universe,x:universe.kind==='ORIGIN'?null:alphaX(universe.alpha),y:34+marketAxes.indexOf(m.axis)*(height-43)/3};
  })};
}
function paintMarketOverview(canvas,model){
  const w=canvas.clientWidth||300,h=canvas.clientHeight||200,ratio=Math.min(3,devicePixelRatio||1);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#06131c';ctx.fillRect(0,0,w,h);ctx.textBaseline='top';
  if(!model){ctx.fillStyle='#ccdce8';ctx.font='10px system-ui';ctx.fillText('K 市場 · WAIT',4,4);canvas.setAttribute('aria-label','K 市場 WAIT · 尚無有效行情');return}
  const small=w<180,colors=['#ffbf4d','#4cecaa','#50aaff'],left=10,right=w-10;
  const alphaX=a=>left+(a-1)/9*(right-left),projection=projectMarketKMap(model,w,h),gateX=projection.gateX;
  ctx.font=`bold ${small?8:11}px system-ui`;ctx.strokeStyle='#294d62';ctx.lineWidth=1;
  const quotes=mapQuoteRows(model.market);
  ctx.fillStyle='#ecf4ff';ctx.fillText('α 共用圖',3,2);
  for(let a=1;a<=10;a++){const x=alphaX(a);ctx.beginPath();ctx.moveTo(x,18);ctx.lineTo(x,h-16);ctx.stroke()}
  ctx.strokeStyle='#f5d58d';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(gateX,18);ctx.lineTo(gateX,h-16);ctx.stroke();ctx.setLineDash([]);
  quotes.forEach(({axis,symbol,status,time},i)=>{
    const point=projection.points.find(p=>p.axis===axis);
    const y=22+i*(h-43)/3;
    ctx.fillStyle=colors[i];
    const clock=small||time==='—'?'':' · '+time.slice(11);
    const address=point?.universe;
    const scale=address?' · '+(address.kind==='ORIGIN'?'K0':`k${address.k} θ${address.theta===0?'0':'π'}`):'';
    ctx.fillText(`${symbol} ${status}${scale}${clock}`,3,y);
    if(point&&point.x!==null){
      ctx.beginPath();ctx.arc(point.x,point.y,small?3:4,0,Math.PI*2);
      if(status==='LIVE')ctx.fill();
      else{ctx.strokeStyle=colors[i];ctx.stroke()}
    }
  });
  ctx.fillStyle='#e6dbbb';ctx.fillText('1',left-2,h-12);ctx.fillText('10',right-10,h-12);
  ctx.fillText(small?'Gate 5.11111':'Prime Gate α 5.11111',Math.max(18,gateX-(small?25:55)),h-12);
  const descriptions=quotes.map(({axis,symbol,status,time,row})=>{
    const address=row?formatUniverseAddress(row.universe||signedUniverseAddress(row.price)):'—';
    return `${axis}/${symbol} · ${status} · 最後更新 ${time} · ${address}`;
  });
  canvas.setAttribute('aria-label',`共用 α 地圖 [1,10); Gate α ${PRIME_GATE_ALPHA}; ${descriptions.join('; ')}; k 樓層與 θ 相位分開，不代表玩家 XYZ`);
}
const kNumber=formatKCoordinate;
export function kSpaceMapDetails(model){
  if(!model)return 'K-space snapshot unavailable';
  const localTuple=model.local?['x','y','z'].map(a=>`${a.toUpperCase()} ${formatGameDistanceK(model.local[a],{detail:true})}`).join(' / '):'—';
  const lines=[`LOCAL DIST: ${model.localDistance===null?'—':formatGameDistanceK(model.localDistance,{detail:true})}`,`LOCAL XYZ K: ${localTuple}`,`PLANE: ${model.plane} · NORMAL: ${model.normal}`,`COMBAT: ${model.phase}${model.neutral?' / NEUTRAL / NO ATTACK PHASE':''}（不是 θ）`,`TARGET: ${model.targetId||'NONE'}`];
  const markets=mapQuoteRows(model.market).map(({axis,symbol,status,time,row})=>{
    const price=row?`$${row.price.toFixed(2)} USDT`:'—';
    const quote=status==='STALE'?'上次有效價 '+price:price;
    const address=row?'\n'+formatUniverseAddress(row.universe||signedUniverseAddress(row.price)):'';
    return `${axis}/${symbol} · ${status} · ${quote}\n最後更新 ${time}${address}`;
  });
  return ['WORLD 11520 花果山 · k=4 / α=1.152 / θ=0（地點地址）',...markets,...lines,'市場 → 物理距離轉換：未設定（不得換算）'].join('\n');
}
function updateKDetails(model){
  const canvas=document.querySelector('#kspaceDetailMap');if(!canvas||!document.querySelector('#sheet.open'))return;
  paintKMap(canvas,model);const body=document.querySelector('#kspaceMapValues');if(!body)return;
  paintMarketOverview(document.querySelector('#kspaceMarketMap'),model);
  body.textContent=kSpaceMapDetails(model);
  const advanced=document.querySelector('#kspaceRelativeValues');
  if(!model){if(advanced)advanced.textContent='等待原遊戲市場快照；球膜 R0 仍可使用。';return}
  if(advanced)advanced.textContent=[
    '相對基準百分比 Ni(P)=100×(P/P0−1)，非正典 K 座標；pp = 百分點。',
    ...model.market.markets.map(m=>`${m.symbol}: P0=${m.anchor} USDT · 相對基準 ${kNumber(m.k)}%`),
    `模擬 Player → Monster 相對差: ${model.distance===null?'—':model.distance.toFixed(2)} pp`,
    'k=floor(log10(|x|)); α=|x|/10^k; θ=0/π；x=0 → K0 / ORIGIN。',
    '行情 x=USDT 報價，不是 USD 指數、不作 settlement Oracle；Gate 僅標示位置，不提供通行權限。'
  ].join('\n');
}
function showKDetails(){
  document.querySelector('#sheetTitle').textContent='宇宙地址 · 共用 α 地圖';
  document.querySelector('#sheetBody').innerHTML='<style>#sheet:has(#kspaceMapValues){display:flex;flex-direction:column;overflow:hidden}#sheet:has(#kspaceMapValues) .sheetHead{flex-shrink:0;z-index:6;background:#101923}#sheet:has(#kspaceMapValues) #sheetBody{min-height:0;flex:1;overflow:auto}#sheet:has(#kspaceMapValues) .close{min-width:44px;min-height:44px}</style><p style="margin:0 0 8px">k：尺度樓層 · α：共用位置 · θ：正負相位<br>三市場共用 α [1,10)；價格樓層不等於土地樓層。</p><canvas id="kspaceMarketMap" style="display:block;width:100%;height:180px;border-radius:8px" role="img"></canvas><pre id="kspaceMapValues" style="font:12px/1.55 system-ui;white-space:pre-wrap;overflow-wrap:anywhere"></pre><details><summary style="min-height:44px;cursor:pointer">進階資訊：公式 / 相對基準 / 模擬向量 ▾</summary><pre id="kspaceRelativeValues" style="font:12px/1.55 system-ui;white-space:pre-wrap;overflow-wrap:anywhere"></pre><canvas id="kspaceDetailMap" style="display:block;width:100%;height:180px;border-radius:8px" role="img"></canvas></details><p class="muted">KX=BTC、KY=ETH、KZ=BNB 為市場綁定；市場地址不與玩家 XYZ 相加。XYZ 的正負是局部方向，不代表負價格或鏡相宇宙。戰鬥 ±C 也不是宇宙 θ。LOCAL 1 遊戲單位 = 1 公尺，依既有尺度顯示 K 距離。</p><button id="kspaceShowLocal" class="btn" style="min-height:44px">切換 LOCAL XYZ 導航圖</button>';
  document.querySelector('#sheet').classList.add('open');
  document.querySelector('#sheetBody').scrollTop=0;
  document.querySelector('#kspaceShowLocal').onclick=()=>{miniView='XYZ';document.querySelector('#sheet').classList.remove('open')};
  const sphereButton=document.createElement('button');sphereButton.id='membraneOpen';sphereButton.type='button';sphereButton.className='btn';sphereButton.style.cssText='min-height:44px;width:100%;margin:0 0 8px';sphereButton.textContent='大小 K 球膜宇宙 R0 · 進入探索';sphereButton.onclick=openMembraneScene;document.querySelector('#sheetBody').prepend(sphereButton);
}
function ensureMapViews(base){
  const wrap=base.closest('.minimapWrap');if(!wrap)return;
  let views=document.querySelector('#kspaceMapViews');
  if(!views){views=document.createElement('div');views.id='kspaceMapViews';Object.assign(views.style,{position:'absolute',left:'5px',right:'5px',bottom:'3px',height:'44px',display:'flex',zIndex:'5'});
    for(const view of ['K','XYZ']){const b=document.createElement('button');b.type='button';b.id='kspaceView'+view;b.dataset.mapView=view;b.textContent=view==='K'?'K圖 ↗':'XYZ';b.setAttribute('aria-label',view==='K'?'K-space 地圖 / 展開':'LOCAL XYZ 導航圖');Object.assign(b.style,{width:'50%',minHeight:'44px',padding:'0',font:'bold 11px system-ui',background:'#102332',color:'#d4f1ff',border:'1px solid #3a5568',borderRadius:'6px'});b.onclick=()=>{miniView=view;if(view==='K')showKDetails()};views.append(b)}wrap.append(views);
    for(const event of ['pointerdown','pointermove','pointerup'])base.addEventListener(event,e=>{if(miniView!=='K')return;e.preventDefault();e.stopImmediatePropagation();if(event==='pointerup')showKDetails()},true);
    base.tabIndex=0;base.addEventListener('keydown',e=>{if(miniView==='K'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showKDetails()}});
  }
  base.style.setProperty('height',`${Math.max(54,wrap.clientHeight-54)}px`,'important');
  for(const b of views.children){const selected=b.id==='kspaceView'+miniView;b.setAttribute('aria-pressed',String(selected));b.style.color=selected?'#ffdb90':'#d4f1ff'}
  base.dataset.coordinateSpace=miniView;base.setAttribute('aria-label',miniView==='K'?'K-space 玩家與怪物座標；點擊展開':'LOCAL XYZ waypoint 導航');
}
function drawOverlay(base){
  cleanLegacyMiniChrome(base);
  if(base.id==='minimap')ensureMapViews(base);
  const canvas=ensureOverlay(base);if(!canvas)return;placeOverlay(base,canvas);
  const snapshot=globalThis.__K11520_KSPACE_API__?.snapshot?.(),model=kSpaceMapModel(snapshot,mode());
  const m=mode(),spec=planeSpec(m),localCenter=coords(),origin=liveMarketOrigin(),center={...localCenter},range=RANGE/zoom();
  globalThis.__K11520_PLANE_MAP__={organ:'XYZ Plane Map',mode:m,hAxis:spec.h,vAxis:spec.v,depthAxis:spec.depth,normalAxis:spec.normal,marketOrigin:{...origin},localCenter:{...localCenter},center:{...center},originSemantics:'LOCAL_METERS_SEPARATE_FROM_MARKET_NORMALIZATION',dynamicPlane:true,threeDimensionalWorld:true,legacyMiniChromeHidden:true,planeWaypointNavigation:true};
  updateKDetails(model);
  if(base.id==='minimap')globalThis.__K11520_KSPACE_MAP__={...model,view:miniView,source:'COMBAT_SNAPSHOT',coordinateSpace:'NORMALIZED_K',localNavigationPreserved:true};
  if(base.id==='minimap'&&miniView==='K'){paintMarketOverview(canvas,model);return}
  if(canvas.width!==base.width)canvas.width=base.width;if(canvas.height!==base.height)canvas.height=base.height;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  if(m!=='XZ'){ctx.fillStyle='#05121b';ctx.fillRect(0,0,w,h);drawGrid(ctx,w,h)}
  else{ctx.fillStyle='rgba(5,18,27,.78)';ctx.fillRect(0,0,w,42)}
  ctx.font='700 10px system-ui';ctx.textBaseline='top';ctx.fillStyle='#9eeeff';ctx.fillText(`${m} 切面 · ⟂ ${spec.normal}`,6,4);
  ctx.font='700 10px system-ui';ctx.fillStyle='#f1ca73';ctx.fillText('LOCAL XYZ · 自主移動',6,17);
  ctx.fillStyle='#d6ecf6';ctx.fillText(`${spec.depth} ${depthLabel(localCenter[spec.depth.toLowerCase()])}`,6,29);
  if(m!=='XZ'){
    for(const o of WORLD_OBJECTS){
      const p=projectPlanePoint(o,center,m,{width:w,height:h,range});
      if(p.px<0||p.px>w||p.py<0||p.py>h)continue;
      const alpha=Math.max(.25,1-Math.min(1,Math.abs(p.depth)/range)*.7);
      ctx.globalAlpha=alpha;ctx.fillStyle=o.kind==='ATM'?'#9fdff0':'#b68a55';
      ctx.fillRect(p.px-4,p.py-4,8,8);ctx.globalAlpha=1;
      ctx.fillStyle=p.depth>=0?'#73e7a7':'#ff9d8b';ctx.font='700 7px system-ui';ctx.fillText(`${spec.depth}${depthLabel(p.depth)}`,p.px+5,p.py-5);
    }
    const ctl=globalThis.__K11520_3D_CONTROL__,v=ctl?.vector||{x:0,y:0,z:0},hAxis=spec.h.toLowerCase(),vAxis=spec.v.toLowerCase();
    ctx.fillStyle='#65e798';ctx.beginPath();ctx.arc(w/2,h/2,5,0,Math.PI*2);ctx.fill();
    const vx=finite(v[hAxis]),vy=finite(v[vAxis]);if(Math.abs(vx)+Math.abs(vy)>.03){ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(w/2+vx*16,h/2-vy*16);ctx.stroke()}
    ctx.fillStyle='#9ca8b3';ctx.font='600 7px system-ui';ctx.fillText('點圖設定此切面 XYZ waypoint',6,h-12);
  }
}
function tick(){const bases=[document.querySelector('#minimap'),document.querySelector('#fullMap')].filter(Boolean);for(const b of bases)drawOverlay(b);requestAnimationFrame(tick)}
let planeMapInstalled=false;
export function install11520PlaneMap(){if(!planeMapInstalled){planeMapInstalled=true;install11520XyzMapNavigation();requestAnimationFrame(tick);if(new URLSearchParams(location.search).get('scene')==='membrane-r0')openMembraneScene()}return globalThis.__K11520_PLANE_MAP__||{organ:'XYZ Plane Map',dynamicPlane:true,planeWaypointNavigation:true}}
