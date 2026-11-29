import {chromium,firefox,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
const base=(process.env.SITE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const engines=Object.entries({chromium,firefox,webkit}).filter(([n])=>!process.env.BROWSER_ENGINE||process.env.BROWSER_ENGINE===n);
const check=(v,m)=>{if(!v)throw Error(m)};
await mkdir('journal-screenshots',{recursive:true});
for(const [engine,launch] of engines){const browser=await launch.launch();try{
 for(const lang of ['fa','en','ar']){
  const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  p.on('pageerror',e=>console.error('Browser page error:',p.url(),e.message));
  p.on('requestfailed',r=>console.error('Browser request failed:',r.url(),r.failure()?.errorText));
  await p.goto(base+'/'+lang+'/blog/');
  const links=await p.locator('[data-jj-card]>a').evaluateAll(es=>es.map(e=>e.href));
  check(links.length>=10,'missing articles');
  for(const width of [320,768,1440]){
   await p.setViewportSize({width,height:width===320?568:900});
   for(const link of links){const response=await p.goto(link+'?article-qa='+width,{waitUntil:'domcontentloaded'});check(response.ok(),'article '+response.status()+' '+link);
    const root=p.locator('[data-article]');await p.locator('[data-article-motion]').waitFor({state:'visible'});
    check(await root.locator('h1').count()===1,'article h1');
    check(await root.locator('.ja-cover .jj-art').getAttribute('data-cover-id')===new URL(link).pathname.split('/').filter(Boolean).at(-1),'cover mismatch');
    check(await root.locator('.ja-related-card').count()===3,'related articles');
    check(await root.locator('[data-article-motion]').getAttribute('aria-pressed')==='true','motion preference');
    await p.evaluate(()=>document.fonts.ready);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'horizontal overflow '+link+' '+width);
    const toc=await root.locator('[data-article-anchor]').evaluateAll(es=>es.every(e=>document.getElementById(decodeURIComponent(e.hash.slice(1)))));check(toc,'broken table of contents');
    const headings=root.locator('[data-article-anchor]');if(await headings.count()){await headings.last().click();await p.waitForFunction(()=>Boolean(location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))));check(await p.evaluate(()=>Boolean(document.getElementById(decodeURIComponent(location.hash.slice(1))))),'TOC click')}
    if(link.includes('instagram-engagement-quality')){const f=root.locator('[data-engagement-input]');await f.nth(4).fill('0');check(await root.locator('[data-engagement-result]').innerText()==='—','zero denominator');await f.nth(4).fill(lang==='fa'?'۱۰۰۰':lang==='ar'?'١٠٠٠':'1000');const expected=lang==='fa'?'۱۲٪':lang==='ar'?'١٢٪':'12%';check(await root.locator('[data-engagement-result]').innerText()===expected,'calculator localization');if(width!==320)await p.screenshot({path:'journal-screenshots/article-'+engine+'-'+lang+'-'+width+'.png',fullPage:true,animations:'disabled'})}
    console.log('PASS article',engine,lang,width,link);
   }
  }await p.close();
 }
}finally{await browser.close()}}
