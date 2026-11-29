import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {SHARED_GAME_VERSION} from '../../../../assets/kaios-world-registry.mjs';
import {chromium} from 'playwright';

const ARTIFACT_DIR='artifacts/11520-visual-qa';
const BASE_URL=process.env.K11520_BASE_URL||'http://127.0.0.1:4173';
await fs.mkdir(ARTIFACT_DIR,{recursive:true});

const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
if(process.env.K11520_LOCAL_QA_ASSETS==='1'){
  await page.route('https://cdn.jsdelivr.net/npm/three@0.180.0/**',async route=>{
    const prefix='https://cdn.jsdelivr.net/npm/three@0.180.0/',relative=route.request().url().slice(prefix.length);
    try{
      let body=await fs.readFile(`node_modules/three/${relative}`,'utf8');
      body=body.replaceAll("from 'three'",`from '${prefix}build/three.module.js'`).replaceAll('from "three"',`from "${prefix}build/three.module.js"`);
      await route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body});
    }catch{await route.abort()}
  });
  await page.route('https://data-api.binance.vision/**',route=>{
    const u=new URL(route.request().url()),prices={BTCUSDT:65000,ETHUSDT:3500,BNBUSDT:600};
    const payload=u.pathname.endsWith('/aggTrades')
      ? [{p:String(prices[u.searchParams.get('symbol')]),T:Date.now(),a:Date.now()}]
      : Object.entries(prices).map(([symbol,price])=>({symbol,price:String(price)}));
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)});
  });
  await page.route('https://raw.githubusercontent.com/**',route=>route.abort());
}
await page.addInitScript(()=>{
  // This existing fixed-control/market regression opts into its full HUD.
  localStorage.setItem('k11520.ui.settings',JSON.stringify({profile:'FULL'}));
  localStorage.setItem('k11520.player-session.v1',JSON.stringify({version:1,world:'K11520',xyz:{x:4,y:2,z:-3},intentXYZ:{x:4,y:2,z:-3},savedAt:new Date().toISOString()}));
  localStorage.setItem('klineodyssey.public-wallet-identity.v1',JSON.stringify({version:1,address:'0x1234567890123456789012345678901234567890',chainId:56,sourceWorld:'K12345',updatedAt:new Date().toISOString()}));
});
let deployedGameRelease='a'.repeat(64);
let publishedVersion=SHARED_GAME_VERSION;
await page.route('**/KGEN-KAIOS/dashboard/build-info.json',route=>route.fulfill({json:{game_release_id:deployedGameRelease,game_version:publishedVersion}}));
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto(`${BASE_URL}/K%E7%B7%9A%E8%A5%BF%E9%81%8A%E8%A8%98/temples/11520/game-5d.html?source=pwa`,{waitUntil:'domcontentloaded',timeout:30000});
await page.waitForTimeout(1500);
assert.deepEqual(errors,[],'boot page errors: '+errors.join('\n'));
if(await page.locator('#intro11520').count()){
  const enter=page.locator('#enter11520');
  if(await enter.count()&&await enter.isVisible().catch(()=>false))await enter.click({timeout:1500}).catch(()=>{});
  await page.locator('#intro11520').waitFor({state:'hidden',timeout:2500}).catch(()=>{});
  assert.equal(await page.locator('#intro11520').isVisible().catch(()=>false),false,'intro must dismiss by tap or automatic fail-open');
  await page.waitForTimeout(250)
}

const assertNoticeClear=async notice=>{
 const bounds=await notice.boundingBox();
 assert.ok(bounds && bounds.x>=0 && bounds.y>=0 &&
  bounds.x+bounds.width<=390 && bounds.y+bounds.height<=844,'PWA notice must stay inside the mobile viewport');
 for(const selector of ['.minimapWrap','#yControl','#attack','#orderFire']){
  const control=await page.locator(selector).boundingBox();
  if(!control)continue;
  const disjoint=bounds.x+bounds.width<=control.x||control.x+control.width<=bounds.x||
   bounds.y+bounds.height<=control.y||control.y+control.height<=bounds.y;
  assert.ok(disjoint,`PWA notice overlaps ${selector}`);
 }
};
const installOffer=page.locator('#k11520InstallOffer');
assert.equal(await installOffer.isVisible(),false,'hide installation before browser eligibility');
const nativePromptDeferred=await page.evaluate(()=>{
 const event=new Event('beforeinstallprompt',{cancelable:true});
 event.prompt=async()=>{
  window.__k11520InstallCalls=(window.__k11520InstallCalls||0)+1;
  window.__k11520InstallActivated=navigator.userActivation.isActive;
  return {outcome:'dismissed'};
 };
 return !window.dispatchEvent(event);
});
assert.equal(nativePromptDeferred,true,'the game defers the fixture prompt until a tap');
const installGame=page.getByRole('button',{name:'安裝遊戲'});
await installGame.waitFor({state:'visible',timeout:2000});
const installBox=await installGame.boundingBox();
assert.ok(installBox && installBox.height>=44 && installBox.x>=0 && installBox.y+installBox.height<=844,'install button remains on screen and touch-sized');
await assertNoticeClear(installOffer);
await page.screenshot({path:ARTIFACT_DIR+'/11520-mobile-install-offer.png'});
await installGame.tap({timeout:2000});
await installOffer.waitFor({state:'hidden',timeout:2000});
assert.deepEqual(await page.evaluate(()=>[window.__k11520InstallCalls,window.__k11520InstallActivated]),[1,true]);
const updateNotice=page.locator('#k11520UpdateNotice');
assert.equal(await updateNotice.isVisible(),false,'first release read establishes the baseline');
deployedGameRelease='b'.repeat(64);
publishedVersion='V99.0.0';
await page.evaluate(()=>window.dispatchEvent(new Event('online')));
await updateNotice.waitFor({state:'visible',timeout:2500});
await assertNoticeClear(updateNotice);
await page.screenshot({path:ARTIFACT_DIR+'/11520-mobile-update-notice.png'});
await updateNotice.getByRole('button',{name:'知道了'}).tap({timeout:2000});
await updateNotice.waitFor({state:'hidden',timeout:2000});
assert.equal(await page.evaluate(()=>window.__k11520InstallCalls),1,'update acknowledgement keeps the current game document');
assert.equal(await page.locator('#k11520BuildStamp').textContent(),SHARED_GAME_VERSION,'the running installed entry keeps its loaded version');

