import {navigate} from './live-navigation.mjs';
import {chromium,firefox,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
const base=(process.env.SITE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const revision=process.env.EXPECTED_RELEASE;
const engines=Object.entries({chromium,firefox,webkit}).filter(([n])=>!process.env.BROWSER_ENGINE||process.env.BROWSER_ENGINE===n);
const check=(v,m)=>{if(!v)throw Error(m)};
await mkdir('journal-screenshots',{recursive:true});
for(const [engine,launch] of engines){const browser=await launch.launch();try{
 for(const lang of ['fa','en','ar']){
  const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(p.url()+' '+e.message);console.error('Browser page error:',p.url(),e.stack||e.message)});
  p.on('requestfailed',r=>console.error('Browser request failed:',r.url(),r.failure()?.errorText));
  await navigate(p,base+'/'+lang+'/blog/');
  const links=await p.locator('[data-jj-card]>a').evaluateAll(es=>es.map(e=>e.href));
  check(links.length>=9,'missing articles');
  check(!links.some(link=>link.includes('/reading-the-cover/')),'archived sample still listed');
  for(const width of [320,768,1440]){
   await p.setViewportSize({width,height:width===320?568:900});
   for(const link of links){const response=await navigate(p,link+'?article-qa='+width+(revision?'&rev='+revision:''),{waitUntil:'domcontentloaded'});check(response.ok(),'article '+response.status()+' '+link);
    const root=p.locator('[data-article]');if(revision)check(await p.locator('meta[name="jigsaw-release"]').getAttribute('content')===revision,'stale article revision');await p.locator('[data-article-motion]').waitFor({state:'visible'});
    check(await root.locator('h1').count()===1,'article h1');
    check(await root.locator('.ja-cover .jj-art').getAttribute('data-cover-id')===new URL(link).pathname.split('/').filter(Boolean).at(-1),'cover mismatch');
    check(await root.locator('.ja-related-card').count()===3,'related articles');
    check(await root.locator('[data-article-motion]').getAttribute('aria-pressed')==='true','motion preference');
    await p.evaluate(()=>document.fonts.ready);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'horizontal overflow '+link+' '+width);
    const toc=await root.locator('[data-article-anchor]').evaluateAll(es=>es.every(e=>document.getElementById(decodeURIComponent(e.hash.slice(1)))));check(toc,'broken table of contents');
    check(!(await root.locator('[data-article-body]').innerText()).match(/جورچین|Joorchin|جورچين/i),'old discovery source in content');
    check(await root.locator('[data-article-body] a[href*="joorchin.co"]').count()===0,'old discovery source link');
    check(await root.locator('[data-article-body] a[href^="https://"]').count()>0,'missing independent reference');
    if(!link.includes('instagram-engagement-quality')){const step=root.locator('[data-practice-step]').first();check(await step.count()===1,'practice prompt missing');await step.locator('summary').click();check(await step.evaluate(e=>e.open),'practice disclosure failed');check(await step.locator('p').isVisible(),'practice content hidden');await step.locator('summary').press('Enter');check(await step.evaluate(e=>!e.open),'keyboard disclosure failed');}
    if(/\/(google-ai-search-console|instagram-admin-handover)\//.test(link)) {
      const figure=root.locator('.ja-editorial-figure img');
      check(await figure.count()===1,'missing editorial diagram');
      await figure.scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>{const e=document.querySelector('.ja-editorial-figure img');return e?.complete && e.naturalWidth>0},{},{timeout:10000});
      const size=await figure.evaluate(e=>{const box=e.getBoundingClientRect();return {width:box.width,height:box.height,authoredWidth:e.getAttribute('width'),authoredHeight:e.getAttribute('height'),alt:e.alt.trim().length,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight}});
      check(size.alt>0 && size.authoredWidth==='600' && size.authoredHeight==='174' && size.width>0 && size.naturalHeight>0 && Math.abs(size.height/size.width-174/600)<0.02,'diagram proportions or alternative text: '+JSON.stringify(size));
    }
    if(/\/(social-platforms-for-business|most-used-apps-2026|demand-gen-incremental-sales|website-motion-performance|enquiry-form-delivery|youtube-insights-trend-filter|instagram-search-console|journal-roundup-2026-12-12)\//.test(link)) {
      const figure=root.locator('.ja-editorial-figure img');
      check(await figure.count()===1,'new editorial diagram missing');
      await figure.scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>{const e=document.querySelector('.ja-editorial-figure img');return e?.complete && e.naturalWidth>0},{},{timeout:10000});
      const size=await figure.evaluate(e=>{const box=e.getBoundingClientRect();return {width:box.width,height:box.height,w:+e.getAttribute('width'),h:+e.getAttribute('height'),alt:e.alt.trim().length,nw:e.naturalWidth,nh:e.naturalHeight}});
      check(size.alt>0 && size.w>0 && size.h>0 && size.width>0 && size.nh>0 && Math.abs(size.height/size.width-size.h/size.w)<0.02,'new diagram proportions or alternative text: '+JSON.stringify(size));
    }
    const pacedBody=root.locator('[data-article-rhythm]');
    if(await pacedBody.count()) {
      const figures=pacedBody.locator('.ja-editorial-figure');
      check(await figures.count()>=1,'paced article is missing a contextual figure: '+link);
      const graphic=figures.first().locator('img');
      await graphic.scrollIntoViewIfNeeded();
      await graphic.evaluate(img=>{img.loading='eager'});
      await p.waitForFunction(()=>{const img=document.querySelector('[data-article-rhythm] .ja-editorial-figure img');return img?.complete&&img.naturalWidth>0},{},{timeout:10000});
      const rhythm=await figures.first().evaluate(f=>({
        caption:f.querySelector('figcaption')?.textContent?.trim().length,
        alt:f.querySelector('img')?.alt?.trim().length,
        float:getComputedStyle(f).cssFloat,
        width:f.parentElement.getBoundingClientRect().width
      }));
      check(rhythm.alt>0&&rhythm.caption>0,'unlabeled contextual figure: '+link);
      check((rhythm.width>=610)===(rhythm.float!=='none'),'unexpected figure layout: '+link+' '+JSON.stringify(rhythm));
    }
    const headings=root.locator('[data-article-anchor]');if(await headings.count()){await headings.last().click();await p.waitForFunction(()=>Boolean(location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))));check(await p.evaluate(()=>Boolean(document.getElementById(decodeURIComponent(location.hash.slice(1))))),'TOC click')}
    if(link.includes('instagram-engagement-quality')){const f=root.locator('[data-engagement-input]');await f.nth(4).fill('0');check(await root.locator('[data-engagement-result]').innerText()==='—','zero denominator');await f.nth(4).fill(lang==='fa'?'۱۰۰۰':lang==='ar'?'١٠٠٠':'1000');const expected=lang==='fa'?'۱۲٪':lang==='ar'?'١٢٪':'12%';check(await root.locator('[data-engagement-result]').innerText()===expected,'calculator localization');if(width!==320)await p.screenshot({path:'journal-screenshots/article-'+engine+'-'+lang+'-'+width+'.png',fullPage:true,animations:'disabled'})}
    check(!errors.length,'uncaught JavaScript: '+errors.join('; '));
    console.log('PASS article',engine,lang,width,link);
   }
  }
  check(!errors.length,'uncaught JavaScript: '+errors.join('; '));
  await p.close();
 }
}finally{await browser.close()}}

