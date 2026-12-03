import {chromium,firefox,webkit} from 'playwright';
import {navigate} from './live-navigation.mjs';
import {mkdir} from 'node:fs/promises';
const base=(process.env.SITE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const revision=process.env.EXPECTED_RELEASE;
const engines=Object.entries({chromium,firefox,webkit}).filter(([n])=>!process.env.BROWSER_ENGINE||process.env.BROWSER_ENGINE===n);
const check=(condition,message)=>{if(!condition)throw Error(message);};
await mkdir('journal-screenshots',{recursive:true});
for(const [engine,browserType] of engines){
  const browser=await browserType.launch(engine==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
  try{
    for(const [lang,width,reducedMotion] of [['fa',390,'no-preference'],['en',1440,'no-preference'],['ar',390,'reduce']]){
      const context=await browser.newContext({viewport:{width,height:900},reducedMotion,hasTouch:width<500,isMobile:width<500&&engine!=='firefox'});
      for(const path of ['blog/','blog/instagram-account-suspensions-2026/']){
        const page=await context.newPage(),errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        const res=await navigate(page,`${base}/${lang}/${path}${revision?`?rev=${revision}`:''}`);
        check(res?.ok(),'public article response');
        if(revision)check(await page.locator('meta[name="jigsaw-release"]').getAttribute('content')===revision,'wrong artwork release');
        const cover=page.locator('[data-living-cover]');
        const onIndex=path==='blog/';
        const frames=onIndex?page.locator('[data-jj-card] [data-journal-art]'):page.locator('[data-recovery-art]');
        const art=frames.first();
        check(await frames.count()>=(onIndex?10:1),'editorial art missing');
        check(await cover.count()===1,'one hero renderer only');
        await art.scrollIntoViewIfNeeded();
        if(reducedMotion==='reduce'){
          check(await art.getAttribute('data-art-arrived')===null,'reduced motion animated');
          check(await cover.locator('canvas').count()===0,'reduced motion allocated a canvas');
        }else{
          await art.locator('xpath=self::*[@data-art-arrived]').waitFor();
          if(onIndex){
            check(await frames.locator('canvas').count()===0,'archive card allocated a canvas');
            if(width>500){
              const finePointer=await page.evaluate(()=>matchMedia('(hover: hover) and (pointer: fine)').matches);
              await art.hover({position:{x:12,y:12}});
              if(finePointer){
                await art.locator('xpath=self::*[@data-art-tracking]').waitFor();
                check(await art.evaluate(e=>parseFloat(e.style.getPropertyValue('--art-pointer-x'))<0),'image did not respond to fine pointer');
              }else{
                check(await art.getAttribute('data-art-tracking')===null,'pointer-only effect activated without a fine pointer');
              }
            }
          }else{
            check(await art.locator('.ja-recovery-beat').count()===3,'diagram stages');
            if(engine==='chromium')await art.screenshot({path:`journal-screenshots/recovery-${lang}-${width}.png`,animations:'disabled'});
          }
        }
        check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'artwork caused horizontal overflow');
        check(!errors.length,'artwork JavaScript: '+errors.join('; '));
        await page.close();
      }
      await context.close();
    }
  }finally{await browser.close();}
  console.log('PASS editorial artwork and focus across mobile, desktop and reduced motion',engine);
}
