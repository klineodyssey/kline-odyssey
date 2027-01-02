import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {writeSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {loadNativeYouTubeFixture} from './fixtures/kaios-youtube/fixture-tools.mjs';
import {BANK_SERVICE,WORLD_REGISTRY,worldUrl,sharedGameUrl} from '../assets/kaios-world-registry.mjs';
const BASE=(process.env.KAIOS_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const OUT='artifacts/kaios-portal-qa';
const FUNDING_ONLY=process.argv.includes('--funding-only');
const VISITOR_ONLY=process.argv.includes('--visitor-only');
if(FUNDING_ONLY){
  assert.equal(process.env.GITHUB_ACTIONS,'true','--funding-only runs only in the isolated GitHub Actions browser job');
  const base=new URL(BASE);
  assert.ok(['127.0.0.1','localhost','[::1]'].includes(base.hostname),'funding UI QA requires the CI loopback static server');
  assert.equal(base.username,'');assert.equal(base.password,'');assert.equal(base.search,'');assert.equal(base.hash,'');
}
await fs.mkdir(OUT,{recursive:true});
const report={head:process.env.KAIOS_SOURCE_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),trackedDirty:!!execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim(),functional:'RUNNING',visual:'SCREENSHOTS_REQUIRE_DIRECT_REVIEW',checks:[],profiles:[],navigations:[],runtimeErrors:[],errors:[]};
if(FUNDING_ONLY)Object.assign(report,{mode:'UI_ONLY_NO_REAL_WALLET',realWallet:'NOT_TESTED',chainReads:0,transactionRequests:0});
let activeCheck='browser-launch';
function checkpoint(phase,status,error){
  const entry={head:report.head,mode:VISITOR_ONLY?'visitor-only':FUNDING_ONLY?'funding-only':'portal',phase,status};
  if(error)entry.error=String(error.stack||error).slice(0,4096);
  // Keep short failure evidence before cleanup; diagnostics never change the result.
  try{writeSync(2,`[kaios-portal-qa] ${JSON.stringify(entry)}\n`);}catch{}
}
async function runCheck(name,check){activeCheck=name;checkpoint(name,'START');await check();checkpoint(name,'PASS');}
checkpoint(activeCheck,'START');
const browser=await chromium.launch({headless:true,executablePath:process.env.KAIOS_CHROMIUM_EXECUTABLE||undefined,args:['--autoplay-policy=user-gesture-required']});
checkpoint(activeCheck,'PASS');
const shot=(page,name)=>page.screenshot({path:`${OUT}/${name}.png`});
const audio=page=>page.evaluate(async()=>{const {getKaiosAudio}=await import('./assets/kaios-audio.mjs');return getKaiosAudio().snapshot();});
async function reachable(page,selector){return page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{width:r.width,height:r.height,inView:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,hit:!!hit&&(hit===el||el.contains(hit))};});}
function assertExactRoute(actual,expected,label){
  const a=new URL(actual),e=new URL(expected);
  for(const field of ['origin','pathname','search','hash','username','password'])assert.equal(a[field],e[field],`${label}: ${field}`);
}
function portalRoutes(base){
  const root=new URL(base+'/');assert.ok(['http:','https:'].includes(root.protocol));
  assert.equal(root.username,'');assert.equal(root.password,'');assert.equal(root.search,'');assert.equal(root.hash,'');
  const quote=worldUrl('11520',root),host=worldUrl('12682',root),game=sharedGameUrl(root,'12682');
  assertExactRoute(quote,new URL('K線西遊記/temples/11520/index.html',root).href,'Taiwan quote registry');
  assertExactRoute(host,new URL('K線西遊記/temples/11520/game-5d.html?world=12682',root).href,'12682 game entry');
  assertExactRoute(game,host,'single shared engine registry');
  return {portal:root.href,quote,host,game};
}
async function qualifySharedSimulationSources(page,routes,gameDocument=page){
  // The native order lifecycle belongs to the existing settlement browser QA.
  // This entry test binds its actual HTTP modules to this checkout, without
  // adding a wallet/feed fixture or modifying the player's simulation ledger.
  const runtime='K線西遊記/temples/11520/runtime/',sources=[];
  for(const path of [runtime+'game-5d-main.mjs',runtime+'real-trading-order-intent.mjs',runtime+'kgen-margin-runtime.mjs',runtime+'evm-wallet-runtime.mjs','K線西遊記/temples/88888/index.html']){
    const url=new URL(path,routes.portal).href,response=await page.request.get(url);
    assert.ok(response.ok(),'shared simulation source must load: '+path);
    const actual=await response.body(),expected=await fs.readFile(new URL('../'+path,import.meta.url));
    assert.deepEqual(actual,expected,'shared entry source must match the tested checkout: '+path);
    sources.push({path,url,sha256:createHash('sha256').update(actual).digest('hex')});
  }
  assertExactRoute(sharedGameUrl(new URL(routes.portal),'88888'),routes.game,'88888 keeps the same simulation owner');
  const model=await gameDocument.evaluate(async root=>{
    const runtime=new URL('K線西遊記/temples/11520/runtime/',root),{C_PNL_MODEL,pnlForMove}=await import(new URL('kgen-margin-runtime.mjs',runtime).href);
    const book=globalThis.__K11520_SIMULATION_EXCHANGE__?.snapshot();
    return {pnlModel:C_PNL_MODEL,long:pnlForMove({entry:75000,mark:85000,side:'LONG',lots:1,c:1}),short:pnlForMove({entry:85000,mark:75000,side:'SHORT',lots:1,c:-1}),receiptModelPresent:!!book&&['orders','positions','receipts'].every(key=>Array.isArray(book[key]))};
  },routes.portal);
  assert.equal(model.pnlModel,'UNIVERSE_ENTRY_FLOOR_DELTA_C_LOTS_V1');
  assert.equal(model.long,1);assert.equal(model.short,1);assert.equal(model.receiptModelPresent,true,'live shared game exposes the existing simulation receipt model');
  return {scope:'HTTP_SOURCE_AND_PURE_MODEL_QUALIFICATION_ONLY',nativeOrderLifecycle:'NOT_EXECUTED_BY_PORTAL_TEST',sources,model};
}
async function clickRoute(page,selector,expected,visibleSelector,label){
  const href=await page.locator(selector).getAttribute('href'),failures=[];
  const failed=request=>{if(request.isNavigationRequest()&&request.frame()===page.mainFrame())failures.push({url:request.url(),error:request.failure()?.errorText||'UNKNOWN'});};
  page.on('requestfailed',failed);
  try{
    assert.equal(typeof href,'string',`${label}: link href`);assertExactRoute(new URL(href,page.url()).href,expected,`${label}: declared href`);
    await Promise.all([page.waitForURL(expected,{waitUntil:'domcontentloaded'}),page.locator(selector).click()]);
    assertExactRoute(page.url(),expected,`${label}: actual URL`);
    await page.locator(visibleSelector).waitFor({state:'visible'});
    let visible=await reachable(page,visibleSelector);
    if(visibleSelector==='canvas#three'){
      await page.waitForFunction(()=>globalThis.__K11520_3D_CONTROL__&&globalThis.__K11520_WORLD_COORDS__);
      // An actual game canvas legitimately has HUD over its centre. Require
      // a real interior world hit, not the old iframe-host centre predicate.
      visible=await page.locator(visibleSelector).evaluate(el=>{const r=el.getBoundingClientRect(),points=[.25,.5,.75].flatMap(x=>[.25,.5,.75].map(y=>({x:r.left+r.width*x,y:r.top+r.height*y}))),worldPoints=points.filter(p=>document.elementFromPoint(p.x,p.y)===el);return{width:r.width,height:r.height,inView:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,hit:worldPoints.length>0,worldPoints}});
    }
    assert.ok(visible.width>0&&visible.height>0&&visible.inView&&visible.hit,`${label}: visible reachable destination`);
    report.navigations.push({label,href,expected,actual:page.url(),visible,failures});
  }catch(error){report.navigations.push({label,href,expected,actual:page.url(),failures,failed:true});throw error;}
  finally{page.off('requestfailed',failed);}
}
async function verifyLegacyCards(){
  // Exercise the real core/hub links in CI. Destination pages are inspected as
  // documents only: their unrelated game, wallet and chain scripts do not run.
  const staticRoot=new URL(BASE+'/'),origin=staticRoot.origin;
  report.legacyCards=[];
  for(const [layout,base] of [['local',staticRoot],['pages-prefix',new URL('kline-odyssey/',staticRoot)]]){
    for(const [width,height] of [[390,844],[844,390]]){
      const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
      context.setDefaultTimeout(10000);context.setDefaultNavigationTimeout(20000);
      const page=await context.newPage(),destinations=new Set();
      const row={layout,width,height,mode:'LEGACY_CARD_DOCUMENT_NAVIGATION_ONLY',cards:[],screenshots:[],externalRequests:[],networkWrites:[],runtimeErrors:[]};
      report.legacyCards.push(row);
      page.on('pageerror',error=>row.runtimeErrors.push(String(error.stack||error)));
      await context.route('**/*',async intercepted=>{
        const request=intercepted.request(),url=new URL(request.url());
        if(!['GET','HEAD'].includes(request.method())){row.networkWrites.push({origin:url.origin,method:request.method()});await intercepted.abort('blockedbyclient');return;}
        if(url.origin!==origin){row.externalRequests.push({origin:url.origin,type:request.resourceType()});await intercepted.abort('blockedbyclient');return;}
        const upstream=new URL(url.href);
        if(layout==='pages-prefix'&&url.pathname.startsWith(base.pathname)){
          upstream.pathname=staticRoot.pathname+url.pathname.slice(base.pathname.length);
        }
        const destination=request.isNavigationRequest()&&request.frame()===page.mainFrame()&&destinations.has(url.pathname);
        if(destination||layout==='pages-prefix'){
          const response=await intercepted.fetch({url:upstream.href});
          const headers={...response.headers()};
          if(destination)headers['content-security-policy']="script-src 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'";
          await intercepted.fulfill({response,headers});return;
        }
        await intercepted.continue();
      });
      const legacy=new URL('K線西遊記/game/kline-5d/index.html',base),selector='#universe-nodes a.kgen-entry-card';
      try{
        const response=await page.goto(legacy.href,{waitUntil:'load'});assert.ok(response?.ok(),'legacy 5D document loads');
        await page.waitForFunction(()=>window.KGEN_TempleHub&&document.querySelectorAll('#universe-nodes a.kgen-entry-card').length===15);
        assert.equal(await page.evaluate(()=>Boolean(window.ethereum||window.okxwallet||window.WalletConnectEthereumProvider)),false);
        const ids=await page.evaluate(()=>Object.keys(window.KGEN_5D.NODES));assert.equal(ids.length,15);
        const cards=await page.locator(selector).evaluateAll(links=>links.map(link=>({id:link.querySelector('.kgen-entry-id').textContent,href:link.href})));
        assert.deepEqual(cards.map(card=>card.id),ids,'all fifteen real registry cards render once');
        for(const card of cards){
          const target=new URL(`K線西遊記/temples/${card.id}/index.html`,base);
          assertExactRoute(card.href,target.href,`legacy ${layout} card ${card.id}`);destinations.add(target.pathname);
        }
        await page.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        const name=`legacy-cards-${layout}-${width}x${height}`;
        await shot(page,`${name}-viewport`);row.screenshots.push(`${name}-viewport.png`);
        await page.locator('#universe-nodes').screenshot({path:`${OUT}/${name}-panel.png`});row.screenshots.push(`${name}-panel.png`);
        for(let index=0;index<cards.length;index++){
          const card=cards[index],link=page.locator(selector).nth(index);
          await link.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
          const geometry=await link.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{width:r.width,height:r.height,hit:hit===el||el.contains(hit)};});
          assert.ok(geometry.width>=44&&geometry.height>=44&&geometry.hit,`legacy ${card.id}: visible touch target`);
          const [destinationResponse]=await Promise.all([
            page.waitForResponse(response=>response.request().isNavigationRequest()&&response.request().frame()===page.mainFrame()&&response.url()===card.href),
            page.waitForURL(card.href,{waitUntil:'domcontentloaded'}),link.click(),
          ]);
          assert.ok(destinationResponse.ok(),`legacy ${card.id}: destination HTTP ${destinationResponse.status()}`);
          assert.match(destinationResponse.headers()['content-type']||'',/text\/html/);
          assertExactRoute(page.url(),card.href,`legacy ${card.id}: actual document navigation`);
          row.cards.push({...card,actual:page.url(),httpStatus:destinationResponse.status(),geometry,destinationScripts:'BLOCKED_BY_QA_CSP'});
          await page.goBack({waitUntil:'domcontentloaded'});assertExactRoute(page.url(),legacy.href,'return to legacy cards');
          await page.waitForFunction(()=>document.querySelectorAll('#universe-nodes a.kgen-entry-card').length===15);
        }
        assert.equal(row.cards.length,15);assert.deepEqual(row.networkWrites,[],'legacy navigation never sends a request body');
        assert.deepEqual(row.runtimeErrors,[],'real legacy core/hub boot without JavaScript errors');
        row.functional='PASS';
      }catch(error){row.functional='FAIL';row.error=String(error.stack||error);throw error;}
      finally{await context.close();}
    }
  }
  report.checks.push('fifteen legacy core/hub cards: canonical URLs, actual document clicks/HTTP200/back at local and simulated Pages prefix in portrait/landscape; destination scripts disabled; no claim of playable temples or completion of all123 points');
}
async function verify16888ManualOrder(){
  assert.equal(FUNDING_ONLY,true,'synthetic 16888 order QA stays in the existing isolated CI lane');
  const route=new URL('K線西遊記/temples/16888/index.html',BASE+'/'),origin=route.origin;
  const html=await fs.readFile(new URL('../K線西遊記/temples/16888/index.html',import.meta.url),'utf8');
  const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[1]);
  const scriptWith=marker=>{
    const found=scripts.filter(script=>script.includes(marker));
    assert.equal(found.length,1,'one original 16888 '+marker+' script');
    return found[0];
  };
  const safetyScript=scriptWith('const PATCH_ID = "V3.7.12-POOL-SAFETY"');
  const panelScript=scriptWith('BET PANEL FULLSCREEN RUNTIME PATCH');
  const dockScript=scriptWith('Backup Wallet Operation Zone Runtime Patch');
  const documentOnly=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const vendor=new URL('K線西遊記/temples/12345/assets/ethers-5.7.2.umd.min.js',BASE+'/').href;
  const account='0x1111111111111111111111111111111111111111',hash='0x'+'a'.repeat(64);
  const key='KGEN_16888_MANUAL_ORDER_PENDING',universe='0xAbF1EBF153A69Cf383a1435AFC20F7232D893D63';
  const orderButtons='[onclick="betPanel.buy()"],[onclick="betPanel.sell()"],[onclick="web3.place(0)"],[onclick="web3.place(1)"]';
  report.manual16888=[];
  for(const [width,height] of [[390,844],[844,390]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    context.setDefaultTimeout(10000);context.setDefaultNavigationTimeout(20000);
    const page=await context.newPage();
    const row={width,height,mode:'SYNTHETIC_PROVIDER_NO_REAL_ORDER',panelMode:'ORIGINAL_TOGGLE_THEN_FULLSCREEN',realWallet:'NOT_TESTED',chainReads:0,
      networkWrites:0,realTransactions:0,mockSendCount:0,mockTransactions:[],mockRpcMethods:[],
      blockedRequests:[],runtimeErrors:[],screenshots:[],
      sourceHtmlSha256:createHash('sha256').update(html).digest('hex')};
    report.manual16888.push(row);
    page.on('pageerror',error=>row.runtimeErrors.push(String(error.stack||error)));
    await context.route('**/*',async intercepted=>{
      const request=intercepted.request(),url=new URL(request.url());
      if(!['GET','HEAD'].includes(request.method())||url.origin!==origin){
        row.blockedRequests.push({origin:url.origin,method:request.method(),type:request.resourceType()});
        await intercepted.abort('blockedbyclient');return;
      }
      if(request.isNavigationRequest()&&url.pathname===route.pathname){
        await intercepted.fulfill({status:200,contentType:'text/html; charset=utf-8',body:documentOnly,
          headers:{'content-security-policy':"connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'"}});
        return;
      }
      await intercepted.continue();
    });
    await page.exposeFunction('__16888RecordMockSend',transaction=>{
      row.mockTransactions.push(transaction);row.mockSendCount++;
      return hash;
    });
    const install=async()=>{
      await page.addScriptTag({url:vendor});
      await page.evaluate(({account,hash,universe})=>{
        const real=window.ethers,amount=real.utils.parseUnits('100',18);
        const iface=new real.utils.Interface([
          'function placeOrder(uint8 side,uint256 amountIn)',
          'event OrderPlaced(address indexed user,uint8 side,uint256 amountIn,uint256 feeTotal,uint256 feeToTreasury,uint256 feeToPool,uint256 stake)',
          'event OrderResolved(address indexed user,uint8 side,uint8 outcome,bool win,uint256 payout)'
        ]);
        let rejectWait;
        const wait=new Promise((resolve,reject)=>{rejectWait=reject;});
        const state={rpc:[],waitRequested:false,receipt:null,rejectWait};
        const listeners=new Map();
        const raw={
          on:(event,callback)=>listeners.set(event,callback),
          removeListener:(event,callback)=>{if(listeners.get(event)===callback)listeners.delete(event);},
          async request({method,params=[]}){
            state.rpc.push(method);
            if(method==='eth_chainId')return '0x38';
            if(method==='eth_accounts')return [account];
            if(method==='wallet_switchEthereumChain')return null;
            if(method==='eth_sendTransaction'){
              const transaction=params[0],decoded=iface.decodeFunctionData('placeOrder',transaction.data);
              if(transaction.from.toLowerCase()!==account.toLowerCase()||transaction.to.toLowerCase()!==universe.toLowerCase()
                ||BigInt(transaction.value||'0x0')!==0n)throw Error('Synthetic order transaction mismatch');
              return window.__16888RecordMockSend({from:transaction.from,to:transaction.to,side:Number(decoded.side),amountIn:decoded.amountIn.toString()});
            }
            throw Error('Unexpected synthetic RPC '+method);
          }
        };
        const provider={provider:raw,getNetwork:async()=>({chainId:56}),send:(method,params)=>raw.request({method,params}),
          getTransactionReceipt:async requested=>{state.rpc.push('eth_getTransactionReceipt');if(requested!==hash)throw Error('Unknown synthetic hash');return state.receipt;}};
        const signer={provider,getAddress:async()=>account};
        class GuardedProvider{
          constructor(transport){this.transport=transport;}
          getSigner(from){return {sendTransaction:async transaction=>{
            const returned=await this.transport.request({method:'eth_sendTransaction',params:[{...transaction,from}]});
            return {hash:returned,wait:()=>{state.waitRequested=true;return wait;}};
          }};}
        }
        const parameters={poolBalance:async()=>real.utils.parseUnits('100000',18),
          minOrder:async()=>real.BigNumber.from(1),maxOrder:async()=>real.utils.parseUnits('10000',18),
          TRIGGER:async()=>real.BigNumber.from(1),MIN_FLOOR:async()=>real.BigNumber.from(1),
          ROUND_TOTAL:async()=>real.BigNumber.from(1),configLocked:async()=>true,
          vowWindowSec:async()=>real.BigNumber.from(1),loveWindowSec:async()=>real.BigNumber.from(1)};
        window.ethers={...real,providers:{...real.providers,Web3Provider:GuardedProvider},
          Contract:function(address,abi,runner){
            if(!runner?.sendTransaction)return parameters;
            return {placeOrder:(side,value)=>runner.sendTransaction({to:address,value:'0x0',data:iface.encodeFunctionData('placeOrder',[side,value])})};
          }};
        window.web3={demo:false,signer,provider,UNIVERSE:universe,
          parseAmt:()=>real.utils.parseUnits(document.getElementById('bet-amt-input').value,18),refresh:async()=>{}};
        window.betPanel={approve:async()=>{throw Error('Approval is outside synthetic order QA');}};
        const event=(name,args)=>({address:universe,...iface.encodeEventLog(iface.getEvent(name),args)});
        state.receiptFor=({side=0,from=account,value=amount}={})=>({
          transactionHash:hash,from:account,to:universe,blockNumber:100,blockHash:'0x'+'b'.repeat(64),status:1,
          logs:[event('OrderPlaced',[from,side,value,0,0,0,value]),event('OrderResolved',[from,side,side,true,amount])]
        });
        window.__16888ManualOrderQA=state;
        for(const id of ['w3-addr','bp-wallet','dock-wallet']){
          const element=document.getElementById(id);if(element)element.textContent=account;
        }
        const notice=document.createElement('small');
        notice.dataset.qaSyntheticWallet='true';notice.textContent='模擬驗收／未連真錢包';
        notice.style.cssText='display:block;color:#ffe1a3;font-size:10px;font-weight:700;line-height:1.5;';
        document.querySelector('#bet-live-panel .bp-head > span').append(notice);
      },{account,hash,universe});
      await page.addScriptTag({content:safetyScript});
      await page.addScriptTag({content:panelScript});
      await page.addScriptTag({content:dockScript});
    };
    const action=async(selector,label)=>{
      const locator=page.locator(selector);
      await locator.scrollIntoViewIfNeeded();
      const geometry=await reachable(page,selector);
      assert.ok(geometry.inView&&geometry.hit&&geometry.width>0&&geometry.height>0,label+': original control is reachable '+JSON.stringify(geometry));
      return geometry;
    };
    const capture=async phase=>{
      const name='16888-manual-order-'+width+'x'+height+'-'+phase;
      const badge=await reachable(page,'#bet-live-panel [data-qa-synthetic-wallet]');
      assert.ok(badge.inView&&badge.hit&&badge.width>0&&badge.height>0,'synthetic wallet notice remains visible in '+phase+' '+JSON.stringify(badge));
      await shot(page,name);row.screenshots.push(name+'.png');
    };
    const geometry=async()=>{
      const measured=await page.locator('#bet-live-panel').evaluate(panel=>{
        const rect=panel.getBoundingClientRect(),message=document.getElementById('manual-order-state');
        return {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,viewportWidth:innerWidth,viewportHeight:innerHeight,
          width:panel.clientWidth,scrollWidth:panel.scrollWidth,messageWidth:message.clientWidth,messageScroll:message.scrollWidth};
      });
      assert.ok(measured.left>=-1&&measured.right<=width+1&&measured.top>=-1&&measured.bottom<=height+1,
        'original fullscreen panel fits '+JSON.stringify(measured));
      assert.ok(measured.scrollWidth<=measured.width+1&&measured.messageScroll<=measured.messageWidth+1,
        'account and original transaction wrap '+JSON.stringify(measured));
      return measured;
    };
    const openPanel=async()=>{
      row.openControl=await action('#betToggleBtn','16888 BET PANEL entry');
      await page.locator('#betToggleBtn').click();
      await page.locator('#bet-live-panel').waitFor({state:'visible'});
      row.expandControl=await action('#bpExpandBtn','16888 original fullscreen control');
      await page.locator('#bpExpandBtn').click();
      assert.equal(await page.locator('#bet-live-panel').evaluate(panel=>panel.classList.contains('bet-fullscreen')),true);
      await page.locator('#bet-amt-input').fill('100');
    };
    try{
      const response=await page.goto(route.href,{waitUntil:'load'});assert.ok(response?.ok(),'16888 source document loads');
      await install();await openPanel();
      const up='[onclick="betPanel.buy()"]';
      await action(up,'16888 manual UP');
      await page.locator(up).click();
      await page.waitForFunction(key=>{
        const pending=JSON.parse(localStorage.getItem(key));
        return window.__16888ManualOrderQA.waitRequested&&pending?.hash;
      },key);
      assert.equal(row.mockSendCount,1);
      assert.equal(row.mockTransactions[0].side,0);
      assert.equal(row.mockTransactions[0].amountIn,'100000000000000000000');
      await page.locator(up).dispatchEvent('click');
      await page.evaluate(()=>web3.place(1));
      assert.equal(row.mockSendCount,1,'repeat clicks and legacy DOWN cannot create another request');
      assert.equal(await page.locator(orderButtons).evaluateAll(buttons=>buttons.length>=2&&buttons.every(button=>button.disabled)),true);
      assert.doesNotMatch(await page.locator('#bp-status').textContent(),/\bWIN\b|\bLOSE\b/);
      await page.evaluate(()=>__16888ManualOrderQA.rejectWait(Error('synthetic confirmation timeout')));
      await page.waitForFunction(()=>!document.getElementById('manual-order-receipt').disabled);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).hash,key),hash);
      await page.locator('#manual-order-state').scrollIntoViewIfNeeded();
      row.pendingGeometry=await geometry();await capture('pending');
      row.mockRpcMethods.push(...await page.evaluate(()=>__16888ManualOrderQA.rpc));

      await page.reload({waitUntil:'load'});await install();await openPanel();
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).hash,key),hash);
      assert.equal(await page.locator(orderButtons).evaluateAll(buttons=>buttons.every(button=>button.disabled)),true);
      await page.evaluate(()=>web3.place(1));
      assert.equal(row.mockSendCount,1,'reload preserves the original order lock');
      await page.locator('#manual-order-state').scrollIntoViewIfNeeded();await capture('reload');
      await page.evaluate(()=>{__16888ManualOrderQA.receipt=__16888ManualOrderQA.receiptFor({side:1});});
      await action('#manual-order-receipt','16888 read-only receipt check');
      await page.locator('#manual-order-receipt').click();
      await page.waitForFunction(()=>!document.getElementById('manual-order-receipt').disabled);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).hash,key),hash,'wrong-side receipt retains the original order');
      assert.doesNotMatch(await page.locator('#bp-status').textContent(),/\bWIN\b|\bLOSE\b/);
      row.wrongReceiptGeometry=await geometry();await capture('wrong-receipt');
      await page.evaluate(()=>{__16888ManualOrderQA.receipt=__16888ManualOrderQA.receiptFor();});
      await page.locator('#manual-order-receipt').click();
      await page.waitForFunction(key=>localStorage.getItem(key)===null,key);
      assert.match(await page.locator('#bp-status').textContent(),/原帳戶.*UP.*WIN/);
      assert.equal(await page.locator(orderButtons).evaluateAll(buttons=>buttons.every(button=>!button.disabled)),true);
      assert.equal(row.mockSendCount,1,'receipt reconciliation only reads the synthetic original transaction');
      row.mockRpcMethods.push(...await page.evaluate(()=>__16888ManualOrderQA.rpc));
      row.confirmedGeometry=await geometry();await capture('confirmed');
      assert.deepEqual(row.runtimeErrors,[],'the isolated original 16888 scripts have no runtime errors');
      assert.equal(row.blockedRequests.some(request=>!['GET','HEAD'].includes(request.method)),false,'no network write was attempted');
      row.functional='PASS';
    }catch(error){
      row.functional='FAIL';row.error=String(error.stack||error);
      await page.screenshot({path:OUT+'/16888-manual-order-'+width+'x'+height+'-FAIL.png',fullPage:true}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
  report.checks.push('16888 original manual UP/DOWN controls, original panel opening/fullscreen, synthetic guarded transport only, one mock order across repeated clicks and reload, wrong receipt retains lock, exact real-ethers events clear it; no real wallet, RPC, transaction or asset result');
}
async function verifyFundingAutoPreview(){
  assert.equal(FUNDING_ONLY,true,'synthetic connection QA stays in the original isolated CI lane');
  const route=new URL('K線西遊記/temples/18888/index.html#funding-panel',BASE+'/'),origin=route.origin;
  const html=await fs.readFile(new URL('../K線西遊記/temples/18888/index.html',import.meta.url),'utf8');
  const modules=[...html.matchAll(/<script\b[^>]*id="funding-controller"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(modules.length,1,'one original funding controller module');
  const marker='// BEGIN HUMAN FUNDING CONTROLLER',end='// END HUMAN FUNDING CONTROLLER';
  const original=modules[0][1].split(end)[0]+end;
  assert.equal(original.split(marker).length,2,'one original controller injection boundary');
  // The original plans, validator and controller run against the same synthetic
  // wallet-adapter boundary as the security suite. No RPC implementation or
  // real signer is available to this browser context.
  const fixture=`
const qa=window.__fundingAutoPreviewQA;
qa.formal={mother:FUNDING_FORMAL.mother,jade:FUNDING_FORMAL.jade};
qa.account=qa.formal.mother;
HumanFundingWallet=class {
  constructor(options={}){this.selectedAccount=options.selectedAccount;this.flowType='FIXED_ALLOCATION';}
  readPending(){return null;}
  invalidatePreview(){}
  invalidate(){}
  async prepare(plan){
    const call={beneficiary:plan.beneficiary??null,type:plan.type??'FIXED_ALLOCATION',account:this.selectedAccount?.()};
    qa.prepares.push(call);
    if(qa.failNext){qa.failNext=false;throw Error('SYNTHETIC_READ_FAILED');}
    const account=call.account,cap=plan.type==='SHARED_CAP',ready=account===qa.formal.mother;
    return {plan,account,snapshot:{account,chainId:qa.chainId,codeOk:true,identityErrors:[],paused:false,
      blockNumber:'0x64',timestamp:'1762858800',roles:{proposer:account===qa.formal.mother,approver:account===qa.formal.jade,pauser:false}},
      step:{ready,kind:cap?'CAP_PROPOSE':'ALLOCATION_PROPOSE',blockers:ready?[]:['MOTHER_PROPOSER_REQUIRED'],to:FUNDING_FORMAL.governance}};
  }
  async request(candidate){qa.requests.push(candidate);throw Error('NO_REAL_WALLET_IN_SYNTHETIC_QA');}
  async reconcile(){throw Error('NO_PENDING_RECEIPT_IN_SYNTHETIC_QA');}
};
SharedCapWallet=class extends HumanFundingWallet{constructor(options){super(options);this.flowType='SHARED_CAP';}};
LegacyCapCancelWallet=class extends HumanFundingWallet{constructor(options){super(options);this.flowType='LEGACY_CAP_CANCEL';}};
HumanBankPauseWallet=class extends HumanFundingWallet{constructor(options){super(options);this.flowType='BANK_PAUSE';}};
`;
  const syntheticModule=original.replace(marker,fixture+'\n'+marker);
  const documentOnly=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const vendor=new URL('K線西遊記/temples/12345/assets/ethers-5.7.2.umd.min.js',BASE+'/').href;
  const importmap=html.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(importmap,'the existing vendored ethers import map is retained');
  report.fundingAutoPreview=[];
  for(const [width,height] of [[390,844],[844,390]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    context.setDefaultTimeout(10000);context.setDefaultNavigationTimeout(20000);
    const page=await context.newPage();
    const row={width,height,mode:'SYNTHETIC_WALLET_ADAPTER_ORIGINAL_CONTROLLER_NO_REAL_WALLET',realWallet:'NOT_TESTED',
      chainReads:0,networkWrites:0,realTransactions:0,transactionRequests:0,blockedRequests:[],runtimeErrors:[],screenshots:[],checks:[],
      sourceHtmlSha256:createHash('sha256').update(html).digest('hex')};
    report.fundingAutoPreview.push(row);
    page.on('pageerror',error=>row.runtimeErrors.push(String(error.stack||error)));
    await context.route('**/*',async intercepted=>{
      const request=intercepted.request(),url=new URL(request.url());
      if(!['GET','HEAD'].includes(request.method())||url.origin!==origin){
        row.blockedRequests.push({origin:url.origin,method:request.method(),type:request.resourceType()});
        if(!['GET','HEAD'].includes(request.method()))row.networkWrites++;
        await intercepted.abort('blockedbyclient');return;
      }
      if(request.isNavigationRequest()&&url.pathname===route.pathname){
        await intercepted.fulfill({status:200,contentType:'text/html; charset=utf-8',body:documentOnly,
          headers:{'content-security-policy':"connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'"}});return;
      }
      await intercepted.continue();
    });
    await context.addInitScript(()=>{
      const listeners=new Map();
      const state={authorized:false,account:null,chainId:56,prepares:[],requests:[],rpc:[],failNext:false};
      const provider={isMetaMask:true,
        on(event,listener){const handlers=listeners.get(event)||[];handlers.push(listener);listeners.set(event,handlers);},
        removeListener(event,listener){listeners.set(event,(listeners.get(event)||[]).filter(item=>item!==listener));},
        async request({method}){
          state.rpc.push(method);
          if(method==='eth_requestAccounts'){state.authorized=true;return [state.account];}
          if(method==='eth_accounts')return state.authorized?[state.account]:[];
          if(method==='eth_chainId')return '0x'+state.chainId.toString(16);
          throw Error('Unexpected synthetic wallet request: '+method);
        }};
      state.emit=(event,value)=>{for(const listener of listeners.get(event)||[])listener(value);};
      window.__fundingAutoPreviewQA=state;window.ethereum=provider;
    });
    const count=()=>page.evaluate(()=>__fundingAutoPreviewQA.prepares.length);
    const settled=()=>page.waitForFunction(()=>!document.getElementById('funding-prepare').disabled&&document.getElementById('funding-preview').textContent.includes('"snapshot"'));
    const noSend=async label=>{
      assert.equal(await page.locator('#funding-ack').isChecked(),false,label+': no automatic acknowledgment');
      assert.equal(await page.locator('#funding-send').isDisabled(),true,label+': sending still needs the explicit holder action');
      assert.deepEqual(await page.evaluate(()=>__fundingAutoPreviewQA.requests),[],label+': no adapter transaction request');
      assert.equal(await page.evaluate(()=>__fundingAutoPreviewQA.rpc.some(method=>/sendTransaction|sign|requestPermissions|switchEthereumChain/.test(method))),false,label+': no signature, transaction or permission-switch prompt');
    };
    const stableCount=async(expected,label)=>{
      await page.waitForTimeout(200);
      assert.equal(await count(),expected,label+': no automatic retry loop');
    };
    const capture=async phase=>{
      const progress=page.locator('#funding-progress');
      const failure=phase==='visible-read-failure';
      const notice=failure?page.locator('#funding-status + [data-qa-synthetic-wallet]')
        :await progress.isVisible()?progress.locator('[data-qa-synthetic-wallet]'):page.locator('#funding-title + [data-qa-synthetic-wallet]');
      await notice.scrollIntoViewIfNeeded();
      const badge=await notice.evaluate(element=>{
        const r=element.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return{top:r.top,bottom:r.bottom,left:r.left,right:r.right,visible:r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,hit:hit===element||element.contains(hit)};
      });
      assert.ok(badge.visible&&badge.hit,phase+': synthetic wallet notice must be visible '+JSON.stringify(badge));
      const geometry=await page.locator('#funding-panel').evaluate(panel=>{
        const rect=panel.getBoundingClientRect();
        return {viewport:innerWidth,document:document.documentElement.scrollWidth,left:rect.left,right:rect.right,width:panel.clientWidth,scroll:panel.scrollWidth};
      });
      assert.ok(geometry.document<=geometry.viewport+1&&geometry.scroll<=geometry.width+1&&geometry.left>=-1&&geometry.right<=geometry.viewport+1,phase+': original funding layout fits '+JSON.stringify(geometry));
      assert.equal(await page.locator('#funding-panel [data-qa-synthetic-wallet]').count(),3);
      const file='funding-auto-preview-'+width+'x'+height+'-'+phase;
      await shot(page,file+'-viewport');row.screenshots.push(file+'-viewport.png');
      await page.locator('#funding-panel').screenshot({path:OUT+'/'+file+'-panel.png'});row.screenshots.push(file+'-panel.png');
      return geometry;
    };
    try{
      const response=await page.goto(route.href,{waitUntil:'load'});assert.ok(response?.ok(),'original funding document loads');
      await page.addScriptTag({url:vendor});await page.addScriptTag({type:'importmap',content:importmap});
      await page.addScriptTag({type:'module',content:syntheticModule});
      await page.waitForFunction(()=>document.getElementById('funding-role-status').textContent.includes('本次選擇：王母')&&document.getElementById('funding-cancel-connect').hidden);
      await page.locator('#funding-advanced > summary').click();
      await page.evaluate(()=>{
        for(const id of ['funding-title','funding-progress-title','funding-status']){
          const notice=document.createElement('p');notice.dataset.qaSyntheticWallet='true';notice.textContent='模擬驗收／未連真錢包';
          notice.style.cssText='margin:8px 0;color:#ffe1a3;font-weight:700;line-height:1.5;';document.getElementById(id).after(notice);
        }
      });
      await page.locator('#funding-load-five').click();
      await page.locator('#funding-preview-details > summary').click();
      await page.locator('#funding-draft').click();
      await page.locator('#funding-preview-details > summary').click();
      assert.match(await page.locator('#funding-summary').textContent(),/離線草案/);
      assert.equal(await count(),0,'loading the five original cases while disconnected does not pretend to verify them');
      await page.locator('#funding-wallet').selectOption('0');
      await page.locator('#funding-connect').click();await settled();
      assert.equal(await count(),1,'one explicit connection automatically reads one preview without clicking prepare');
      assert.match(await page.locator('#funding-progress-title').textContent(),/高翠蘭.*等待王母提出/);
      assert.match(await page.locator('#funding-progress-detail').textContent(),/勾選.*王母錢包/);
      assert.match(await page.locator('#funding-role-status').textContent(),/正式帳戶與鏈上角色讀查通過/);
      await noSend('connected fixed case');await stableCount(1,'connected fixed case');
      row.connectedGeometry=await capture('connected-fixed');row.checks.push('explicit connect automatically replaces the offline fixed-case draft with the original progress board; no prepare click or send');

      await page.evaluate(()=>{__fundingAutoPreviewQA.failNext=true;});
      await page.locator('#funding-case').selectOption('1');
      await page.waitForFunction(()=>document.getElementById('funding-status').textContent.includes('SYNTHETIC_READ_FAILED')&&!document.getElementById('funding-prepare').disabled);
      assert.match(await page.locator('#funding-progress-title').textContent(),/知蘭.*等待重新核對/);
      const failed=await count();assert.equal(failed,2);await noSend('failed automatic preview');await stableCount(failed,'failed automatic preview');
      row.failureGeometry=await capture('visible-read-failure');
      await page.locator('#funding-prepare').click();await settled();assert.equal(await count(),3,'manual retry makes one fresh read');
      assert.match(await page.locator('#funding-progress-title').textContent(),/知蘭.*等待王母提出/);
      await noSend('manual read retry');row.checks.push('read failure stays visible without a retry loop; the existing manual preview retries once');

      await page.locator('#funding-mode').selectOption('cap');await settled();
      assert.match(await page.locator('#funding-progress-title').textContent(),/等待王母提出調額/);
      assert.equal(await count(),4);await noSend('cap mode change');
      await page.locator('#funding-mode').selectOption('fixed');await settled();
      assert.equal(await count(),5);assert.match(await page.locator('#funding-progress-title').textContent(),/知蘭.*等待王母提出/);
      await noSend('return to fixed');row.checks.push('valid cap/fixed mode changes refresh one preview while keeping acknowledgment and send inactive');

      const promptsBefore=await page.evaluate(()=>__fundingAutoPreviewQA.rpc.filter(method=>method==='eth_requestAccounts').length);
      await page.evaluate(()=>{dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
      await settled();assert.equal(await count(),6,'passive page return refreshes one current preview');
      assert.equal(await page.evaluate(()=>__fundingAutoPreviewQA.rpc.filter(method=>method==='eth_requestAccounts').length),promptsBefore,'passive recovery does not ask for wallet authorization again');
      await noSend('passive page return');await stableCount(6,'passive page return');row.resumedGeometry=await capture('passive-resume');

      await page.evaluate(()=>{const qa=__fundingAutoPreviewQA;qa.account=qa.formal.jade;qa.emit('accountsChanged',[qa.account]);});
      assert.equal(await page.locator('#funding-send').isDisabled(),true);await stableCount(6,'account changed before selection');
      await page.locator('#funding-role').selectOption('jade');
      await page.locator('#funding-account').selectOption(await page.evaluate(()=>__fundingAutoPreviewQA.formal.jade));await settled();
      assert.equal(await count(),7);assert.match(await page.locator('#funding-progress-detail').textContent(),/(?:Mother|王母).*(?:提案|提出)/);
      assert.match(await page.locator('#funding-summary').textContent(),/(?:Mother|王母).*(?:提案|提出)/);
      await noSend('explicit new role account selection');
      await page.evaluate(()=>{const qa=__fundingAutoPreviewQA;qa.chainId=1;qa.emit('chainChanged','0x1');});
      assert.match(await page.locator('#funding-connect-next').textContent(),/BSC 56/);
      assert.equal(await page.locator('#funding-prepare').isDisabled(),true);await stableCount(7,'wrong chain');
      await page.evaluate(()=>{const qa=__fundingAutoPreviewQA;qa.chainId=56;qa.emit('chainChanged','0x38');});await settled();
      assert.equal(await count(),8);await noSend('restored BSC chain');await stableCount(8,'restored BSC chain');
      row.changedContextGeometry=await capture('account-and-chain-refresh');row.checks.push('account/chain changes invalidate old authority; explicit authorized account selection and valid BSC return refresh only reads');

      // Reproduce the Human's exact role combination: Jade/OKX connected to
      // the original, still-unproposed Gao Cuilan fixed case. A matching role
      // wallet cannot substitute for Mother's required proposal.
      await page.evaluate(()=>{
        const qa=__fundingAutoPreviewQA,provider={...window.ethereum,isMetaMask:false,isOkxWallet:true};
        window.okxwallet={ethereum:provider};
        dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{provider,info:{name:'模擬 OKX Web3',rdns:'com.okex.wallet'}}}));
      });
      await page.locator('#funding-wallet').selectOption('1');
      await page.locator('#funding-case').selectOption('0');
      await page.locator('#funding-connect').click();await settled();
      assert.equal(await count(),9,'fresh Jade/OKX connection automatically reads the original Gao Cuilan case once');
      assert.match(await page.locator('#funding-connection').textContent(),/模擬 OKX Web3/);
      assert.match(await page.locator('#funding-connection').textContent(),/0xc15E08834fCA9F2d3462a3f8f0BC30524D6dd756/);
      assert.match(await page.locator('#funding-progress-title').textContent(),/高翠蘭/);
      assert.match(await page.locator('#funding-progress-detail').textContent(),/(?:Mother|王母).*(?:提案|提出)/);
      assert.match(await page.locator('#funding-summary').textContent(),/(?:Mother|王母).*(?:提案|提出)/);
      assert.doesNotMatch(await page.locator('#funding-summary').textContent(),/離線草案/);
      await noSend('Jade connected to an unproposed original fixed case');await stableCount(9,'Jade connected to an unproposed original fixed case');
      row.jadeUnproposedCaseGeometry=await capture('jade-original-case-needs-mother');
      row.checks.push('Jade/OKX c15…756 plus original Gao Cuilan 1,080,000 case automatically shows Mother proposal is still required, never grants Jade send authority');
      row.mockPrepareCount=await count();row.mockWalletMethods=await page.evaluate(()=>__fundingAutoPreviewQA.rpc);
      assert.deepEqual(await page.evaluate(()=>__fundingAutoPreviewQA.requests),[]);assert.deepEqual(row.runtimeErrors,[]);
      assert.deepEqual(row.blockedRequests,[],'the synthetic controller makes no external or non-GET request');
      row.functional='PASS';
    }catch(error){row.functional='FAIL';row.error=String(error.stack||error);await page.screenshot({path:OUT+'/funding-auto-preview-'+width+'x'+height+'-FAIL.png',fullPage:true}).catch(()=>{});throw error;}
    finally{await context.close();}
  }
  report.checks.push('18888 original controller with explicitly labeled synthetic wallet adapter: fixed/cap connection, passive return, case/mode/account/network invalidation, visible read failure and no retry loop; no real wallet/RPC/signature/transaction');
}
async function verifyFundingGuidedFive(){
  assert.equal(FUNDING_ONLY,true,'guided five-case QA stays in the original isolated CI job');
  const route=new URL('K線西遊記/temples/18888/index.html#funding-five',BASE+'/'),origin=route.origin;
  const html=await fs.readFile(new URL('../K線西遊記/temples/18888/index.html',import.meta.url),'utf8');
  const modules=[...html.matchAll(/<script\b[^>]*id="funding-controller"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(modules.length,1,'one original funding controller module');
  const marker='// BEGIN HUMAN FUNDING CONTROLLER',end='// END HUMAN FUNDING CONTROLLER';
  const original=modules[0][1].split(end)[0]+end;
  assert.equal(original.split(marker).length,2,'one original controller boundary');
  const fixture=`
const qa=window.__fundingGuidedFiveQA,F=FUNDING_FORMAL;
qa.formal={mother:F.mother,jade:F.jade};qa.account=qa.formal[qa.role];
const qaEmptyProposal=()=>({target:ZERO,value:'0',dataHash:ZeroHash,executableAt:'0',proposer:ZERO,approver:ZERO,executed:false,cancelled:false});
const qaProposal=(candidate,phase,eta)=>phase==='NONE'?qaEmptyProposal():({target:candidate.target,value:'0',dataHash:candidate.dataHash,
  executableAt:eta,proposer:F.mother,approver:phase==='PROPOSED'?ZERO:F.jade,executed:phase==='CREATED'||phase==='PAID',cancelled:false});
const qaCase=plan=>qa.cases[plan.allocationId]??=( {phase:qa.initialPhase,eta:qa.initialPhase==='PROPOSED'?String(BigInt(qa.timestamp)+3600n):qa.initialPhase==='APPROVED'?String(BigInt(qa.timestamp)-1n):'0'} );
HumanFundingWallet=class {
  constructor(options={}){this.selectedAccount=options.selectedAccount;this.flowType='FIXED_ALLOCATION';}
  readPending(){return qa.pending;}
  invalidatePreview(){}
  invalidate(){}
  async inspect(plan){
    const shared=plan.type==='SHARED_CAP',state=shared?null:qaCase(plan),present=state&&['CREATED','PAID'].includes(state.phase);
    const balance=50000000n*10n**18n-BigInt(qa.paidWei),reserve=3000000n*10n**18n;
    return {chainId:56,account:this.selectedAccount?.(),blockNumber:'0x64',timestamp:qa.timestamp,codeOk:true,token:F.kaios,decimals:18,identityErrors:[],
      runtimePins:FUNDING_RUNTIME_PINS,roles:{proposer:qa.account===F.mother,approver:qa.account===F.jade,moduleAdmin:true,allocationGovernance:true},
      module:{module:F.allocation,versionHash:F.versionHash,perTransactionLimit:qa.capConfigured?F.capWei:'6010928961748633879781',
        epochLimit:qa.capConfigured?F.capWei:'6010928961748633879781',epochSpent:qa.paidWei,epochIndex:String(BigInt(qa.timestamp)/86400n),active:true},
      health:{balance:String(balance),reserve:String(reserve),available:String(balance-reserve),accountedInflow:'50000000000000000000000000',totalOutflow:qa.paidWei,healthy:true,paused:false},
      capProposal:qaProposal(plan.cap,qa.capConfigured?'CREATED':'APPROVED',String(BigInt(qa.timestamp)-1n)),
      ...(shared?{}:{allocationProposal:qaProposal(plan.allocation,state.phase,state.eta),
        allocation:{beneficiary:present?plan.beneficiary:ZERO,amount:present?plan.amountWei:'0',executableAt:'0',purposeHash:present?plan.purposeHash:ZeroHash,
          executed:state.phase==='PAID',cancelled:false},paymentConsumed:state.phase==='PAID'})};
  }
  async prepare(plan){
    const canonical=canonicalPlan(plan),snapshot=await this.inspect(canonical),step=deriveStep(canonical,snapshot);
    if(planFlowType(canonical)!==this.flowType)throw Error('SYNTHETIC_FLOW_MISMATCH');
    if(qa.pending){step.ready=false;step.blockers.push('PENDING_INTENT_RECONCILE_FIRST');}
    qa.prepares.push({allocationId:canonical.allocationId??null,kind:step.kind,ready:step.ready});
    return {plan:canonical,snapshot,step,account:snapshot.account,preparedAt:Date.now(),previewId:'synthetic-'+qa.prepares.length};
  }
  async request(candidate){
    if(qa.pending)throw Error('PENDING_INTENT_RECONCILE_FIRST');
    qa.requests.push({kind:candidate.step.kind,allocationId:candidate.plan.allocationId??null,proposalId:candidate.step.proposalId??null});
    if(qa.behavior==='reject')throw Object.assign(Error('Synthetic wallet rejected this confirmation'),{code:4001});
    const hash='0x'+qa.requests.length.toString(16).padStart(64,'0');
    qa.pending={flowType:this.flowType,plan:candidate.plan,kind:candidate.step.kind,hash,transaction:{from:qa.account},intentId:'synthetic-'+qa.requests.length};
    if(qa.behavior==='cancel')await new Promise(resolve=>{qa.releaseRequest=resolve;});
    return {hash,status:'SUBMITTED_UNCONFIRMED',kind:candidate.step.kind};
  }
  async reconcile(hash,watch){
    const pending=qa.pending;
    if(!pending||pending.hash!==hash)throw Error('SYNTHETIC_ORIGINAL_HASH_REQUIRED');
    qa.reconciles.push({hash,kind:pending.kind,allocationId:pending.plan.allocationId??null});
    if(watch&&!watch.isCurrent())return {hash,status:'WATCH_STOPPED',kind:pending.kind};
    if(qa.behavior==='pending')return {hash,status:'PENDING',kind:pending.kind};
    if(pending.kind==='CAP_EXECUTE')qa.capConfigured=true;
    else {
      const state=qaCase(pending.plan);
      if(pending.kind==='ALLOCATION_PROPOSE'){state.phase='PROPOSED';state.eta=String(BigInt(qa.timestamp)+3600n);}
      else if(pending.kind==='ALLOCATION_APPROVE')state.phase='APPROVED';
      else if(pending.kind==='ALLOCATION_EXECUTE')state.phase='CREATED';
      else if(pending.kind==='PAYOUT'){if(state.phase!=='PAID')qa.paidWei=String(BigInt(qa.paidWei)+BigInt(pending.plan.amountWei));state.phase='PAID';}
      else throw Error('Unexpected synthetic guided action '+pending.kind);
    }
    const guanyanPayment=pending.kind==='PAYOUT'&&same(pending.plan.beneficiary,F.guanyanBeneficiary);
    const status=guanyanPayment?'EVIDENCE_INCOMPLETE':pending.kind==='PAYOUT'?'VERIFIED_PAID':'CONFIRMED';
    qa.results.push({hash,status,kind:pending.kind,allocationId:pending.plan.allocationId??null});if(!guanyanPayment)qa.pending=null;
    return {hash,status,kind:pending.kind};
  }
};
SharedCapWallet=class extends HumanFundingWallet{constructor(options){super(options);this.flowType='SHARED_CAP';}async prepare(plan=buildSharedCapPlan()){return super.prepare(plan);}};
LegacyCapCancelWallet=class extends HumanFundingWallet{constructor(options){super(options);this.flowType='LEGACY_CAP_CANCEL';}};
HumanBankPauseWallet=class extends HumanFundingWallet{constructor(options){super(options);this.flowType='BANK_PAUSE';}};
`;
  const syntheticModule=original.replace(marker,fixture+'\n'+marker),documentOnly=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const vendor=new URL('K線西遊記/temples/12345/assets/ethers-5.7.2.umd.min.js',BASE+'/').href;
  const importmap=html.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1];assert.ok(importmap);
  const core=[{name:'jade-cap-needs-mother',role:'jade',capConfigured:false,initialPhase:'NONE',expected:1},
    {name:'mother-five-proposals',role:'mother',capConfigured:true,initialPhase:'NONE',expected:5},
    {name:'mature-five-payments',role:'mother',capConfigured:true,initialPhase:'APPROVED',expected:10},
    {name:'guanyan-mother-proposal-only',role:'mother',capConfigured:true,initialPhase:'NONE',expected:1,guanyan:true},
    {name:'guanyan-jade-approval-to-payout',role:'jade',capConfigured:true,initialPhase:'PROPOSED',expected:3,guanyan:true}];
  const originalIds=['0x75a5aaf0a27ce1b009f71e28319a587feaacbb8bf1204cf4b4a1fc53da70e428','0xbb183e13332a2594ffdf45b0501f4a26561378e167450b9de19ebf70cdd9f3c7',
    '0x2ac4cf224f86e93394833036e96068523e5b71295c5c535d82f2efa3f2827359','0x58114b263f63088c52711b13bc7b370fc71ab63b45470fd45ef610d237775dd9','0x7132c7a0eb6b887a7f373e646f3f84b5e64f64379899399e18e393fb7b65ff81'];
  report.fundingGuidedFive=[];
  for(const [width,height] of [[390,844],[844,390]]){
    const edges=width===390?[{name:'refusal-stops',behavior:'reject'}]:[{name:'pending-stops',behavior:'pending'},{name:'cancel-stops',behavior:'cancel'}];
    for(const scenario of [...core,...edges.map(edge=>({role:'mother',capConfigured:true,initialPhase:'NONE',expected:1,...edge}))]){
      const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
      context.setDefaultTimeout(10000);context.setDefaultNavigationTimeout(20000);
      const page=await context.newPage();
      const row={width,height,scenario:scenario.name,mode:'SYNTHETIC_WALLET_ADAPTER_ORIGINAL_GUIDED_CONTROLLER_NO_REAL_WALLET',realWallet:'NOT_TESTED',
        chainReads:0,networkWrites:0,realTransactions:0,transactionRequests:0,blockedRequests:[],runtimeErrors:[],screenshots:[],sourceHtmlSha256:createHash('sha256').update(html).digest('hex')};
      report.fundingGuidedFive.push(row);
      page.on('pageerror',error=>row.runtimeErrors.push(String(error.stack||error)));
      await context.route('**/*',async intercepted=>{
        const request=intercepted.request(),url=new URL(request.url());
        if(!['GET','HEAD'].includes(request.method())||url.origin!==origin){
          row.blockedRequests.push({origin:url.origin,method:request.method(),type:request.resourceType()});
          if(!['GET','HEAD'].includes(request.method()))row.networkWrites++;
          await intercepted.abort('blockedbyclient');return;
        }
        if(request.isNavigationRequest()&&url.pathname===route.pathname){await intercepted.fulfill({status:200,contentType:'text/html; charset=utf-8',body:documentOnly,
          headers:{'content-security-policy':"connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'"}});return;}
        await intercepted.continue();
      });
      await context.addInitScript(settings=>{
        const handlers=new Map(),state={...settings,authorized:false,account:null,cases:{},pending:null,paidWei:'0',prepares:[],requests:[],reconciles:[],results:[],rpc:[],timestamp:String(Math.floor(Date.UTC(2026,10,11,12)/1000))};
        const provider={isMetaMask:settings.role==='mother',isOkxWallet:settings.role==='jade',
          on(event,handler){const current=handlers.get(event)||[];current.push(handler);handlers.set(event,current);},
          removeListener(event,handler){handlers.set(event,(handlers.get(event)||[]).filter(item=>item!==handler));},
          async request({method}){state.rpc.push(method);if(method==='eth_requestAccounts'){state.authorized=true;return[state.account];}
            if(method==='eth_accounts')return state.authorized?[state.account]:[];if(method==='eth_chainId')return'0x38';throw Error('Unexpected synthetic request '+method);}};
        window.__fundingGuidedFiveQA=state;window.ethereum=provider;if(settings.role==='jade')window.okxwallet={ethereum:provider};
      },scenario);
      const snapshot=()=>page.evaluate(()=>{const qa=__fundingGuidedFiveQA;return{requests:qa.requests,reconciles:qa.reconciles,results:qa.results,rpc:qa.rpc,pending:qa.pending,paidWei:qa.paidWei};});
      const capture=async phase=>{
        const notice=page.locator('#funding-five [data-qa-guided-notice=status]');await notice.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
        const badge=await reachable(page,'#funding-five [data-qa-guided-notice=status]');
        assert.ok(badge.inView&&badge.hit&&badge.width>0&&badge.height>0,'guided synthetic notice is visible '+JSON.stringify(badge));
        const geometry=await page.locator('#funding-five').evaluate(section=>{
          const rect=section.getBoundingClientRect();return{viewport:innerWidth,document:document.documentElement.scrollWidth,left:rect.left,right:rect.right,width:section.clientWidth,scroll:section.scrollWidth,
            rows:[...section.querySelectorAll('[id^="funding-five-case-"]')].map(element=>({id:element.id,width:element.clientWidth,scroll:element.scrollWidth}))};
        });
        assert.ok(geometry.document<=geometry.viewport+1&&geometry.left>=-1&&geometry.right<=geometry.viewport+1&&geometry.scroll<=geometry.width+1,'original guided section fits '+JSON.stringify(geometry));
        assert.ok(geometry.rows.every(item=>item.scroll<=item.width+1),'each original case row wraps its address and state '+JSON.stringify(geometry.rows));
        const file='funding-guided-five-'+width+'x'+height+'-'+scenario.name+'-'+phase;
        await shot(page,file+'-viewport');row.screenshots.push(file+'-viewport.png');
        await page.locator('#funding-five').screenshot({path:OUT+'/'+file+'-panel.png'});row.screenshots.push(file+'-panel.png');return geometry;
      };
      try{
        const response=await page.goto(route.href,{waitUntil:'load'});assert.ok(response?.ok());
        await page.addScriptTag({url:vendor});await page.addScriptTag({type:'importmap',content:importmap});await page.addScriptTag({type:'module',content:syntheticModule});
        await page.waitForFunction(()=>document.getElementById('funding-role-status').textContent.includes('本次選擇：王母')&&document.getElementById('funding-cancel-connect').hidden);
        await page.locator('#funding-five').waitFor({state:'visible'});
        await page.evaluate(()=>{
          const section=document.getElementById('funding-five'),heading=section.querySelector('h2,h3');if(!heading)throw Error('Original guided heading is missing');
          for(const [target,key]of[[heading,'title'],[document.getElementById('funding-five-status'),'status']]){
            const notice=document.createElement('p');notice.dataset.qaGuidedNotice=key;notice.textContent='模擬驗收／未連真錢包';
            notice.style.cssText='margin:8px 0;color:#ffe1a3;font-weight:700;line-height:1.5;';key==='status'?target.before(notice):target.after(notice);
          }
        });
        assert.match(await page.locator('#funding-five').innerText(),/1,?080,?000|108\s*萬/);
        assert.match(await page.locator('#funding-five').innerText(),/5,?400,?000|540\s*萬/);
        for(let index=0;index<5;index++)assert.equal(await page.locator('#funding-five-case-'+index).count(),1);
        assert.deepEqual((await snapshot()).requests,[],'boot never starts a guided transaction sequence');
        await page.locator('#funding-role').selectOption(scenario.role);await page.locator('#funding-wallet').selectOption('0');await page.locator('#funding-connect').click();
        await page.waitForFunction(()=>!document.getElementById('funding-connect').disabled&&document.getElementById('funding-connection').textContent.includes('chainId=56'));
        await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
        await page.waitForFunction(()=>!document.getElementById('funding-connect').disabled);
        assert.deepEqual((await snapshot()).requests,[],'connecting and passive reads never start a transaction sequence');
        if(scenario.guanyan){
          await page.locator('#funding-load-guanyan').click();
          await page.locator('#funding-prepare').click();
          await page.waitForFunction(()=>!document.getElementById('funding-ack').disabled);
          const candidate=JSON.parse(await page.locator('#funding-preview').textContent());
          assert.equal(candidate.plan.amountKaios,'1080000');
          assert.equal(candidate.plan.beneficiary.toLowerCase(),'0xea6aec0bf657cf78d3dfec9fa0f5e4d586d9f642');
          assert.equal(candidate.plan.allocationId,'0x9b55643098effba87c8cf383b423502cb5e24883f0d0f5e192a6c74cf40e98a1');
          assert.equal(candidate.step.kind,scenario.role==='jade'?'ALLOCATION_APPROVE':'ALLOCATION_PROPOSE');assert.equal(candidate.review,undefined);
          assert.equal(candidate.step.fundingPrecheck.known,true);assert.equal(candidate.step.fundingPrecheck.enough,true);
          assert.equal(await page.locator('#funding-ack').isChecked(),false);
          assert.equal(await page.locator('#funding-send').isDisabled(),true);
          assert.deepEqual((await snapshot()).requests,[]);
          assert.match(await page.locator('#funding-summary').innerText(),/每次只確認目前這一步.*玉帝批准後任何人可立即執行及撥款/);
          const summary=page.locator('#funding-summary');
          await summary.evaluate(element=>{for(const target of [element,document.getElementById('funding-send')]){const notice=document.createElement('p');notice.textContent='模擬驗收／未連真錢包';notice.style.cssText='color:#ffe1a3;font-weight:bold';target.before(notice);}element.scrollIntoView({block:'center',behavior:'instant'});});
          const file=`funding-guanyan-${width}x${height}-${scenario.role}`;
          const guanyanCapture=async label=>{await summary.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));await shot(page,file+'-'+label);row.screenshots.push(file+'-'+label+'.png');};
          const confirmOne=async(kind,count,label)=>{
            const shown=JSON.parse(await page.locator('#funding-preview').textContent());assert.equal(shown.step.kind,kind);
            assert.equal(await page.locator('#funding-ack').isChecked(),false,'each step needs new consent');
            assert.equal(await page.locator('#funding-send').isDisabled(),true);
            assert.equal((await snapshot()).requests.length,count-1);
            await guanyanCapture(label+'-preview');
            await page.locator('#funding-ack').check();
            await page.locator('#funding-send').evaluate(element=>element.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
            const action=await reachable(page,'#funding-send');row.mainAction=action;
            await shot(page,file+'-'+label+'-consent');row.screenshots.push(file+'-'+label+'-consent.png');
            assert.ok(action.inView&&action.hit&&action.height>=44,'confirmation geometry '+JSON.stringify(action));
            assert.equal(await page.locator('#funding-send').isDisabled(),false);
            await page.locator('#funding-send').click();
            await page.waitForFunction(n=>__fundingGuidedFiveQA.requests.length===n&&!document.getElementById('funding-receipt').disabled,count);
            await page.locator('#funding-receipt').click();
            assert.equal((await snapshot()).requests.length,count,'receipt never sends another step');
            assert.equal(await page.locator('#funding-ack').isChecked(),false);
          };
          await confirmOne(candidate.step.kind,1,scenario.role==='jade'?'approve':'propose');
          await page.locator('#funding-prepare').click();
          if(scenario.role==='jade'){
            await page.waitForFunction(()=>JSON.parse(document.getElementById('funding-preview').textContent).step.kind==='WAIT_ETA');
            assert.equal(await page.locator('#funding-send').isDisabled(),true);await guanyanCapture('wait-eta');
            row.syntheticTimeAdvanced=true;
            await page.evaluate(()=>{const qa=__fundingGuidedFiveQA;qa.timestamp=Object.values(qa.cases)[0].eta;});
            await page.locator('#funding-prepare').click();
            await confirmOne('ALLOCATION_EXECUTE',2,'execute');
            await page.locator('#funding-prepare').click();await confirmOne('PAYOUT',3,'payout');
            const after=await snapshot();assert.ok(after.pending,'incomplete payout keeps the original pending intent');
            assert.equal(after.results.at(-1).status,'EVIDENCE_INCOMPLETE');
            assert.equal(after.paidWei,'1080000000000000000000000');
            assert.equal(await page.locator('#funding-send').isDisabled(),true);
            assert.match(await page.locator('#funding-summary').innerText(),/對帳/);
            await guanyanCapture('payout-reconciliation-pending');
          }else{
            await page.waitForFunction(()=>document.getElementById('funding-preview').textContent.includes('DISTINCT_JADE_APPROVER_REQUIRED'));
            assert.equal(await page.locator('#funding-send').isDisabled(),true);await guanyanCapture('needs-jade');
          }
          const result=await snapshot();assert.equal(result.requests.length,scenario.expected);
          assert.deepEqual(result.requests.map(item=>item.kind),scenario.role==='jade'?['ALLOCATION_APPROVE','ALLOCATION_EXECUTE','PAYOUT']:['ALLOCATION_PROPOSE']);
          assert.equal(result.rpc.some(method=>/sendTransaction|sign/.test(method)),false);
          row.mockConfirmationRequests=result.requests;row.mockReceiptResults=result.results;row.mockWalletMethods=result.rpc;
          assert.deepEqual(row.runtimeErrors,[]);assert.deepEqual(row.blockedRequests,[]);row.functional='PASS';
          continue;
        }
        assert.equal(await page.locator('#funding-five-ack').isChecked(),false);
        assert.equal(await page.locator('#funding-five-start').isDisabled(),false,'the main action can guide review before financial consent');
        await page.locator('#funding-five-start').click();
        assert.equal(await page.locator('#funding-five-ack').evaluate(element=>document.activeElement===element),true,'the same main entry focuses the original five-case review');
        assert.equal(await page.locator('#funding-five-ack').isChecked(),false,'review navigation never checks consent');
        assert.deepEqual((await snapshot()).requests,[],'review navigation never starts a wallet request');
        await page.locator('#funding-five-ack').check();await page.locator('#funding-five-start').scrollIntoViewIfNeeded();
        const action=await reachable(page,'#funding-five-start');assert.ok(action.inView&&action.hit&&action.height>=44,'original guided main action is reachable '+JSON.stringify(action));row.mainAction=action;
        if(scenario.name==='jade-cap-needs-mother')row.readyGeometry=await capture('ready');
        await page.locator('#funding-five-start').click();
        if(scenario.behavior==='cancel'){
          await page.waitForFunction(()=>__fundingGuidedFiveQA.requests.length===1&&typeof __fundingGuidedFiveQA.releaseRequest==='function');
          await page.locator('#funding-five-stop').click();await page.evaluate(()=>__fundingGuidedFiveQA.releaseRequest());
        }
        await page.waitForFunction(()=>document.getElementById('funding-five').getAttribute('aria-busy')==='false',null,{timeout:35000});
        assert.equal(await page.locator('#funding-five-stop').isDisabled(),true,'settled guided sequence releases its original stop control');
        const result=await snapshot();assert.equal(result.requests.length,scenario.expected,'only the current role and confirmed original step can continue');
        assert.ok(result.requests.every(item=>item.allocationId===null||originalIds.includes(item.allocationId)),'the guided action cannot manufacture another allocation ID');
        await page.waitForTimeout(200);assert.equal((await snapshot()).requests.length,scenario.expected,'stopped or completed sequence does not restart itself');
        if(scenario.name==='jade-cap-needs-mother'){
          assert.deepEqual(result.requests.map(item=>item.kind),['CAP_EXECUTE']);
          assert.match(await page.locator('#funding-five').innerText(),/王母|Mother/);assert.equal(result.results.filter(item=>item.status==='VERIFIED_PAID').length,0);
        }else if(scenario.name==='mother-five-proposals'){
          assert.deepEqual(result.requests.map(item=>item.kind),Array(5).fill('ALLOCATION_PROPOSE'));
          assert.deepEqual(result.requests.map(item=>item.allocationId).sort(),[...originalIds].sort(),'the five requests retain the original exact allocation IDs');
          for(let index=0;index<5;index++)assert.match(await page.locator('#funding-five-case-'+index).innerText(),/玉帝|等待.*到期/);
          assert.equal(result.results.filter(item=>item.status==='VERIFIED_PAID').length,0);
        }else if(scenario.name==='mature-five-payments'){
          assert.equal(result.requests.filter(item=>item.kind==='ALLOCATION_EXECUTE').length,5);assert.equal(result.requests.filter(item=>item.kind==='PAYOUT').length,5);
          assert.deepEqual(result.results.filter(item=>item.status==='VERIFIED_PAID').map(item=>item.allocationId).sort(),[...originalIds].sort());
          assert.equal(result.paidWei,'5400000000000000000000000');
          assert.match(await page.locator('#funding-five-paid-count').innerText(),/5\s*\/\s*5/);
          for(let index=0;index<5;index++)assert.match(await page.locator('#funding-five-case-'+index).innerText(),/付款回執核對通過/);
        }else{
          assert.equal(result.results.length,0,'refused, pending or cancelled confirmation is not a completed payment');
          assert.match(await page.locator('#funding-five-paid-count').innerText(),/0\s*\/\s*5/);
          assert.match(await page.locator('#funding-five-status').innerText(),scenario.behavior==='pending'?/待.*確認/:/停止|拒絕|取消/);
          if(scenario.behavior==='pending'){
            assert.ok(result.pending?.hash,'pending keeps its original transaction rather than moving to the next case');
            assert.equal(result.requests.length,1,'pending never sends a second transaction');
            assert.equal(result.reconciles.length,4,'the original bounded watcher checks the same pending receipt four times');
          }
        }
        assert.equal(result.rpc.some(method=>/sendTransaction|sign|requestPermissions|switchEthereumChain/.test(method)),false,'no real transaction/signature route exists in synthetic QA');
        row.mockConfirmationRequests=result.requests;row.mockReceiptResults=result.results;row.mockReceiptQueries=result.reconciles;row.mockWalletMethods=result.rpc;
        row.finalStatus=await page.locator('#funding-five-status').innerText();row.finalGeometry=await capture('settled');
        if(scenario.name==='jade-cap-needs-mother'){
          await page.evaluate(()=>{for(const item of Object.values(__fundingGuidedFiveQA.cases))item.phase='PAID';});
          await page.locator('#funding-five-ack').check();await page.locator('#funding-five-start').click();
          await page.waitForFunction(()=>document.getElementById('funding-five').getAttribute('aria-busy')==='false');
          assert.match(await page.locator('#funding-five-chain-count').innerText(),/5\s*\/\s*5/);
          assert.match(await page.locator('#funding-five-paid-count').innerText(),/0\s*\/\s*5.*本頁對帳數.*不是錢包餘額/);
          assert.match(await page.locator('#funding-five-status').innerText(),/沒有待撥原案.*請勿重送/);
          assert.doesNotMatch(await page.locator('#funding-five-status').innerText(),/付款回執全部核對通過/);
          assert.equal((await snapshot()).requests.length,1,'observed completed cases never submit another request or invent a receipt');
          row.observedDoneGeometry=await capture('all-executed-receipts-pending');
        }
        assert.deepEqual(row.runtimeErrors,[]);assert.deepEqual(row.blockedRequests,[],'all requests remain local static GET/HEAD');row.functional='PASS';
      }catch(error){row.functional='FAIL';row.error=String(error.stack||error);await page.screenshot({path:OUT+'/funding-guided-five-'+width+'x'+height+'-'+scenario.name+'-FAIL.png',fullPage:true}).catch(()=>{});throw error;}
      finally{await context.close();}
    }
  }
  report.checks.push('original guided five-case UI and canonical plans/deriveStep with a labeled synthetic wallet adapter: role/ETA boundaries, five original proposals, five mature create/pay receipt results, refusal/pending/stop boundaries; no real wallet, RPC, signature or payment');
}
async function verifyFundingPanel(){
  const route=new URL('K線西遊記/temples/18888/index.html',BASE+'/'),origin=route.origin;
  route.hash='funding-panel';
  const roles={mother:'王母',jade:'玉帝',guanyin:'觀音'};
  for(const [width,height] of [[390,844],[844,390]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    context.setDefaultTimeout(10000);context.setDefaultNavigationTimeout(20000);
    const row={width,height,mode:'UI_ONLY_NO_REAL_WALLET',roles:[],recoveryHelpers:[],screenshots:[],runtimeErrors:[],failedScripts:[],externalRequests:[],rpcMethods:[],networkWrites:[]};
    report.profiles.push(row);
    const page=await context.newPage();
    await context.addInitScript(()=>{
      window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined;
      const state={starts:0,aborts:0,stops:0,microphoneRequests:0,availableCalls:[],instances:[]};
      window.__fundingVoiceQA=state;
      if(navigator.mediaDevices?.getUserMedia)navigator.mediaDevices.getUserMedia=async()=>{state.microphoneRequests++;throw Error('NO_REAL_MICROPHONE_IN_SYNTHETIC_QA');};
    });
    const capture=async(name,viewport=false)=>{
      const prefix=`funding-${width}x${height}-${name}`;
      if(viewport){
        await page.locator('#funding-panel').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        const heading=await page.locator('#funding-title').boundingBox(),hud=await page.locator('.kgen-hud').boundingBox();
        assert.ok(heading&&hud&&heading.y>=hud.y+hud.height,`${name}: funding title must remain below the fixed HUD`);
        const file=`${prefix}-viewport.png`;await shot(page,file.replace(/\.png$/,''));row.screenshots.push(file);
      }
      const file=`${prefix}-panel.png`;
      await page.locator('#funding-panel').screenshot({path:`${OUT}/${file}`});row.screenshots.push(file);
    };
    const noOverflow=async label=>{
      const geometry=await page.locator('#funding-panel').evaluate(el=>{
        const rect=el.getBoundingClientRect(),root=document.documentElement;
        return{viewport:innerWidth,document:root.scrollWidth,panelWidth:el.clientWidth,panelScroll:el.scrollWidth,left:rect.left,right:rect.right,textOverflow:[...el.querySelectorAll('p,pre')].filter(node=>node.clientWidth>0&&node.scrollWidth>node.clientWidth+1).map(node=>({id:node.id,width:node.clientWidth,scroll:node.scrollWidth}))};
      });
      assert.ok(geometry.document<=geometry.viewport+1,`${label}: page horizontal overflow ${JSON.stringify(geometry)}`);
      assert.ok(geometry.panelScroll<=geometry.panelWidth+1&&geometry.left>=-1&&geometry.right<=geometry.viewport+1,`${label}: funding panel horizontal overflow ${JSON.stringify(geometry)}`);
      assert.deepEqual(geometry.textOverflow,[],`${label}: visible funding text/IDs must wrap without horizontal scrolling`);
      return geometry;
    };
    const noWalletAuthority=async label=>{
      for(const id of ['send','ack','prepare','receipt']) {
        assert.equal(await page.locator('#funding-'+id).isDisabled(),true,`${label}: ${id} requires live authority`);
      }
      assert.equal(await page.locator('#funding-ack').isChecked(),false);
      assert.match(await page.locator('#funding-connect-next').textContent(),/下一步.*WalletConnect/);
      assert.match(await page.locator('#funding-role-status').textContent(),/實際帳戶：尚未連接.*尚未核對本次角色/);
      assert.match(await page.locator('#funding-role-status').textContent(),/選擇角色不會授予權限/);
      const guide=page.locator('#funding-legacy-guide'),next=page.locator('#funding-legacy-next'),help=page.locator('#funding-legacy-next-help');
      assert.equal(await guide.isVisible(),true,`${label}: the original recovery helper is available in every funding flow`);
      assert.equal(await next.isVisible(),true,`${label}: an unconnected checkbox has a visible recovery action`);
      assert.equal(await next.getAttribute('aria-disabled'),'false',`${label}: a settled read does not leave the recovery link busy`);
      assert.equal(await next.getAttribute('href'),'#funding-mobile',`${label}: the isolated browser uses the existing WalletConnect entry`);
      assert.match(await help.textContent(),/WalletConnect|錢包/);
      assert.equal(await guide.evaluate(element=>element.nextElementSibling?.id),'funding-ack-row','recovery guidance remains immediately beside the original acknowledgment');
      const flow=await page.evaluate(()=>document.getElementById('funding-role').value==='guanyin'?'pause':document.getElementById('funding-mode').value);
      if(['fixed','cap','pause'].includes(flow)&&!row.recoveryHelpers.some(item=>item.flow===flow)){
        const geometry=await visibleAction('#funding-legacy-next','recovery-'+flow);
        const notice=await reachable(page,'#funding-legacy-guide [data-qa-recovery-notice]');
        assert.ok(notice.inView&&notice.hit&&notice.width>0&&notice.height>0,`${label}: the mock notice is visible in the recovery screenshot ${JSON.stringify(notice)}`);
        const before={rpc:row.rpcMethods.length,writes:row.networkWrites.length};
        await next.click();
        assert.equal(new URL(page.url()).hash,'#funding-mobile','the recovery link reaches the original connection control');
        assert.equal(await page.locator('#funding-mobile').isEnabled(),true,'the original connection control remains usable');
        assert.equal(await page.locator('#funding-ack').isChecked(),false,'following recovery guidance never acknowledges a financial operation');
        assert.equal(await page.locator('#funding-send').isDisabled(),true,'following recovery guidance never enables a financial request');
        assert.equal(row.rpcMethods.length,before.rpc,'the unconnected helper never calls RPC');
        assert.equal(row.networkWrites.length,before.writes,'the unconnected helper never sends a request body');
        row.recoveryHelpers.push({flow,href:'#funding-mobile',sendDisabled:true,acknowledged:false,geometry,notice});
      }
    };
    const visibleAction=async(selector,name)=>{
      const locator=page.locator(selector);
      await locator.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const geometry=await locator.evaluate(el=>{
        const r=el.getBoundingClientRect(),top=document.querySelector('.kgen-hud').getBoundingClientRect().bottom,bottom=document.querySelector('.kgen-status-bar').getBoundingClientRect().top;
        const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return{top:r.top,bottom:r.bottom,hudBottom:top,statusTop:bottom,hit:hit===el||el.contains(hit)};
      });
      assert.ok(geometry.top>=geometry.hudBottom&&geometry.bottom<=geometry.statusTop&&geometry.hit,`${name}: action must be visible and unobscured ${JSON.stringify(geometry)}`);
      const file=`funding-${width}x${height}-${name}-viewport.png`;await shot(page,file.replace(/\.png$/,''));row.screenshots.push(file);
      return geometry;
    };
    const verifyDiagnosticsAndLocalVoice=async()=>{
      const diagnostics=page.locator('#funding-diagnostics'),voice=page.locator('#funding-voice-status');
      assert.equal(await diagnostics.isVisible(),true,'the main action has visible automatic diagnostics without a provider');
      const diagnosticText=await diagnostics.innerText();
      assert.match(diagnosticText,/帳戶|帳號/);assert.match(diagnosticText,/鏈|網路/);assert.match(diagnosticText,/待確認|原交易/);
      assert.match(diagnosticText,/未連接|尚未連接|未偵測|沒有.*錢包/);assert.match(diagnosticText,/下一步|請先|連接/);
      await page.evaluate(()=>{
        const notice=document.createElement('small');notice.dataset.qaVoiceNotice='true';notice.textContent='模擬驗收／未連真錢包／未錄音';
        notice.style.cssText='display:block;margin:8px 0;color:#ffe1a3;font-weight:700;line-height:1.5;';
        document.getElementById('funding-voice-status').before(notice);
      });
      const noVoiceAuthority=async label=>{
        for(const id of ['ack','five-ack'])assert.equal(await page.locator('#funding-'+id).isChecked(),false,label+': voice never grants acknowledgment');
        assert.equal(await page.locator('#funding-send').isDisabled(),true,label+': no financial authority without a wallet');
        assert.equal(await page.locator('#funding-five-start').isDisabled(),false,label+': the nonfinancial connection entry remains usable');
        assert.match(await page.locator('#funding-five-start').textContent(),/WalletConnect|連接/);
        assert.equal(await page.evaluate(()=>__fundingVoiceQA.microphoneRequests),0,label+': no real microphone call');
        assert.deepEqual(row.rpcMethods,[],label+': no RPC');assert.deepEqual(row.networkWrites,[],label+': no request body');
      };
      const captureVoice=async phase=>{
        await page.locator('[data-qa-voice-notice]').scrollIntoViewIfNeeded();
        const badge=await reachable(page,'[data-qa-voice-notice]');
        assert.ok(badge.inView&&badge.hit&&badge.width>0&&badge.height>0,'the synthetic voice notice is visible '+JSON.stringify(badge));
        const file=`funding-${width}x${height}-voice-${phase}`;await shot(page,file);row.screenshots.push(file+'.png');
        return{badge,geometry:await noOverflow('voice '+phase)};
      };
      if(await page.locator('#funding-voice-start').isEnabled())await page.locator('#funding-voice-start').click();
      await page.waitForFunction(()=>/不支援|無法|未提供|未確認.*語音|手動|文字/.test(document.getElementById('funding-voice-status').textContent));
      assert.equal(await page.evaluate(()=>__fundingVoiceQA.starts),0,'unsupported speech never starts recognition');
      await noVoiceAuthority('unsupported recognition');
      row.voice={mode:'SYNTHETIC_LOCAL_RECOGNITION_NO_REAL_AUDIO_NO_REAL_WALLET',realMicrophone:'NOT_TESTED',realVoice:'NOT_VERIFIED',
        diagnosticText,unsupported:await captureVoice('unsupported')};
      await page.evaluate(()=>{
        const state=__fundingVoiceQA;
        class SyntheticLocalRecognition{
          constructor(){state.instances.push(this);}
          static async available(options){state.availableCalls.push(options);return'available';}
          start(){if(this.processLocally!==true||this.lang!=='zh-TW')throw Error('SYNTHETIC_LOCAL_ZH_TW_REQUIRED');state.starts++;this.onstart?.();}
          abort(){state.aborts++;this.onend?.();}
          stop(){state.stops++;this.onend?.();}
        }
        SyntheticLocalRecognition.prototype.processLocally=false;window.SpeechRecognition=SyntheticLocalRecognition;
        state.event=text=>{const result=[{transcript:text,confidence:1}];result.isFinal=true;return{resultIndex:0,results:[result]};};
      });
      const before=await page.evaluate(()=>__fundingVoiceQA.starts);
      await page.locator('#funding-voice-start').click();await page.waitForFunction(count=>__fundingVoiceQA.starts===count+1,before);
      await page.evaluate(()=>{const state=__fundingVoiceQA;state.instances.at(-1).onresult?.(state.event('接續辦理'));});
      await noVoiceAuthority('local continuation without acknowledgment');
      if(await page.locator('#funding-voice-stop').isEnabled())await page.locator('#funding-voice-stop').click();
      const later=await page.evaluate(()=>__fundingVoiceQA.starts);
      await page.locator('#funding-voice-start').click();await page.waitForFunction(count=>__fundingVoiceQA.starts===count+1,later);
      await page.evaluate(()=>{const state=__fundingVoiceQA;state.lateResult=state.instances.at(-1).onresult;});
      await page.locator('#funding-voice-stop').click();
      const stopped=await voice.textContent();
      await page.evaluate(()=>{const state=__fundingVoiceQA;state.lateResult?.(state.event('接續辦理'));});
      assert.equal(await voice.textContent(),stopped,'a stopped recognition session cannot deliver a late command');
      await noVoiceAuthority('late synthetic voice result');
      const observations=await page.evaluate(()=>({starts:__fundingVoiceQA.starts,aborts:__fundingVoiceQA.aborts,stops:__fundingVoiceQA.stops,
        microphoneRequests:__fundingVoiceQA.microphoneRequests,availableCalls:__fundingVoiceQA.availableCalls}));
      assert.ok(observations.availableCalls.length>=2&&observations.availableCalls.every(call=>call.processLocally===true&&JSON.stringify(call.langs)==='["zh-TW"]'),'only available local zh-TW recognition is requested');
      Object.assign(row.voice,{localReady:await captureVoice('local-ready-stopped'),...observations,financialRequests:0});
    };
    page.on('pageerror',error=>{const text=String(error.stack||error);row.runtimeErrors.push(text);report.runtimeErrors.push(text);});
    page.on('response',response=>{if(response.request().resourceType()==='script'&&response.status()>=400)row.failedScripts.push({url:response.url(),status:response.status()});});
    page.on('requestfailed',request=>{if(request.resourceType()==='script')row.failedScripts.push({url:request.url(),error:request.failure()?.errorText||'UNKNOWN'});});
    // Only this job's own static files may be fetched. No wallet, RPC, relay,
    // credentials or persistent browser profile is provided to this context.
    await context.route('**/*',async intercepted=>{
      const request=intercepted.request(),url=new URL(request.url());
      if(!['GET','HEAD'].includes(request.method())){
        row.networkWrites.push({origin:url.origin,method:request.method()});
        try{const payload=request.postDataJSON();for(const item of Array.isArray(payload)?payload:[payload])if(typeof item?.method==='string')row.rpcMethods.push(item.method);}catch{}
        await intercepted.abort('blockedbyclient');return;
      }
      if(['http:','https:'].includes(url.protocol)&&url.origin!==origin){row.externalRequests.push({origin:url.origin,type:request.resourceType()});await intercepted.abort('blockedbyclient');return;}
      await intercepted.continue();
    });
    try{
      const capLanding=new URL(route.href);capLanding.searchParams.set('fundingRole','jade');capLanding.searchParams.set('fundingFlow','cap');capLanding.hash='';
      const landingResponse=await page.goto(capLanding.href,{waitUntil:'load'});assert.ok(landingResponse?.ok(),'fragment-free Jade cap entry loads');
      await page.waitForFunction(()=>document.getElementById('funding-role-status')?.textContent.includes('本次選擇：玉帝'));
      assert.equal(await page.locator('#funding-mode').inputValue(),'cap','flow selection does not depend on a scroll fragment');
      assert.equal(await page.locator('#funding-ack').isChecked(),false);assert.equal(await page.locator('#funding-send').isDisabled(),true);
      row.fragmentFreeCap={role:'jade',flow:'cap',walletAuthority:false};
      const response=await page.goto(route.href,{waitUntil:'load'});assert.ok(response?.ok(),'18888 static page loads');
      await page.locator('#funding-panel').waitFor({state:'visible'});
      // This text is written by the real inline module only after its imports
      // and event handlers have initialized; an unexecuted HTML shell fails.
      await page.waitForFunction(()=>document.getElementById('funding-role-status')?.textContent.includes('本次選擇：王母'));
      await page.locator('#funding-advanced > summary').click();
      await page.evaluate(()=>{
        const notice=document.createElement('small');notice.dataset.qaRecoveryNotice='true';notice.textContent='模擬驗收／未連真錢包';
        notice.style.cssText='display:block;margin:8px 0;color:#ffe1a3;font-weight:700;line-height:1.5;';
        document.getElementById('funding-legacy-guide').prepend(notice);
      });
      assert.equal(await page.evaluate(()=>Boolean(window.ethereum||window.okxwallet||window.WalletConnectEthereumProvider||window['@walletconnect/ethereum-provider'])),false,'isolated context has no wallet provider or loaded WalletConnect SDK');
      assert.equal(await page.locator('#funding-beneficiary').inputValue(),'');
      assert.equal(await page.locator('#funding-case').inputValue(),'');
      assert.equal(await page.locator('#funding-ack').isChecked(),false);
      await noWalletAuthority('initial');
      await verifyDiagnosticsAndLocalVoice();
      await page.evaluate(()=>{
        const notice=document.createElement('small');notice.textContent='模擬驗收／未連真錢包';
        document.getElementById('funding-selection-switch').prepend(notice);
      });
      for(const role of Object.keys(roles)){
        await page.locator('#funding-switch-role-'+role).click();
        assert.equal(await page.locator('#funding-role').inputValue(),role,'shortcut updates the original operator select');
        assert.equal(await page.locator('#funding-switch-role-'+role).getAttribute('aria-pressed'),'true');
        if(role==='guanyin'){
          await page.locator('#funding-case-select').click();
          assert.equal(await page.evaluate(()=>document.activeElement?.id),'funding-role');
          assert.equal(await page.locator('#funding-role').inputValue(),'guanyin','guidance never silently changes the operator');
          assert.match(await page.locator('#funding-status').innerText(),/先選王母或玉帝/);
        }
        assert.equal(await page.locator('#funding-ack').isChecked(),false);
        assert.equal(await page.locator('#funding-send').isDisabled(),true);
      }
      await page.locator('#funding-switch-role-jade').click();
      await page.locator('#funding-load-five').click();
      const caseOptions=await page.locator('#funding-case option').evaluateAll(options=>options.map(option=>({value:option.value,text:option.textContent})));
      await page.locator('#funding-case-next').click();
      assert.equal(await page.locator('#funding-case').inputValue(),'1');
      assert.equal(await page.locator('#funding-role').inputValue(),'jade');
      assert.match(await page.locator('#funding-selection-status').innerText(),/玉帝.*知蘭.*2\/5/);
      await page.locator('#funding-load-five').click();
      assert.equal(await page.locator('#funding-case').inputValue(),'1','reload preserves the selected recipient');
      for(let index=2;index<5;index++)await page.locator('#funding-case-next').click();
      assert.equal(await page.locator('#funding-case').inputValue(),'4');
      assert.equal(await page.locator('#funding-case-next').isDisabled(),true);
      await page.locator('#funding-case-prev').click();
      assert.equal(await page.locator('#funding-case').inputValue(),'3');
      assert.deepEqual(await page.locator('#funding-case option').evaluateAll(options=>options.map(option=>({value:option.value,text:option.textContent}))),caseOptions);
      assert.equal(await page.locator('#funding-ack').isChecked(),false);assert.equal(await page.locator('#funding-send').isDisabled(),true);
      row.switching={operator:'jade',selectedCase:'白寧',noWallet:true,geometry:await noOverflow('role and original case switching')};
      const switchingImage='funding-switching-'+width+'x'+height+'.png';
      await page.locator('#funding-selection-switch').screenshot({path:OUT+'/'+switchingImage});row.switching.screenshot=switchingImage;
      await page.locator('#funding-switch-role-mother').click();
      await page.locator('#funding-case').selectOption('');
      await page.locator('#funding-beneficiary').fill('');await page.locator('#funding-amount').fill('1080000');
      assert.deepEqual(await page.locator('#funding-role option').evaluateAll(options=>options.map(option=>option.value)),Object.keys(roles));
      for(const [value,name] of Object.entries(roles)){
        if(value==='guanyin'){await page.locator('#funding-beneficiary').fill('');await page.locator('#funding-amount').fill('');}
        await page.locator('#funding-role').selectOption(value);
        assert.match(await page.locator('#funding-role-status').textContent(),new RegExp(`本次選擇：${name}`));
        assert.equal(await page.locator('#funding-ack').isChecked(),false,'role change clears acknowledgment');
        await noWalletAuthority(value);
        const suggested={mother:'native-metamask',jade:'native-okx-app',guanyin:'native-okx'}[value];
        assert.equal(await page.locator('#funding-'+suggested).getAttribute('data-recommended'),'true');
        const geometry=await noOverflow(value);row.roles.push({value,name,sendDisabled:true,geometry});
        if(value!=='guanyin')await capture(value,value==='mother');
      }
      assert.equal(await page.locator('#funding-beneficiary').inputValue(),'');assert.equal(await page.locator('#funding-amount').inputValue(),'');
      await page.locator('#funding-preview-details > summary').click();
      await page.locator('#funding-draft').click();
      await page.waitForFunction(()=>document.getElementById('funding-preview')?.textContent.includes('OFFLINE_DRAFT_NOT_CHAIN_VERIFIED'));
      const pauseDraft=JSON.parse(await page.locator('#funding-preview').textContent());
      assert.equal(pauseDraft.status,'OFFLINE_DRAFT_NOT_CHAIN_VERIFIED');assert.equal(pauseDraft.type,'BANK_PAUSE');assert.equal(pauseDraft.chainId,56);
      assert.match(pauseDraft.pause.to,/^0x[0-9a-fA-F]{40}$/);assert.match(pauseDraft.pause.data,/^0x[0-9a-fA-F]{8}$/);
      assert.equal(await page.locator('#funding-beneficiary').inputValue(),'');assert.equal(await page.locator('#funding-amount').inputValue(),'');assert.equal(await page.locator('#funding-case').inputValue(),'');
      assert.match(await page.locator('#funding-summary').textContent(),/離線暫停草案/);
      await noWalletAuthority('offline Guanyin draft');
      row.pauseDraft={status:pauseDraft.status,type:pauseDraft.type,chainId:pauseDraft.chainId,noCaseRequired:true,sendDisabled:true,geometry:await noOverflow('offline Guanyin draft')};
      await capture('guanyin-offline',true);
      row.pauseDraft.acknowledgment=await visibleAction('#funding-ack-row','guanyin-ack');
      row.pauseDraft.send=await visibleAction('#funding-send','guanyin-send');
      // A synthetic public fixture address exercises the actual inline plan
      // and long address/hash wrapping; no original case or personal file.
      const beneficiary='0x1111111111111111111111111111111111111111';
      await page.locator('#funding-role').selectOption('mother');await page.locator('#funding-beneficiary').fill(beneficiary);await page.locator('#funding-amount').fill('1080000');
      await page.locator('#funding-draft').click();
      await page.waitForFunction(()=>document.getElementById('funding-preview')?.textContent.includes('OFFLINE_DRAFT_NOT_CHAIN_VERIFIED')&&document.getElementById('funding-preview')?.textContent.includes('allocationId'));
      const fundingDraft=JSON.parse(await page.locator('#funding-preview').textContent());
      assert.equal(fundingDraft.beneficiary.toLowerCase(),beneficiary);assert.equal(fundingDraft.amountKaios,'1080000');
      await noWalletAuthority('offline Mother draft');row.longAddress=await noOverflow('long address and exact IDs');await capture('mother-long-address');
      // The shared cap is the same original governance action, without a case,
      // beneficiary or uploaded private packet. The real controller must work
      // with blank case fields and must never imply that a preview paid anyone.
      await page.locator('#funding-beneficiary').fill('');await page.locator('#funding-amount').fill('');
      assert.equal(await page.locator('#funding-mode').inputValue(),'fixed');
      await page.locator('#funding-mode').selectOption('cap');
      for(const field of ['file','case','beneficiary','amount']){
        assert.equal(await page.locator(`#funding-${field}-field`).isVisible(),false,`shared cap hides unrelated ${field} field`);
        assert.equal(await page.locator(`#funding-${field}`).isDisabled(),true);
      }
      assert.equal(await page.locator('#funding-amount-help').isVisible(),false);
      row.sharedCap=[];
      for(const role of ['mother','jade']){
        await page.locator('#funding-role').selectOption(role);
        assert.equal(await page.locator('#funding-ack').isChecked(),false);
        await page.locator('#funding-draft').click();
        await page.waitForFunction(()=>document.getElementById('funding-preview')?.textContent.includes('"type": "SHARED_CAP"'));
        const capDraft=JSON.parse(await page.locator('#funding-preview').textContent());
        assert.equal(capDraft.status,'OFFLINE_DRAFT_NOT_CHAIN_VERIFIED');assert.equal(capDraft.chainId,56);
        for(const key of ['beneficiary','amountKaios','amountWei','allocationId','paymentId','allocation','payout'])assert.equal(Object.hasOwn(capDraft,key),false,`shared cap has no individual case field ${key}`);
        assert.deepEqual(capDraft.cap,fundingDraft.cap,'standalone cap keeps the exact original fixed-case cap ID/hash/calldata');
        assert.equal(await page.locator('#funding-beneficiary').inputValue(),'');assert.equal(await page.locator('#funding-amount').inputValue(),'');
        assert.equal(await page.locator('#funding-case').inputValue(),'');assert.equal(await page.locator('#funding-file').evaluate(input=>input.files.length),0);
        assert.match(await page.locator('#funding-summary').textContent(),/調額/);
        assert.doesNotMatch(await page.locator('#funding-summary').textContent(),/undefined/);
        assert.match(await page.locator('#funding-ack-text').textContent(),/共享|調額/);
        await noWalletAuthority(`offline shared cap ${role}`);
        row.sharedCap.push({role,type:capDraft.type,proposalId:capDraft.cap.proposalId,noCaseRequired:true,sendDisabled:true,geometry:await noOverflow(`shared cap ${role}`)});
        await capture(`shared-cap-${role}`,true);
      }
      await page.locator('#funding-mode').selectOption('legacy-cancel');
      for(const field of ['file','case','beneficiary','amount']){
        assert.equal(await page.locator('#funding-'+field+'-field').isVisible(),false);
        assert.equal(await page.locator('#funding-'+field).isDisabled(),true);
      }
      row.legacyCapCancellation=[];
      assert.equal(await page.locator('#funding-ack-row').isVisible(),false,'the cancellation has a single confirmation action');
      for(const role of ['mother','jade']){
        await page.locator('#funding-role').selectOption(role);
        await page.locator('#funding-draft').click();
        const draft=JSON.parse(await page.locator('#funding-preview').textContent());
        assert.equal(draft.status,'OFFLINE_DRAFT_NOT_CHAIN_VERIFIED');
        assert.equal(draft.type,'LEGACY_CAP_CANCEL');
        assert.equal(draft.chainId,56);
        assert.equal(draft.original.proposalId,'0xc0d6f14daa902e7a74bf3cd93e0a842297760895abff63bc02adaa2716933ab7');
        assert.equal(draft.cancellation.proposalId,'0xe14e7f573c2ee8a1f7a0e598dc7fff2c13c36c2e20de55845e3ba1f924110b07');
        assert.match(await page.locator('#funding-summary').textContent(),/舊共享限額取消/);
        assert.match(await page.locator('#funding-prepare').textContent(),/取消舊共享限額/);
        await noWalletAuthority('offline legacy cap cancellation '+role);
        await visibleAction('#funding-draft','legacy cap cancellation offline preview '+role);
        const next=page.locator('#funding-legacy-next');
        const help=page.locator('#funding-legacy-next-help');
        assert.equal(await next.isVisible(),true,'the disconnected cancellation panel offers a visible next step');
        assert.equal(await next.isEnabled(),true,'the next step is available before wallet authorization');
        assert.equal(await next.getAttribute('href'),'#funding-mobile','loopback uses the existing WalletConnect control');
        assert.equal(await page.locator('#funding-mobile').isEnabled(),true,'the linked WalletConnect control is available');
        assert.equal(await help.isVisible(),true,'the next step explains the connection requirement');
        assert.match(await help.textContent(),/WalletConnect|錢包/);
        const nextAction=await visibleAction('#funding-legacy-next','legacy-cap-cancel-'+role+'-connect-next');
        row.legacyCapCancellation.push({role,type:draft.type,sendDisabled:true,nextAction,geometry:await noOverflow('legacy cap cancellation '+role)});
        await capture('legacy-cap-cancel-'+role,true);
      }
      await page.locator('#funding-mode').selectOption('fixed');
      assert.equal(await page.locator('#funding-ack-row').isVisible(),true,'fixed allocation restores its acknowledgment');
      assert.equal(await page.locator('#funding-ack').isChecked(),false,'mode changes invalidate the previous governance acknowledgment');
      for(const field of ['file','case','beneficiary','amount']){
        assert.equal(await page.locator(`#funding-${field}-field`).isVisible(),true,`fixed allocation restores ${field} field`);
        assert.equal(await page.locator(`#funding-${field}`).isDisabled(),false);
      }
      for(const selector of ['#funding-legacy-next','#funding-legacy-next-help']){
        assert.equal(await page.locator(selector).isVisible(),true,`${selector} also restores the fixed-allocation connection`);
      }
      await noWalletAuthority('changed back to fixed allocation');
      // The real five-case loader uses the original validator, without an
      // uploaded file, provider, RPC or wallet request in this isolated job.
      await visibleAction('#funding-load-five','load-original-five');
      await page.locator('#funding-load-five').click();
      assert.equal(await page.locator('#funding-mode').inputValue(),'fixed');
      assert.equal(await page.locator('#funding-case').inputValue(),'0');
      assert.equal(await page.locator('#funding-case option').count(),6);
      assert.equal(await page.locator('#funding-beneficiary').inputValue(),'0x60Ed5A562642cbC303D720507a37170116707259');
      assert.equal(await page.locator('#funding-amount').inputValue(),'1080000');
      for(const field of ['beneficiary','amount'])assert.equal(await page.locator('#funding-'+field).evaluate(input=>input.readOnly),true);
      assert.equal(await page.locator('#funding-file').evaluate(input=>input.files.length),0);
      assert.equal(await page.locator('#funding-progress').isVisible(),true);
      assert.match(await page.locator('#funding-progress-title').textContent(),/高翠蘭.*等待重新核對/);
      assert.equal(await page.locator('#funding-progress-next').isDisabled(),true);
      await noWalletAuthority('original five loaded without wallet');
      row.originalFive={count:5,amountKaios:'1080000',totalKaios:'5400000',first:'高翠蘭',noFileRequired:true,sendDisabled:true,geometry:await noOverflow('original five progress')};
      await capture('original-five-progress',true);
      await page.locator('#funding-case').selectOption('4');
      assert.equal(await page.locator('#funding-beneficiary').inputValue(),'0x651ff5e7C183D0d3D40C9cE8a86Be246111521cd');
      assert.match(await page.locator('#funding-progress-title').textContent(),/澄序.*等待重新核對/);
      await noWalletAuthority('selected original fifth case');
      await capture('original-fifth-progress',true);
      // The actual Guanyan loader is a separate fixed case. No wallet or RPC;
      // its original reconciliation gate must survive even an offline preview.
      await visibleAction('#funding-load-guanyan','guanyan-load');
      await page.locator('#funding-load-guanyan').click();
      assert.equal(await page.locator('#funding-case option').count(),2);
      assert.equal(await page.locator('#funding-beneficiary').inputValue().then(value=>value.toLowerCase()),'0xea6aec0bf657cf78d3dfec9fa0f5e4d586d9f642');
      assert.equal(await page.locator('#funding-amount').inputValue(),'1080000');
      for(const field of ['beneficiary','amount']) assert.equal(await page.locator('#funding-'+field).evaluate(input=>input.readOnly),true);
      assert.match(await page.locator('#funding-progress-title').textContent(),/觀衍.*1080000/);
      await page.locator('#funding-draft').click();
      const guanyanDraft=JSON.parse(await page.locator('#funding-preview').textContent());
      assert.equal(guanyanDraft.review.reason,'GUANYAN_RECONCILIATION_NOT_VERIFIED');
      await noWalletAuthority('Guanyan original reconciliation gate');
      row.guanyan={amountKaios:'1080000',separateCase:true,sendDisabled:true,geometry:await noOverflow('Guanyan fixed case')};
      await capture('guanyan-readiness-progress',true);
      const guanyan=page.locator('#funding-guanyan');
      await guanyan.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await shot(page,`funding-${width}x${height}-guanyan-readiness-card-viewport`);
      await guanyan.screenshot({path:`${OUT}/funding-${width}x${height}-guanyan-readiness-card.png`});
      row.screenshots.push(`funding-${width}x${height}-guanyan-readiness-card-viewport.png`,`funding-${width}x${height}-guanyan-readiness-card.png`);
      // Exercise the real seven-floor controller in the same isolated context.
      // No game character, wallet provider, eligibility source or RPC is supplied.
      const seven=page.locator('#seven-floor-panel');
      await seven.waitFor({state:'visible'});
      assert.equal(await page.locator('#seven-floor-levels button[data-floor]').count(),7);
      assert.equal(await page.locator('#seven-floor-basement option').count(),19);
      const captureSeven=async name=>{
        await seven.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        const heading=await page.locator('#seven-floor-title').boundingBox(),hud=await page.locator('.kgen-hud').boundingBox();
        assert.ok(heading&&hud&&heading.y>=hud.y+hud.height,`${name}: seven-floor title must remain below the fixed HUD ${JSON.stringify({heading,hud})}`);
        const release=await page.locator('#seven-floor-panel .seven-badge').boundingBox();
        assert.ok(release&&release.y>=hud.y+hud.height&&release.y+release.height<=height,`${name}: unopened-payment notice must be visible below the fixed HUD`);
        const geometry=await seven.evaluate(el=>{
          const r=el.getBoundingClientRect();
          return{viewport:innerWidth,document:document.documentElement.scrollWidth,left:r.left,right:r.right,
            panelWidth:el.clientWidth,panelScroll:el.scrollWidth,
            textOverflow:[...el.querySelectorAll('p,pre,dd')].filter(node=>node.clientWidth>0&&node.scrollWidth>node.clientWidth+1).map(node=>node.id)};
        });
        Object.assign(geometry,{headingTop:heading.y,noticeTop:release.y,noticeBottom:release.y+release.height,hudBottom:hud.y+hud.height});
        assert.ok(geometry.document<=geometry.viewport+1&&geometry.panelScroll<=geometry.panelWidth+1&&geometry.left>=-1&&geometry.right<=geometry.viewport+1,`${name}: seven-floor horizontal overflow ${JSON.stringify(geometry)}`);
        assert.deepEqual(geometry.textOverflow,[],`${name}: seven-floor text must wrap`);
        const file=`seven-floor-${width}x${height}-${name}`;
        await shot(page,`${file}-viewport`);row.screenshots.push(`${file}-viewport.png`);
        await seven.screenshot({path:`${OUT}/${file}-panel.png`});row.screenshots.push(`${file}-panel.png`);
        return geometry;
      };
      const caps=['1.08','10.8','108','1080','10800','108000','1080000'];
      row.sevenFloors=[];
      for(let floor=1;floor<=7;floor++){
        const button=page.locator(`#seven-floor-levels button[data-floor="${floor}"]`);
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        assert.equal(await page.locator('#seven-floor-amount').inputValue(),caps[floor-1]);
        assert.equal(await page.locator('#seven-floor-send').isDisabled(),true,'a selected floor never grants payment authority');
        const box=await button.boundingBox();
        assert.ok(box&&box.width>=44&&box.height>=44,`floor ${floor}: minimum 44px touch target`);
        row.sevenFloors.push({floor,cap:caps[floor-1],sendDisabled:true,width:box.width,height:box.height});
      }
      assert.match(await page.locator('#seven-floor-cap').textContent(),/1,080,000/);
      row.sevenFloorSelected=await captureSeven('floor-seven-unconnected');
      await page.locator('#seven-floor-amount').fill('1080000.000000000000000001');
      assert.equal(await page.locator('#seven-floor-amount').getAttribute('aria-invalid'),'true');
      assert.equal(await page.locator('#seven-floor-prepare').isDisabled(),true);
      assert.equal(await page.locator('#seven-floor-send').isDisabled(),true);
      row.sevenFloorInvalid=await captureSeven('above-cap');
      await page.locator('#seven-floor-max').click();
      assert.equal(await page.locator('#seven-floor-amount').inputValue(),'1080000');
      await page.locator('#seven-floor-ack').check();
      assert.equal(await page.locator('#seven-floor-send').isDisabled(),true,'acknowledgment cannot grant an unconnected character eligibility');
      await page.locator('#seven-floor-skip').click();
      assert.equal(await page.locator('#seven-floor-amount').inputValue(),'');
      assert.equal(await page.locator('#seven-floor-ack').isChecked(),false);
      assert.equal(await page.locator('#seven-floor-send').isDisabled(),true);
      for(let floor=-1;floor>=-18;floor--){
        await page.locator('#seven-floor-basement').selectOption(String(floor));
        assert.equal(await page.locator('#seven-floor-amount').isDisabled(),true);
        assert.equal(await page.locator('#seven-floor-prepare').isDisabled(),true);
        assert.equal(await page.locator('#seven-floor-send').isDisabled(),true);
      }
      assert.match(await page.locator('#seven-floor-cap-label').textContent(),/18/);
      row.sevenFloorBasement=await captureSeven('basement-eighteen');
      assert.match(await page.locator('#seven-floor-pool').textContent(),/未知|作廢/);
      assert.match(await page.locator('#seven-floor-result').textContent(),/未付款/);
      assert.deepEqual(row.runtimeErrors,[],'18888 has no JavaScript/import errors');assert.deepEqual(row.failedScripts,[],'all actual scripts/import dependencies load');
      assert.deepEqual(row.rpcMethods,[],'offline drafts never attempt RPC');assert.deepEqual(row.networkWrites,[],'offline UI never sends a request body');
      assert.deepEqual(row.externalRequests,[],'offline funding UI never fetches wallet, relay or chain endpoints');
      assert.deepEqual(row.recoveryHelpers.map(item=>item.flow).sort(),['cap','fixed','pause'],'each ordinary funding flow exposes the original safe recovery action');
      row.functional='PASS';
    }catch(error){row.functional='FAIL';row.error=String(error.stack||error);await page.screenshot({path:`${OUT}/funding-${width}x${height}-FAIL.png`,fullPage:true}).catch(()=>{});throw error;}
    finally{await context.close();}
  }
  report.checks.push('actual 18888 module boot and three role choices; no wallet connection or send; offline Guanyin draft without case/address/amount; acknowledgment and role selection grant no authority; long address/ID wrapping in portrait and landscape');
  report.checks.push('standalone shared-cap Mother/Jade offline drafts require no beneficiary or private file, retain exact original cap ID/hash/calldata, have no individual payout fields, and never grant unconnected send authority; mode changes clear acknowledgment; portrait/landscape captures');
  report.checks.push('actual seven-floor inline controller; all seven caps and 44px touch targets; one-wei excess rejected; skip clears acknowledgment; all18 basement levels remain disabled; unknown funds/no payment; portrait and landscape screenshots with no wallet or RPC');
  report.checks.push('original checkbox recovery helper is visible, reachable and adjacent in fixed/cap/pause; its unconnected link only navigates to the original WalletConnect control, with acknowledgment/send/RPC/network writes unchanged and a visible synthetic notice');
  report.checks.push('same two offline funding contexts: automatic no-provider diagnostics, unsupported speech and explicitly labeled synthetic available local zh-TW recognition; no real audio/microphone, no acknowledgment or financial authority, and stopped-session late commands ignored');
}
async function verify5048MapEntry(){
  const url=new URL('K線西遊記/temples/16888/index.html',BASE+'/');
  const profiles=[[1280,800],[390,844],[844,390]];
  const failures=[];
  report.lamp5048=[];
  for(const [width,height] of profiles){
    const touch=width<1000;
    const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block',reducedMotion:'reduce'});
    const page=await context.newPage();
    page.setDefaultTimeout(9000);
    const result={width,height,input:touch?'touch':'keyboard and mouse',screenshots:[],status:'RUNNING'};
    report.lamp5048.push(result);
    const capture=async phase=>{
      const name='5048-'+width+'x'+height+'-'+phase;
      await shot(page,name);
      result.screenshots.push(name+'.png');
    };
    const activate=async locator=>{
      await locator.scrollIntoViewIfNeeded();
      if(touch)await locator.tap();
      else await locator.click();
    };
    try{
      await context.route('**/*',async route=>{
        const req=route.request(),target=new URL(req.url());
        const script=req.resourceType()==='script'&&['cdnjs.cloudflare.com','cdn.jsdelivr.net','unpkg.com'].includes(target.hostname);
        if(!['GET','HEAD'].includes(req.method())||(target.origin!==url.origin&&!script))return route.abort();
        return route.continue();
      });
      const daily = 86400000, dayOpen = Date.UTC(2026,11,2);
      const isoDate = start => new Date(start).toISOString().slice(0,10);
      const closes = {BTCUSDT:61000,ETHUSDT:2400,BNBUSDT:650};
      let blockedBnb = false, staleBnb = false, delayedEth, btcCorrection = 0;
      let bnbPrecision;
      let fixtureTime = dayOpen + daily/2;
      await context.clock.setFixedTime(new Date(fixtureTime));
      await context.route('https://data-api.binance.vision/api/v3/**',async route=>{
        const u = new URL(route.request().url()), market = u.searchParams.get('symbol');
        if (!Object.hasOwn(closes,market)) return route.abort();
        if (market === 'BNBUSDT' && blockedBnb) return route.fulfill({status:503,body:'unavailable'});
        const rows = Array.from({length:21},(_,i)=>{
          const today = Math.floor(fixtureTime/daily)*daily;
          const t = today + (i-20)*daily;
          if (market === 'BNBUSDT' && bnbPrecision) {
            const {ctOpen, endCents, stepCents, targetMove} = bnbPrecision;
            const offset = (t-ctOpen)/daily;
            const p = offset > 0 ? endCents/100 + targetMove : (endCents + offset*stepCents)/100;
            // Earlier ranges keep the source ATR valid even when all 15 prediction candles are flat.
            const wick = offset < -14 ? 0.05 : 0;
            return [t,String(p),String(p+wick),String(p-wick),String(p),'1',t+daily-1];
          }
          const p = closes[market] + (t-dayOpen)/daily + 1 + (market === 'BTCUSDT' ? btcCorrection : 0);
          return [t,String(p),String(p+2),String(p-2),String(p),'1',t+daily-1];
        });
        const isBars = u.pathname.endsWith('/klines');
        if (market === 'ETHUSDT' && isBars && delayedEth) await delayedEth;
        const payload = isBars ? rows : [{a:7,p:String(closes[market]),T:fixtureTime-(market==='BNBUSDT' && staleBnb ? 60000:0)}];
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)});
      });
      const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:30000});
      assert.equal(response?.status(),200);
      const html=await response.body();
      const source=await fs.readFile(new URL('../K線西遊記/temples/16888/index.html',import.meta.url));
      assert.deepEqual(html,source);
      result.sourceSHA256=createHash('sha256').update(source).digest('hex');
      const guide=page.locator('#guide-modal');
      await guide.waitFor({state:'visible'});
      await activate(guide.getByRole('button',{name:'關閉新手導覽'}));
      await guide.waitFor({state:'hidden'});
      const map=page.locator('#coord-map-button');
      const search=page.locator('#cm-q'),modal=page.locator('#coord-modal');
      const launch=page.locator('#cm-open-lamp'),dialog=page.locator('#lamp-dialog');
      const game=page.frameLocator('#lamp-dialog iframe');
      for(const weapon of ['九齒釘耙','降妖寶杖']){
        await activate(map);
        await search.fill(weapon);
        const row=modal.locator('.cm-item[data-v="5048"]');
        assert.equal(await row.count(),1);
        assert.ok((await row.innerText()).includes(weapon));
        await activate(row);
        await modal.waitFor({state:'hidden'});
        assert.equal(await page.evaluate(()=>window.app._ct),5048);
        assert.equal(await dialog.locator('iframe').count(),0);
      }
      await activate(map);
      await search.fill('5048');
      assert.equal(await modal.locator('.cm-item[data-v="5048"]').count(),2);
      assert.equal(await launch.count(),1);
      await launch.scrollIntoViewIfNeeded();
      await capture('map');
      if(touch)await activate(launch);
      else {await launch.focus();await launch.press('Enter');}
      const marketChoice = dialog.locator('#lamp-eye-source'), view = dialog.locator('#lamp-source-status');
      assert.deepEqual(await marketChoice.locator('option').allTextContents(),['BTC','ETH','BNB','琉璃燈']);
      const expectDaily = async (market) => {
        await view.filter({hasText:market+' · UTC 日 K'}).waitFor();
        const text = await view.textContent();
        assert.ok(text.includes('CT '+isoDate(dayOpen-daily)+'｜收盤 '+closes[market]+' USDT'));
        assert.ok(text.includes('CT+1 '+isoDate(dayOpen)+'｜待 '+isoDate(dayOpen+daily)+' 00:00:00 UTC 收盤'));
      };
      await expectDaily('BTCUSDT');
      const originalBtcLock = await view.textContent();
      assert.ok(originalBtcLock.includes('預測已鎖定：多'));
      await marketChoice.selectOption('ETHUSDT');
      await expectDaily('ETHUSDT');
      await marketChoice.selectOption('BNBUSDT');
      await expectDaily('BNBUSDT');
      await capture('first-eye-bnb');
      staleBnb = true; await activate(dialog.locator('#lamp-eye-refresh'));
      await view.filter({hasText:'BNBUSDT｜行情過時'}).waitFor();
      blockedBnb = true; await activate(dialog.locator('#lamp-eye-refresh'));
      await view.filter({hasText:'BNBUSDT｜行情資料無法核實'}).waitFor();
      let releaseEth;
      delayedEth = new Promise(resolve=>{releaseEth=resolve;});
      const late = page.waitForRequest(req=>req.url().includes('/klines?symbol=ETHUSDT'));
      await marketChoice.selectOption('ETHUSDT');
      await late;
      await marketChoice.selectOption('BTCUSDT');
      await expectDaily('BTCUSDT');
      const deliveredLate = page.waitForEvent('requestfinished',req=>req.url().includes('/klines?symbol=ETHUSDT'));
      releaseEth(); delayedEth = null;
      await deliveredLate;
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await expectDaily('BTCUSDT');
      await marketChoice.selectOption('LAMP');
      await view.filter({hasText:'無成交'}).waitFor();
      assert.ok(!(await view.textContent()).includes('USDT'));
      await capture('first-eye-lamp');
      staleBnb = blockedBnb = false;
      await marketChoice.selectOption('BNBUSDT');
      await expectDaily('BNBUSDT');
      result.firstEye = {markets:4,ct:isoDate(dayOpen-daily),target:isoDate(dayOpen),staleAndRecovery:'PASS',source:'isolated fixtures'};
      await activate(dialog.locator('#lamp-nav-delivery'));
      await activate(dialog.locator('#lamp-legacy summary'));
      await game.getByRole('heading',{name:'九眼琉璃燈修復場'}).waitFor();
      assert.equal(await game.locator('#actual').textContent(),'真值未揭露。');
      assert.equal(await game.locator('body').evaluate(el=>el.ownerDocument.documentElement.scrollWidth<=el.ownerDocument.documentElement.clientWidth+1),true);
      await capture('game');
      const flip=game.locator('#flip'),support=game.locator('#support');
      if(await support.isEnabled())await activate(support);
      await activate(flip);
      await game.locator('#actual').filter({hasText:'實際開／高／低／收'}).waitFor();
      const score=await game.locator('#records').textContent();
      const actual=await game.locator('#actual').textContent();
      await activate(dialog.getByRole('button',{name:'返回宇宙座標表'}));
      await dialog.waitFor({state:'hidden'});
      assert.equal(await search.inputValue(),'5048');
      assert.ok(await launch.evaluate(el=>el.ownerDocument.activeElement===el));
      await capture('return');
      await activate(launch);
      assert.equal(await dialog.locator('iframe').count(),1);
      assert.equal(await game.locator('#actual').textContent(),actual);
      assert.equal(await game.locator('#records').textContent(),score);
      const pages=['eye','quotes','orders','delivery','support'];
      const selectPage=async (target,name)=>{
        await activate(target.locator('#lamp-nav-'+name));
        for(const panel of pages){
          assert.equal(await target.locator('#lamp-'+panel).isVisible(),panel===name);
        }
        assert.equal(await target.locator('#lamp-nav-'+name).getAttribute('aria-pressed'),'true');
      };
      const trial = dialog.locator('#lamp-market'), status = trial.locator('#lamp-market-status');
      await selectPage(page,'eye');
      const minimap=dialog.locator('#lamp-mini'),range=dialog.locator('#lamp-map-range');
      await activate(dialog.locator('#lamp-map-open'));
      const startRange=await range.textContent();
      await activate(dialog.locator('#lamp-map-in'));
      assert.notEqual(await range.textContent(),startRange);
      await activate(dialog.locator('#lamp-map-out'));
      assert.equal(await range.textContent(),startRange);
      await activate(dialog.locator('#lamp-map-all'));
      assert.equal(await minimap.getAttribute('data-full'),'true');
      assert.match(await range.textContent(),/96 筆點位/);
      await capture('minimap-full');
      await selectPage(page,'support');
      assert.equal(await minimap.getAttribute('open'),null);
      await activate(dialog.locator('#lamp-support summary').first());
      assert.ok(await dialog.locator('#lamp-support details').first().evaluate(el=>el.open));
      await selectPage(page,'orders');
      await dialog.locator('#lamp-named-order').filter({hasText:'成交 0 盞'}).waitFor();
      const candle = dialog.locator('#lamp-named-candle');
      const emptyRoundText = '首輪 15 分鐘成交 K 線：無成交';
      await candle.filter({hasText:emptyRoundText}).waitFor();
      await capture('first-round-candle');
      await selectPage(page,'quotes');
      await dialog.locator('#lamp-opening-price').filter({hasText:'1,715'}).waitFor();
      assert.deepEqual(await dialog.locator('#lamp-seats td:nth-child(2)').allTextContents(),['1,680','','','1,750','','']);
      const panesWidth=await dialog.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));
      assert.ok(panesWidth.scroll<=panesWidth.client+1);
      await capture('first-round-quotes');
      result.firstLampQuotes={bid:1680,ask:1750,reference:1715,fills:0,emptySeats:4,mapFull:await range.textContent()};
      const bidForm = trial.locator('#lamp-bid-form'), bid = bidForm.locator('input');
      await activate(trial.locator('#lamp-practice > summary'));
      await status.filter({hasText:'尚未開盤'}).waitFor();
      const deliver=trial.locator('#lamp-delivery-action');
      assert.equal(await deliver.isVisible(),false);
      await activate(trial.getByRole('button',{name:'開始 15 分鐘試盤'}));
      await status.filter({hasText:'尚無參考價或成交'}).waitFor();
      await bid.fill('2001');
      await activate(bidForm.locator('button'));
      await status.filter({hasText:'買價超過試盤可用餘額'}).waitFor();
      for(const [price,expected] of [['1700','1725'],['1800','1775']]){
        await bid.fill(price);
        await activate(bidForm.locator('button'));
        await status.filter({hasText:'參考均價 '+expected}).waitFor();
        assert.match(await status.textContent(),/尚無成交/);
      }
      const openExistingTrial=async (target,name='delivery')=>{
        const overlay=target.locator('#guide-modal');
        await overlay.waitFor({state:'visible'});
        await activate(overlay.getByRole('button',{name:'關閉新手導覽'}));
        await activate(target.locator('#coord-map-button'));
        await target.locator('#cm-q').fill('5048');
        await activate(target.locator('#cm-open-lamp'));
        await selectPage(target,name);
        if(name==='quotes')await activate(target.locator('#lamp-practice > summary'));
      };
      let peer;
      if(!touch){
        peer=await context.newPage();
        await peer.goto(url.href,{waitUntil:'domcontentloaded'});
        await openExistingTrial(peer,'quotes');
        await peer.locator('#lamp-market-status').filter({hasText:'1775'}).waitFor();
        await peer.locator('#lamp-bid').fill('1750');
      }
      await bid.fill('1750');
      if(peer){
        await Promise.all([page,peer].map(tab=>tab.locator('#lamp-bid-form').evaluate(form=>form.requestSubmit())));
      }else await activate(bidForm.locator('button'));
      await status.filter({hasText:'已成交並預留 1750 測試 KAIOS，可用 250'}).waitFor();
      assert.equal(await trial.locator('#lamp-review-actions').isVisible(),false);
      await selectPage(page,'orders');
      await trial.locator('#lamp-proof').waitFor({state:'visible'});
      await capture('ct1-reserved');
      const receiptText=await trial.locator('#lamp-proof pre').textContent();
      const receipt=JSON.parse(receiptText);
      assert.equal(receipt.bid.price,receipt.ask.price);
      assert.equal(receipt.price,1750);
      assert.equal(receipt.quantity,1);
      assert.equal(receipt.availableAfter,250);
      assert.equal(receipt.bid.id,receipt.orderId+'/bid/3');
      assert.equal(receipt.bid.replaces,receipt.orderId+'/bid/2');
      assert.equal(receipt.currency,'TEST_KAIOS');
      assert.equal(receipt.bid.actor,'TEST-BUYER');
      assert.equal(receipt.ask.actor,'衡曜');
      assert.equal(receipt.stage,'MATCHED_RESERVED');
      assert.ok(receipt.bid.id.startsWith(receipt.orderId+'/')&&receipt.ask.id.startsWith(receipt.orderId+'/'));
      assert.ok(receipt.matchedAt>=receipt.openedAt && receipt.matchedAt<receipt.expiresAt);
      assert.equal(receipt.expiresAt-receipt.openedAt,900000);
      assert.equal(await game.locator('#records').textContent(),score);
      const openedCT=await page.evaluate(()=>window.app._ct);
      assert.equal(openedCT,5048);
      await page.reload({waitUntil:'domcontentloaded'});
      await openExistingTrial(page,'orders');
      await status.filter({hasText:receipt.orderId}).waitFor();
      assert.equal(await trial.locator('#lamp-proof pre').textContent(),receiptText);
      assert.equal(await bidForm.isVisible(),false);
      if(peer){
        await peer.locator('#lamp-market-status').filter({hasText:receipt.orderId}).waitFor();
        assert.equal(await peer.locator('#lamp-proof pre').textContent(),receiptText);
      }
      await selectPage(page,'delivery');
      await deliver.waitFor({state:'visible'});
      if(peer)await selectPage(peer,'delivery');
      const readTrial=()=>page.evaluate(()=>new Promise((resolve,reject)=>{
        const request=indexedDB.open('k5048-lamp-test-market',1);
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
          const db=request.result,tx=db.transaction('trial');
          const read=tx.objectStore('trial').get('first-CT1');
          tx.oncomplete=()=>{db.close();resolve(read.result);};
          tx.onabort=()=>{db.close();reject(tx.error);};
        };
      }));
      const savedRound=await readTrial();
      assert.equal(savedRound.reserved,1750);
      assert.equal(savedRound.available,250);
      assert.deepEqual(savedRound.bids.map(q=>q.price),[1700,1800,1750]);
      assert.deepEqual(savedRound.bids.filter(q=>!q.supersededBy).map(q=>q.id),[receipt.bid.id]);
      assert.equal(savedRound.delivery,undefined);
      const storedMatch=JSON.stringify(savedRound.receipt);
      const replaceTrial=snapshot=>page.evaluate(state=>new Promise((resolve,reject)=>{
        const open=indexedDB.open('k5048-lamp-test-market',1);
        open.onerror=()=>reject(open.error);
        open.onsuccess=()=>{
          const db=open.result,tx=db.transaction('trial','readwrite');
          tx.objectStore('trial').put(state,'first-CT1');
          tx.oncomplete=()=>{db.close();resolve();};
          tx.onabort=()=>{db.close();reject(tx.error);};
        };
      }),snapshot);
      if(!touch){
        const wrong=JSON.parse(JSON.stringify(savedRound));
        wrong.bids.at(-1).id=wrong.receipt.bid.id='OTHER/bid/3';
        await replaceTrial(wrong);
        await activate(deliver);
        await status.filter({hasText:'成交報價、參與者或預留金額不符'}).waitFor();
        assert.equal(await trial.locator('#lamp-delivery-proof').isVisible(),false);
        await replaceTrial(savedRound);
      }
      const originalSrcdoc=await page.locator('#lamp-frame-template').evaluate(t=>{
        const f=t.content.querySelector('iframe'),src=f.srcdoc;f.srcdoc=src+'\n';return src;
      });
      await activate(deliver);
      await status.filter({hasText:'試玩入口與原遊戲檔不符'}).waitFor();
      assert.equal(await trial.locator('#lamp-delivery-proof').isVisible(),false);
      await page.locator('#lamp-frame-template').evaluate((t,src)=>{t.content.querySelector('iframe').srcdoc=src;},originalSrcdoc);
      if(peer){
        await Promise.all([page,peer].map(tab=>tab.locator('#lamp-delivery-action').evaluate(b=>b.click())));
      }else await activate(deliver);
      await status.filter({hasText:'已交付，待買方驗收'}).waitFor();
      const deliveryText=await trial.locator('#lamp-delivery-proof pre').textContent();
      const delivered=JSON.parse(deliveryText);
      assert.equal(delivered.orderId,receipt.orderId);
      assert.equal(delivered.eventId,receipt.orderId+'/delivery');
      assert.equal(delivered.matchEventId,receipt.eventId);
      assert.equal(delivered.stage,'DELIVERED_FOR_REVIEW');
      assert.equal(delivered.buyer,receipt.bid.actor);
      assert.equal(delivered.seller,receipt.ask.actor);
      assert.equal(delivered.sourceCommit,'bf2057f1648da3ebcdc68244d8c6a7921d2ef284');
      assert.equal(delivered.sourcePackageSHA256,createHash('sha256').update(originalSrcdoc).digest('hex'));
      assert.equal(delivered.entryPath,'K線西遊記/temples/16888/index.html');
      assert.ok(delivered.deliveredAt>=receipt.matchedAt);
      if(peer){
        await peer.locator('#lamp-market-status').filter({hasText:'待買方驗收'}).waitFor();
        assert.equal(await peer.locator('#lamp-delivery-proof pre').textContent(),deliveryText);
      }
      await capture('ct1-delivered');
      await page.reload({waitUntil:'domcontentloaded'});
      await openExistingTrial(page);
      await status.filter({hasText:'已交付，待買方驗收'}).waitFor();
      assert.equal(await trial.locator('#lamp-delivery-proof pre').textContent(),deliveryText);
      assert.equal(JSON.stringify(JSON.parse(await trial.locator('#lamp-proof pre').textContent())),storedMatch);
      assert.match(await status.textContent(),/預留 1750 測試 KAIOS，可用 250/);
      await activate(deliver);
      await game.locator('#program').filter({hasText:'程式已鎖定'}).waitFor();
      assert.match(await game.locator('#anchor').textContent(),/CT\+1/);
      await dialog.locator('#lamp-legacy[open] iframe').waitFor({state:'visible'});
      assert.equal(await dialog.locator('iframe').count(),1);
      assert.ok(await dialog.locator('iframe').evaluate(el=>el.ownerDocument.activeElement===el));
      if(await support.isEnabled())await activate(support);
      await activate(flip);
      const revealed=await game.locator('#actual').textContent(),scoreAfterReveal=await game.locator('#records').textContent();
      await selectPage(page,'delivery');
      await status.filter({hasText:'待買方驗收'}).waitFor();
      await activate(deliver);
      await dialog.locator('#lamp-legacy[open] iframe').waitFor({state:'visible'});
      assert.equal(await game.locator('#actual').textContent(),revealed);
      assert.equal(await game.locator('#records').textContent(),scoreAfterReveal);
      if(!touch){
        const broken={...savedRound,delivery:{...delivered,orderId:'OTHER'}};
        await replaceTrial(broken);
        await selectPage(page,'delivery');
        await status.filter({hasText:'既有交付收據與本單不符'}).waitFor();
        assert.equal(await deliver.isVisible(),false);
        await replaceTrial({...savedRound,delivery:delivered});
        await selectPage(page,'orders');
      }
      await selectPage(page,'delivery');
      const actions=trial.locator('#lamp-review-actions'), reviewProof=trial.locator('#lamp-review-proof');
      await actions.waitFor({state:'visible'});
      const pass=actions.getByRole('button',{name:'試玩通過'});
      const back=actions.getByRole('button',{name:'退回修正'});
      if(peer){
        await actions.evaluate(el=>{el.dataset.buyer='OTHER';});
        await activate(pass);
        await status.filter({hasText:'驗收請求與買方或原交付不符'}).waitFor();
        assert.equal(await reviewProof.isVisible(),false);
        await actions.evaluate(el=>{el.dataset.buyer='TEST-BUYER';});
        await Promise.all([
          pass.evaluate(b=>b.click()),
          peer.locator('#lamp-review-actions button[value="RETURN"]').evaluate(b=>b.click())
        ]);
        await peer.locator('#lamp-review-proof').waitFor({state:'visible'});
      }else if(width<height){
        await activate(pass);
      }else{
        await activate(back);
      }
      await reviewProof.waitFor({state:'visible'});
      const reviewText=await reviewProof.locator('pre').textContent(), review=JSON.parse(reviewText);
      const decision=review.decision;
      if(peer){
        assert.ok(['PASS','RETURN'].includes(decision));
        assert.equal(await peer.locator('#lamp-review-proof pre').textContent(),reviewText);
        const losingTab=decision==='PASS'?peer:page;
        await losingTab.locator('#lamp-market-status').filter({hasText:'本次選擇未寫入'}).waitFor();
        await peer.close();
      }else assert.equal(decision,width<height?'PASS':'RETURN');
      assert.equal(review.stage,decision==='PASS'?'TEST_BUYER_ACCEPTED':'TEST_BUYER_REQUESTED_REWORK');
      assert.equal(review.eventId,receipt.orderId+'/review');
      assert.equal(review.deliveryEventId,delivered.eventId);
      assert.equal(review.deliveredAt,delivered.deliveredAt);
      assert.equal(review.matchEventId,receipt.eventId);
      assert.equal(review.orderId,receipt.orderId);
      assert.equal(review.reviewer,receipt.bid.actor);
      assert.equal(review.reviewerSource,'本機合成買方');
      assert.equal(review.sourceCommit,delivered.sourceCommit);
      assert.equal(review.sourcePackageSHA256,delivered.sourcePackageSHA256);
      assert.ok(review.reviewedAt>=delivered.deliveredAt);
      await page.reload({waitUntil:'domcontentloaded'});
      await openExistingTrial(page);
      await reviewProof.waitFor({state:'visible'});
      assert.equal(await reviewProof.locator('pre').textContent(),reviewText);
      assert.equal(await actions.isVisible(),false);
      assert.equal(await trial.locator('#lamp-delivery-proof pre').textContent(),deliveryText);
      assert.equal(await trial.locator('#lamp-proof pre').textContent(),receiptText);
      assert.match(await status.textContent(),/預留 1750 測試 KAIOS，可用 250/);
      await reviewProof.locator('summary').scrollIntoViewIfNeeded();
      await capture('ct1-reviewed');
      const stock=trial.locator('#lamp-stock'), inventory=trial.locator('#lamp-inventory-proof');
      const beforeStock=await readTrial();
      assert.equal(Object.hasOwn(beforeStock,'inventory'),false);
      if(decision==='RETURN'){
        assert.equal(await stock.isVisible(),false);
        await stock.evaluate((b,r)=>{
          Object.assign(b.dataset,{order:r.orderId,review:r.eventId,reviewedAt:String(r.reviewedAt),owner:r.buyer});
          b.click();
        },review);
        await status.filter({hasText:'退修的燈不能入庫'}).waitFor();
        assert.deepEqual(await readTrial(),beforeStock);
        await page.reload({waitUntil:'domcontentloaded'});
        await openExistingTrial(page);
        await reviewProof.waitFor({state:'visible'});
        assert.equal(await inventory.isVisible(),false);
        assert.equal(await stock.isVisible(),false);
        await reviewProof.locator('summary').scrollIntoViewIfNeeded();
        await capture('ct1-inventory-returned');
        result.ct1Inventory=null;
      }else{
        await stock.waitFor({state:'visible'});
        await stock.evaluate(b=>{b.dataset.review='OTHER/review';});
        await activate(stock);
        await status.filter({hasText:'入庫請求與買方或驗收收據不符'}).waitFor();
        assert.deepEqual(await readTrial(),beforeStock);
        await stock.evaluate((b,id)=>{b.dataset.review=id;},review.eventId);
        let stockPeer;
        if(width===390){
          stockPeer=await context.newPage();
          await stockPeer.goto(url.href,{waitUntil:'domcontentloaded'});
          await openExistingTrial(stockPeer);
          await stockPeer.locator('#lamp-stock').waitFor({state:'visible'});
          await Promise.all([page,stockPeer].map(tab=>tab.locator('#lamp-stock').evaluate(b=>b.click())));
        }else await activate(stock);
        await inventory.waitFor({state:'visible'});
        const inventoryText=await inventory.locator('pre').textContent(), item=JSON.parse(inventoryText);
        if(stockPeer){
          await stockPeer.locator('#lamp-inventory-proof').waitFor({state:'visible'});
          assert.equal(await stockPeer.locator('#lamp-inventory-proof pre').textContent(),inventoryText);
          await stockPeer.close();
        }
        assert.equal(item.itemId,receipt.orderId+'/lamp/1');
        assert.equal(item.eventId,receipt.orderId+'/inventory');
        assert.equal(item.owner,review.buyer);
        assert.equal(item.reviewEventId,review.eventId);
        assert.equal(item.deliveryEventId,delivered.eventId);
        assert.equal(item.matchEventId,receipt.eventId);
        assert.equal(item.sourceCommit,delivered.sourceCommit);
        assert.equal(item.sourcePackageSHA256,delivered.sourcePackageSHA256);
        assert.equal(item.quantity,1);
        assert.ok(item.stockedAt>=review.reviewedAt);
        const stocked=await readTrial();
        assert.deepEqual(stocked,{...beforeStock,inventory:item});
        // Wait for the replay's own rendering rather than the initial stock message.
        await status.evaluate(el=>{el.textContent='';});
        await stock.evaluate(b=>b.click());
        await status.filter({hasText:'已入模擬庫存，共 1 盞'}).waitFor();
        await page.reload({waitUntil:'domcontentloaded'});
        await openExistingTrial(page);
        await inventory.waitFor({state:'visible'});
        assert.equal(await inventory.locator('pre').textContent(),inventoryText);
        assert.equal(await stock.isVisible(),false);
        assert.deepEqual(await readTrial(),stocked);
        await inventory.locator('summary').scrollIntoViewIfNeeded();
        await capture('ct1-inventory');
        result.ct1Inventory=item;
      }
      // Local practice fills and reloads must not change the named round's candle.
      await selectPage(page,'orders');
      await candle.filter({hasText:emptyRoundText}).waitFor();
      assert.equal(await candle.textContent(),emptyRoundText);
      // Same origin and market/target across reloads: even a corrected feed cannot rewrite the lock.
      await selectPage(page,'eye');
      await marketChoice.selectOption('BTCUSDT');
      await expectDaily('BTCUSDT');
      assert.equal(await view.textContent(),originalBtcLock);
      btcCorrection = 24;
      await activate(dialog.locator('#lamp-eye-refresh'));
      await view.filter({hasText:'預測已鎖定'}).waitFor();
      assert.equal(await view.textContent(),originalBtcLock);
      assert.ok(!originalBtcLock.includes('已驗分'));
      // Skip a day offline. Grade the stored target, even though it is no longer the latest closed bar.
      btcCorrection = 0;
      fixtureTime = dayOpen + 2*daily + 60000;
      await context.clock.setFixedTime(new Date(fixtureTime));
      await activate(dialog.locator('#lamp-eye-refresh'));
      const expectedScore = '上筆 '+isoDate(dayOpen)+'｜已驗分 1 點 · 標準化 0.33333';
      await view.filter({hasText:expectedScore}).waitFor();
      const scored = await view.textContent();
      assert.ok(scored.includes('CT+1 '+isoDate(dayOpen+2*daily)));
      await capture('first-eye-locked-score');
      btcCorrection = 55;
      await activate(dialog.locator('#lamp-eye-refresh'));
      await view.filter({hasText:expectedScore}).waitFor();
      assert.equal(await view.textContent(),scored);
      result.firstEye.lock = {original:originalBtcLock,reconnected:scored};
      // Lock each decimal-price prediction, then score it only after that exact target closes.
      result.firstEye.precision = [];
      for (const [endCents,stepCents,direction,targetMove,points] of [
        [61245,0,'觀望',1,0], [61260,0,'觀望',-1,0],
        [61245,1,'多',1,1], [61260,-1,'空',1,-1],
      ]) {
        const target = dayOpen + (4 + result.firstEye.precision.length*2)*daily;
        bnbPrecision = {ctOpen:target-daily,endCents,stepCents,targetMove};
        closes.BNBUSDT = endCents/100;
        fixtureTime = target + 60000;
        await context.clock.setFixedTime(new Date(fixtureTime));
        if (await marketChoice.inputValue() !== 'BNBUSDT') await marketChoice.selectOption('BNBUSDT');
        else await activate(dialog.locator('#lamp-eye-refresh'));
        await view.filter({hasText:'CT+1 '+isoDate(target)}).waitFor();
        const locked = await view.textContent();
        assert.ok(locked.includes('預測已鎖定：'+direction),locked);
        const ohlc = locked.match(/預測開／高／低／收：([^\n]+) USDT/)[1].split('／').map(Number);
        assert.equal(ohlc[0],endCents/100);
        assert.ok(Math.abs(ohlc[3]-(endCents+stepCents)/100)<1e-10);
        assert.ok(ohlc[1]>=Math.max(ohlc[0],ohlc[3]) && ohlc[2]<=Math.min(ohlc[0],ohlc[3]));
        fixtureTime += daily;
        await context.clock.setFixedTime(new Date(fixtureTime));
        await activate(dialog.locator('#lamp-eye-refresh'));
        const receipt = '上筆 '+isoDate(target)+'｜已驗分 '+points+' 點 · 標準化 '+points;
        await view.filter({hasText:receipt}).waitFor();
        result.firstEye.precision.push({end:endCents/100,step:stepCents/100,direction,receipt});
      }
      // Open the same source directly, then follow the actual top-bar link from the last panel.
      const directUrl = new URL(url.href);
      directUrl.searchParams.set('lamp','5048');
      await page.goto(directUrl.href,{waitUntil:'domcontentloaded'});
      await dialog.waitFor({state:'visible'});
      assert.equal(await trial.locator('#lamp-eye').isVisible(),true);
      assert.equal(await dialog.getByRole('button',{name:'返回宇宙座標表'}).count(),0);
      const home = dialog.getByRole('link',{name:'返回官網',exact:true});
      const officialHome = 'https://klineodyssey.github.io/kline-odyssey/';
      for (const name of pages) {
        await selectPage(page,name);
        const box = await home.boundingBox();
        assert.ok(box && box.width>=44 && box.height>=44 && box.y>=0 && box.y+box.height<=height);
        assert.equal(await home.getAttribute('href'),officialHome);
        assert.equal(await dialog.locator('#lamp-nav button').count(),5);
      }
      await capture('standalone-home');
      let received = false;
      await page.route(officialHome,async route=>{
        const headers = await route.request().allHeaders();
        assert.ok(!headers.referer);
        received = true;
        await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Official route fixture</title>'});
      });
      await Promise.all([page.waitForURL(officialHome,{waitUntil:'commit'}),activate(home)]);
      assert.equal(received,true);
      result.standaloneReturn = {panels:pages.length,destination:page.url(),referrerSent:false};
      result.firstLampCandle = emptyRoundText;
      result.ct1BuyerReview=review;
      result.ct1Delivery=delivered;
      result.ct1Reservation=receipt;
      result.status='PASS';
    }catch(error){
      result.status='FAIL';
      result.error=String(error.stack||error);
      failures.push(width+'x'+height+' '+String(error.message||error));
      result.mapButton=await page.locator('#coord-map-button').evaluate(el=>{
        const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return {x:r.x,y:r.y,width:r.width,height:r.height,hit:hit?.id||hit?.tagName||null};
      }).catch(()=>null);
      await capture('failure').catch(()=>{});
    }finally{
      await context.close();
    }
  }
  assert.equal(failures.length,0,failures.join('\n'));
  report.checks.push('5048 original coordinate map, both weapon rows, game entry, reveal, return focus and retained round on three Chromium viewports');
}