const assertVisible=async selector=>{const loc=page.locator(selector);const d=await loc.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return{display:s.display,visibility:s.visibility,pointer:s.pointerEvents,w:r.width,h:r.height,x:r.x,y:r.y,right:r.right,bottom:r.bottom,text:(el.textContent||'').trim()}});assert.ok(d.w>0&&d.h>0&&d.display!=='none'&&d.visibility!=='hidden',`${selector} not visible: ${JSON.stringify(d)}`);return d};
const xyz=async()=>{assert.match(await page.locator('#xyz').textContent(),/LOCAL X .*K.*Y .*K.*Z .*K/);return page.evaluate(()=>({...globalThis.__K11520_WORLD_COORDS__.physical}))};
const dragReal=async(selector,toX,toY,hold=260)=>{const b=await page.locator(selector).boundingBox();assert.ok(b,selector+' missing box');const sx=b.x+b.width*.5,sy=b.y+b.height*.5,tx=b.x+b.width*toX,ty=b.y+b.height*toY;await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(tx,ty,{steps:5});await page.waitForTimeout(hold);await page.mouse.up()};
const dragVertical=async(selector,toY,pointerId)=>{const b=await page.locator(selector).boundingBox();assert.ok(b,selector+' missing box');const p=(y,buttons=1)=>({pointerId,pointerType:'touch',clientX:b.x+b.width*.5,clientY:b.y+b.height*y,buttons});await page.dispatchEvent(selector,'pointerdown',p(.5));await page.dispatchEvent(selector,'pointermove',p(toY));await page.waitForTimeout(80);await page.dispatchEvent(selector,'pointerup',p(toY,0))};
let railPointerId=1800;const pressRail=async(sign,baseline)=>{
  const b=await page.locator('#yControl').boundingBox();assert.ok(b,'#yControl missing box');
  const clientX=b.x+b.width*.5,clientY=b.y+b.height*.5,targetY=sign>0?b.y+b.height*.14:b.y+b.height*.86;
  for(let attempt=1;attempt<=3;attempt++){
    const pointerId=railPointerId++;
    await page.dispatchEvent('#yControl','pointerdown',{pointerId,pointerType:'touch',clientX,clientY,buttons:1});
    try{
      for(let pulse=0;pulse<3;pulse++){await page.dispatchEvent('#yControl','pointermove',{pointerId,pointerType:'touch',clientX,clientY:targetY,buttons:1});await page.waitForTimeout(80)}
      await page.waitForFunction(({sign,baseline})=>{const current=globalThis.__K11520_WORLD_COORDS__?.physical?.y;if(!Number.isFinite(current))return false;return sign>0?current>baseline:current<baseline},{sign,baseline},{timeout:3000,polling:50});
      await page.dispatchEvent('#yControl','pointerup',{pointerId,pointerType:'touch',clientX,clientY:targetY,buttons:0});await page.waitForTimeout(120);return;
    }catch(error){
      await page.dispatchEvent('#yControl','pointerup',{pointerId,pointerType:'touch',clientX,clientY:targetY,buttons:0}).catch(()=>{});
      if(attempt===3)throw error;
      await page.waitForTimeout(180);
    }
  }
};
const overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y));
const rect=async selector=>page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height}});

for(const id of ['joy','attack','skill','dodge','k11520UtilityMaster'])await assertVisible('#'+id);assert.equal(await page.locator('#k11520HudCollapseAll').isVisible(),false,'whole-HUD collapse must boot behind the single utility master');assert.equal(await page.locator('#whiteholeEscortButton').isVisible(),false,'white-hole shortcut must boot inside the collapsed utility lane instead of covering the header');await assertVisible('#knob img');
for(const id of ['dockToggle','gameModeToggle','walletToggle','chatHandle','aiChatButton','bgmButton','backpackButton'])assert.equal(await page.locator('#'+id).isVisible(),false,`${id} must boot behind the utility master`);
let a=await xyz();await dragReal('#joy',.9,.5);let b=await xyz();assert.ok(b.x>a.x,'right must X+');await assertVisible('#knob img');await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-x-right.png`,fullPage:true});
assert.ok(a.x>=3.9&&a.y>=1.9&&a.z<=-2.9,`11520 must restore last valid XYZ: ${JSON.stringify(a)}`);assert.match(await page.locator('#walletRetained').textContent(),/已保留公開錢包紀錄.*目前未連接錢包/,'retained record must not impersonate a connected wallet');
assert.doesNotMatch(await page.locator('#walletRetained').textContent(),/0x[0-9a-fA-F]{40}/,'disconnected hint must not display a stale current address');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('klineodyssey.public-wallet-identity.v1')).address),'0x1234567890123456789012345678901234567890','stored public continuity remains preserved');
assert.equal(await page.locator('#wAddr').textContent(),'DISCONNECTED');
assert.equal(await page.locator('#k11520RealTradePreflight').getAttribute('data-wallet-identity-scope'),'DISCONNECTED');
assert.equal(await page.locator('#k11520RealTradePreflight').getAttribute('data-wallet-address'),'');
const canvasTransform=await page.locator('#three').evaluate(el=>getComputedStyle(el).transform);assert.ok(canvasTransform&&canvasTransform!=='none'&&/^matrix\(-1(?:\.0+)?,/.test(canvasTransform),`X visual mirror missing: ${canvasTransform}`);
await dragReal('#joy',.1,.5);let c=await xyz();assert.ok(c.x<b.x,'left must X-');await assertVisible('#knob img');await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-x-left.png`,fullPage:true});await dragReal('#joy',.5,.1);let d=await xyz();assert.ok(d.z>c.z,'up must Z+');await dragReal('#joy',.5,.9);let e=await xyz();assert.ok(e.z<d.z,'down must Z-');await assertVisible('#knob img');

