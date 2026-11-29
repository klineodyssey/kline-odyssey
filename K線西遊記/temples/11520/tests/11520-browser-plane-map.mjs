import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.K11520_PLAYWRIGHT_PACKAGE||'playwright');

// Scoped cockpit/materials/era lane; retains the original R0 and XYZ modes.
if(process.argv.includes('--r0-cockpit-only')){await checkCockpitCandidate();process.exit(0)}

// Run the new candidate separately from the existing XYZ/HUD regression lane.
// K11520_MEMBRANE_R0_ONLY=1 node tests/11520-browser-plane-map.mjs
if(process.env.K11520_MEMBRANE_R0_ONLY==='1'){
  const out=process.env.K11520_R0_OUTPUT||'artifacts/11520-visual-qa',base=process.env.K11520_BASE_URL||'http://127.0.0.1:8080';
  await fs.mkdir(out,{recursive:true});
  const browser=await chromium.launch({headless:true,...(process.env.K11520_CHROMIUM_PATH?{executablePath:process.env.K11520_CHROMIUM_PATH}:{})});
  const report={base:process.env.K11520_R0_BASE_SHA||null,FUNCTIONAL_QA:'RUNNING',VISUAL_QA:'SCREENSHOTS_REQUIRE_REVIEW',viewports:[],serviceWorker:[],checks:[],screenshots:[],providerStartup:[]};
  const game='/K%E7%B7%9A%E8%A5%BF%E9%81%8A%E8%A8%98/temples/11520/game-5d.html';
  const sceneUrl=base+game+'?world=12682&scene=membrane-r0';
  try{
    for(const viewport of [{width:390,height:844},{width:844,height:390}]){
      const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
      const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
      await page.addInitScript(()=>{
        globalThis.__R0_PROVIDER_CALLS__=[];globalThis.__R0_PROVIDER_TRACE__=[];
        Object.defineProperty(globalThis,'ethereum',{configurable:true,value:{isMetaMask:true,request:async request=>{globalThis.__R0_PROVIDER_CALLS__.push(request.method);globalThis.__R0_PROVIDER_TRACE__.push({method:request.method,at:performance.now(),source:new Error().stack});throw new Error('R0_PROVIDER_TRAP')}}});
      });
      await page.goto(sceneUrl,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#membraneEnter',{timeout:45000});
      const state=()=>page.evaluate(()=>globalThis.__K11520_MEMBRANE_R0__.snapshot());
      const screen=async name=>{const file=`${out}/r0-${viewport.width}x${viewport.height}-${name}.png`;await page.screenshot({path:file});report.screenshots.push(file)};
      const tap=async selector=>{const el=page.locator(selector);await el.scrollIntoViewIfNeeded();await el.tap()};
      const financial=()=>page.evaluate(()=>{const s=globalThis.__K11520_SIMULATION_EXCHANGE__?.snapshot();return s?{mode:s.mode,wallet:s.wallet,sequence:s.sequence,orders:s.orders,positions:s.positions,receipts:s.receipts}:null});
      const playerSave=()=>page.evaluate(()=>{const raw=localStorage.getItem('KAIOS_PLAYER_LIFE_V1');if(!raw)return null;const save=JSON.parse(raw);delete save.revision;for(const player of Object.values(save.players||{}))delete player.lastSeenAt;return save});
      await page.waitForFunction(()=>{const p=globalThis.__K11520_WORLD_COORDS__?.physical;return !!globalThis.__K11520_SIMULATION_EXCHANGE__&&p&&['x','y','z'].every(a=>Number.isFinite(p[a]))},null,{timeout:45000});
      const book=await financial(),physical=await page.evaluate(()=>structuredClone(globalThis.__K11520_WORLD_COORDS__?.physical));
      // The ordinary game owns its timestamps; compare saved gameplay identity,
      // position and accounting instead of mistaking a heartbeat for a new save.
      const save=await playerSave();
      const providerBaseline=await page.evaluate(()=>({calls:[...globalThis.__R0_PROVIDER_CALLS__],trace:structuredClone(globalThis.__R0_PROVIDER_TRACE__)}));
      assert.ok(providerBaseline.calls.every(method=>method==='eth_accounts'),'Only existing read-only startup account checks are allowed');
      report.providerStartup.push({viewport,...providerBaseline});
      assert.equal((await state()).layer,'OUTER');assert.equal((await state()).worlds.length,3);
      assert.equal((await state()).massKgPerKgen,1000);assert.equal((await state()).safety.mainnet,'HOLD');
      const contained=await page.evaluate(()=>{const c=document.querySelector('#membraneCanvas').getBoundingClientRect(),r=Math.min(c.width,c.height)*.44,cx=c.x+c.width/2,cy=c.y+c.height/2;return [...document.querySelectorAll('.membraneWorld')].every(b=>{const q=b.getBoundingClientRect();return Math.hypot(q.x+q.width/2-cx,q.y+q.height/2-cy)+q.width/2<=r+1})});
      assert.equal(contained,true,'all small XYZ membranes must fit inside the outer K sphere in either orientation');
      await screen('outer');
      for(const world of (await state()).worlds){
        console.log(`R0 ${viewport.width}x${viewport.height}: ${world.id}`);
        await tap(`[data-world-id="${world.id}"]`);assert.equal((await state()).layer,'OUTER');assert.equal((await state()).selectedId,world.id);
        await tap('#membraneEnter');assert.equal((await state()).worldId,world.id);
        const address=(await state()).coordinate;
        for(const plane of world.id==='flower-fruit'?['XZ','XY','YZ']:['XZ']){
          await tap(`[data-plane="${plane}"]`);
          for(const axis of ['x','y','z']){
            await tap(`#membraneMoves [data-axis="${axis}"][data-sign="1"]`);assert.equal((await state()).local[axis],1);
            assert.match(await page.locator('#membraneCoords').innerText(),new RegExp(plane));
            await tap(`#membraneMoves [data-axis="${axis}"][data-sign="-1"]`);assert.equal((await state()).local[axis],0);
          }
        }
        await tap('#membraneMirror');assert.equal((await state()).coordinate,-address);assert.equal((await state()).direction,-1);
        await tap('#membraneFloor');const range=page.locator('#membraneFloor'),r=await range.boundingBox();assert.ok(r);
        await page.touchscreen.tap(r.x+r.width-9,r.y+r.height/2);
        assert.equal((await state()).floor,6);assert.equal((await state()).alpha,world.address.alpha);assert.deepEqual((await state()).local,{x:0,y:0,z:0});
        assert.match(await page.locator('#membraneFloorValue').innerText(),/k=6/);
        if(world.id==='moon'){await page.locator('#membraneLocation').scrollIntoViewIfNeeded();await screen('mirror-elevator')}
        await tap('#membranePositive');assert.equal((await state()).direction,1);
        if(world.id==='moon'){
          await tap('[data-plane="XY"]');await tap('#membraneMoves [data-axis="x"][data-sign="1"]');await tap('#membraneMoves [data-axis="y"][data-sign="1"]');
          await page.locator('#membraneLocation').scrollIntoViewIfNeeded();await screen('inner-xy');
        }
        await tap('#membraneReturn');assert.equal((await state()).layer,'OUTER');assert.equal((await state()).complete,true);
      }
      await page.locator('#membraneLocation').scrollIntoViewIfNeeded();await screen('complete');
      assert.deepEqual(await financial(),book,'R0 cannot create orders, positions, receipts or accounting changes');
      assert.deepEqual(await page.evaluate(()=>globalThis.__K11520_WORLD_COORDS__?.physical),physical,'R0 XYZ is isolated from original player XYZ');
      assert.deepEqual(await playerSave(),save,'R0 cannot rewrite existing PlayerLife identity, progression, location, inventory or events');
      assert.deepEqual(await page.evaluate(()=>({calls:[...globalThis.__R0_PROVIDER_CALLS__],trace:structuredClone(globalThis.__R0_PROVIDER_TRACE__)})),providerBaseline,'R0 actions must add no provider calls; existing startup trace is preserved');
      await tap('#membraneReset');assert.equal((await state()).selectedId,null);assert.equal((await state()).complete,false);
      await tap('#membraneClose');assert.equal(await page.locator('#kMembraneR0').count(),0);
      // Verify ordinary map entry as well as the explicit candidate URL.
      await page.waitForFunction(()=>!!globalThis.__K11520_UI_SETTINGS__,null,{timeout:15000});
      if(!await page.locator('#kspaceViewK').isVisible()){
        const info=page.getByRole('button',{name:/^資訊/});if(await info.isVisible().catch(()=>false))await info.tap();
      }
      if(!await page.locator('#kspaceViewK').isVisible()){
        if(!await page.locator('#k11520ShowInformation').isVisible())await tap('#k11520MarketRow');
        await tap('#k11520ShowInformation');
      }
      await page.locator('#kspaceViewK').waitFor({state:'visible'});
      await tap('#kspaceViewK');await page.locator('#sheet.open').waitFor({state:'visible'});
      await tap('#membraneOpen');await page.locator('#kMembraneR0:modal').waitFor();await page.waitForSelector('#membraneEnter');
      assert.equal((await state()).layer,'OUTER');await tap('[data-world-id="moon"]');
      assert.equal((await state()).selectedId,'moon');await tap('#membraneClose');
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
      await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('#membraneEnter',{timeout:45000});
      assert.equal((await state()).selectedId,null,'scene state is not persisted into old saves');
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
      const worker=await page.evaluate(async()=>{const registration=await navigator.serviceWorker.ready;return {scope:registration.scope,script:navigator.serviceWorker.controller.scriptURL,updateViaCache:registration.updateViaCache,scene:new URL(location.href).searchParams.get('scene'),world:new URL(location.href).searchParams.get('world')}});
      assert.equal(worker.script,new URL('./sw.js',base+game).href,'existing 11520 worker owns the refreshed entry');
      assert.equal(worker.scope,new URL('./',base+game).href);
      assert.equal(worker.updateViaCache,'none');
      assert.equal(worker.scene,'membrane-r0','controlled navigation must preserve the explicit R0 route');
      assert.equal(worker.world,'12682','controlled navigation must preserve the shared12682 presentation route');
      report.serviceWorker.push({viewport,...worker});
      await page.waitForFunction(()=>{const p=globalThis.__K11520_WORLD_COORDS__?.physical;return !!globalThis.__K11520_SIMULATION_EXCHANGE__&&p&&['x','y','z'].every(a=>Number.isFinite(p[a]))},null,{timeout:45000});
      assert.deepEqual(await financial(),book);assert.deepEqual(await playerSave(),save);
      assert.deepEqual(errors,[]);report.viewports.push(viewport);console.log(`R0 ${viewport.width}x${viewport.height}: functional checks PASS`);await context.close();
    }
    // The R0 route survives a missing 3D dependency, while retaining a visible
    // close/retry surface when governed JSON is missing. No invented defaults.
    // Intercept governed-data errors deterministically, independent of the
    // already-tested service-worker lane above.
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await context.route('https://**',route=>route.abort());
    const page=await context.newPage();await page.goto(sceneUrl,{waitUntil:'domcontentloaded'});await page.waitForSelector('#membraneEnter',{timeout:15000});
    assert.equal(await page.locator('.membraneWorld').count(),3);await page.screenshot({path:`${out}/r0-390x844-no-cdn.png`});report.screenshots.push(`${out}/r0-390x844-no-cdn.png`);
    await context.route('**/assets/world-pack.json',route=>route.fulfill({status:404,body:'not found'}));
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('#membraneRetry',{timeout:15000});assert.equal(await page.locator('.membraneWorld').count(),0);
    await page.screenshot({path:`${out}/r0-390x844-missing-data.png`});report.screenshots.push(`${out}/r0-390x844-missing-data.png`);
    await context.unroute('**/assets/world-pack.json');await page.locator('#membraneRetry').tap();await page.waitForSelector('#membraneEnter');
    await context.close();report.checks=['all three world selections and entry/return','XYZ positive/negative in all three projections','touch elevator displayed and model floor','mirror and forward state','full route/reset/reopen/reload','existing 11520 worker scope and revalidation registration preserve explicit R0 route','existing PlayerLife and finance unchanged','wallet provider trap','3D CDN unavailable','governed map failure and retry'];
    report.FUNCTIONAL_QA='PASS';console.log('R0 browser functional QA PASS; screenshots require visual review');
  }catch(error){report.FUNCTIONAL_QA='FAIL';report.error=String(error);throw error}
  finally{await fs.writeFile(`${out}/r0-browser-report.json`,JSON.stringify(report,null,2)+'\n');await browser.close()}
  process.exit(0);
}

const OUT='artifacts/11520-visual-qa';
await fs.mkdir(OUT,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.K11520_CHROMIUM_PATH?{executablePath:process.env.K11520_CHROMIUM_PATH}:{})});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
// Plane-map fixed-controller regression; fresh floating input has native QA.
await page.addInitScript(()=>localStorage.setItem('k11520.ui.settings',JSON.stringify({profile:'FULL'})));
await page.addInitScript(()=>{try{if(!localStorage.getItem('k11520.joystick.plane'))localStorage.setItem('k11520.joystick.plane','XZ')}catch{}});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
const GAME=(process.env.K11520_BASE_URL||'http://127.0.0.1:4173')+'/K%E7%B7%9A%E8%A5%BF%E9%81%8A%E8%A8%98/temples/11520/game-5d.html';
const enter=async()=>{await page.waitForFunction(()=>globalThis.__K11520_XYZ_MAP_NAV_INSTALLED__===true&&globalThis.__K11520_XYZ_INPUT_AUTHORITY__?.legacyXZBubbleSuppressed===true,null,{timeout:45000});if(await page.locator('#intro11520').isVisible().catch(()=>false))await page.locator('#enter11520').click().catch(()=>{});await page.waitForTimeout(800);assert.deepEqual(errors,[],'page errors: '+errors.join('\n'));await page.waitForFunction(()=>globalThis.__K11520_XYZ_INPUT_AUTHORITY__?.legacyXZBubbleSuppressed===true,null,{timeout:3000});await page.waitForFunction(()=>{const nav=globalThis.__K11520_XYZ_MAP_NAVIGATION__;return globalThis.__K11520_XYZ_MAP_NAV_INSTALLED__===true&&nav?.legacyXZPreserved===false&&nav.worldTargetAuthority===true&&nav.collisionAuthority==='game-5d-main.moveManual'&&typeof nav.setWorldTarget==='function'&&typeof nav.start==='function'&&typeof nav.stop==='function'},null,{timeout:3000})};
await page.goto(GAME,{waitUntil:'domcontentloaded',timeout:30000});await enter();
await page.locator('#kspaceViewXYZ').click();
await page.waitForFunction(()=>globalThis.__K11520_PLANE_MAP__?.mode==='XZ',null,{timeout:3000});
assert.ok(await page.locator('#minimap').count(),'minimap missing');
assert.ok(await page.locator('.k11520PlaneMapOverlay').count(),'plane map overlay missing');