async function verifyLampScanner(){
  for(const [width,height] of [[1440,1000],[390,844]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    let unavailable=false;
    await context.route('https://data-api.binance.vision/**',async route=>{
      if(unavailable){await route.fulfill({status:503,body:'unavailable'});return;}
      const url=new URL(route.request().url()),day=86400000,ct=Math.floor(Date.now()/day)*day;
      const rows=Array.from({length:40},(_,i)=>[ct-(40-i)*day,String(100+i),String(103+i),String(99+i),String(101+i),'1',ct-(39-i)*day-1]);
      const payload=url.pathname.endsWith('/klines')?rows:[{a:1,p:'140',T:Date.now()}];
      await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)});
    });
    try{
      await page.goto(new URL('K線西遊記/temples/11520/index.html',BASE+'/').href,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>document.querySelector('#lamp-readout')?.textContent.includes('501/1001'));
      await page.locator('#lamp-day').selectOption('8');
      await page.locator('#lamp-point').focus();await page.keyboard.press('End');
      assert.match(await page.locator('#lamp-readout').textContent(),/CT\+8 · 1001\/1001/);
      assert.equal(await page.locator('#lamp-chart circle').count(),1);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.locator('#lamp-scanner').scrollIntoViewIfNeeded();await shot(page,`lamp-scanner-${width}x${height}`);
      await page.locator('#lamp-scanner').screenshot({path:`${OUT}/lamp-scanner-panel-${width}x${height}.png`});
      unavailable=true;await page.locator('#lamp-refresh').click();
      await page.waitForFunction(()=>document.querySelector('#lamp-data-status').textContent.includes('行情不可用'));
      assert.equal(await page.locator('#lamp-readout').textContent(),'');assert.equal(await page.locator('#lamp-chart circle').count(),0);
      assert.equal(await page.locator('#lamp-refresh').isEnabled(),true);assert.deepEqual(errors,[]);
      report.checks.push(`lamp ${width}x${height}: isolated public-feed mock; CT+8/+500 reaches 1001/1001, chart renders; HTTP503 clears prices and permits retry; no wallet`);
    }finally{await context.close();}
  }
}
async function verifyViewportVideo(cached,fixture){
  const results=[];report.viewportVideo=results;
  for(const [layout,width,height] of [['root',390,844],['root',844,390],['root',360,740],['pages-prefix',390,844],['root',1280,900]]){
    const base=new URL(layout==='pages-prefix'?BASE+'/kline-odyssey/':BASE+'/');
    const context=await browser.newContext({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,reducedMotion:'no-preference',serviceWorkers:'block'});
    const row={layout,width,height,mode:'LOCAL_NATIVE_MEDIA_NOT_YOUTUBE',errors:[],blocked:[]};results.push(row);
    await context.addInitScript(()=>{if(window!==window.top)return;window.__visitorAudioContexts=0;for(const key of ['AudioContext','webkitAudioContext']){const Original=window[key];if(Original)window[key]=new Proxy(Original,{construct(target,args){window.__visitorAudioContexts++;return Reflect.construct(target,args)}})}});
    await context.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(!['GET','HEAD'].includes(request.method())){row.blocked.push({method:request.method(),url:url.href});return route.abort('blockedbyclient')}
      if(url.origin!==base.origin){const response=fixture.responseFor(request);if(response)return route.fulfill(response);row.blocked.push({url:url.href});return route.abort('blockedbyclient')}
      if(layout==='pages-prefix'){const upstream=new URL(url);upstream.pathname=url.pathname.replace(/^\/kline-odyssey\//,'/');const response=await route.fetch({url:upstream.href});return route.fulfill({response})}
      return route.continue();
    });
    const page=await context.newPage();page.on('pageerror',error=>row.errors.push(String(error)));
    const stages=()=>page.locator('.brand-film .video-stage,.latest-film .video-stage');
    const playing=host=>page.locator(host+'[data-playback-state="playing"]').waitFor();
    const media=host=>page.frameLocator(host+' iframe').locator('video');
    try{
      await page.goto(base.href,{waitUntil:'networkidle'});await page.locator('#latestVideo[data-state="synced"]').waitFor();
      assert.equal(await page.locator('#youtube iframe').count(),0,'offscreen load creates no video frame');assert.equal(await page.locator('script[src="https://www.youtube.com/iframe_api"]').count(),0,'offscreen load creates no external API script');
      row.stageSizes=await stages().evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return{width:r.width,height:r.height}}));for(const size of row.stageSizes)assert.ok(size.width>=200&&size.height>=200,'minimum200x200 player viewport');
      await page.locator('.brand-film .video-stage').evaluate(node=>{const r=node.getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight+r.height*.49,behavior:'instant'})});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.brand-film iframe').count(),0,'49% visibility cannot start brand autoplay');
      await page.goto(base.href,{waitUntil:'networkidle'});await page.locator('#latestVideo[data-state="synced"]').waitFor();
      await page.locator('.brand-film .video-stage').evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));await playing('.brand-film');
      assert.equal(await media('.brand-film').evaluate(v=>!v.paused&&v.muted&&v.playsInline),true,'real local muted inline media is playing after scroll without a click');
      row.activeViewport=await page.locator('.brand-film iframe').evaluate(frame=>{const r=frame.getBoundingClientRect(),toolbar=frame.closest('.brand-film').querySelector('.video-controls').getBoundingClientRect();return{width:r.width,height:r.height,visibleFraction:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))/(r.width*r.height),toolbarOutside:toolbar.bottom<=r.top+.1,referrerPolicy:frame.referrerPolicy,allow:frame.allow}});
      assert.ok(row.activeViewport.width>=200&&row.activeViewport.height>=200&&row.activeViewport.visibleFraction>.5&&row.activeViewport.toolbarOutside,'legal visible player and unobscured native controls');assert.equal(row.activeViewport.referrerPolicy,'strict-origin-when-cross-origin');assert.ok(row.activeViewport.allow.includes('autoplay'));
      await media('.brand-film').evaluate(v=>new Promise(resolve=>{if(v.currentTime>.1)return resolve();const tick=()=>{if(v.currentTime>.1){v.removeEventListener('timeupdate',tick);resolve()}};v.addEventListener('timeupdate',tick)}));
      row.nativeAutoplay=await media('.brand-film').evaluate(v=>({paused:v.paused,muted:v.muted,currentTime:v.currentTime,videoWidth:v.videoWidth,videoHeight:v.videoHeight}));assert.ok(row.nativeAutoplay.currentTime>.1);
      assert.equal(await page.evaluate(()=>window.__visitorAudioContexts),0,'muted video does not create or unlock first-party AudioContext/BGM');
      await page.locator('.brand-film').evaluate(node=>node.scrollIntoView({block:'start',behavior:'instant'}));await shot(page,`visitor-auto-brand-${layout}-${width}x${height}`);
      const identity=await page.locator('.brand-film iframe').getAttribute('id');await page.locator('.brand-film .brand-film-play').click();await page.locator('.brand-film[data-playback-state="paused"]').waitFor();
      row.pausedTime=await media('.brand-film').evaluate(v=>({paused:v.paused,currentTime:v.currentTime}));assert.equal(row.pausedTime.paused,true);assert.equal(await page.locator('.brand-film iframe').getAttribute('id'),identity,'manual pause preserves the same player');
      await page.locator('.brand-film .brand-film-play').click();await playing('.brand-film');assert.equal(await page.locator('.brand-film iframe').getAttribute('id'),identity,'manual resume does not reset the player');
      await page.locator('.brand-film .video-sound').click();await page.waitForFunction(()=>document.querySelector('.brand-film').dataset.muted==='false');assert.equal(await media('.brand-film').evaluate(v=>v.muted),false,'native local sound flag changes only after explicit sound control');
      await page.locator('#latestVideo .latest-film-play').click();await playing('.latest-film');assert.equal(await page.locator('#youtube iframe').count(),1);assert.equal(await page.locator('.brand-film iframe').count(),0);assert.equal(await media('.latest-film').evaluate(v=>v.muted&&!v.paused),true,'new activation returns to muted');
      row.latestViewport=await page.locator('.latest-film iframe').evaluate(frame=>{const r=frame.getBoundingClientRect(),host=frame.closest('.latest-film').getBoundingClientRect(),toolbar=frame.closest('.latest-film').querySelector('.video-controls').getBoundingClientRect();return{width:r.width,height:r.height,hostWidth:host.width,frameLeft:r.left,frameRight:r.right,hostLeft:host.left,hostRight:host.right,unclipped:r.left>=host.left&&r.right<=host.right,toolbarOutside:toolbar.bottom<=r.top+.1,referrerPolicy:frame.referrerPolicy}});assert.ok(row.latestViewport.width>=200&&row.latestViewport.height>=200&&row.latestViewport.toolbarOutside&&row.latestViewport.unclipped,'latest player itself fits its clipping ancestors');assert.equal(row.latestViewport.referrerPolicy,'strict-origin-when-cross-origin');
      await page.locator('.latest-film').evaluate(node=>node.scrollIntoView({block:'start',behavior:'instant'}));await shot(page,`visitor-auto-latest-${layout}-${width}x${height}`);
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForFunction(()=>document.querySelectorAll('#youtube iframe').length===0);row.framesAfterExit=await page.locator('#youtube iframe').count();
      await page.locator('.brand-film .video-stage').evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));await playing('.brand-film');assert.equal(await media('.brand-film').evaluate(v=>v.muted),true,'reentry never restores audible autoplay');
      await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('#youtube iframe').count(),0,'pagehide suspends pending viewport work');
      await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow')));await playing('.brand-film');assert.equal(await media('.brand-film').evaluate(v=>v.muted),true);
      row.fixtureSnapshots=await page.evaluate(()=>window.__KGEN_LOCAL_YT_MEDIA_FIXTURE__.snapshot());assert.equal(await page.locator('script[src="https://www.youtube.com/iframe_api"]').count(),1,'shared official API loader is requested only once');
      for(const host of ['.brand-film','.latest-film'])for(const button of ['button[class$="film-play"]','.video-sound']){const size=await page.locator(host+' '+button).evaluate(node=>{const r=node.getBoundingClientRect();return{width:r.width,height:r.height}});assert.ok(size.width>=44&&size.height>=44,'persistent touch controls');}
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(row.errors,[]);assert.deepEqual(row.blocked,[]);row.status='PASS';
    }finally{await context.close()}
  }
  report.nativeMedia='LOCAL_CHROMIUM_FIXTURE_ONLY: actual native VP8/Opus play, pause, inline, muted and sound flags; no human listening or real YouTube playback verification';
}
async function verifyKstarEntry(page){
  const app='https://kstar-relay.candid-whale-2582.chatgpt.site/';
  const entry='main > .kstar-entry:first-child';
  assert.equal(await page.locator(entry+' iframe').count(),0,'KSTAR opens directly without an embedded application');
  const links=[['','KSTAR 火種源'],['film','看片'],['route','選路'],['gift','領紀念幣'],['story','委託創作'],['drive','駕駛艙'],['receipts','查回執']];
  assert.equal(await page.locator(entry+' a').count(),links.length);
  for(const [hash,label] of links){
    const href=hash?app+'#'+hash:app;
    const selector=entry+(hash?' nav a[href="'+href+'"]':' > a#kstarApp');
    const link=page.locator(selector);
    assert.equal(await link.count(),1,label);
    assert.equal(await link.getAttribute('href'),href,label+' direct URL');
    assert.ok((await link.innerText()).includes(label),label+' visible name');
    assert.ok(await link.evaluate(a=>!a.hasAttribute('download')&&(!a.target||a.target==='_self')),label+' opens in place');
    const box=await reachable(page,selector);
    assert.ok(box.hit&&box.inView&&box.width>=44&&box.height>=44,label+' reachable on the first screen '+JSON.stringify(box));
  }
}
async function verifyKstarReturn(){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const ticket='a'.repeat(32),home='https://kstar-relay.candid-whale-2582.chatgpt.site';
  try{
    await context.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin===home)return route.fulfill({contentType:'text/html',body:'<button>Open</button>'});
      if(url.origin!==new URL(BASE).origin)return route.abort();
      if(url.pathname.endsWith('/runtime/evm-wallet-runtime.mjs'))return route.fulfill({contentType:'text/javascript',body:`
        export function releaseMobileWallet(){}
        export async function openMobileWallet(){return {on(){},request:async({method})=>{
          if(method==='eth_accounts')return ['0x'+'2'.repeat(40)];
          if(method==='eth_chainId')return '0x38';
          throw Error('read only');
        }}}
      `});
      return route.continue();
    });
    const opener=await context.newPage();await opener.goto(home);
    await opener.evaluate(({base,ticket})=>{
      const origin=new URL(base).origin;
      let child;
      document.querySelector('button').onclick=()=>{child=open(base+'/#kstar-receive='+ticket,'_blank')};
      addEventListener('message',e=>{
        if(e.source!==child||e.origin!==origin||e.data.ticket!==ticket)return;
        if(e.data.type==='ks:ready')child.postMessage({ticket,type:'ks:request-address'},origin);
        if(e.data.type==='ks:address')window.result=e.data;
      });
    },{base:BASE,ticket});
    const [popup]=await Promise.all([opener.waitForEvent('popup'),opener.click('button')]);
    await popup.getByRole('button',{name:'連接 WalletConnect'}).click();
    await popup.locator('output').filter({hasText:'0x'+'2'.repeat(40)}).waitFor();
    assert.ok(await popup.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await shot(popup,'KSTAR-11520-simulated-390');
    assert.equal(await opener.evaluate(()=>window.result),undefined);
    await popup.getByRole('button',{name:'確認地址並帶回 KSTAR'}).click();
    await opener.waitForFunction(()=>!!window.result);
    assert.deepEqual(await opener.evaluate(()=>window.result),{ticket,type:'ks:address',chainId:56,address:'0x'+'2'.repeat(40)});
    const direct=await context.newPage();
    await direct.goto(BASE+'/#kstar-receive='+ticket);
    await direct.locator('main.ks-receive').waitFor();
    assert.equal(await direct.locator('main.ks-receive button:visible').count(),0);
  }finally{await context.close()}
}
async function verifyVisitorInfo(){
  await verifyKstarReturn();
  const {parseLatestVideo,marketClocks,MARKET_NEWS_LINKS}=await import('../assets/kaios-portal.mjs');
  const source=await fs.readFile('README.md','utf8'),cached=parseLatestVideo(source);assert.ok(cached,'existing updater block is readable');
  // The existing RSS updater may publish watch or Shorts URLs. Keep the accepted
  // source URL intact so updater replacement and untrusted-source tests stay real.
  for(const url of ['https://www.youtube.com/watch?v=XLjSWkB4a-4','https://www.youtube.com/shorts/XLjSWkB4a-4']){
    assert.deepEqual(parseLatestVideo(source.replace(cached.url,url)),{title:cached.title,url,videoId:'XLjSWkB4a-4'},'strict watch and Shorts sources remain readable');
  }
  for(const url of [
    'https://www.youtube.com/shorts/XLjSWkB4a-4?si=tracking',
    'https://www.youtube.com/shorts/XLjSWkB4a-4?',
    'https://www.youtube.com/shorts/XLjSWkB4a-4#fragment',
    'https://www.youtube.com/shorts/XLjSWkB4a-4#',
    'https://www.youtube.com/shorts/XLjSWkB4a-4/',
    'https://www.youtube.com/shorts/XLjSWkB4a-4/extra',
    'https://www.youtube.com/shorts/XLjSWkB4a-',
    'https://www.youtube.com/shorts/XLjSWkB4a-44',
    'https://www.youtube.com/shorts/XLjSWkB4a%2D4',
    'https://www.youtube.com/shorts/../shorts/XLjSWkB4a-4',
    'https://www.youtube.com:444/shorts/XLjSWkB4a-4',
    'https://user@www.youtube.com/shorts/XLjSWkB4a-4',
    'https://www.youtube.com.evil.invalid/shorts/XLjSWkB4a-4',
    'https://evil.invalid/shorts/XLjSWkB4a-4',
    'https://youtu.be/XLjSWkB4a-4',
    'http://www.youtube.com/shorts/XLjSWkB4a-4',
    'https://www.youtube.com/watch?v=XLjSWkB4a-4&v=abcdefghijk',
    'https://www.youtube.com/watch?v=XLjSWkB4a-4&si=tracking',
    'https://www.youtube.com/watch?v=XLjSWkB4a-4#fragment',
  ])assert.equal(parseLatestVideo(source.replace(cached.url,url)),null,'reject malformed, ambiguous or untrusted video URL: '+url);
  for(const bad of [source.replace(cached.url,'https://evil.invalid/watch?v='+cached.videoId),source.replace(cached.url,'javascript:alert(1)'),source.replace(cached.url,cached.url+'&v=abcdefghijk'),source.replace('LATEST_VIDEO_END','MISSING'),source+source])assert.equal(parseLatestVideo(bad),null,'reject untrusted or ambiguous latest-video data');
  assert.equal(parseLatestVideo(source.replace(cached.title,'<img src=x onerror=alert(1)>')).title,'<img src=x onerror=alert(1)>','title stays inert text');
  for(const [date,time,offset] of [
    ['2026-01-15T14:30:00Z','09:30','GMT-5'],['2026-07-15T13:30:00Z','09:30','GMT-4'],
    ['2026-03-08T06:59:00Z','01:59','GMT-5'],['2026-03-08T07:00:00Z','03:00','GMT-4'],
    ['2026-11-01T05:59:00Z','01:59','GMT-4'],['2026-11-01T06:00:00Z','01:00','GMT-5'],
  ]){const clocks=marketClocks(new Date(date));assert.ok(clocks.newYork.includes(time)&&clocks.newYork.includes(offset),clocks.newYork);assert.ok(clocks.taipei.includes('GMT+8'));}
  assert.throws(()=>marketClocks(new Date('invalid')),/INVALID_MARKET_CLOCK/);
  const manifest=JSON.parse(await fs.readFile('OfficialLinks.json','utf8'));
  const ep01='c-ZxJSsw4Ik',ep02='TZ_M7e4WmCA',original='akp4K_uzJ28',alternateId='abcdefghijk';
  // Keep EP02 covered when the RSS updater moves the latest slot on to another release.
  const ep02Url='https://www.youtube.com/shorts/'+ep02;
  const ep02Title='萬靈之源・火種源之戰 EP2｜聚寶盆引擎，一顆火種能救回母星嗎？';
  const ep02Source=['<!-- LATEST_VIDEO_START -->','▶ '+ep02Title,'👉 '+ep02Url,'<!-- LATEST_VIDEO_END -->'].join('\n');
  assert.deepEqual(parseLatestVideo(ep02Source),{title:ep02Title,url:ep02Url,videoId:ep02});
  const videoFixture=await loadNativeYouTubeFixture({videoIds:[ep01,ep02,original,cached.videoId,alternateId]});
  const assertVideoSource=(value,id,origin)=>{const url=new URL(value);assert.equal(url.origin,'https://www.youtube.com');assert.equal(url.pathname,'/embed/'+id);for(const [key,expected]of [['autoplay','0'],['mute','1'],['playsinline','1'],['enablejsapi','1'],['origin',origin]])assert.equal(url.searchParams.get(key),expected,key);};
  for(const [layout,width,height] of [['root',390,844],['root',844,390],['root',360,740],['pages-prefix',390,844]]){
    const base=new URL(layout==='pages-prefix'?BASE+'/kline-odyssey/':BASE+'/');
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(String(error)));let videoState='actual';
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      // This task never retries the denied YouTube read or exercises live wallets.
      if(url.origin!==base.origin){
        const response=videoFixture.responseFor(route.request());if(response)return route.fulfill(response);
        return route.abort('blockedbyclient');
      }
      const upstream=new URL(url);if(layout==='pages-prefix')upstream.pathname=url.pathname.replace(/^\/kline-odyssey\//,'/');
      if(upstream.pathname==='/README.md'&&videoState==='unavailable')return route.fulfill({status:503,body:'unavailable'});
      if(upstream.pathname==='/README.md'&&videoState==='invalid')return route.fulfill({status:200,body:source.replace(cached.url,'https://evil.invalid/watch?v='+cached.videoId)});
      if(upstream.pathname==='/README.md'&&videoState==='title')return route.fulfill({status:200,body:source.replace(cached.title,'<img src=x onerror=alert(1)>')});
      if(upstream.pathname==='/README.md'&&videoState==='ep02')return route.fulfill({status:200,body:ep02Source});
      if(upstream.pathname==='/README.md'&&videoState==='alternate')return route.fulfill({status:200,body:source.replace(cached.url,'https://www.youtube.com/watch?v='+alternateId)});
      if(layout==='pages-prefix'){const response=await route.fetch({url:upstream.href});return route.fulfill({response})}
      return route.continue();
    });
    try{
      await page.goto(base.href,{waitUntil:'networkidle'});await page.locator('#latestVideo[data-state="synced"]').waitFor();
      assert.equal(await page.locator('#worldCards .world-card').count(),4,'one shared-game card; separate 11520 market');
      assert.equal(await page.locator('#worldCards [data-world-id="88888"]').count(),0);
      for(const id of ['11520','12682','12345','16888'])assert.equal(await page.locator(`#worldCards article[data-world-id="${id}"]`).count(),1);
      assertExactRoute(await page.locator('#primaryPlay').getAttribute('href'),worldUrl('11520',base),'market remains independent');
      assertExactRoute(await page.locator('#worldCards a[data-world-id="12682"]').getAttribute('href'),sharedGameUrl(base,'12682'),'canonical game');
      const legacy=WORLD_REGISTRY.find(world=>world.worldId==='88888');assert.equal(legacy.routeOnly,true);assert.equal(legacy.canonicalWorldId,'12682');
      assert.ok((await context.request.get(new URL(legacy.entryUrl,BASE+'/').href)).ok(),'old bookmark remains reachable');
      await verifyKstarEntry(page);
      const featured=page.locator('.brand-film .brand-film-play');
      assert.equal(await featured.getAttribute('data-video-id'),ep01,'EP01 stays featured');
      assert.match(await featured.innerText(),/第一集/);
      const links=page.locator('#youtube .visitor-copy > a.visitor-link');
      const ep03Link=links.filter({hasText:'第三集'});
      assert.equal(await ep03Link.getAttribute('href'),'https://www.youtube.com/shorts/27iffh1FdnA');
      assert.equal(await links.filter({hasText:'在 YouTube 觀看第一集'}).getAttribute('href'),'https://www.youtube.com/watch?v='+ep01);
      assert.equal(await links.filter({hasText:'在 Facebook 觀看第一集'}).getAttribute('href'),'https://www.facebook.com/reel/4543107105948850/');
      assert.equal(await links.filter({hasText:'觀看原品牌影片'}).getAttribute('href'),'https://www.youtube.com/watch?v='+original);
      assert.equal(await page.locator('#latestVideo > a').getAttribute('href'),cached.url);
      assert.equal(await page.locator('#youtube iframe').count(),0,'reduced-motion profile never auto-loads an external frame');assert.ok(await page.locator('.brand-film .brand-film-play').isVisible());assert.equal(await page.locator('#latestVideo .latest-film-play').getAttribute('data-video-id'),cached.videoId);
      await page.waitForFunction(()=>document.querySelectorAll('.visitor-socials a').length===8);
      for(const key of ['youtube','x','telegram','tiktok','facebook_page','instagram','line_official','github']){
        assert.equal(manifest.links[key].status,'VERIFIED');assert.equal(await page.locator('.visitor-socials a').filter({hasText:manifest.links[key].label}).getAttribute('href'),manifest.links[key].url);
      }
      const primary=await reachable(page,'#primaryPlay');assert.ok(primary.inView&&primary.hit&&primary.height>=44,'first-screen CTA preserved');
      assert.equal(await page.locator('#community a[href^="mailto:"]').getAttribute('href'),'mailto:klineodyssey.io@gmail.com');assert.equal(await page.locator('#community a[href="https://klineodyssey.github.io/kline-odyssey/"]').textContent(),'https://klineodyssey.github.io/kline-odyssey/');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal overflow');
      assert.equal(await page.locator('#market-watch').count(),1,'visible homepage market watch');
      assert.equal(await page.locator('#market-watch details').count(),0,'core market information does not require opening an archive');
      assert.match(await page.locator('#market-times').textContent(),/08:45–13:45/);assert.match(await page.locator('#market-times').textContent(),/15:00–次日 05:00/);assert.match(await page.locator('#market-times').textContent(),/09:30–16:00 · 紐約時間/);
      assert.match(await page.locator('#market-sources').textContent(),/更新時間與延遲狀態以來源頁面標示為準/);
      for(const [label,url] of MARKET_NEWS_LINKS)assert.equal(await page.locator('#market-news a').filter({hasText:label}).getAttribute('href'),url);
      assert.equal(await page.locator('#market-sources a[href="https://www.wantgoo.com/futures"]').count(),1);assert.equal(await page.locator('#market-sources a[href="https://www.wantgoo.com/global/us-stocks"]').count(),1);
      assertExactRoute(await page.locator('#market-sources a[href*="11520"]').getAttribute('href'),worldUrl('11520',base),'market tool preserves original11520');
      const clocks=await page.locator('[data-market-clock]').evaluateAll(nodes=>nodes.map(node=>({key:node.dataset.marketClock,text:node.textContent,iso:node.dateTime})));for(const clock of clocks)assert.equal(clock.text.replace(/\s+/gu,' '),marketClocks(new Date(clock.iso))[clock.key].replace(/\s+/gu,' '),'browser and Node clocks agree apart from locale whitespace');
      const marketLinks=await page.locator('#market-watch a').evaluateAll(anchors=>anchors.map(a=>({href:a.href,target:a.target,rel:a.rel,height:a.getBoundingClientRect().height})));for(const a of marketLinks){assert.ok(a.height>=44);if(new URL(a.href).origin!==base.origin){assert.equal(new URL(a.href).protocol,'https:');assert.equal(a.target,'_blank');assert.ok(a.rel.includes('noopener'));}}
      for(const id of ['market-watch','market-times','market-sources']){await page.locator('#'+id).evaluate(el=>el.scrollIntoView({block:'start'}));await shot(page,`visitor-${id}-${layout}-${width}x${height}`);}
      for(const id of ['market-times','market-sources']){
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        const capture=await page.locator('.skip-link').evaluate(el=>({focused:el===document.activeElement,top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom}));assert.equal(capture.focused,false);assert.ok(capture.bottom<=0,'unfocused skip link remains outside viewport');(report.panelCaptures??=[]).push({layout,width,height,id,...capture});
        await page.locator('#'+id).screenshot({path:`${OUT}/visitor-${id}-panel-${layout}-${width}x${height}.png`});
      }
      await page.evaluate(()=>scrollTo(0,0));await shot(page,`visitor-first-${layout}-${width}x${height}`);
      for(const [id,name] of [['youtube','film'],['latestVideo','links'],['support','contact']]){
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView({block:'start'}));await shot(page,`visitor-${name}-${layout}-${width}x${height}`);
      }
      await page.locator('.brand-film .brand-film-play').click();await page.locator('.brand-film iframe').waitFor();assertVideoSource(await page.locator('.brand-film iframe').getAttribute('src'),ep01,base.origin);await page.locator('.brand-film[data-playback-state="playing"]').waitFor();assert.equal(await page.frameLocator('.brand-film iframe').locator('video').evaluate(v=>v.muted&&!v.paused),true,'native local media plays after muted manual activation');
      await page.frameLocator('.brand-film iframe').getByText('LOCAL FIXTURE',{exact:false}).waitFor();await page.locator('.brand-film').evaluate(el=>el.scrollIntoView({block:'start'}));await shot(page,`visitor-film-loaded-${layout}-${width}x${height}`);
      await page.locator('#latestVideo .latest-film-play').scrollIntoViewIfNeeded();const latestButton=await reachable(page,'#latestVideo .latest-film-play');assert.ok(latestButton.hit&&latestButton.inView&&latestButton.width>=44&&latestButton.height>=44,'latest playback is a native reachable touch target');
      await page.locator('#latestVideo .latest-film-play').click();await page.locator('#latestVideo iframe').waitFor();assertVideoSource(await page.locator('#latestVideo iframe').getAttribute('src'),cached.videoId,base.origin);await page.locator('#latestVideo .latest-film[data-playback-state="playing"]').waitFor();assert.equal(await page.locator('#latestVideo iframe').count(),1);assert.equal(await page.locator('#latestVideo .latest-film-play').count(),1,'manual playback remains available');assert.equal(await page.locator('.brand-film iframe').count(),0,'switching removes the old player before latest plays');assert.equal(await page.locator('#youtube iframe').count(),1,'one connected video player maximum');
      await page.frameLocator('#latestVideo iframe').getByText('LOCAL FIXTURE',{exact:false}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.locator('#latestVideo').evaluate(el=>el.scrollIntoView({block:'start'}));await shot(page,`visitor-latest-loaded-${layout}-${width}x${height}`);await page.locator('#latestVideo').screenshot({path:`${OUT}/visitor-latest-loaded-panel-${layout}-${width}x${height}.png`});
      const targets=await page.locator('#youtube a').evaluateAll(anchors=>anchors.filter(a=>a.getClientRects().length).map(a=>({text:a.textContent,height:a.getBoundingClientRect().height})));assert.ok(targets.every(a=>a.height>=44),JSON.stringify(targets));
      for(const hash of ['youtube','community','support','market-watch','market-news']){
        const target=base.href+'#'+hash,deadline=performance.now()+30000;
        await page.goto(target,{waitUntil:'domcontentloaded',timeout:30000});
        const remaining=Math.floor(deadline-performance.now());
        assert.ok(remaining>0,'restored bookmark deadline '+hash);
        await page.waitForFunction(({hash,height})=>{
          const node=document.getElementById(hash),box=node?.getBoundingClientRect();
          return location.hash==='#'+hash&&box&&box.width>0&&box.height>0&&box.y>=-2&&box.y<height;
        },{hash,height},{timeout:remaining});
        assertExactRoute(page.url(),target,'restored bookmark route '+hash);
        const box=await page.locator('#'+hash).boundingBox();assert.ok(box&&box.y>=-2&&box.y<height,'restored bookmark '+hash);
      }
      for(const [state,expectedId] of [['ep02',ep02],['alternate',alternateId]]){
        videoState=state;
        await page.goto(base.href,{waitUntil:'networkidle'});
        await page.locator('#latestVideo[data-state="synced"]').waitFor();
        assert.equal(await page.locator('#youtube iframe').count(),0);
        assert.equal(await featured.getAttribute('data-video-id'),ep01,'latest refresh preserves EP01');
        if(state==='ep02'){
          const episode=page.locator('#latestVideo > a');
          assert.equal(await episode.getAttribute('href'),ep02Url);
          assert.ok((await episode.innerText()).includes(ep02Title));
        }
        assert.equal(await page.locator('#latestVideo .latest-film-play').getAttribute('data-video-id'),expectedId);
        assert.equal(await ep03Link.getAttribute('href'),'https://www.youtube.com/shorts/27iffh1FdnA','latest updates preserve the series entry');
        await page.locator('#latestVideo .latest-film-play').click();
        await page.locator('#latestVideo iframe').waitFor();
        assertVideoSource(await page.locator('#latestVideo iframe').getAttribute('src'),expectedId,base.origin);
        await page.locator('#latestVideo .latest-film[data-playback-state="playing"]').waitFor();
        assert.equal(await page.locator('.brand-film iframe').count(),0,'updating latest never starts brand playback');
      }
      videoState='title';await page.goto(base.href,{waitUntil:'networkidle'});await page.locator('#latestVideo[data-state="synced"]').waitFor();assert.equal(await page.locator('#latestVideo img').count(),0,'README title cannot inject markup');
      for(const state of ['invalid','unavailable']){
        videoState=state;await page.reload({waitUntil:'networkidle'});await page.locator('#latestVideo[data-state="unavailable"]').waitFor();assert.equal(await page.locator('#latestVideo > a').getAttribute('href'),'https://www.youtube.com/@klineodyssey/videos');assert.ok(await page.locator('#primaryPlay').isVisible());assert.equal(await page.locator('#latestVideo .latest-film-play').count(),0);assert.equal(await page.locator('#latestVideo iframe').count(),0);assert.ok(await page.locator('.brand-film .brand-film-play').isVisible());
      }
      await page.locator('#latestVideo').scrollIntoViewIfNeeded();await shot(page,`visitor-unavailable-${layout}-${width}x${height}`);
      await page.locator('.portal-footer a[href="official/"]').click();await page.waitForURL(new URL('official/',base).href);await page.locator('a[href="mailto:klineodyssey.io@gmail.com"]').waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.locator('a[href="mailto:klineodyssey.io@gmail.com"]').evaluate(el=>el.closest('.card').scrollIntoView({block:'center'}));await shot(page,`visitor-official-${layout}-${width}x${height}`);
      assert.deepEqual(errors,[]);report.profiles.push({layout,width,height,status:'PASS'});
    }finally{await context.close()}
  }
  await verifyViewportVideo(cached,videoFixture);
  report.checks.push('KSTAR first-screen app link and six direct routes, EP01 featured player and backups, original brand link, EP02 Shorts playback via local fixture');
  report.checks.push('visitor-only: actual README updater snapshot, safe title/URL parsing, 503/invalid-source fallbacks, muted viewport and manual brand/latest players with one connected player, dynamic latest-ID refresh and unavailable-source exclusion, exchange-timezone clocks/DST boundaries, corrected regular sessions, six historic news/market providers, existing quote routes, eight canonical VERIFIED socials, contact, four cards, legacy88888 HTTP, restored anchors and local/Pages-prefix routes');
  report.externalVideo='NOT_VERIFIED: original YouTube read HOLD preserved; official API/frame requests fulfilled with an explicitly labeled local native-media fixture, never upstream. Controller behavior and local Chromium media playback do not verify real YouTube playback.';
  report.realPhone='NOT_TESTED';report.latestVideo={source:'existing README updater block',videoId:cached.videoId,currentChannelLatest:'NOT_VERIFIED'};
}
try{
  if(VISITOR_ONLY){await runCheck('visitor-info',verifyVisitorInfo);}
  else if(FUNDING_ONLY){await runCheck('funding-panel',verifyFundingPanel);await runCheck('funding-auto-preview',verifyFundingAutoPreview);await runCheck('funding-guided-five',verifyFundingGuidedFive);await runCheck('legacy-card-documents',verifyLegacyCards);await runCheck('16888-manual-order',verify16888ManualOrder);}
  else{
  await runCheck('5048-coordinate-game',verify5048MapEntry);
  await runCheck('visitor-info',verifyVisitorInfo);
  await runCheck('lamp-scanner',verifyLampScanner);
  activeCheck='portal-runtime-navigation';checkpoint(activeCheck,'START');
  for(const [width,height] of [[360,844],[390,844],[412,844],[432,844],[480,844],[844,390]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage();
    await page.addInitScript(()=>{globalThis.__audioAnalysers=[];const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(destination,...args){const result=connect.call(this,destination,...args);if(destination===this.context.destination){const a=this.context.createAnalyser();connect.call(this,a);__audioAnalysers.push(a);}return result;};});
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(BASE+'/',{waitUntil:'networkidle'});await page.locator('#primaryPlay').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Portal horizontal overflow');
    assert.equal((await audio(page)).contextState,'NOT_CREATED','no context before gesture');
    await verifyKstarEntry(page);
    const primary=await reachable(page,'#primaryPlay');assert.ok(primary.hit&&primary.inView,'primary CTA must be reachable on first screen');assert.ok(primary.height>=44);
    const bankService=await reachable(page,'#bankEntryLink');assert.ok(bankService.hit&&bankService.inView&&bankService.height>=44,'bank service must be visible and reachable on first screen');
    assert.equal(await page.evaluate(()=>{const summary=document.querySelector('.portal-header .kaios-audio-summary').getBoundingClientRect(),bank=document.querySelector('#bankEntryLink').getBoundingClientRect();return !summary.height||summary.bottom<=bank.top||summary.top>=bank.bottom||summary.right<=bank.left||summary.left>=bank.right;}),true,'audio summary must not overlap the bank entry');
    assert.equal(await page.locator('#bankEntryLink').getAttribute('data-world-id'),null,'bank service must not invoke game audio navigation');
    assert.match(await page.locator('#bankEntryLink').innerText(),/18888 靈霄寶殿銀行/);assert.match(await page.locator('#bankEntryLink').innerText(),/五筆專案撥款／查進度/);
    assertExactRoute(await page.locator('#bankEntryLink').getAttribute('href'),new URL(BANK_SERVICE.entryUrl,BASE+'/').href,'bank service original route');
    const toggle=await reachable(page,'[data-kaios-audio-toggle]');assert.ok(toggle.hit&&toggle.inView&&toggle.height>=44);
    await shot(page,`portal-${width}x${height}`);
    const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>({href:a.href,label:a.textContent.trim()})));
    for(const link of links){const u=new URL(link.href);if(u.origin!==new URL(BASE).origin)continue;const response=await context.request.get(u.href);assert.ok(response.ok(),`broken Portal link: ${link.href}`);}
    await page.locator('#researchArchive > summary').click();
    assert.equal(await page.locator('#researchArchiveCards [data-status=RESEARCH]').count(),3);
    assert.equal(await page.locator('#researchArchiveCards a[data-world-id]').count(),0,'research must not acquire play navigation authority');
    await shot(page,`research-${width}x${height}`);await page.locator('#researchArchive > summary').click();
    await page.locator('#worlds').scrollIntoViewIfNeeded();await shot(page,`worlds-${width}x${height}`);
    await page.evaluate(()=>scrollTo(0,0));
    await page.locator('[data-kaios-audio-toggle]').tap();
    await page.waitForFunction(async()=>{const m=await import('./assets/kaios-audio.mjs');return m.getKaiosAudio().snapshot().musicPlaying;});
    let state=await audio(page);assert.equal(state.contextState,'running');assert.equal(state.activeMusicLayers,1);
    const signal=await page.evaluate(async()=>{let peak=0,rms=0;for(let i=0;i<25;i++){for(const a of __audioAnalysers){const v=new Float32Array(a.fftSize);a.getFloatTimeDomainData(v);let sum=0;for(const x of v){peak=Math.max(peak,Math.abs(x));sum+=x*x;}rms=Math.max(rms,Math.sqrt(sum/v.length));}await new Promise(r=>setTimeout(r,100));}return{peak,rms};});
    assert.ok(signal.rms>.008&&signal.peak>.02&&signal.peak<.95,'Portal destination PCM must be measurable above near-silence without clipping');
    await shot(page,`portal-playing-${width}x${height}`);
    await page.evaluate(()=>__audioAnalysers[0].context.suspend());
    await page.waitForFunction(async()=>{const m=await import('./assets/kaios-audio.mjs');return m.getKaiosAudio().snapshot().needsGesture&&!m.getKaiosAudio().snapshot().musicPlaying;});
    await page.locator('[data-kaios-audio-toggle]').tap();
    await page.waitForFunction(async()=>{const m=await import('./assets/kaios-audio.mjs');return m.getKaiosAudio().snapshot().musicPlaying;});
    await page.waitForTimeout(150);assert.equal((await audio(page)).settings.muted,false,'recovery tap must not become an accidental mute');
    await page.locator('[data-audio-action=settings]').click();
    assert.ok(await page.locator('.kaios-audio-panel').isVisible());
    for(const channel of ['master','music','sfx','voice']){
      const input=page.locator(`[data-audio-volume=${channel}]`);
      if(channel==='master'||channel==='music'){await input.fill('0');await input.dispatchEvent('input');assert.equal((await audio(page)).musicPlaying,false);assert.match(await page.locator('[data-audio-status]').innerText(),/音量為 0/);}
      await input.fill('35');await input.dispatchEvent('input');
      assert.equal((await audio(page)).settings[channel],.35);
    }
    await shot(page,`audio-settings-${width}x${height}`);
    await page.getByRole('button',{name:'關閉設定',exact:true}).click();
    await page.locator('[data-kaios-audio-toggle]').click();state=await audio(page);assert.equal(state.settings.muted,true);assert.equal(state.activeMusicLayers,0);
    await page.locator('[data-kaios-audio-toggle]').click();state=await audio(page);assert.equal(state.settings.muted,false);assert.equal(state.activeMusicLayers,1,'unmute resumes only one theme');
    await page.locator('[data-kaios-audio-toggle]').click();assert.equal((await audio(page)).settings.muted,true);
    await page.reload({waitUntil:'networkidle'});state=await audio(page);assert.equal(state.settings.muted,true);assert.equal(state.settings.master,.35);assert.equal(state.contextState,'NOT_CREATED');
    if([390,844].includes(width)){
      await clickRoute(page,'#bankEntryLink',new URL(BANK_SERVICE.entryUrl,BASE+'/').href,'#funding-title','Portal to original bank service');
      assert.equal(await page.locator('#funding-five-ack').isChecked(),false,'bank navigation must not acknowledge a payment');
      await page.goBack({waitUntil:'networkidle'});await page.locator('#bankEntryLink').waitFor();assertExactRoute(page.url(),BASE+'/','bank back to Portal');
    }
    assert.deepEqual(errors,[]);report.profiles.push({width,height,primary,bankService,toggle,signal,links:links.length,audio:'PASS',reload:'PASS'});
    await context.close();
  }
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),page=await context.newPage();
  page.on('pageerror',error=>report.runtimeErrors.push(String(error.stack||error)));
  await page.goto(BASE+'/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{const {mountAudioControl}=await import('./assets/kaios-audio-ui.mjs');const button=document.createElement('button');button.id='qa-remount-audio';document.body.prepend(button);const first=mountAudioControl({existingButton:button});first.destroy();first.destroy();window.__qaRemount=mountAudioControl({existingButton:button});});
  await page.locator('#qa-remount-audio').click();await page.waitForTimeout(100);
  assert.equal((await audio(page)).musicPlaying,true,'remounted primary control starts music on first tap');
  await page.locator('#qa-remount-audio').click();
  assert.equal(await page.locator('.kaios-audio-panel:visible').count(),1,'destroy/remount preserves one handler');
  await page.evaluate(()=>{window.__qaRemount.destroy();document.getElementById('qa-remount-audio').remove();delete window.__qaRemount;});
  report.checks.push('existing-button audio control destroy/remount lifecycle');
  const guest=await page.evaluate(()=>localStorage.getItem('KAIOS_PLAYER_LIFE_V1'));assert.equal(guest,null,'Portal must not silently create Player Life');
  const seeded=await page.evaluate(async()=>{
    const {createLocalPlayerStore}=await import('./K線西遊記/temples/11520/runtime/player-life-runtime.mjs');
    const store=createLocalPlayerStore();const p=store.createPlayer();store.updateProfile({displayName:'星海旅人'});store.saveProgress({lastWorld:'16888'});
    const raw=localStorage.getItem('KAIOS_PLAYER_LIFE_V1'),envelope=JSON.parse(raw);
    return {id:p.playerId,raw,identity:{status:store.snapshot().status,activePlayerId:envelope.activePlayerId,players:Object.keys(envelope.players).sort(),playerId:p.playerId,createdAt:p.createdAt,homeWorld:p.homeWorld,homePlotId:p.homePlotId,homePlot:p.homePlot}};
  });
  await page.reload({waitUntil:'networkidle'});assert.match(await page.locator('#playerWelcome').textContent(),/星海旅人/);
  assert.match(await page.locator('#continueJourney').getAttribute('href'),/16888/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('KAIOS_PLAYER_LIFE_V1')),seeded.raw,'Portal projection read-only');
  assert.equal(await page.locator('body').innerText().then(t=>t.includes(seeded.id)),false,'Portal does not need to display persistent private identifier');
  await shot(page,'returning-player-390x844');
  for(let i=0;i<3;i++)for(const viewport of [{width:844,height:390},{width:390,height:844}]){await page.setViewportSize(viewport);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);const r=await reachable(page,'#primaryPlay');assert.ok(r.inView&&r.hit);const bank=await reachable(page,'#bankEntryLink');assert.ok(bank.inView&&bank.hit&&bank.height>=44,'returning player retains the bank entry after rotation');}
  report.checks.push('new guest, validated returning player, allowlisted continue, read-only private profile, three rotation cycles');
  const routes=portalRoutes(BASE);
  for(let i=0;i<2;i++){
    await clickRoute(page,'#primaryPlay',routes.quote,'.shared-game-button','Portal to Taiwan quote');
    assertExactRoute(new URL(await page.locator('.shared-game-button').getAttribute('href'),page.url()).href,routes.host,'explicit game button');
    if(i===0){
      await page.reload({waitUntil:'domcontentloaded'});assertExactRoute(page.url(),routes.quote,'quote reload');await page.locator('.shared-game-button').waitFor({state:'visible'});
      await clickRoute(page,'.shared-game-button',routes.host,'canvas#three','quote to 12682 game');
      for(let load=0;load<2;load++){
        if(load){await page.reload({waitUntil:'domcontentloaded'});assertExactRoute(page.url(),routes.host,'shared host reload');}
        assert.equal(await page.locator('#sharedGameFrame').count(),0,'direct game entry does not duplicate an iframe runtime');
        const canvas=page.locator('canvas#three');await canvas.waitFor({state:'visible'});
        assertExactRoute(await canvas.evaluate(el=>el.ownerDocument.location.href),routes.game,'actual shared child URL');
        const size=await canvas.evaluate(el=>({width:el.width,height:el.height,rectWidth:el.getBoundingClientRect().width,rectHeight:el.getBoundingClientRect().height}));
        assert.ok(Object.values(size).every(value=>Number.isFinite(value)&&value>0),'shared game canvas has visible nonzero dimensions');
        const identity=await page.evaluate(async root=>{const {createLocalPlayerStore}=await import(new URL('K線西遊記/temples/11520/runtime/player-life-runtime.mjs',root).href);const store=createLocalPlayerStore(),p=store.loadPlayer(),envelope=JSON.parse(localStorage.getItem('KAIOS_PLAYER_LIFE_V1'));return {status:store.snapshot().status,activePlayerId:envelope.activePlayerId,players:Object.keys(envelope.players).sort(),playerId:p?.playerId,createdAt:p?.createdAt,homeWorld:p?.homeWorld,homePlotId:p?.homePlotId,homePlot:p?.homePlot};},routes.portal);
        assert.deepEqual(identity,seeded.identity,'shared entry/reload preserves player identity, collection and home');
        const qualification=await qualifySharedSimulationSources(page,routes);
        if(load)assert.deepEqual(qualification,report.sharedGameSimulationSources[0],'shared reload retains the same physical modules and receipt model');
        (report.sharedGameSimulationSources??=[]).push(qualification);
        await shot(page,`shared-game-${load?'reload':'entry'}-390x844`);
      }
      await page.goBack({waitUntil:'domcontentloaded'});assertExactRoute(page.url(),routes.quote,'shared game back to quote');await page.locator('.shared-game-button').waitFor({state:'visible'});
    }
    const beforePortal=await page.evaluate(()=>localStorage.getItem('KAIOS_PLAYER_LIFE_V1'));
    await page.goBack({waitUntil:'networkidle'});assertExactRoute(page.url(),routes.portal,'quote back to Portal');await page.locator('#primaryPlay').waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>localStorage.getItem('KAIOS_PLAYER_LIFE_V1')),beforePortal,'returning Portal projection remains read-only');
    assert.equal(await page.locator('body').innerText().then(t=>t.includes(seeded.id)),false,'returning Portal hides persistent private identifier');
    // Exercise the persisted pageshow path even when a headless browser disables bfcache.
    await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  }
  report.checks.push('two strict quote-entry/back cycles, explicit shared game entry/reload/back, canonical identity preservation and entry availability after persisted pageshow; visible canvas screenshots require direct visual review');
  // The old bookmark has its own shell, but its actual child loads the fixed game.
  const legacyEntry=worldUrl('88888',new URL(routes.portal));
  await page.goto(legacyEntry,{waitUntil:'domcontentloaded'});
  assertExactRoute(page.url(),legacyEntry,'original 88888 compatibility entry');
  const legacyCanvas=page.frameLocator('#sharedGameFrame').locator('canvas#three');
  await legacyCanvas.waitFor({state:'visible'});
  assertExactRoute(await legacyCanvas.evaluate(canvas=>canvas.ownerDocument.location.href),routes.game,'88888 renders the same canonical 12682 child');
  const legacyGame=page.frames().find(frame=>frame.parentFrame()===page.mainFrame()&&frame.url()===routes.game);
  assert.ok(legacyGame,'same-origin game child is available');
  await legacyGame.waitForFunction(()=>!!globalThis.__K11520_SIMULATION_EXCHANGE__);
  assert.equal(await legacyGame.evaluate(()=>JSON.parse(localStorage.getItem('KAIOS_PLAYER_LIFE_V1')).activePlayerId),seeded.id,'same player through 88888');
  report.legacy88888SimulationSource=await qualifySharedSimulationSources(page,routes,legacyGame);
  assert.deepEqual(report.legacy88888SimulationSource,report.sharedGameSimulationSources[0],'both entry documents load the same modules and model');
  await page.goto(BASE+'/K%E7%B7%9A%E8%A5%BF%E9%81%8A%E8%A8%98/index.html',{waitUntil:'networkidle'});assert.equal(new URL(page.url()).pathname,new URL(BASE+'/').pathname,'legacy Portal converges to root');
  await page.evaluate(()=>localStorage.setItem('KAIOS_PLAYER_LIFE_V1','{corrupt'));
  await page.reload({waitUntil:'networkidle'});assert.ok(await page.locator('#primaryPlay').isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('KAIOS_PLAYER_LIFE_V1')),'{corrupt');
  report.checks.push('legacy compatibility redirect, corrupt profile remains intact and play available');
  await context.close();
  checkpoint(activeCheck,'PASS');
  }
  report.functional='PASS';
}catch(error){report.functional='FAIL';report.errors.push(String(error.stack||error));checkpoint(activeCheck,'FAIL',error);throw error;}
finally{
  checkpoint('report-write','START');
  try{await fs.writeFile(`${OUT}/${VISITOR_ONLY?'visitor-browser-report':FUNDING_ONLY?'funding-browser-report':'portal-browser-report'}.json`,JSON.stringify(report,null,2));}
  catch(error){checkpoint('report-write','FAIL',error);throw error;}
  checkpoint('report-write','PASS');checkpoint('browser-close','START');
  try{await browser.close();}catch(error){checkpoint('browser-close','FAIL',error);throw error;}
  checkpoint('browser-close','PASS');
  console.log(JSON.stringify({
    head:report.head,mode:VISITOR_ONLY?'visitor-only':FUNDING_ONLY?'funding-only':'portal',
    functional:report.functional,visual:report.visual,profiles:report.profiles.length,
    checks:report.checks.length,runtimeErrors:report.runtimeErrors.length,errors:report.errors.length,
    report:`${OUT}/${VISITOR_ONLY?'visitor-browser-report':FUNDING_ONLY?'funding-browser-report':'portal-browser-report'}.json`
  }));
}