/* One utility master reveals wallet/backpack/AI/BGM/chat/settings without touching the whole HUD. */
await page.locator('#k11520UtilityMaster').click({timeout:3000});await page.waitForTimeout(180);assert.equal(await page.locator('html').evaluate(el=>el.classList.contains('k11520UtilitiesOpen')),true,'utility master did not expand');await assertVisible('#k11520HudCollapseAll');
const whiteholeEntry=await assertVisible('#whiteholeEscortButton'),mobileHeader=await rect('.top');assert.ok(whiteholeEntry.w>=44&&whiteholeEntry.h>=44&&whiteholeEntry.x>=0&&whiteholeEntry.right<=390,'white-hole escort entry must be a reachable mobile touch target');assert.equal(overlap(whiteholeEntry,mobileHeader),0,'white-hole escort utility entry must not cover the mobile header');
await page.screenshot({path:`${ARTIFACT_DIR}/11520-whitehole-entry-390x844.png`,fullPage:true});
const kaiosBeforeWhitehole=await page.evaluate(()=>globalThis.__K11520_PRODUCT__?.snapshot?.()?.kaios);
await page.locator('#whiteholeEscortButton').click();await page.locator('#whiteholeQuote').waitFor({state:'visible'});await page.locator('#whiteholeQuote').click();await page.locator('#whiteholeReview').waitFor({state:'visible'});await page.locator('#whiteholeReview').click();await page.locator('#whiteholeStart').waitFor({state:'visible'});await page.locator('#whiteholeStart').click();await page.locator('[data-whitehole-action="LONG_DUEL"]').waitFor({state:'visible'});await page.locator('[data-whitehole-action="LONG_DUEL"]').click();
for(let i=0;i<5;i++){await page.locator('#whiteholeMove').waitFor({state:'visible'});await page.locator('#whiteholeMove').click()}
await page.locator('#whiteholeAccept').waitFor({state:'visible'});
const farDistance=await page.evaluate(()=>{globalThis.__K11520_XYZ_MAP_NAVIGATION__?.stop?.();const p=globalThis.__K11520_WORLD_COORDS__.physical,d=globalThis.__K11520_WHITEHOLE_ESCORT__.snapshot().destination;return Math.hypot(p.x-d.x,p.y-d.y,p.z-d.z)});
assert.ok(farDistance>2.5,`far-away acceptance setup must remain outside destination range: ${farDistance}`);
await page.locator('#whiteholeAccept').click();
await page.waitForFunction(()=>document.querySelector('#logisticsActionToast')?.textContent==='DESTINATION_POSITION_MISMATCH');
assert.equal(await page.evaluate(()=>globalThis.__K11520_WHITEHOLE_ESCORT__.snapshot().status),'ARRIVED_AWAITING_RECEIPT','far-away native accept must fail closed');
assert.equal(await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.source),'WHITEHOLE_ESCORT','escort movement must use the canonical XYZ navigation owner');
assert.equal(await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.start?.()),true);
try{
  await page.waitForFunction(()=>{const p=globalThis.__K11520_WORLD_COORDS__?.physical,d=globalThis.__K11520_WHITEHOLE_ESCORT__?.snapshot?.()?.destination;return p&&d&&Math.hypot(p.x-d.x,p.y-d.y,p.z-d.z)<=2.5},null,{timeout:45000});
}catch(error){
  const state=await page.evaluate(()=>({player:globalThis.__K11520_WORLD_COORDS__?.physical,destination:globalThis.__K11520_WHITEHOLE_ESCORT__?.snapshot?.()?.destination,navigation:globalThis.__K11520_XYZ_MAP_NAVIGATION__,collision:document.querySelector('#collision')?.textContent}));
  throw new Error(`white-hole canonical navigation did not reach acceptance range: ${JSON.stringify(state)}`,{cause:error});
}
await page.screenshot({path:`${ARTIFACT_DIR}/11520-whitehole-escort-arrived-390x844.png`,fullPage:true});
await page.locator('#whiteholeAccept').click();
await page.waitForFunction(()=>globalThis.__K11520_WHITEHOLE_ESCORT__?.snapshot?.()?.status==='DELIVERED');
const whiteholeDelivered=await page.evaluate(()=>globalThis.__K11520_WHITEHOLE_ESCORT__.snapshot());assert.equal(whiteholeDelivered.cargo.amount,50000);assert.equal(whiteholeDelivered.cargo.unit,'KAIOS');assert.equal(whiteholeDelivered.settlement.freightRevenueReceivable.asset,'KGEN');assert.equal(whiteholeDelivered.settlement.freightRevenueReceivable.amount,10);assert.equal(whiteholeDelivered.settlement.freightRevenueReceivable.paid,false);assert.equal(whiteholeDelivered.settlement.cargoPrincipal.usedForTradingLoss,false);assert.equal(whiteholeDelivered.settlement.chainTransfer,false);assert.equal(whiteholeDelivered.settlement.mainnetWrite,false);assert.match(whiteholeDelivered.settlement.receiptId,/^WHITEHOLE-RECEIPT-[0-9a-f]{8}$/);assert.equal(await page.evaluate(()=>globalThis.__K11520_PRODUCT__?.snapshot?.()?.kaios),kaiosBeforeWhitehole,'white-hole demo must not spend or credit the player KAIOS ledger');
const persistedWhiteholeEnvelope=await page.evaluate(()=>JSON.parse(localStorage.getItem('K11520_PLAYER_COURIER'))),persistedWhitehole=persistedWhiteholeEnvelope.missions['KAIOS-CARGO-WHITEHOLE-ESCORT-001'];assert.equal(persistedWhitehole.settlement.receiptId,whiteholeDelivered.settlement.receiptId);assert.equal(Object.keys(persistedWhiteholeEnvelope.missions).filter(id=>id==='KAIOS-CARGO-WHITEHOLE-ESCORT-001').length,1);
await page.screenshot({path:`${ARTIFACT_DIR}/11520-whitehole-escort-receipt-390x844.png`,fullPage:true});await page.setViewportSize({width:844,height:390});await page.waitForTimeout(150);const whiteholeLandscape=await page.locator('#sheet').boundingBox(),landscapeEntry=await rect('#whiteholeEscortButton'),landscapeHeader=await rect('.top');assert.ok(whiteholeLandscape&&whiteholeLandscape.x>=0&&whiteholeLandscape.y>=0&&whiteholeLandscape.x+whiteholeLandscape.width<=844&&whiteholeLandscape.y+whiteholeLandscape.height<=390,'white-hole receipt must fit 844x390');assert.equal(overlap(landscapeEntry,landscapeHeader),0,'white-hole escort utility entry must not cover the landscape header');await page.screenshot({path:`${ARTIFACT_DIR}/11520-whitehole-escort-receipt-844x390.png`,fullPage:true});await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);await page.locator('#sheetClose').click();
const beforeSettingsRails=await page.locator('#cRead,#lotsRead,#yRead').allTextContents();
await page.locator('#gameModeToggle').click({timeout:3000});await page.waitForTimeout(180);await assertVisible('#k11520UiSettings');
assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('game-clean-mode')),false,'legacy clean mode must stay retired');
// Human 2026-10-05 12:43: Settings owns the foreground; background
// utility/combat controls must lose visibility and interaction until close.
const settingsBackground=['walletToggle','dockToggle','orderFire','tradeSword','flat','aiChatButton','bgmButton','backpackButton','cControl','lotsControl','yControl'];
for(const id of settingsBackground){assert.equal(await page.locator('#'+id).isVisible(),false,id+' must hide under Settings');assert.equal(await page.locator('#'+id).evaluate(el=>!!el.closest('[inert]')),true,id+' must be inert under Settings')}
assert.equal(await page.locator('#yThumb').isVisible(),false,'Settings hides the remaining-axis thumb without replacing its artwork');
const mapSwitch=page.locator('#k11520UiSettings [data-ui-key="map"]');await mapSwitch.click();await page.waitForTimeout(40);assert.equal(await page.locator('.minimapWrap').isVisible(),false,'map switch left/off must hide minimap');await mapSwitch.click();await page.waitForTimeout(40);assert.equal(await page.locator('.minimapWrap').isVisible(),true,'map switch right/on must restore minimap');await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-ui-settings.png`,fullPage:true});await page.locator('#k11520UiSettingsClose').click();
for(const id of settingsBackground){await assertVisible('#'+id);assert.equal(await page.locator('#'+id).evaluate(el=>!!el.closest('[inert]')),false,id+' must return to its original interaction state')}
assert.equal(await page.evaluate(()=>document.activeElement?.id),'gameModeToggle','Settings close restores launcher focus');
assert.deepEqual(await page.locator('#cRead,#lotsRead,#yRead').allTextContents(),beforeSettingsRails,'Settings must not reset rail values');
await assertVisible('#yThumb');const yThumbArt=await page.locator('#yThumb').evaluate(el=>{const s=getComputedStyle(el);return{image:s.backgroundImage,position:s.backgroundPosition,size:s.backgroundSize,repeat:s.backgroundRepeat}});assert.match(yThumbArt.image,/wukong-y-control\.jpg/i,'remaining-axis thumb must show approved Wukong poster artwork');assert.equal(yThumbArt.position,'31.5% 46.3%','remaining-axis artwork focal point drifted away from Wukong');assert.equal(yThumbArt.size,'426.5%','remaining-axis artwork must stay zoomed to the upright Wukong portrait');assert.equal(yThumbArt.repeat,'no-repeat');await assertVisible('#backpackButton.bagRelocatedV258');
for(const thumb of ['#cThumb','#lotsThumb','#yThumb']){const shape=await page.locator(thumb).evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return{w:r.width,h:r.height,ratio:s.aspectRatio,radius:s.borderRadius,shrink:s.flexShrink}});assert.ok(Math.abs(shape.w-shape.h)<.5,`${thumb} is not circular: ${JSON.stringify(shape)}`);assert.equal(shape.ratio,'1 / 1');assert.equal(shape.shrink,'0')}


const yPointer=await page.evaluate(()=>{const shell=document.querySelector('#yControl'),track=document.querySelector('#yControl .track'),knob=document.querySelector('#yThumb');assertElement(shell,'#yControl');assertElement(knob,'#yThumb');return{shell:getComputedStyle(shell).pointerEvents,track:track?getComputedStyle(track).pointerEvents:null,knob:getComputedStyle(knob).pointerEvents,trackPresent:!!track};function assertElement(el,label){if(!(el instanceof Element))throw new Error(`${label} missing from live remaining-axis control`)}});assert.notEqual(yPointer.shell,'none','remaining-axis rail must stay interactive');if(yPointer.trackPresent)assert.notEqual(yPointer.track,'none','remaining-axis track must remain interactive when present');assert.notEqual(yPointer.knob,'none','remaining-axis thumb must remain interactive');
const yHit=await page.locator('#yThumb').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,5).map(x=>({id:x.id,cls:x.className}))});assert.ok(yHit.some(x=>x.id==='yThumb'||x.id==='yControl'),`remaining-axis thumb is covered by another control: ${JSON.stringify(yHit)}`);
const walletToggleVisual=await assertVisible('#walletToggle');assert.ok(walletToggleVisual.text.length>0,'wallet toggle is visible but unlabeled');
const walletAnchor=await page.evaluate(()=>{const p=document.querySelector('#walletPanel')?.getBoundingClientRect(),toggle=document.querySelector('#walletToggle'),t=toggle?.getBoundingClientRect();return p&&t?{viewportPinned:toggle.parentElement===document.body,p:{x:p.x,y:p.y,right:p.right,bottom:p.bottom},t:{x:t.x,y:t.y,right:t.right,bottom:t.bottom}}:null});assert.equal(walletAnchor?.viewportPinned,true,`wallet toggle must use its current viewport-pinned anchor: ${JSON.stringify(walletAnchor)}`);assert.ok(walletAnchor.t.x>=330&&walletAnchor.t.right<=390,`wallet toggle must remain inside the right utility rail: ${JSON.stringify(walletAnchor)}`);
const y0=(await xyz()).y;await pressRail(1,y0);const y1=(await xyz()).y;assert.ok(y1>y0,'Y up must increase altitude');await pressRail(-1,y1);const y2=(await xyz()).y;assert.ok(y2<y1,'Y down must decrease altitude');
await assertVisible('#lotsThumb img');await assertVisible('#cThumb img');
const l0=await page.locator('#lotsRead').textContent();await dragVertical('#lotsControl',.1,71);const l1=await page.locator('#lotsRead').textContent();assert.notEqual(l1,l0,'lots must change');await page.waitForTimeout(120);assert.equal(await page.locator('#lotsRead').textContent(),l1,'lots must retain');
await dragVertical('#lotsControl',.999,73);await page.waitForTimeout(80);const lotsMin=(await page.locator('#lotsRead').textContent()).trim();assert.match(lotsMin,/^[1-9]\d*口$/,'lot rail minimum must stay positive');assert.ok(parseInt(lotsMin,10)>=1,'lot rail must never encode direction as zero/negative size');
const c0=await page.locator('#cRead').textContent();await dragVertical('#cControl',.1,72);const c1=await page.locator('#cRead').textContent();assert.notEqual(c1,c0,'C must change');await page.waitForTimeout(120);assert.equal(await page.locator('#cRead').textContent(),c1,'C must retain');
await dragVertical('#cControl',.999,74);await page.waitForTimeout(80);const cBottom=(await page.locator('#cRead').textContent()).trim();assert.match(cBottom,/^-\d/,'C lower rail must be negative/SHORT under signed-C semantics');assert.equal(await page.locator('#cControl').getAttribute('data-c-side'),'SHORT','C lower rail must map to SHORT');
await page.evaluate(()=>globalThis.__K11520_SIGNED_C_IMMERSIVE__?.api?.applySignedValue(0));await page.waitForTimeout(100);const cZero=(await page.locator('#cRead').textContent()).trim();assert.match(cZero,/^0C(?:\s*·\s*靜止)?$/,'C center must be canonical 0C');assert.doesNotMatch(cZero,/-0(?:\.0+)?C/,'C center must not render negative zero');assert.equal(await page.locator('#cThumb').evaluate(el=>el.style.top),'50%','C=0 must sit at rail midpoint');
const lotsReadRect=await rect('#lotsRead'),lotsThumbRect=await rect('#lotsThumb'),cReadRect=await rect('#cRead'),cThumbRect=await rect('#cThumb');assert.equal(overlap(lotsReadRect,lotsThumbRect),0,'positive lot readout is covered by the thumb image');assert.equal(overlap(cReadRect,cThumbRect),0,'C 0 readout is covered by the thumb image');
await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-zero-controls.png`,fullPage:true});