const tapCenter=async(id)=>{const b=await page.locator('#knob').boundingBox();assert.ok(b,'joystick thumb missing');const p={pointerId:id,pointerType:'touch',clientX:b.x+b.width/2,clientY:b.y+b.height/2,buttons:1};await page.dispatchEvent('#joy','pointerdown',p);await page.waitForTimeout(70);await page.dispatchEvent('#joy','pointerup',{...p,buttons:0});await page.waitForTimeout(260)};
const plane=async()=>page.evaluate(()=>structuredClone(globalThis.__K11520_PLANE_MAP__));
const coords=async()=>page.evaluate(()=>structuredClone(globalThis.__K11520_WORLD_COORDS__?.physical||{x:0,y:0,z:0}));
const mapTap=async(fx,fy,id)=>{const b=await page.locator('#minimap').boundingBox();assert.ok(b,'minimap box missing');const p={pointerId:id,pointerType:'touch',clientX:b.x+b.width*fx,clientY:b.y+b.height*fy,buttons:1};await page.dispatchEvent('#minimap','pointerdown',p);await page.waitForTimeout(40);await page.dispatchEvent('#minimap','pointerup',{...p,buttons:0});await page.waitForTimeout(120)};
const worldCanvasTap=async(fx,fy,id)=>{const b=await page.locator('#three').boundingBox();assert.ok(b,'3D canvas missing');const p={pointerId:id,pointerType:'touch',clientX:b.x+b.width*fx,clientY:b.y+b.height*fy,buttons:1};await page.dispatchEvent('#three','pointerdown',p);await page.waitForTimeout(45);await page.dispatchEvent('#three','pointerup',{...p,buttons:0});await page.waitForTimeout(160)};
const startPlaneNav=async()=>{assert.equal(await page.locator('#xyzWaypointAction').count(),1,'waypoint action missing');const started=await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.start?.()===true);assert.equal(started,true,'waypoint navigation failed to start');await page.waitForFunction(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active===true,null,{timeout:2000})};
const cancelPlaneNav=async(id)=>{const b=await page.locator('#joy').boundingBox();assert.ok(b);const p={pointerId:id,pointerType:'touch',clientX:b.x+b.width*.80,clientY:b.y+b.height*.50,buttons:1};await page.dispatchEvent('#joy','pointerdown',p);await page.waitForTimeout(50);await page.dispatchEvent('#joy','pointerup',{...p,buttons:0});await page.waitForTimeout(120)};

