import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:4173';
await mkdir('masthead-preview',{recursive:true});
const browser=await chromium.launch();
try {
 for(const lang of ['fa','en','ar']){
  for(const [width,height] of [[390,844],[768,1024],[1440,1000]]){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1});
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/'+lang+'/blog/',{waitUntil:'networkidle'});
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('.jj-feature-stage img').evaluate(e=>e.decode());
   await page.screenshot({path:'masthead-preview/'+lang+'-'+width+'.png',animations:'disabled'});
   await page.locator('[data-jj-opening]').screenshot({path:'masthead-preview/'+lang+'-'+width+'-opening.png',animations:'disabled'});
   if(errors.length)throw Error(errors.join('; '));
   await context.close();
  }
 }
 // A genuine browser recording, including the initial reveal, scroll and hover.
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference',recordVideo:{dir:'masthead-preview',size:{width:1440,height:900}}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const video=page.video();
 await page.goto(base+'/fa/blog/',{waitUntil:'domcontentloaded'});
 await page.locator('[data-jj-motion]').waitFor({state:'visible'});
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(1600);
 await page.locator('.jj-feature-link').hover({position:{x:160,y:160}});
 await page.waitForTimeout(1000);
 await page.evaluate(()=>window.scrollTo({top:280,behavior:'smooth'}));
 await page.waitForTimeout(1100);
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
 await page.waitForTimeout(800);
 await page.locator('.jj-jump').click();
 await page.waitForTimeout(1300);
 if(errors.length)throw Error(errors.join('; '));
 await context.close();
 await video.saveAs('masthead-preview/jigsaw-v4-motion.webm');
}finally{await browser.close()}