if(await page.locator('#lookPad').count()){const look=await page.locator('#lookPad').evaluate(el=>({display:getComputedStyle(el).display,pointer:getComputedStyle(el).pointerEvents}));assert.ok(look.display==='none'||look.pointer==='none','lookPad still intercepts world')}
const centerHit=await page.evaluate(()=>document.elementsFromPoint(innerWidth*.5,innerHeight*.58).map(el=>({id:el.id,cls:el.className})).slice(0,10));assert.ok(centerHit.some(x=>x.id==='three'),`3D canvas unreachable: ${JSON.stringify(centerHit)}`);assert.equal(centerHit.some(x=>x.id==='lookPad'),false,'lookPad occupies center');

const visual=await page.evaluate(()=>{const box=s=>{const el=document.querySelector(s);if(!el)return null;const r=el.getBoundingClientRect(),cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||r.width<=0||r.height<=0)return null;return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height,cls:el.className,text:(el.textContent||'').trim()}};const visibleEmptyButtons=[...document.querySelectorAll('button')].filter(el=>{const r=el.getBoundingClientRect(),cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||r.width<28||r.height<28)return false;const hasVisual=(el.textContent||'').trim().length>0||!!el.querySelector('img,svg,canvas');return !hasVisual}).map(el=>({id:el.id,cls:el.className}));return{viewport:{w:innerWidth,h:innerHeight},boxes:{joy:box('#joy'),dodge:box('#dodge'),y:box('#yControl'),sliders:box('.sliderDock'),combat:box('#k11520MotionCombat'),bag:box('#backpackButton.bagRelocatedV258'),dock:box('#dock'),settings:box('#gameModeToggle'),ai:box('#aiChatButton'),bgm:box('#bgmButton'),wallet:box('#walletPanel'),walletToggle:box('#walletToggle'),lotsRead:box('#lotsRead'),cRead:box('#cRead')},visibleEmptyButtons,version:document.querySelector('.brandMetaV250 span:first-child')?.textContent||'',canvasTransform:getComputedStyle(document.querySelector('#three')).transform}});
const {boxes}=visual;for(const [name,v] of Object.entries(boxes))if(v)assert.ok(v.x>=-1&&v.right<=391&&v.y>=-1&&v.bottom<=845,`${name} outside viewport: ${JSON.stringify(v)}`);
if(boxes.joy&&boxes.dodge)assert.equal(overlap(boxes.joy,boxes.dodge),0,'left joystick overlaps dodge');if(boxes.y&&boxes.dock)assert.equal(overlap(boxes.y,boxes.dock),0,'Y control overlaps dock');if(boxes.y&&boxes.bag)assert.equal(overlap(boxes.y,boxes.bag),0,'Y control overlaps backpack');if(boxes.y&&boxes.combat)assert.equal(overlap(boxes.y,boxes.combat),0,'Y control overlaps combat dashboard');if(boxes.sliders&&boxes.combat)assert.equal(overlap(boxes.sliders,boxes.combat),0,'C/lots sliders overlap combat dashboard');
assert.equal(boxes.wallet,null,'collapsed wallet panel must not remain as a duplicate overlay');assert.ok(boxes.walletToggle,'wallet utility toggle missing while utility master is expanded');assert.ok(boxes.bag,'canonical living-cargo backpack missing before visual capture');assert.equal(visual.visibleEmptyButtons.length,0,'visible empty button(s): '+JSON.stringify(visual.visibleEmptyButtons));assert.ok(visual.version.includes(SHARED_GAME_VERSION),'visible product version is stale: '+visual.version);

 const escortGuide=await page.evaluate(()=>{
   const entry=document.querySelector('#whiteholeEscortButton'),guide=document.querySelector('#k11520MonsterGuide');
   const tradeStatus=document.querySelector('#k11520RealTradePreflight .state');
   const tradeMode=document.querySelector('#k11520RealTradePreflightBtn'),tradeModeBox=tradeMode.getBoundingClientRect();
   const tradeModeTarget=document.elementFromPoint(tradeModeBox.x+tradeModeBox.width/2,tradeModeBox.y+tradeModeBox.height/2);
   const button=entry.getBoundingClientRect(),hint=guide.getBoundingClientRect();
   const target=document.elementFromPoint(button.x+button.width/2,button.y+button.height/2);
   return {button:button.toJSON(),hint:hint.toJSON(),hintText:guide.textContent.trim(),
     tradeStatus:tradeStatus.getBoundingClientRect().toJSON(),tradeStatusText:tradeStatus.textContent.trim(),
     tradeModeVisible:tradeModeBox.width>0&&tradeModeBox.height>0,tradeModeReachable:tradeMode.contains(tradeModeTarget),
     reachable:entry===target||entry.contains(target),utilitiesOpen:document.documentElement.classList.contains('k11520UtilitiesOpen')};
 });
 await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-390x844.png`,fullPage:true});await fs.writeFile(`${ARTIFACT_DIR}/11520-mobile-layout.json`,JSON.stringify({capturedAt:new Date().toISOString(),...visual,centerHit,walletAnchor,zeroControls:{lots:lotsMin,c:cZero},yPointer,yHit,escortGuide},null,2));
 assert.ok(escortGuide.utilitiesOpen&&escortGuide.hintText&&escortGuide.hint.height>0,'expanded utilities and monster guide must coexist');
 assert.ok(escortGuide.reachable&&escortGuide.button.width>=44&&escortGuide.button.height>=44,'escort shortcut remains a native touch target');
 assert.equal(overlap(escortGuide.button,escortGuide.hint),0,'escort shortcut cannot cover the monster guide');
 assert.ok(escortGuide.tradeStatus.width>0&&escortGuide.tradeStatus.height>0&&escortGuide.tradeStatusText.includes('SIMULATION'),'trading mode remains visible');
 assert.equal(overlap(escortGuide.button,escortGuide.tradeStatus),0,'escort shortcut cannot cover the trading mode');
 assert.ok(!escortGuide.tradeModeVisible||escortGuide.tradeModeReachable,'visible trade mode action must remain reachable');

await page.locator('#aiChatButton').click({timeout:3000});
 await page.locator('#aiChatPanel.open').waitFor({state:'visible',timeout:3000});
 await page.locator('#whiteholeEscortButton').waitFor({state:'hidden',timeout:3000});
 await page.locator('#aiClose').click({timeout:3000});
 await page.locator('#aiChatPanel').waitFor({state:'hidden',timeout:3000});
 await page.locator('#whiteholeEscortButton').waitFor({state:'visible',timeout:3000});
const toggleBefore=await page.locator('#walletToggle').boundingBox();assert.ok(toggleBefore);await page.locator('#walletToggle').click({timeout:3000});await page.waitForTimeout(240);assert.equal(await page.locator('#walletPanel').evaluate(el=>el.classList.contains('collapsed')),false,'wallet did not expand');await assertVisible('#walletConnect');await page.locator('#walletConnect').click({timeout:3000});await page.waitForTimeout(50);assert.ok((await page.locator('#walletMsg').textContent()).length>0,'wallet message missing');assert.equal(await page.locator('#walletLaunchSheet').evaluate(el=>el.classList.contains('open')),true,'wallet launcher fallback did not open');await page.locator('#walletToggle').click({timeout:3000});await page.waitForTimeout(240);assert.equal(await page.locator('#walletPanel').evaluate(el=>el.classList.contains('collapsed')),true,'wallet did not collapse');assert.equal(await page.locator('#walletLaunchSheet').evaluate(el=>el.classList.contains('open')),false,'wallet launcher fallback must close with its parent wallet');const toggleAfter=await page.locator('#walletToggle').boundingBox();assert.ok(toggleAfter);assert.ok(Math.abs(toggleAfter.x-toggleBefore.x)<16&&Math.abs(toggleAfter.y-toggleBefore.y)<16,'wallet toggle moved after collapse');
assert.equal(await page.locator('#walletPanel').isVisible(),false,'collapsed wallet panel must disappear while its viewport-pinned toggle remains available');await assertVisible('#walletToggle');

assert.equal(await page.locator('#backpackButton.bagRelocatedV258').count(),1,'exactly one canonical standalone backpack required');
await page.locator('#backpackButton').click({timeout:3000});await page.waitForTimeout(40);assert.equal(await page.locator('#backpackPanel').evaluate(el=>el.classList.contains('open')),true,'living-cargo backpack did not open');await assertVisible('#backpackCaptureNearby');assert.match(await page.locator('#backpackPanel').textContent(),/LIFE_ID/,'backpack must explain LIFE_ID-preserving living cargo');assert.equal(await page.locator('#backpackClose').count(),0,'backpack must use the same stable toggle instead of a duplicate close control');await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-backpack.png`,fullPage:true});await page.locator('#backpackButton').click({timeout:3000});await page.waitForTimeout(40);assert.equal(await page.locator('#backpackPanel').evaluate(el=>el.classList.contains('open')),false,'living-cargo backpack did not close');