let m=await plane();assert.equal(m.mode,'XZ');assert.equal(m.hAxis,'X');assert.equal(m.vAxis,'Z');assert.equal(m.depthAxis,'Y');assert.equal(m.normalAxis,'KY');
await page.screenshot({path:`${OUT}/11520-plane-map-xz.png`,fullPage:true});

await tapCenter(701);await page.waitForFunction(()=>globalThis.__K11520_PLANE_MAP__?.mode==='XY',null,{timeout:2000});m=await plane();assert.equal(m.hAxis,'X');assert.equal(m.vAxis,'Y');assert.equal(m.depthAxis,'Z');assert.equal(m.normalAxis,'KZ');
const xy0=await coords();await mapTap(.72,.34,711);await page.waitForFunction(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.target&&globalThis.__K11520_XYZ_MAP_NAVIGATION__.mode==='XY',null,{timeout:2000});
const xyt=await page.evaluate(()=>structuredClone(globalThis.__K11520_XYZ_MAP_NAVIGATION__.target));assert.ok(xyt.x>xy0.x);assert.ok(xyt.y>=xy0.y);assert.equal(Number(xyt.z.toFixed(3)),Number(xy0.z.toFixed(3)));
await startPlaneNav();await page.waitForFunction(([x,y])=>{const p=globalThis.__K11520_WORLD_COORDS__?.physical||{};return Math.abs((p.x||0)-x)>.12||Math.abs((p.y||0)-y)>.12},[xy0.x,xy0.y],{timeout:4000});
await cancelPlaneNav(712);assert.equal(await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active),false);
await page.screenshot({path:`${OUT}/11520-plane-map-xy.png`,fullPage:true});

