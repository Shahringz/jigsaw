import {navigate} from './live-navigation.mjs';
import {chromium,firefox,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
const base=(process.env.SITE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const revision=process.env.EXPECTED_RELEASE;
const engines=Object.entries({chromium,firefox,webkit}).filter(([n])=>!process.env.BROWSER_ENGINE||process.env.BROWSER_ENGINE===n);
const sizes=[[320,568],[390,844],[768,1024],[1024,768],[1440,900]];
const langs=['fa','en','ar'];
const slugs=['instagram-account-suspensions-2026','ai-with-a-brief','brand-beyond-logo','first-seconds','campaign-one-goal'];
const check=(v,m)=>{if(!v)throw Error(m)};
await mkdir('journal-screenshots',{recursive:true});
for(const [engine,launcher] of engines){
  const browser=await launcher.launch(engine==='chromium'&&process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{});
  try{
    for(const lang of langs){
      const url=base+'/'+lang+'/blog/'+(revision?'?rev='+revision:'');
      for(const [width,height] of sizes){
        const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<1100});
        const errors=[];page.on('pageerror',e=>errors.push(e.message));
        const response=await navigate(page,url,{waitUntil:'domcontentloaded'});
        check(response.ok(),'HTTP '+response.status());
        const root=page.locator('[data-journal]');await root.waitFor();
        await page.locator('[data-jj-query]').waitFor({state:'visible'});
        if(revision)check(await page.locator('meta[name="jigsaw-release"]').getAttribute('content')===revision,'wrong revision');
        check(await page.locator('html').getAttribute('lang')===lang,'language');
        check(await page.locator('html').getAttribute('dir')===(lang==='en'?'ltr':'rtl'),'direction');
        check(await page.locator('main h1').count()===1,'heading hierarchy');
        const cards=page.locator('[data-jj-card]');
        const total=await cards.count();
        check(await cards.locator('[data-cover-id="reading-the-cover"]').count()===0,'archived cover still listed');
        const coverKeys=await cards.locator('.jj-art').evaluateAll(els=>els.map(e=>e.dataset.coverId));
        check(new Set(coverKeys).size===total&&coverKeys.every(Boolean),'duplicate cover identifiers');
        check(await cards.locator('[data-editorial-scene]').count()>=9,'missing editorial scenes');
        const artwork=await cards.locator('.jj-art').evaluateAll(els=>els.map(e=>e.querySelector('img')?.getAttribute('src')||e.querySelector('svg')?.outerHTML));
        check(artwork.every(Boolean)&&new Set(artwork).size===total,'repeated artwork');
        const weights=await cards.first().evaluate(e=>['h3','p','.jj-card-meta','.jj-card-foot'].map(s=>getComputedStyle(e.querySelector(s)).fontWeight));
        check(weights.join(',')==='700,400,700,400','editorial type weights '+weights);
        check(await root.locator('.jj-ribbon,.jj-emblem').count()===0,'obsolete decoration remains');
        check(await root.locator('.jj-opening-grid #jj-heading').count()===1,'integrated masthead');
        check(await root.locator('.jj-opening-grid .jj-feature-link').count()===1,'feature not integrated');
        const expectedTitle={fa:'ژورنال',en:'JIGSAW',ar:'مجلة'}[lang];check((await root.locator('#jj-heading').innerText()).includes(expectedTitle),'native title');
        check(total>=slugs.length,'missing editorial articles');
        const raw=await page.locator('[data-jj-count]').textContent();
        const digits=lang==='fa'?'۰۱۲۳۴۵۶۷۸۹':lang==='ar'?'٠١٢٣٤٥٦٧٨٩':'0123456789';
        const ranks=await cards.locator('.jj-card-number').allTextContents();
        check(ranks.length===total&&ranks.every((s,i)=>s.trim()===String(i+1).padStart(2,'0').replace(/[0-9]/g,n=>digits[Number(n)])),'archive ranks must run from newest to oldest in localized digits');
        const times=await cards.evaluateAll(els=>els.map(el=>Number(el.dataset.publishedAt)));
        check(times.every((n,i)=>Number.isFinite(n)&&(i===0||n<=times[i-1])),'archive must sort by first publication time');
        const december12Order=['instagram-account-suspensions-11-checks','instagram-giveaway-fact-check','journal-roundup-2026-12-12','instagram-search-console','enquiry-form-delivery','youtube-insights-trend-filter'];
        const december12Ranks=december12Order.map(slug=>coverKeys.indexOf(slug));
        check(december12Ranks.every((n,i)=>n>=0&&(i===0||n>december12Ranks[i-1])),'same-day reports must retain publication order');
        const expectedCount=String(total).replace(/[0-9]/g,n=>digits[Number(n)]);
        check(raw.trim().startsWith(expectedCount+' '),'localized count '+raw);
        await page.evaluate(()=>document.fonts.ready);
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
        check(overflow<=3,'page overflow '+overflow);
        const layout=await root.evaluate(el=>{const w=document.documentElement.clientWidth;return [...el.querySelectorAll('.jj-opening-grid,.jj-opening-copy,.jj-title-row,#jj-heading,.jj-feature-link,.jj-feature-stage,.jj-card,.jj-lab,.jj-search')].map(e=>({name:e.className,box:e.getBoundingClientRect(),scroll:e.scrollWidth,client:e.clientWidth})).filter(v=>v.box.left<-2||v.box.right>w+2||(v.client>0&&v.scroll-v.client>5)).map(v=>v.name)});
        check(layout.length===0,'element overflow '+layout.join(','));
        const clipped=await root.locator('.jj-head-line').evaluateAll(lines=>lines.flatMap(line=>{const range=document.createRange();range.selectNodeContents(line.firstElementChild);const b=range.getBoundingClientRect(),l=line.getBoundingClientRect();const overflow=getComputedStyle(line).overflow;return b.left<l.left-3||b.right>l.right+3||overflow!=='visible'?[{text:line.innerText,textWidth:b.width,available:l.width,overflow}]:[]}));
        check(!clipped.length,'clipped native heading '+JSON.stringify(clipped));
        console.log('PASS 1 layout, locale and content',engine,lang,width);
        check((await page.locator('.jj-feature-link').getAttribute('href')).endsWith('/instagram-account-suspensions-2026/'),'featured news selection');
        const cover=page.locator('.jj-feature .jj-art img');await cover.evaluate(img=>img.decode());
        check(await cover.evaluate(img=>img.naturalWidth>0),'cover image failed');
        const motion=page.locator('[data-jj-motion]');check(await motion.getAttribute('aria-pressed')==='true','reduced-motion preference');
        check(await page.locator('.jj-head-line>span').first().evaluate(e=>getComputedStyle(e).animationName==='none'),'reduced motion CSS');
        if(width===390||width===1440||width===768){await page.screenshot({path:'journal-screenshots/'+engine+'-'+lang+'-'+width+'.png',fullPage:true,animations:'disabled'});await root.locator('[data-jj-opening]').screenshot({path:'journal-screenshots/opening-'+engine+'-'+lang+'-'+width+'.png',animations:'disabled'});}
        console.log('PASS 2 image, reduced motion and screenshot',engine,lang,width);
        const aiCount=await page.locator('[data-jj-card][data-category="ai"]').count();
        check(aiCount>0,'AI articles missing');
        await page.locator('[data-jj-category="ai"]').click();
        check(await page.locator('[data-jj-card]:visible').count()===aiCount&&await page.locator('[data-jj-card][data-category="ai"]:visible').count()===aiCount,'category filter');
        check(await page.locator('[data-jj-category="ai"]').getAttribute('aria-pressed')==='true','category pressed state');
        await page.locator('[data-jj-category="all"]').click();
        const title=await cards.first().locator('h3').innerText();
        await page.locator('[data-jj-query]').fill(title);
        check(await cards.first().isVisible()&&await page.locator('[data-jj-card]:visible').count()>=1,'search exact title');
        await page.locator('[data-jj-query]').fill('zz-no-journal-match-zz');
        check(await page.locator('[data-jj-card]:visible').count()===0,'empty result');
        await page.locator('[data-jj-reset]').click();
        check(await page.locator('[data-jj-card]:visible').count()===total,'reset');
        check(await page.locator('[data-jj-query]').evaluate(e=>document.activeElement===e),'keyboard focus after reset');
        console.log('PASS 3 filters, search, empty state and focus',engine,lang,width);
        const play=root.locator('[data-jj-spark-play]');
        check(await play.count()===1&&await play.evaluate(a=>a.origin===location.origin&&a.pathname.endsWith('/games/spark/'+document.documentElement.lang+'.html')),'same-site Spark entry');
        check(await root.locator('[data-jj-pair],[data-jj-ratio],[data-jj-spark] iframe').count()===0,'obsolete contrast UI or eager game');
        check(await play.getAttribute('data-astro-prefetch')==='false','game entry must not prefetch');
        if(width===390||width===1440){
          await play.click();
          await page.locator('#answers .answer').first().waitFor();
          check(await page.locator('html').getAttribute('lang')===lang,'game locale');
          check(await page.locator('#answers .answer').count()===4,'playable daily round'); 
          const sparkFont = {fa:'Digi Hamishe',ar:'IBM Plex Sans Arabic',en:'Manrope'}[lang];
          check(await page.evaluate(async font => {
            await document.fonts.ready;
            return getComputedStyle(document.body).fontFamily.includes(font)
              && [...document.fonts].some(face => face.family.replace(/["']/g,'')===font && face.status==='loaded');
          },sparkFont),'site font loads for Spark locale '+lang);
          check((await page.locator('#type').textContent()).includes('·'),'explicit difficulty in daily');

          check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'game overflow');
          const round=await page.locator('#round').textContent();
          await page.locator('#answers .answer').first().focus();
          await page.locator('#answers .answer').first().press('Enter');
          check(await page.locator('#next').evaluate(e=>e===document.activeElement&&!e.hidden),'keyboard choice and next focus');
          await page.locator('#next').press('Enter');
          check((await page.locator('#round').textContent())!==round,'next question');
          await page.locator('#all').click();
          check((await page.locator('#round').textContent()).match(/50|۵۰|٥٠/),'50-question practice');
          await page.locator('#reset').click();
          check(await page.locator('#answers .answer').count()===4,'practice reset');
          await page.locator('[data-spark-back]').click();
          await page.locator('[data-jj-query]').waitFor({state:'visible'});
          check(await page.locator('[data-jj-card]:visible').count()===total,'return to full archive');
        }
        console.log('PASS 4 opt-in Spark game',engine,lang,width);
        check(!errors.length,'JS '+errors.join(';'));
        if(width===1440){
          const links=await cards.locator('a').evaluateAll(as=>as.map(a=>a.href));
          check(links.length===total&&new Set(links).size===total&&slugs.every(s=>links.some(a=>a.endsWith('/'+s+'/'))),'article links');
          // Isolate destination checks from archive prefetch and conditional cache responses.
          const destination=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
          const destinationErrors=[];destination.on('pageerror',e=>destinationErrors.push(e.message));
          try{
            for(const link of links){
              const target=new URL(link);target.searchParams.set('journal-destination-qa','1');if(revision)target.searchParams.set('rev',revision);
              const r=await navigate(destination,target.href,{waitUntil:'domcontentloaded'});
              check(r?.ok(),'broken article HTTP '+(r?.status()??'no response')+' '+target.href);
              check(new URL(destination.url()).pathname===new URL(link).pathname,'unexpected article redirect '+destination.url());
              check(await destination.locator('[data-article] main h1,[data-article] h1').count()===1,'article heading');
              await destination.locator('[data-article-motion]').waitFor({state:'visible'});
              if(revision)check(await destination.locator('meta[name="jigsaw-release"]').getAttribute('content')===revision,'stale article destination');
              check(!destinationErrors.length,'article JavaScript '+destinationErrors.join('; '));
            }
          }finally{await destination.close()}
          console.log('PASS 5 all article destinations',engine,lang);
        }
        await page.close();
      }
      const normal=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
      await navigate(normal,url);await normal.locator('[data-jj-motion]').waitFor({state:'visible'});
      check(await normal.locator('[data-jj-motion]').getAttribute('aria-pressed')==='false','motion initial state');
      check(await normal.locator('.jj-head-line>span').first().evaluate(e=>getComputedStyle(e).animationName!=='none'),'motion absent');
      const sceneSelector='[data-editorial-scene="ai-with-a-brief"]';
      const scene=normal.locator(sceneSelector);const art=scene.locator('.jsn-brief-piece').first();
      await scene.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await normal.waitForFunction(selector=>{const el=document.querySelector(selector);return el&&el.hasAttribute('data-art-arrived')&&!el.classList.contains('jj-offscreen')&&el.getBoundingClientRect().top<innerHeight&&el.getBoundingClientRect().bottom>0},sceneSelector);
      const motionName=await art.evaluate(e=>getComputedStyle(e).animationName);check(motionName.startsWith('jsn-'),'wrong editorial animation: '+motionName);
      await normal.locator('[data-jj-motion]').click();
      check(await art.evaluate(el=>getComputedStyle(el).animationName==='none'),'editorial scene pause failed');
      check(await normal.locator('.jj-head-line>span').first().evaluate(e=>getComputedStyle(e).animationName==='none'),'pause failed');
      await normal.close();
      const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
      await navigate(staticPage,url);
      check(await staticPage.locator('[data-jj-card]:visible').count()>=slugs.length,'no JS content');
      check(await staticPage.locator('#jj-heading').isVisible()&&await staticPage.locator('.jj-feature-link').isVisible(),'static opening');
      check(await staticPage.locator('[data-jj-controls]').isHidden(),'inert filters without JS');
      await staticPage.close();
      console.log('PASS 6 motion control and progressive enhancement',engine,lang);
    }
  } finally {await browser.close()}
}