const EXPECTED_RAIL_ORGANS=['world','trade','positions','orders','history','assets','elevator','records','market','character','worldmap','atm','settings','help'];
assert.equal(await page.locator('#rail [data-organ="bag"]').count(),0,'standalone canonical backpack must not be duplicated in the organ rail');assert.equal(await page.locator('#rail [data-organ]').count(),14,'organ rail must retain all fourteen non-duplicate current organs');
const actualRailOrgans=await page.locator('#rail [data-organ]').evaluateAll(nodes=>nodes.map(node=>node.dataset.organ));
assert.equal(new Set(actualRailOrgans).size,14,'each current organ must have exactly one canonical rail entry');
assert.deepEqual([...actualRailOrgans].sort(),[...EXPECTED_RAIL_ORGANS].sort(),'organ rail must match the explicit current organ contract');
await page.locator('#dockToggle').click({timeout:3000});await page.waitForTimeout(100);await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-dock-open.png`,fullPage:true});for(const id of ['trade','positions','orders','history','assets','records','market','character','world','worldmap','atm','settings','help']){const target=page.locator(`#rail [data-organ="${id}"]`);await target.scrollIntoViewIfNeeded();const hit=await target.evaluate(el=>{const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return top===el||el.contains(top)});assert.equal(hit,true,`organ ${id} is visible but pointer-blocked`);await target.click({timeout:3000});await page.waitForTimeout(20);assert.equal(await page.locator('#sheet').evaluate(el=>el.classList.contains('open')),true,`organ ${id} did not open`);await page.locator('#sheetClose').click({timeout:3000});await page.locator('#dockToggle').click({timeout:3000})}
// The elevator deliberately uses the existing native R0 modal, rather than the sheet contract above.
const elevator=page.locator('#rail [data-organ="elevator"]');await elevator.scrollIntoViewIfNeeded();
const elevatorTarget=await elevator.evaluate(el=>{const r=el.getBoundingClientRect(),rail=el.parentElement,p=rail.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2),previous=el.previousElementSibling?.getBoundingClientRect(),next=el.nextElementSibling?.getBoundingClientRect();const points=[[r.left+8,r.top+8],[r.right-8,r.top+8],[r.left+8,r.bottom-8],[r.right-8,r.bottom-8],[r.left+1,r.top+r.height/2],[r.right-1,r.top+r.height/2],[r.left+r.width/2,r.top+1],[r.left+r.width/2,r.bottom-1]].map(([x,y])=>{const hit=document.elementFromPoint(x,y);return{x,y,hit:hit===el||el.contains(hit)}});return{width:r.width,height:r.height,reachable:top===el||el.contains(top),points,scrollWidth:rail.scrollWidth,clientWidth:rail.clientWidth,insideRail:r.left>=p.left+1&&r.right<=p.right-1&&r.top>=p.top+1&&r.bottom<=p.bottom-1,neighborsSeparate:(!previous||previous.bottom<=r.top)&&(!next||next.top>=r.bottom)}});
assert.ok(elevatorTarget.width>=44&&elevatorTarget.height>=44&&elevatorTarget.reachable,'elevator rail entry must be a reachable native touch target');
assert.ok(elevatorTarget.insideRail&&elevatorTarget.scrollWidth<=elevatorTarget.clientWidth,'the full elevator touch target must fit the existing rail without horizontal overflow');
assert.ok(elevatorTarget.neighborsSeparate&&elevatorTarget.points.every(point=>point.hit),'rounded-corner interior and four edge midpoints must stay clickable without covering adjacent organs');
await elevator.click({timeout:3000});await page.locator('#kMembraneR0:modal').waitFor({state:'visible',timeout:15000});await page.locator('#membraneEnter').waitFor({state:'visible',timeout:15000});
assert.equal(await page.locator('#kMembraneR0').count(),1,'elevator must open exactly one existing R0 controller');
assert.equal(await page.locator('#sheet.open').count(),0,'elevator must close the organ sheet');assert.equal(await page.locator('#dock.open').count(),0,'elevator must close the organ dock');
assert.equal(await page.locator('#kMembraneR0 .membraneWorld').count(),3,'elevator must load the three selectable inner membranes');
await page.screenshot({path:`${ARTIFACT_DIR}/11520-mobile-elevator-rail.png`,fullPage:true});await page.locator('#membraneClose').click({timeout:3000});await page.locator('#kMembraneR0').waitFor({state:'detached',timeout:3000});
await page.locator('#dockToggle').click({timeout:3000});
assert.equal(await page.locator('#dock').evaluate(el=>el.classList.contains('open')),true,'dock should be open after organ loop');await page.locator('#dockToggle').click({timeout:3000});await page.waitForTimeout(80);assert.equal(await page.locator('#dock').evaluate(el=>el.classList.contains('open')),false,'dock must close before standalone shortcuts resume');