// The dedicated controller QA already proves the live XZ -> XY -> YZ center-tap cycle.
// Reloading a persisted YZ mode keeps this plane-map test focused on YZ projection/navigation itself.
await page.evaluate(()=>localStorage.setItem('k11520.joystick.plane','YZ'));
await page.reload({waitUntil:'domcontentloaded',timeout:30000});await enter();
await page.locator('#kspaceViewXYZ').click();
await page.waitForFunction(()=>globalThis.__K11520_PLANE_MAP__?.mode==='YZ',null,{timeout:3000});m=await plane();assert.equal(m.hAxis,'Y');assert.equal(m.vAxis,'Z');assert.equal(m.depthAxis,'X');assert.equal(m.normalAxis,'KX');
const yz0=await coords();await mapTap(.70,.66,721);await page.waitForFunction(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.target&&globalThis.__K11520_XYZ_MAP_NAVIGATION__.mode==='YZ',null,{timeout:2000});
const yzt=await page.evaluate(()=>structuredClone(globalThis.__K11520_XYZ_MAP_NAVIGATION__.target));assert.equal(Number(yzt.x.toFixed(3)),Number(yz0.x.toFixed(3)));assert.ok(Math.abs(yzt.y-yz0.y)>.1||Math.abs(yzt.z-yz0.z)>.1);
await startPlaneNav();await page.waitForTimeout(180);
// Read intent and the committed physical result together from the one actor
// clock. Navigation no longer writes a competing public joystick vector.
const yzNav=await page.evaluate(()=>{const motion=globalThis.__K11520_LOCAL_MOTION__;return {active:globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active,mode:globalThis.__K11520_XYZ_MAP_NAVIGATION__?.mode,intentDelta:structuredClone(motion?.intentDelta||{}),position:structuredClone(motion?.position||{}),physical:structuredClone(globalThis.__K11520_WORLD_COORDS__?.physical||{}),status:motion?.status,distanceMoved:motion?.distanceMoved}});assert.equal(yzNav.active,true);assert.equal(yzNav.mode,'YZ');assert.ok(Math.abs(Number(yzNav.intentDelta.y)||0)>.01||Math.abs(Number(yzNav.intentDelta.z)||0)>.01,'YZ waypoint must publish Y/Z movement intent: '+JSON.stringify(yzNav));
assert.equal(yzNav.status,'MOVING','YZ intent must commit physical movement in that same frame: '+JSON.stringify(yzNav));assert.ok(yzNav.distanceMoved>0);assert.deepEqual(yzNav.position,yzNav.physical);assert.ok(Math.abs(yzNav.physical.y-yz0.y)>.01||Math.abs(yzNav.physical.z-yz0.z)>.01,'YZ waypoint must make physical Y/Z progress');assert.equal(Number(yzNav.physical.x.toFixed(3)),Number(yz0.x.toFixed(3)),'YZ motion must preserve physical X');assert.ok(Math.abs(Number(yzNav.intentDelta.x)||0)<1e-10,'YZ intent must preserve X');
await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.stop?.('YZ plane map QA stop'));await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active),false);await page.screenshot({path:`${OUT}/11520-plane-map-yz.png`,fullPage:true});

const world0=await coords(),worldTarget={x:world0.x+1.2,y:world0.y+1.1,z:world0.z-1.0};
await page.evaluate(target=>{const nav=globalThis.__K11520_XYZ_MAP_NAVIGATION__;nav.setWorldTarget(target,{mode:'WORLD',source:'WORLD_ENTITY'});nav.start()},worldTarget);
await page.waitForFunction(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active===true&&globalThis.__K11520_XYZ_MAP_NAVIGATION__?.source==='WORLD_ENTITY'&&globalThis.__K11520_XYZ_MAP_NAVIGATION__?.worldTargetAuthority===true,null,{timeout:2000});
const publishedTarget=await page.evaluate(()=>structuredClone(globalThis.__K11520_XYZ_MAP_NAVIGATION__.target));for(const k of ['x','y','z'])assert.equal(Number(publishedTarget[k].toFixed(3)),Number(worldTarget[k].toFixed(3)));
await page.waitForFunction(([x,y,z])=>{const p=globalThis.__K11520_WORLD_COORDS__?.physical||{};return Math.hypot((p.x||0)-x,(p.y||0)-y,(p.z||0)-z)>.16},[world0.x,world0.y,world0.z],{timeout:4000});
await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__.stop('WORLD target QA stop'));

