import assert from 'node:assert/strict';
import {chromium, firefox, webkit} from 'playwright';
import {navigate} from './live-navigation.mjs';

const base = (process.env.SITE_URL || 'http://127.0.0.1:4173').replace(/\/$/,'');
const engines = {chromium, firefox, webkit};
const names = process.env.BROWSER_ENGINE ? [process.env.BROWSER_ENGINE] : Object.keys(engines);
for (const name of names) {
  const browser = await engines[name].launch(name === 'chromium' && process.env.CHROMIUM_BIN ? {
    executablePath: process.env.CHROMIUM_BIN,
    args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
  } : {});
  try {
    for (const [locale,width] of [['fa',1440], ['fa',390], ['en',1024], ['en',320], ['ar',768], ['ar',320]]) {
      const page = await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
      assert((await navigate(page,base+'/'+locale+'/blog/')).ok());
      await page.evaluate(() => document.fonts.ready);
      const measured = await page.evaluate(() => {
        const q = selector => document.querySelector(selector);
        const box = selector => q(selector).getBoundingClientRect();
        const title = [...document.querySelectorAll('.jj-head-line')].map(e=>e.getBoundingClientRect());
        const h = box('#jj-heading');
        const heading = box('#jj-archive-heading'), archiveHead = box('.jj-archive-head');
        const date = box('.jj-feature-meta time'), dateBand = box('.jj-feature-meta');
        const arrow = box('.jj-feature-arrow'), duration = box('.jj-read small');
        const appArt = box('[data-jj-card] [data-cover-id=most-used-apps-2026]');
        const lockArt = box('[data-jj-lock-listing]');
        const phone = box('.jj-lock-phone');
        return {
          archiveCentered:Math.abs((heading.left+heading.right)-(archiveHead.left+archiveHead.right))<4,
          inline:Math.abs(title[0].y-title[1].y)<4 && title.every(t=>t.left>=h.left-1&&t.right<=h.right+1),
          dateReady:document.documentElement.dir==='rtl' ? Math.abs(date.left-dateBand.left)<2 : Math.abs(date.right-dateBand.right)<2,
          minuteReady:Math.abs(arrow.x-duration.x)<duration.width+arrow.width+18 && arrow.top<duration.top && duration.bottom<arrow.bottom,
          fittedApp:Math.abs(appArt.width/appArt.height-1.5)<.03,
          fittedLock:phone.top>lockArt.top && phone.bottom<lockArt.bottom && phone.left>lockArt.left && phone.right<lockArt.right,
          overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
        };
      });
      assert(measured.archiveCentered && measured.inline && measured.dateReady && measured.minuteReady && measured.fittedApp && measured.fittedLock && measured.overflow<=2, locale+' '+width+' '+JSON.stringify(measured));
      const studio = page.locator('[data-jj-studio-pick]');
      assert.equal(await studio.getAttribute('href'),await page.locator('.jj-feature-link').getAttribute('href'));
      assert((await page.request.get(new URL(await studio.getAttribute('href'),base).href)).ok());
      const topic = page.locator('[data-jj-topic]');
      const category = await topic.getAttribute('data-jj-topic');
      await topic.click();
      assert.equal(await page.locator('[data-jj-category="'+category+'"]').getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('[data-jj-card]:visible').count(),await page.locator('[data-jj-card][data-category="'+category+'"]').count());
      assert.equal(new URL(page.url()).hash,'#jj-archive');
      assert(await page.locator('[data-jj-motion]').isHidden(), 'respect the system motion preference without an inactive toggle');
      assert.equal(await page.locator('.jj-lock-shackle').evaluate(e=>getComputedStyle(e).animationName),'none');
      await page.close();
    }

    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference',hasTouch:true});
    await navigate(page,base+'/fa/blog/');
    const sceneSelector = '[data-jj-card] [data-cover-id=most-used-apps-2026]';
    const scene = page.locator(sceneSelector), card = page.locator('[data-jj-card]').first();
    await scene.scrollIntoViewIfNeeded();
    await card.locator('xpath=self::*[contains(@class,"jj-arrive")]').waitFor();
    await page.locator('[data-jj-category=all].jj-arrive').waitFor();
    await scene.scrollIntoViewIfNeeded();
    await page.waitForFunction(sel => {
      const cover = document.querySelector(sel);
      return Number(cover?.dataset.jjReplay)>0 && [...cover.querySelector('.jsn-app-install').getAnimations()].some(a=>a.currentTime<1200);
    },sceneSelector,{timeout:10000});
    const oldLoop = await scene.getAttribute('data-jj-replay');
    await page.evaluate(()=>window.scrollTo(0,0));
    await scene.locator('xpath=self::*[contains(@class,"jj-offscreen")]').waitFor();
    await page.locator('[data-jj-motion]').click();
    assert.equal(await page.locator('[data-jj-motion]').getAttribute('aria-pressed'),'true');
    assert.equal(await scene.locator('.jsn-app-install').evaluate(e=>getComputedStyle(e).animationName),'none');
    assert.equal(await scene.getAttribute('data-jj-replay'),oldLoop);
    await page.locator('[data-jj-motion]').click();
    await scene.scrollIntoViewIfNeeded();
    await page.waitForFunction(sel=>getComputedStyle(document.querySelector(sel+' .jsn-app-install')).animationName.startsWith('jsn-'),sceneSelector);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-jj-motion]').waitFor({state:'hidden'});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('[data-jj-motion]').waitFor({state:'visible'});
    await page.close();
    console.log('PASS listing layout, topic navigation, reveals, visible cover replay and pause:',name);
  } finally { await browser.close(); }
}