// Real navigation, including back/forward, language switching and article controls.
for(const [engine,launch] of engines){const browser=await launch.launch();try{
 for(const lang of ['fa','en','ar']){
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.stack||e.message));
  await navigate(p,base+'/'+lang+'/blog/');
  await p.locator('[data-jj-query]').waitFor({state:'visible'});
  // These links use native document navigation. A background Astro fetch
  // is unnecessary and can be interrupted when WebKit leaves the listing.
  const entries=p.locator('.jj-feature-link, [data-jj-card]>a');
  check(await entries.evaluateAll(ls=>ls.length>0&&ls.every(a=>a.hasAttribute('data-astro-reload')&&a.dataset.astroPrefetch==='false')),'Journal entry prefetch should be disabled');
  const first=p.locator('[data-jj-card]>a').first();
  const firstUrl=await first.evaluate(a=>a.href);
  const background=[];
  const onRequest=r=>{if(r.url()===firstUrl)background.push(r.resourceType());};
  p.on('request',onRequest);
  try{
    await first.focus();
    await first.hover();
    await p.waitForTimeout(200); // Astro's default hover/focus trigger waits 80 ms.
    check(!background.length,'article fetched before click: '+firstUrl+' ('+background.join(', ')+')');
  }finally{p.off('request',onRequest);}
  await first.click();
  await p.locator('[data-article-motion]').waitFor({state:'visible'});
  const original=p.url();const motion=p.locator('[data-article-motion]');
  check(await motion.getAttribute('aria-pressed')==='false','motion initially enabled');await motion.click();check(await motion.getAttribute('aria-pressed')==='true','pause control');
  const toc=p.locator('[data-article-anchor]');if(await toc.count()){await toc.last().click();await p.waitForFunction(()=>!!location.hash&&!!document.getElementById(decodeURIComponent(location.hash.slice(1))));}
  const languageLink=await p.locator('a[data-language]').evaluateAll(es=>es.map(e=>({href:e.href,lang:new URL(e.href).pathname.split('/')[1]})).find(e=>e.lang!==document.documentElement.lang));
  check(languageLink&&!new URL(languageLink.href).hash,'language link retained foreign heading');
  await navigate(p,languageLink.href);await p.locator('[data-article-motion]').waitFor({state:'visible'});check(await p.locator('html').getAttribute('lang')===languageLink.lang,'language navigation');
  await p.goBack();await p.locator('[data-article-motion]').waitFor({state:'visible'});
  await p.locator('.ja-related-card').first().click();await p.locator('[data-article-motion]').waitFor({state:'visible'});check(p.url().split('#')[0]!==original.split('#')[0],'related navigation');
  check(!errors.length,'navigation JavaScript: '+errors.join('; '));
  await context.close();
  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});await navigate(staticPage,original);check(await staticPage.locator('[data-article-body]').isVisible(),'static article body');check(await staticPage.locator('[data-article-motion]').isHidden(),'inert controls without JS');await staticPage.close();
  console.log('PASS article navigation and no-JS',engine,lang);
 }
}finally{await browser.close()}}