const persistedOpenClaim=await page.evaluate(async()=>{const d=await import('./runtime/digital-ant-logistics-runtime.mjs'),ant=d.createDigitalAnt({lifeId:'DIGITAL_ANT_0001',capital:20,cargoCapacity:100}),atms=d.buildAtmRegistry([{id:'ATM-PERSIST-OPEN-CLAIM',type:'ATM',x:1,y:1,z:1}]),mission=d.createDeliveryMission({missionId:'ATM-BROWSER-PERSIST-OPEN-CLAIM',amount:10,destinationAtmId:'ATM-PERSIST-OPEN-CLAIM',freightOffer:10,demand:1,speedMetersPerSecond:1});if(!d.assignDelivery(ant,mission,atms).ok)throw new Error('browser persistence setup assignment failed');const quote=d.quoteCargoInsurance({cargoAmount:10,reserveKaios:100}),insured=d.activateCargoInsurance(ant,quote,{policyId:'POLICY-BROWSER-PERSIST',premiumPaidKaios:quote.premiumKaios,reserveSource:'LOCAL_GAME_INSURANCE_RESERVE'});if(!insured.ok||!d.loadCargo(ant).ok)throw new Error('browser persistence setup insurance/load failed');let tick;for(let i=0;i<10;i++){tick=d.tickDigitalAntDelivery(ant,{deltaMs:100,speed:.2});if(tick.arrived)break}if(!tick?.arrived)throw new Error('browser persistence setup did not arrive');ant.cargoRisk.incidents.push({incidentId:'BROWSER-OPEN-CLAIM',missionId:ant.mission.missionId,claimStatus:'CLAIM_ELIGIBLE',evidenceStatus:'LOCAL_GAME_EVIDENCE'});const accepted=d.acceptSimulatedAtmDeliveryReceipt(ant,{destinationAtmId:'ATM-PERSIST-OPEN-CLAIM',accepted:true,now:4000});if(!accepted.ok||accepted.policyResolution?.reason!=='UNRESOLVED_CARGO_POLICY_CLAIM')throw new Error('browser persistence setup receipt did not retain open claim');localStorage.setItem('K11520_DIGITAL_ANT_LOGISTICS_V1',JSON.stringify(d.createDigitalAntPersistenceEnvelope(ant,{savedAt:4001})));return{receiptId:accepted.receiptId,reserveKaios:ant.cargoRisk.reserveKaios}});await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__K11520_DIGITAL_ANT_5D_LOGISTICS__?.snapshot?.()?.cargoRisk?.policy?.policyId==='POLICY-BROWSER-PERSIST');const restoredOpenClaim=await page.evaluate(async()=>{const snapshot=globalThis.__K11520_DIGITAL_ANT_5D_LOGISTICS__.snapshot(),d=await import('./runtime/digital-ant-logistics-runtime.mjs'),next=d.createDeliveryMission({missionId:'ATM-BROWSER-PERSIST-NEXT',amount:10,destinationAtmId:'ATM-PERSIST-OPEN-CLAIM',freightOffer:10});return{snapshot,assign:d.assignDelivery(snapshot,next,[{atmId:'ATM-PERSIST-OPEN-CLAIM',x:1,y:1,z:1,online:true}])}});assert.equal(restoredOpenClaim.snapshot.mission.status,'DELIVERED');assert.equal(restoredOpenClaim.snapshot.mission.receiptId,persistedOpenClaim.receiptId);assert.equal(restoredOpenClaim.snapshot.cargoRisk.reserveKaios,persistedOpenClaim.reserveKaios);assert.equal(restoredOpenClaim.snapshot.cargoRisk.incidents.at(-1).claimStatus,'CLAIM_ELIGIBLE');assert.equal(restoredOpenClaim.assign.reason,'ACTIVE_CARGO_POLICY_REQUIRES_RESOLUTION','real page reload must preserve the unresolved policy guard');
const removedPersistence=await page.evaluate(()=>{localStorage.removeItem('K11520_DIGITAL_ANT_LOGISTICS_V1');window.dispatchEvent(new Event('pagehide'));const snapshot=globalThis.__K11520_DIGITAL_ANT_5D_LOGISTICS__.snapshot();return{record:localStorage.getItem('K11520_DIGITAL_ANT_LOGISTICS_V1'),persistenceState:snapshot.cargoRisk.persistenceState,state:snapshot.state}});assert.equal(removedPersistence.record,null,'same-document record removal must not silently recreate or overwrite evidence');assert.equal(removedPersistence.persistenceState.status,'REVIEW_REQUIRED');assert.equal(removedPersistence.persistenceState.reason,'PERSISTENCE_RECORD_REMOVED_RELOAD_REQUIRED');assert.equal(removedPersistence.state,'PERSISTENCE_REVIEW_REQUIRED');

assert.deepEqual(errors,[],'page errors: '+errors.join('\n'));await browser.close();console.log(`11520 ${SHARED_GAME_VERSION} mobile functional + visual geometry + signed-C/positive-lot settings + living-cargo backpack smoke PASS`);