// A fixed screen pixel is not a ground fixture once market-life actors roam.
// Select actual empty world through the existing read-only hit-test, then send
// a real browser click. Keep the canonical WORLD_GROUND and XYZ assertions.
const tap0=await coords();let groundNavigationActive=false;
const groundPickerTrace=[],triedGroundPoints=new Set();let groundPickerError=null;
await page.evaluate(()=>{
  const fixture={sequence:0,lastRoute:null},canvas=document.querySelector('#three');
  fixture.read=point=>{const nav=globalThis.__K11520_XYZ_MAP_NAVIGATION__,owner=point?document.elementFromPoint(point.x,point.y):null;return {at:performance.now(),physical:{...globalThis.__K11520_WORLD_COORDS__?.physical},navigation:nav?{active:nav.active,source:nav.source,mode:nav.mode,target:nav.target?{...nav.target}:null}:null,routeSequence:fixture.sequence,lastRoute:fixture.lastRoute,pointOwner:point?{id:owner?.id||null,tag:owner?.tagName||null}:null}};
  fixture.onRoute=event=>{const d=event.detail||{};fixture.sequence++;fixture.lastRoute={at:performance.now(),route:d.route,entityType:d.entityType,entityId:d.entityId,x:d.x,y:d.y,z:d.z}};
  canvas.addEventListener('k11520:world-tap',fixture.onRoute);globalThis.__K11520_QA_GROUND_PICKER__=fixture;
});
try{
  for(let attempt=0;attempt<8&&!groundNavigationActive;attempt++){
    const pick=await page.evaluate(tried=>{
      const canvas=document.querySelector('#three'),r=canvas.getBoundingClientRect(),began=performance.now(),radius=10,step=20,visited=new Set(tried),domCache=new Map();
      const before=__K11520_QA_GROUND_PICKER__.read(),stats={candidates:0,triedRejected:0,domReads:0,domRejected:0,canonicalReads:0,canonicalRejected:0,firstDomBlock:null,lastDomBlock:null};
      const canvasAt=(x,y)=>{const key=x+','+y;if(!domCache.has(key)){const owner=document.elementFromPoint(x,y);stats.domReads++;domCache.set(key,owner===canvas);if(owner!==canvas){const blocked={x,y,id:owner?.id||null,tag:owner?.tagName||null};stats.firstDomBlock??=blocked;stats.lastDomBlock=blocked}}return domCache.get(key)};
      const ys=[];for(let y=Math.max(0,r.top)+radius;y<=Math.min(innerHeight,r.bottom)-radius;y+=step)ys.push(y);if(innerWidth<=innerHeight)ys.reverse();
      const finish=point=>({point,before,stats:{...stats,elapsedMs:performance.now()-began},canvasRect:{x:r.x,y:r.y,width:r.width,height:r.height},radius,step});
      for(const y of ys)for(let x=Math.max(0,r.left)+radius;x<=Math.min(innerWidth,r.right)-radius;x+=step){
        stats.candidates++;if(visited.has(x+','+y)){stats.triedRejected++;continue}
        if(![-radius,0,radius].every(dx=>[-radius,0,radius].every(dy=>canvasAt(x+dx,y+dy)))){stats.domRejected++;continue}
        stats.canonicalReads++;if(!__K11520_CAMERA__.isWorldGestureArea(x,y,radius)){stats.canonicalRejected++;continue}
        return finish({x,y});
      }
      return finish(null);
    },[...triedGroundPoints]);
    const row={attempt:attempt+1,...pick};groundPickerTrace.push(row);
    if(!pick.point){row.after=await page.evaluate(()=>__K11520_QA_GROUND_PICKER__.read());continue}
    const ground=pick.point;triedGroundPoints.add(ground.x+','+ground.y);
    await page.mouse.click(ground.x,ground.y);
    groundNavigationActive=await page.waitForFunction(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__?.active===true&&globalThis.__K11520_XYZ_MAP_NAVIGATION__?.source==='WORLD_GROUND'&&globalThis.__K11520_XYZ_MAP_NAVIGATION__?.mode==='WORLD',null,{timeout:750}).then(()=>true,()=>false);
    row.navigationStarted=groundNavigationActive;row.after=await page.evaluate(point=>__K11520_QA_GROUND_PICKER__.read(point),ground);
    if(!groundNavigationActive&&await page.locator('#sheet.open').isVisible()){await page.locator('#sheetClose').click();row.entitySheetClosed=true}
  }
  assert.equal(groundNavigationActive,true,'a fresh empty-world click must start canonical WORLD_GROUND navigation');
  const groundTarget=await page.evaluate(()=>structuredClone(globalThis.__K11520_XYZ_MAP_NAVIGATION__.target));assert.equal(Number(groundTarget.y.toFixed(3)),0);assert.ok(Math.abs(groundTarget.x-tap0.x)>.1||Math.abs(groundTarget.z-tap0.z)>.1,'world tap did not create a distinct XYZ target');
  await page.waitForFunction(([x,y,z])=>{const p=globalThis.__K11520_WORLD_COORDS__?.physical||{};return Math.hypot((p.x||0)-x,(p.y||0)-y,(p.z||0)-z)>.12},[tap0.x,tap0.y,tap0.z],{timeout:4000});
  await page.screenshot({path:`${OUT}/11520-world-tap-xyz.png`,fullPage:true});
  await page.evaluate(()=>globalThis.__K11520_XYZ_MAP_NAVIGATION__.stop('WORLD canvas tap QA stop'));
}catch(error){groundPickerError=String(error?.stack||error).slice(0,4000);throw error}
finally{
  const final=await page.evaluate(()=>__K11520_QA_GROUND_PICKER__.read()).catch(()=>null);
  if(groundPickerTrace.length&&!groundPickerTrace.at(-1).after)groundPickerTrace.at(-1).after=final;
  await fs.writeFile(`${OUT}/11520-plane-map-ground-picker.json`,JSON.stringify({head:process.env.K11520_SOURCE_SHA||null,profile:page.viewportSize(),status:groundPickerError?'FAIL':'WORLD_GROUND_VERIFIED',error:groundPickerError,beforePhysical:tap0,attemptLimit:8,attempts:groundPickerTrace,final},null,2));
  if(groundPickerError)await page.screenshot({path:`${OUT}/11520-plane-map-ground-picker-failure.png`,fullPage:true,timeout:1500}).catch(()=>{});
  await page.evaluate(()=>{const fixture=globalThis.__K11520_QA_GROUND_PICKER__;document.querySelector('#three')?.removeEventListener('k11520:world-tap',fixture?.onRoute);delete globalThis.__K11520_QA_GROUND_PICKER__}).catch(()=>{});
}

const authority=await page.evaluate(()=>structuredClone(globalThis.__K11520_XYZ_INPUT_AUTHORITY__));
assert.equal(authority.authoritative,true);assert.equal(authority.legacyXZBubbleSuppressed,true);
assert.deepEqual(errors,[],'page errors after XYZ navigation: '+errors.join('\n'));
await browser.close();
console.log('11520 authoritative XYZ input + plane maps + canonical WORLD target + direct 3D world tap routing browser QA PASS');


