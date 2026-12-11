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
        const total = box('[data-jj-count]'), search = box('.jj-search'), filter = box('.jj-filter');
        const rtl = document.documentElement.dir === 'rtl';
        const wide = q('[data-jj-card]');
        const wideCopy = box('[data-jj-card] .jj-card-copy');
        const allCards = Array.from(document.querySelectorAll('[data-jj-card]'));
        const rows = new Map();
        for (const card of allCards) {
          const key = Math.round(card.getBoundingClientRect().top);
          const arrow = card.querySelector('.jj-card-foot .jj-arrow').getBoundingClientRect();
          const divider = card.querySelector('.jj-card-foot').getBoundingClientRect();
          const group = rows.get(key) || [];
          group.push({arrow:arrow.top, divider:divider.top, bottom:card.getBoundingClientRect().bottom});
          rows.set(key,group);
        }
        const foot = wide.querySelector('.jj-card-foot');
        const dateBox = foot.querySelector('time').getBoundingClientRect();
        const minuteBox = foot.querySelector('.jj-read-time').getBoundingClientRect();
        const arrowBox = foot.querySelector('.jj-arrow').getBoundingClientRect();
        const footBox = foot.getBoundingClientRect();
        const number = wide.querySelector('.jj-card-number').getBoundingClientRect();
        const metaBox = wide.querySelector('.jj-card-meta').getBoundingClientRect();
        const date = box('.jj-feature-meta time'), dateBand = box('.jj-feature-meta');
        const arrow = box('.jj-feature-arrow'), duration = box('.jj-read small');
        const leadArt = box('[data-jj-card] .jj-art');
        const lockArt = box('[data-jj-lock-listing]');
        const phone = box('.jj-lock-phone');
        return {
          archiveAligned: Math.abs(heading.bottom-total.bottom)<15 &&
            (rtl ? Math.abs(heading.right-archiveHead.right)<2 && Math.abs(total.left-archiveHead.left)<2 :
              Math.abs(heading.left-archiveHead.left)<2 && Math.abs(total.right-archiveHead.right)<2),
          toolsAligned: innerWidth<=700 ? search.bottom <= filter.top+1 :
            (rtl ? search.right <= filter.left+1 : filter.right<=search.left+1),
          coverAboveCopy: leadArt.bottom<=wideCopy.top+2 && Math.abs(leadArt.width-wideCopy.width)<3,
          rowsAligned: [...rows.values()].every(row=>row.every(v=>Object.keys(v).every(key=>Math.abs(v[key]-row[0][key])<2))),
          footAligned: rtl ? Math.abs(dateBox.right-footBox.right)<2 && Math.abs(arrowBox.left-footBox.left)<2 && Math.abs(number.left-metaBox.left)<2:
            Math.abs(dateBox.left-footBox.left)<2 && Math.abs(arrowBox.right-footBox.right)<2 && Math.abs(number.right-metaBox.right)<2,
          minuteNearArrow: (rtl ? minuteBox.left-arrowBox.right : arrowBox.left-minuteBox.right) < 14,
          inline:Math.abs(title[0].y-title[1].y)<4 && title.every(t=>t.left>=h.left-1&&t.right<=h.right+1),
          dateReady:document.documentElement.dir==='rtl' ? Math.abs(date.left-dateBand.left)<2 : Math.abs(date.right-dateBand.right)<2,
          minuteReady:Math.abs(arrow.x-duration.x)<duration.width+arrow.width+18 && arrow.top<duration.top && duration.bottom<arrow.bottom,
          fittedLead:Math.abs(leadArt.width/leadArt.height-(innerWidth>620?1.88:1.5))<.04,
          fittedLock:phone.top>lockArt.top && phone.bottom<lockArt.bottom && phone.left>lockArt.left && phone.right<lockArt.right,
          overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
        };
      });
      assert(measured.archiveAligned && measured.toolsAligned && measured.coverAboveCopy && measured.rowsAligned && measured.footAligned && measured.minuteNearArrow && measured.inline && measured.dateReady && measured.minuteReady && measured.fittedLead && measured.fittedLock && measured.overflow<=2, locale+' '+width+' '+JSON.stringify(measured));
      assert.equal(await page.locator('.jj-feature-link .jj-feature-pick').count(),1);
      const breaks = await page.locator('[data-jj-card] h3 .jj-title-break').count();
      assert.equal(breaks,locale==='fa'?2:0);
      if(locale==='fa') for(const [slug,mark] of [['most-used-apps-2026','؛'],['social-platforms-for-business','؟']]){
        const title=page.locator('.jj-card a[href$="/'+slug+'/"] h3 .jj-title-break');
        assert(await title.evaluate((node,punctuation)=>node.previousSibling?.textContent.endsWith(punctuation),mark));
      }
      assert.equal(await page.locator('.jj-editorial-links,.jj-edition').count(),0);
      const topic = page.locator('[data-jj-category="social"]');
      const category = await topic.getAttribute('data-jj-category');
      await topic.click();
      assert.equal(await topic.getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('[data-jj-card]:visible').count(),await page.locator('[data-jj-card][data-category="'+category+'"]').count());
      assert(await page.locator('[data-jj-motion]').isHidden(), 'respect the system motion preference without an inactive toggle');
      assert.equal(await page.locator('.jj-lock-shackle').evaluate(e=>getComputedStyle(e).animationName),'none');
      await page.close();
    }

    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference',hasTouch:true});
    await navigate(page,base+'/fa/blog/');
    const button = page.locator('[data-jj-motion]');
    assert.equal(await page.locator('.jj-feature > [data-jj-motion]').count(),1);
    assert.equal(await page.locator('.jj-feature-link [data-jj-motion]').count(),0);
    assert.match(await button.innerText(), /توقف انیمیشن/);
    const art = await page.locator('.jj-feature-stage').boundingBox(), control = await button.boundingBox();
    assert(control && art && control.height >= 44 && control.x>=art.x && control.x+control.width<=art.x+art.width && control.y>=art.y && control.y+control.height<=art.y+art.height);
    const sceneSelector = '[data-jj-card] [data-cover-id=most-used-apps-2026]';
    const scene = page.locator(sceneSelector), card = page.locator('[data-jj-card]').filter({has:page.locator('[data-cover-id=most-used-apps-2026]')});
    await page.locator('[data-jj-category=all]').scrollIntoViewIfNeeded();
    await page.locator('[data-jj-category=all].jj-arrive').waitFor();
    await scene.scrollIntoViewIfNeeded();
    await card.locator('xpath=self::*[contains(@class,"jj-arrive")]').waitFor();
    await page.waitForFunction(sel => {
      const cover = document.querySelector(sel);
      return Number(cover?.dataset.jjReplay)>0 && [...cover.querySelector('.jsn-app-install').getAnimations()].some(a=>a.currentTime<1200);
    },sceneSelector,{timeout:10000});
    const firstReplay = Number(await scene.getAttribute('data-jj-replay'));
    const repeatGap = await scene.evaluate((cover, first) => new Promise((resolve,reject) => {
      const start = performance.now();
      const timeout = setTimeout(()=>{listener.disconnect();reject(new Error('cover did not replay'))},4800);
      const listener = new MutationObserver(() => {
        if(Number(cover.dataset.jjReplay)>first){
          clearTimeout(timeout); listener.disconnect(); resolve(performance.now()-start);
        }
      });
      listener.observe(cover,{attributes:true,attributeFilter:['data-jj-replay']});
    }), firstReplay);
    assert(repeatGap >= 2000 && repeatGap <= 4200, 'cover holds briefly after the full reveal; got '+repeatGap);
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
    console.log('PASS listing layout, category filtering, staggered reveals, cover replay and pause:',name);
  } finally { await browser.close(); }
}
