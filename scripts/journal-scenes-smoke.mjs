import assert from 'node:assert/strict';
import {chromium, firefox, webkit} from 'playwright';
import {navigate} from './live-navigation.mjs';

const base = (process.env.SITE_URL || 'http://127.0.0.1:4173').replace(/\/$/,'');
const scenes = {
 'gpt-ada-voyager-access': [".jsn-recov1-1", ".jsn-recov1-2", ".jsn-recov1-3", ".jsn-recov1-4"],
 'claude-subscription-cancellation-debate': [".jsn-recov2-1", ".jsn-recov2-2", ".jsn-recov2-3", ".jsn-recov2-4"],
 'journal-roundup-2026-12-22': [".jsn-recov3-1", ".jsn-recov3-2", ".jsn-recov3-3", ".jsn-recov3-4"],
 'chatgpt-shopping-product-visibility': [".jsn-recov4-1", ".jsn-recov4-2", ".jsn-recov4-3", ".jsn-recov4-4"],
 'google-business-discovery-to-visits': [".jsn-recov5-1", ".jsn-recov5-2", ".jsn-recov5-3", ".jsn-recov5-4"],
 'meta-muse-network-team-collaboration': [".jsn-recov6-1", ".jsn-recov6-2", ".jsn-recov6-3", ".jsn-recov6-4"],
 'journal-roundup-2026-12-23': [".jsn-recov7-1", ".jsn-recov7-2", ".jsn-recov7-3", ".jsn-recov7-4"],
 "jabama-local-hosts-campaign": [".jsn-host-sun",".jsn-host-person",".jsn-host-route",".jsn-host-invite"],
 "anthropic-ai-self-improvement-pause": [".jsn-pause-model",".jsn-pause-safe",".jsn-pause-route",".jsn-pause-gate"],
 'mcdonalds-uae-milk-teaser': ['.jsn-milk-glass','.jsn-milk-question','.jsn-milk-trace','.jsn-milk-reveal'],
 'verify-ai-medical-claims': ['.jsn-med-paper','.jsn-med-lens','.jsn-med-trace','.jsn-med-verdict'],
 'journal-roundup-2026-12-25': ['.jsn-mid25-screen','.jsn-mid25-viewers','.jsn-mid25-route','.jsn-mid25-chart'],
 'journal-roundup-2026-12-27': ['.jsn-mid27-sheet','.jsn-mid27-path','.jsn-mid27-bar','.jsn-mid27-approval'],
 'journal-roundup-2026-12-28': ['.jsn-mid28-page','.jsn-mid28-scroll','.jsn-mid28-trace','.jsn-mid28-outfit'],
 'journal-roundup-2026-12-29': ['.jsn-mid29-photo','.jsn-mid29-switch','.jsn-mid29-line','.jsn-mid29-shield'],
 'journal-roundup-2026-12-31': ['.jsn-mid31-screen','.jsn-mid31-walker','.jsn-mid31-sight','.jsn-mid31-path'],
 'journal-roundup-2027-01-02': ['.jsn-mid02-signal','.jsn-mid02-block','.jsn-mid02-dash','.jsn-mid02-book'],
 'journal-roundup-2027-01-01': ['.jsn-mid01-question','.jsn-mid01-wrong','.jsn-mid01-right','.jsn-mid01-check'],
 'journal-roundup-2026-12-30': ['.jsn-mid30-phone','.jsn-mid30-route','.jsn-mid30-ad','.jsn-mid30-stamp'],
 'journal-roundup-2026-12-24': ['.jsn-mid24-choices','.jsn-mid24-trace','.jsn-mid24-outfit','.jsn-mid24-check'],
 'chat-work-shared-usage': ['.jsn-cw24-trace','.jsn-cw24-code','.jsn-cw24-level','.jsn-cw24-needle'],
 'ai-editable-animated-worlds': ['.jsn-world-light','.jsn-world-camera','.jsn-world-render','.jsn-world-check'],

 'instagram-old-dm-try-again-later': ['.jsn-d21-inbox','.jsn-d21-warning'],
 'astra-high-or-max-bug-fix': ['.jsn-a21-replay','.jsn-a21-check'],
 'journal-roundup-2026-12-20': ['.jsn-mid20-route','.jsn-mid20-receipt'],
  'journal-roundup-2026-12-21':['.jsn-mid21-hand','.jsn-mid21-signal','.jsn-mid21-check'],
 'persian-video-arabic-subtitles-or-dub': ['.jsn-d20-caption','.jsn-d20-voice'],
 'measure-customers-from-dm-ads': ['.jsn-d20-bubbles','.jsn-d20-outcome'],
 'journal-roundup-2026-12-19': ['.jsn-live19-post','.jsn-live19-check'],
 'boost-trending-audio-reel': ['.jsn-audio-align','.jsn-audio-ready'],
 'prepare-content-tools-for-chatgpt': ['.jsn-mkt19-file','.jsn-mkt19-check'],
 'journal-roundup-2026-12-18': ['.jsn-yalda-cutoff-hand', '.jsn-yalda-pickup-box'],
 'journal-roundup-2026-12-17': ['.jsn-route-trace','.jsn-route-check'],
 'animate-product-photo-without-changes': ['.jsn-photo-frame','.jsn-photo-verdict'],
 'find-video-ideas-from-search-intent': ['.jsn-intent-signal','.jsn-intent-frame'],
 'test-chatgpt-business-agent-before-launch': ['.jsn-sales-sheet','.jsn-sales-stamp'],
 'journal-roundup-2026-12-16': ['.jsn-quote-reply'],
 'measure-b2b-connected-tv': ['.jsn-ctv-appointment'],
 'yalda-content-plan': ['.jsn-yalda-card'],
 'turn-comments-into-video-series': ['.jsn-comment-beat', '.jsn-cover-trace', '.jsn-cover-confirm', '.jsn-jigsaw-signature'],
 'find-template-seo-errors': ['.jsn-template-lens', '.jsn-cover-trace'],
 'when-multiple-ai-agents-help': ['.jsn-maa-proof'],
 'test-persian-video-ai': ['.jsn-pvt-lens'],
 'journal-roundup-2026-12-13': ['.jsn-stock-tag'],
 'journal-roundup-2026-12-14': ['.jsn-branch-menu'],
 'journal-roundup-2026-12-15': ['.jsn-rum-grid', '.jsn-rum-banner'],
 'meta-ai-labels-posts-profiles': ['.jsn-ai-tag'],
 'astro-portable-builds': ['.jsn-portable-crate'],
 'instagram-account-suspensions-11-checks': ['.jsn-susp-device', '.jsn-susp-wire', '.jsn-susp-node-3'],
 'instagram-giveaway-fact-check': ['.jsn-giveaway-lens'],
 'journal-roundup-2026-12-12': ['.jsn-roundup-fold'],
 'instagram-search-console': ['.jsn-search-highlight'],
 'youtube-insights-trend-filter': ['.jsn-trend-lens'],
 'enquiry-form-delivery': ['.jsn-form-slip'],
 'website-motion-performance': ['.jsn-motion-needle', '.jsn-cover-pass', '.jsn-cover-trace'],
 'demand-gen-incremental-sales': ['.jsn-lift-bag', '.jsn-cover-pass'],
 'most-used-apps-2026': ['.jsn-app-install','.jsn-app-use','.jsn-app-indicator'],
 'social-platforms-for-business': ['.jsn-social-flip','.jsn-social-pulse','.jsn-social-active-route'],
 'google-ai-search-console': ['.jsn-ai-measure-beam','.jsn-ai-measure-token'],
 'instagram-admin-handover': ['.jsn-handover-first','.jsn-handover-signal','.jsn-handover-backup'],
 'ai-with-a-brief': ['.jsn-brief-piece', '.jsn-brief-color', '.jsn-brief-lines path', '.jsn-output-3'],
 'atl-btl-ttl-campaign': ['.jsn-wave', '.jsn-target-needle'],
 'brand-beyond-logo': ['.jsn-brand-mark', '.jsn-brand-box'],
 'brand-positioning-social': ['.jsn-position-scan', '.jsn-position-check'],
 'campaign-one-goal': ['.jsn-arrow-strike', '.jsn-impact-ring'],
 'connected-customer-journey': ['.jsn-customer-token', '.jsn-stop-3'],
 'first-seconds': ['.jsn-clock-hand', '.jsn-playhead'],
 'instagram-engagement-quality': ['.jsn-main-heart', '.jsn-extra-heart', '.jsn-chart'],
 'owned-media-and-messaging': ['.jsn-paper-plane', '.jsn-message-receipt'],
};
for(const [name, engine] of Object.entries({chromium, firefox, webkit})){
 if(process.env.BROWSER_ENGINE && name!==process.env.BROWSER_ENGINE) continue;
 const browser=await engine.launch(name==='chromium'?{
   ...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),
   args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
 }:{});
 try {
  for (const [locale,width] of [['fa',390],['en',1440],['ar',390]]) {
   const page = await browser.newPage({viewport:{width,height:844},reducedMotion:'no-preference',hasTouch:width<500});
   const errors=[];
   page.on('pageerror', e=>errors.push(e.message));
   assert((await navigate(page,`${base}/${locale}/blog/`)).ok());
   const living=page.locator('[data-living-cover]');
   await living.waitFor();
   assert.equal(await living.locator('.lc-shackle').count(),1,'vector fallback needs a separate hinged part');
   assert.equal(await page.locator('[data-jj-card] [data-editorial-scene]').count(),Object.keys(scenes).length,'registered archive motion scenes');
   for(const [slug, selectors] of Object.entries(scenes)) {
    const cover=page.locator(`[data-jj-card] [data-cover-id="${slug}"]`).first();
    await cover.scrollIntoViewIfNeeded();
    // Arrival and view-based playback are set by separate observers.
    // Wait for both before asserting that a visible cover actually plays.
    await cover.locator('xpath=self::*[@data-art-arrived]').waitFor();
    await cover.locator('xpath=self::*[not(contains(concat(" ", normalize-space(@class), " "), " jj-offscreen "))]').waitFor();
    assert.equal(await cover.locator('canvas').count(),0,'archive card must not allocate a canvas');
    for(const selector of selectors){
     const result=await cover.locator(selector).first().evaluate(n=>{
      const s=getComputedStyle(n);
      return [s.animationName,s.animationIterationCount,s.animationPlayState];
     });
     assert(result[0].startsWith('jsn-'),slug+' '+selector+' no scene animation: '+result.join(', '));
     assert.equal(result[1],'1',slug+' should not loop');
     assert.equal(result[2],'running',slug+' visible scene should play');
    }
   }
   const off=page.locator('[data-jj-card] .jsn-brief-piece').first();
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-jj-card] .jsn-brief-piece')).animationPlayState==='paused');
   assert.equal(await off.evaluate(e=>getComputedStyle(e).animationPlayState),'paused','offscreen editorial motion');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'horizontal overflow');
   assert.deepEqual(errors,[]);
   assert((await navigate(page,`${base}/${locale}/blog/instagram-account-suspensions-11-checks/`)).ok());
   const body = page.locator('[data-article-body]');
   assert.equal(await body.locator('h3').count(),11,'all eleven report checks remain readable');
   assert.equal(await body.locator('.ja-report-visual').count(),5,'report visual rhythm');
   const block = body.locator('.ja-report-block').nth(1);
   const ratio = await block.evaluate(e=>{
     const x=e.querySelector('.ja-report-visual').getBoundingClientRect();
     const y=e.querySelector('.ja-report-copy').getBoundingClientRect();
     return {x:x.x,y:y.x,top:x.top,copyTop:y.top};
   });
   if(width>=1000) { assert.notEqual(ratio.x,ratio.y); assert(Math.abs(ratio.top-ratio.copyTop)<5); }
   else { assert(ratio.top>ratio.copyTop); }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'report mobile overflow');
   assert.deepEqual(errors,[]);
   await page.close();
  }
  const motionOff=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await navigate(motionOff,`${base}/fa/blog/`);
  const lens=motionOff.locator('.jsn-giveaway-lens').first();
  await lens.scrollIntoViewIfNeeded();
  assert.equal(await lens.evaluate(e=>getComputedStyle(e).animationName),'none','giveaway lens respects reduced motion');
  const art=motionOff.locator('.jsn-brief-piece').first();
  await art.scrollIntoViewIfNeeded();
  assert.equal(await art.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await motionOff.locator('[data-living-cover] canvas').count(),0);
  await motionOff.close();
  console.log('PASS title-specific art, viewport pausing, and reduced motion',name);
 } finally { await browser.close() }
}

// The listing review verifies replayed movement without changing the article animation contract.
await import('./journal-listing-review.mjs');