async function createCockpitReadFixture(){
  // Independent deterministic mock observations. No account ownership or live
  // token holdings are inferred from this test fixture.
  const payload=JSON.parse(await fs.readFile(new URL('../../18911/contracts.json',import.meta.url),'utf8'));
  const codec=await import(new URL('../../../assets/ethers-5.7.2.umd.min.js',import.meta.url));
  const E=(codec.default||codec.ethers||globalThis.ethers).utils;
  const addresses={KGEN:payload.dependencies.kgen.address,KAIOS:payload.dependencies.kaios.address,REGISTRY:payload.dependencies.registry.address,
    FURNACE:'0x2222222222222222222222222222222222222222',CONVERTER:'0x14c0ec394bf76231889075f87f18a6f2bbc9cbd2',KUFO:'0x874203c27888bbe4e8ee517e0950730e8940c366',KSHIP:'0x4f08c9d310a7afafc591cd7259c0a5fc547c9481'};
  const calls={},code={},balances={};
  const add=(to,signature,args,result)=>{const iface=new E.Interface(['function '+signature]),fragment=Object.values(iface.functions)[0];calls[to.toLowerCase()+':'+iface.encodeFunctionData(fragment,args).toLowerCase()]=iface.encodeFunctionResult(fragment,result)};
  for(const symbol of ['KGEN','KAIOS','KUFO','KSHIP']){add(addresses[symbol],'symbol() view returns(string)',[],[symbol]);add(addresses[symbol],'decimals() view returns(uint8)',[],[18])}
  for(const [role,label] of [['FURNACE','KAIOS.ORGAN.FURNACE.18911'],['CONVERTER','KAIOS.ORGAN.KSHIP.CONVERTER']])add(addresses.REGISTRY,'organ(bytes32) view returns(address)',[E.id(label)],[addresses[role]]);
  for(const role of ['FURNACE','CONVERTER','KUFO','KSHIP'])for(const [method,target] of [['organRegistry','REGISTRY'],['kgen','KGEN'],['kaios','KAIOS'],['canonicalKufo','KUFO'],['kufo','KUFO'],['kship','KSHIP']])add(addresses[role],method+'() view returns(address)',[],[addresses[target]]);
  for(const dep of Object.values(payload.dependencies))code[dep.address.toLowerCase()]=dep.code;
  for(const role of ['FURNACE','CONVERTER','KUFO','KSHIP'])code[addresses[role].toLowerCase()]='0x60016000556000';
  const accounts=['0x1111111111111111111111111111111111111111','0x3333333333333333333333333333333333333333'];
  for(const [index,amounts] of [['1234.5','9876.54321','0','55.25'],['8','9','10','11']].entries())for(const [i,symbol] of ['KGEN','KAIOS','KUFO','KSHIP'].entries())balances[addresses[symbol].toLowerCase()+':'+accounts[index]]=E.hexZeroPad(E.parseUnits(amounts[i],18).toHexString(),32);
  return {synthetic:true,addresses,accounts,calls,code,balances,blockNumber:'0x8202221',blockHash:'0x'+'a'.repeat(64)};
}

