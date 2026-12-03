import {chromium,firefox,webkit} from 'playwright';
import {navigate} from './live-navigation.mjs';
import {mkdir} from 'node:fs/promises';
const base=(process.env.SITE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const revision=process.env.EXPECTED_RELEASE;
const check=(v,m)=>{if(!v)throw Error(m)};
const engines=Object.entries({chromium,firefox,webkit}).filter(([n])=>!process.env.BROWSER_ENGINE||process.env.BROWSER_ENGINE===n);
await mkdir('journal-screenshots',{recursive:true});
for(const [engine,launcher] of engines){
 const browser=await launcher.launch(engine==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 try{
  for(const mode of ['real','fallback','reduced','no-js']){
   const context=await browser.newContext({viewport:{width:mode==='real'?1440:390,height:900},reducedMotion:mode==='reduced'?'reduce':'no-preference',javaScriptEnabled:mode!=='no-js'});
   if(mode==='fallback')await context.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/i.test(type)?null:original.call(this,type,...args)}});
   for(const route of ['fa/blog/','en/blog/instagram-account-suspensions-2026/','ar/blog/']){
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const r=await navigate(page,base+'/'+route+(revision?'?rev='+revision:''),{waitUntil:'domcontentloaded'});check(r?.ok(),'cover HTTP '+r?.status());
    const cover=page.locator('[data-living-cover]');check(await cover.count()===1,'one primary living cover');
    const area=page.locator('[data-living-art]');await area.scrollIntoViewIfNeeded();
    if(revision)check(await page.locator('meta[name="jigsaw-release"]').getAttribute('content')===revision,'wrong release');
    if(route.endsWith('/blog/')){check(await page.locator('.jj-read span svg').count()===1,'vector featured arrow');check(!(await page.locator('.jj-read span').innerText()).includes('↗'),'emoji arrow remains')}
    if(mode==='reduced'||mode==='no-js'){check(await cover.getAttribute('data-renderer')==='static','static baseline');check(await cover.locator('canvas').count()===0,'unexpected GPU canvas');check(await area.locator('img').evaluate(e=>getComputedStyle(e).opacity==='1'),'fallback image hidden')}
    else{
      await page.waitForFunction(()=>{const c=document.querySelector('[data-living-cover]');return c.dataset.renderer==='three'||c.dataset.renderer==='vector'});
      if(mode==='real'&&engine==='chromium'){
       await page.waitForFunction(()=>document.querySelector('[data-living-cover]').dataset.frameReady==='true',{},{timeout:20000});
       check(await cover.getAttribute('data-renderer')==='three','real 3D renderer not active');
       const canvas=cover.locator('canvas');check(await canvas.count()===1,'missing GPU canvas');
       const a=await canvas.screenshot();await page.waitForTimeout(550);const b=await canvas.screenshot();check(!a.equals(b),'3D scene did not change frames');
       if(route==='fa/blog/')await area.screenshot({path:'journal-screenshots/living-cover-three.png'});
      }else if(mode==='fallback'){
       await page.waitForFunction(()=>document.querySelector('[data-living-cover]').dataset.renderer==='vector');
       check(await cover.locator('canvas').count()===0,'unexpected GPU canvas');
       const lock=cover.locator('.lc-shackle'),profile=cover.locator('.lc-profile-layer');
       check(await lock.evaluate(e=>getComputedStyle(e).animationName)==='lc-shackle','hinged shackle animation missing');
       check(await profile.evaluate(e=>getComputedStyle(e).animationName)==='lc-profile','profile animation missing');
       if(route==='fa/blog/')await area.screenshot({path:'journal-screenshots/living-cover-fallback-'+engine+'.png'});
      }
      const button=page.locator('[data-jj-motion],[data-article-motion]');await button.click();
      await page.waitForFunction(()=>document.querySelector('[data-living-cover]').dataset.playing==='false');
      check(await button.getAttribute('aria-pressed')==='true','pause state');
      if(mode==='fallback'){
       const shackle=cover.locator('.lc-shackle');
       const poses=await shackle.evaluate(async e=>{
        const animation=e.getAnimations()[0];
        if(!animation)return null;
        // A CSS pause can be pending until WebKit commits its next render frame.
        await animation.ready;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const pose=()=>{
         const css=getComputedStyle(e);
         return [css.animationPlayState,css.translate,css.rotate];
        };
        const before=pose();
        await new Promise(resolve=>setTimeout(resolve,120));
        return [before,pose()];
       });
       check(poses?.[0][0]==='paused','fallback pause removed the current lock pose');
       check(poses[0].join(',')===poses[1].join(','),'fallback lock moved while paused');
      }
      await button.click();
      await area.scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector('[data-living-cover]').dataset.playing==='true');
    }
    check(!errors.length,'JS '+errors.join('; '));await page.close();
    console.log('PASS living cover',engine,mode,route);
   }await context.close();
  }
 }finally{await browser.close()}
}