async function checkCockpitCandidate(){
  const {resolve,join}=await import('node:path'),{readFile,writeFile}=fs;
  const dir=resolve(process.env.K11520_R0_OUTPUT||'artifacts/11520-visual-qa');await fs.mkdir(dir,{recursive:true});
  const source={sourceMain:null,sourceSha:process.env.K11520_SOURCE_SHA||null,virtualTree:process.env.K11520_R0_PREVIEW_TREE||null},fixture=await createCockpitReadFixture();
  const base=(process.env.K11520_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,''),url=base+'/K%E7%B7%9A%E8%A5%BF%E9%81%8A%E8%A8%98/temples/11520/game-5d.html?world=12682';
  const runId=new Date().toISOString().replace(/[:.]/g,'-'),report={runId,sourceMain:source.sourceMain,virtualTree:source.virtualTree,sourceSha:source.sourceSha,url,result:'RUNNING',FUNCTIONAL_QA:'RUNNING',VISUAL_QA:'SCREENSHOTS_REQUIRE_REVIEW',cases:[],screenshots:[],scope:'Owned Chrome viewport/touch emulation of the official shared cockpit route. Clearly synthetic deterministic EIP1193 fixtures exercise read-only UI; not real wallet holdings or real payment. Warm reload is with this release worker, not an old-worker migration or offline acceptance.'};
  const browser=await chromium.launch({headless:true,...(process.env.K11520_CHROMIUM_PATH?{executablePath:process.env.K11520_CHROMIUM_PATH}:{})});
  let p,current;
  try{
    for(const viewport of [{width:390,height:844},{width:844,height:390}]){
      const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'allow'}),errors=[];current={viewport,result:'RUNNING',checks:[]};report.cases.push(current);
      await context.addInitScript(f=>{
        const listeners=new Map(),a=f.accounts[0],state={account:a,chain:'0x38',mode:'good',hold:false,held:[],trace:[]};
        state.emit=(name,value)=>{for(const listener of listeners.get(name)||[])listener(value)};
        state.setAccount=value=>{state.account=value;state.emit('accountsChanged',value?[value]:[])};
        state.setChain=value=>{state.chain=value;state.emit('chainChanged',value)};
        state.release=()=>{for(const resolve of state.held.splice(0))resolve();state.hold=false};
        globalThis.__R0_COCKPIT_MOCK__=state;
        const provider={isMetaMask:true,on(name,listener){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(listener)},removeListener(name,listener){listeners.get(name)?.delete(listener)},async request({method,params=[]}){
          state.trace.push({method,params:structuredClone(params),account:state.account,at:performance.now()});
          if(method==='eth_accounts')return state.account?[state.account]:[];
          if(method==='eth_chainId')return state.chain;
          if(method==='eth_getBalance')return '0x1';
          if(method==='eth_blockNumber')return f.blockNumber;
          if(method==='eth_getBlockByNumber'||method==='eth_getBlockByHash')return {number:f.blockNumber,hash:state.mode==='zeroHash'?'0x'+'0'.repeat(64):f.blockHash,parentHash:'0x'+'b'.repeat(64),timestamp:'0x'+Math.floor(Date.now()/1000).toString(16)};
          if(state.mode==='reject')throw new Error('SYNTHETIC_READ_REJECTED');
          if(method==='eth_getCode')return f.code[String(params[0]).toLowerCase()]||'0x';
          if(method==='eth_call'){
            const to=String(params[0]?.to||'').toLowerCase(),data=String(params[0]?.data||'').toLowerCase();
            if(data.startsWith('0x70a08231')){
              const account='0x'+data.slice(-40),value=f.balances[to+':'+account];
              if(to===f.addresses.KSHIP.toLowerCase()&&state.hold)await new Promise(resolve=>state.held.push(resolve));
              if(to===f.addresses.KSHIP.toLowerCase()&&state.mode==='emptyKship')return '0x';
              if(value===undefined)throw new Error('SYNTHETIC_BALANCE_ACCOUNT_UNCONFIGURED');return value;
            }
            const value=f.calls[to+':'+data];if(value===undefined)throw new Error('SYNTHETIC_CALL_UNCONFIGURED '+to+' '+data);return value;
          }
          throw new Error('SYNTHETIC_METHOD_FORBIDDEN '+method);
        }};
        Object.defineProperty(globalThis,'ethereum',{configurable:true,value:provider});
      },fixture);
      await context.route(/https?:\/\/[^/]*(?:binance|publicnode|ankr|llamarpc|bsc-dataseed)[^/]*/i,r=>r.abort());
      p=await context.newPage();p.setDefaultTimeout(15000);p.on('pageerror',error=>errors.push(String(error)));
      const response=await p.goto(url,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200,'shared cockpit entry must return HTTP200');if(source.virtualTree)assert.equal(response.headers()['x-kgen-r0-tree'],source.virtualTree);
      await p.waitForFunction(()=>document.querySelector('#rail [data-organ="elevator"]')&&globalThis.__K11520_SIMULATION_EXCHANGE__&&globalThis.__R0_COCKPIT_MOCK__?.trace.some(x=>x.method==='eth_getBalance')&&document.documentElement.dataset.wallet11520==='CONNECTED',null,{timeout:45000});
      await p.waitForFunction(()=>document.querySelector('[data-k11520-product-version]')?.dataset.k11520ProductVersion==='V2.9.13',null,{timeout:30000});
      assert.equal(await p.locator('#kMembraneR0').count(),0,'official entry must begin in cockpit');
      const worker=await p.evaluate(async()=>{const registration=await navigator.serviceWorker.ready;return {active:registration.active?.scriptURL,controller:navigator.serviceWorker.controller?.scriptURL,caches:await caches.keys()}});assert.ok(worker.active?.endsWith('/sw.js'));
      await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#rail [data-organ="elevator"]')&&globalThis.__K11520_SIMULATION_EXCHANGE__&&globalThis.__R0_COCKPIT_MOCK__?.trace.some(x=>x.method==='eth_getBalance')&&document.documentElement.dataset.wallet11520==='CONNECTED',null,{timeout:45000});
      // The bootstrap mounts the version badge after its controls import; wallet readiness can arrive first.
      await p.waitForFunction(()=>document.querySelector('[data-k11520-product-version]')?.dataset.k11520ProductVersion==='V2.9.13',null,{timeout:30000});
      current.warmWorker=await p.evaluate(async()=>({controller:navigator.serviceWorker.controller?.scriptURL,caches:await caches.keys(),bootstrap:document.querySelector('script[src*="game-5d-bootstrap"]')?.getAttribute('src'),version:document.querySelector('[data-k11520-product-version]')?.dataset.k11520ProductVersion}));
      assert.ok(current.warmWorker.controller?.endsWith('/sw.js'));assert.ok(current.warmWorker.caches.includes('k11520-shell-20261129-v2.9.13'));assert.match(current.warmWorker.bootstrap,/v=273$/);assert.equal(current.warmWorker.version,'V2.9.13');
      const tap=async selector=>{const node=p.locator(selector);await node.scrollIntoViewIfNeeded();await node.tap()};
      async function organ(id){if(!await p.locator('#rail [data-organ="'+id+'"]:visible').count()){if(!await p.locator('#dockToggle:visible').count())await tap('#k11520UtilityMaster');await tap('#dockToggle')}await tap('#rail [data-organ="'+id+'"]')}
      const rows=()=>p.locator('[data-material-symbol]').evaluateAll(rows=>rows.map(row=>({symbol:row.dataset.materialSymbol,status:row.dataset.materialValueStatus,value:row.querySelector('output').textContent,source:row.querySelector('[data-material-source]').textContent,reason:row.querySelector('[data-material-reason]').textContent})));
      const trace=()=>p.evaluate(()=>structuredClone(__R0_COCKPIT_MOCK__.trace));
      const game=()=>p.evaluate(()=>{const b=__K11520_SIMULATION_EXCHANGE__.snapshot();return {physical:structuredClone(__K11520_WORLD_COORDS__.physical),hp:document.querySelector('#hp')?.textContent,kaios:document.querySelector('#topKaios')?.textContent,book:{mode:b.mode,wallet:b.wallet,sequence:b.sequence,orders:b.orders,positions:b.positions,receipts:b.receipts}}});
      async function read(){await tap('#readMaterialBalances');await p.waitForFunction(()=>!document.querySelector('#readMaterialBalances')?.disabled)}
      const beforeOpen=await trace();await organ('assets');await p.locator('[data-k11520-materials]').waitFor();assert.ok((await rows()).every(row=>row.status==='UNKNOWN'));assert.deepEqual(await trace(),beforeOpen,'opening asset card must not invoke new wallet reads');
      const gameBefore=await game();await read();let values=await rows();assert.deepEqual(values.map(row=>row.value),['1234.5','9876.54321','0','55.25']);assert.ok(values.every(row=>row.status==='VERIFIED_READ_ONLY'));assert.deepEqual(await game(),gameBefore);current.goodBalances=values;current.assetGeometry=await p.evaluate(()=>{const s=document.querySelector('#sheet'),b=document.querySelector('#readMaterialBalances').getBoundingClientRect();return{clientWidth:s.clientWidth,scrollWidth:s.scrollWidth,buttonWidth:b.width,buttonHeight:b.height}});assert.ok(current.assetGeometry.scrollWidth<=current.assetGeometry.clientWidth+1);assert.ok(current.assetGeometry.buttonHeight>=44);
      const goodShot=join(dir,'11520-r0-cockpit-'+runId+'-'+viewport.width+'x'+viewport.height+'-assets.png');await p.locator('[data-material-account]').scrollIntoViewIfNeeded();await p.screenshot({path:goodShot});report.screenshots.push(goodShot);
      const beforeReopen=await trace();await tap('#sheetClose');await organ('assets');assert.deepEqual(await rows(),values);assert.deepEqual(await trace(),beforeReopen);
      await p.evaluate(()=>__R0_COCKPIT_MOCK__.mode='emptyKship');await read();values=await rows();assert.equal(values.find(r=>r.symbol==='KSHIP').status,'UNKNOWN');assert.equal(values.find(r=>r.symbol==='KSHIP').value,'未知');assert.equal(values.find(r=>r.symbol==='KUFO').value,'0');current.emptyResponse=values;
      await p.evaluate(()=>__R0_COCKPIT_MOCK__.mode='reject');await read();assert.ok((await rows()).every(row=>row.status==='UNKNOWN'));current.rejectedStatus=await p.locator('p[data-material-status]').textContent();
      await p.evaluate(()=>__R0_COCKPIT_MOCK__.mode='zeroHash');await read();assert.ok((await rows()).every(row=>row.status==='UNKNOWN'));current.zeroBlockAnchor='WHOLE_OBSERVATION_UNKNOWN';
      await p.evaluate(()=>{__R0_COCKPIT_MOCK__.mode='good';__R0_COCKPIT_MOCK__.setChain('0x61')});await p.waitForFunction(()=>document.querySelector('[data-material-chain]')?.textContent.includes('97'));values=await rows();assert.ok(values.every(row=>row.status==='UNKNOWN'));const wrongBefore=await trace();await read();assert.deepEqual(await trace(),wrongBefore);current.wrongChain=values;
      await p.evaluate(()=>__R0_COCKPIT_MOCK__.setChain('0x38'));await p.waitForFunction(()=>document.querySelector('[data-material-chain]')?.textContent.includes('56')&&document.documentElement.dataset.wallet11520==='CONNECTED');
      await p.evaluate(()=>__R0_COCKPIT_MOCK__.hold=true);await tap('#readMaterialBalances');await p.waitForFunction(()=>__R0_COCKPIT_MOCK__.held.length>0);
      await p.evaluate(account=>__R0_COCKPIT_MOCK__.setAccount(account),fixture.accounts[1]);await p.waitForFunction(account=>document.querySelector('[data-material-account]')?.textContent===account,fixture.accounts[1]);assert.ok((await rows()).every(row=>row.status==='UNKNOWN'));
      await p.evaluate(()=>__R0_COCKPIT_MOCK__.release());await p.waitForFunction(()=>!document.querySelector('#readMaterialBalances')?.disabled);assert.ok((await rows()).every(row=>row.status==='UNKNOWN'),'late account-A read must not publish into accountB');current.staleAccountResponse='REJECTED';
      await read();values=await rows();assert.deepEqual(values.map(row=>row.value),['8','9','10','11']);assert.ok(values.every(row=>row.status==='VERIFIED_READ_ONLY'));current.accountB=values;
      await tap('#cockpitElevator');await p.locator('#kMembraneR0:modal').waitFor();await p.locator('#membraneCandidateTools').waitFor();assert.equal(await p.locator('#sheet.open').count(),0);
      const eraCatalog=await p.evaluate(()=>__K11520_MEMBRANE_R0__.snapshot().gameEras.catalog);
      const expectedRanks=['修練佛','魔王','凡人','龍','神仙','神明','神君（玉皇大帝）','外星人','變形金剛','十三生肖','人類','萬靈'];
      assert.deepEqual(eraCatalog.map(era=>[era.id,era.rank,era.rankLabel,era.ctOffsetDays]),['WEST_JOURNEY','THREE_KINGDOMS','TRUMP',...Array.from({length:9},(_,i)=>'CT_PLUS_'+(i+1))].map((id,i)=>[id,i+1,expectedRanks[i],i<3?null:i-2]));
      assert.deepEqual(eraCatalog[9].subtypes,['鼠','牛','虎','兔','龍','蛇','馬','羊','猴','雞','狗','豬','AI類']);current.fixed12Catalog='INDEPENDENT_MAPPING_MATCH';
      assert.equal((await p.evaluate(()=>__K11520_MEMBRANE_R0__.snapshot())).travel.fuelBalanceKship,'0');
      const beforePay=await trace();await tap('#membraneFareSummary');await tap('#membraneRealPayment');assert.match(await p.locator('#membraneRealPaymentStatus').textContent(),/聚寶盆引擎/);assert.equal(await p.locator('#membraneCandidateTools').getAttribute('data-real-payment-status'),'UNCONFIGURED');assert.deepEqual(await trace(),beforePay);
      await tap('#membraneFareSummary');await tap('#membraneWorlds .membraneWorld:first-child');await tap('#membraneEnter');await tap('#membraneFareSummary');await p.locator('#membraneEraTarget').selectOption('TRUMP');await tap('#membraneLoadDemoFuel');const r0Game=await game();await tap('#membraneTravel');let state=await p.evaluate(()=>__K11520_MEMBRANE_R0__.snapshot());assert.equal(state.travel.currentEra,'TRUMP');assert.equal(state.travel.fuelBalanceKship,'9800');assert.equal(state.travel.currentFloor,3);
      await tap('#membraneReplayTravel');assert.deepEqual(await p.evaluate(()=>__K11520_MEMBRANE_R0__.snapshot()),state);await tap('#membraneTravel');assert.deepEqual(await p.evaluate(()=>__K11520_MEMBRANE_R0__.snapshot()),state);assert.equal(await p.locator('#membraneCandidateTools').getAttribute('data-travel-status'),'ALREADY_AT_FLOOR');assert.deepEqual(await game(),r0Game);current.localFeeRegression=state.travel;
      assert.match(await p.locator('#membraneEraTargetDescription').textContent(),/第 3 等/);assert.match(await p.locator('#membraneCandidateTools').textContent(),/不表示歷史先後或等距時間/);
      const paidShot=join(dir,'11520-r0-cockpit-'+runId+'-'+viewport.width+'x'+viewport.height+'-elevator.png');await p.locator('#membraneRealPaymentStatus').scrollIntoViewIfNeeded();await p.screenshot({path:paidShot});report.screenshots.push(paidShot);
      await tap('#membraneClose');await organ('elevator');await p.locator('#kMembraneR0:modal').waitFor();await tap('#membraneClose');
      const allCalls=await trace();assert.ok(allCalls.every(c=>['eth_accounts','eth_chainId','eth_getBalance','eth_blockNumber','eth_getBlockByNumber','eth_getBlockByHash','eth_getCode','eth_call'].includes(c.method)));current.providerTrace=allCalls;assert.deepEqual(errors,[]);current.pageErrors=errors;
      current.checks=['Official cockpit entry, shared elevator opener from assets and organ dock; warm release-worker reload/version273','Four exact mocked ERC20 amounts with truezero distinguished from empty response, rejects, wrongchain and stale-account late response','Opening/closing/reopening assets does not start token reads; existing asset repaint retains the card and handlers','Single original wallet session; allowlisted read-only RPC only; real payee status visible UNCONFIGURED, no transaction','Local synthetic 10200 fee/9800 balance, receipt replay/same destination no debit; original game checkpoint unchanged'];current.result='PASS';await context.close();p=null;console.log('COCKPIT_UI_PASS '+viewport.width+'x'+viewport.height);
    }
    report.result='PASS';report.FUNCTIONAL_QA='PASS';
  }catch(error){report.result='FAIL';report.FUNCTIONAL_QA='FAIL';report.error=String(error.stack||error);if(current)current.result='FAIL';if(p&&!p.isClosed()){report.failureDom=await p.locator('body').innerText().catch(()=>null);const shot=join(dir,'11520-r0-cockpit-'+runId+'-failure.png');await p.screenshot({path:shot}).then(()=>report.screenshots.push(shot)).catch(()=>{})}throw error;
  }finally{const file=join(dir,'11520-r0-cockpit-report-'+runId+'.json');await writeFile(file,JSON.stringify(report,null,2)+'\n');console.log('COCKPIT_UI_REPORT '+file);await browser.close()}
}
