---
title: "How to measure the performance cost of website animation"
description: "Separate a slow connection from a slow render or a stuttering animation. Test one change at a time and keep the website motion that earns its place."
date: 2026-12-11
author: "Jigsaw Studio"
category: research
---

You open a website on your phone. The screen stays blank, then the headline rushes in and the scroll stutters. It’s tempting to blame the animation for all three symptoms. But a slow first response, a headline that shows up late, and a choppy scroll are different problems. Fixing the wrong one can leave visitors waiting and make the page less interesting for no gain.

Our rule: **motion can explain what changes, but it should not get between the reader and what they came to do.** A clear menu, readable heading and usable next step matter more than an entrance. Here’s how to work out where the wait comes from and decide which movement to keep.

## Find the delay before editing the design

| What you notice | What to check | What to try first |
| --- | --- | --- |
| The browser waits before it receives anything | Time to first byte (TTFB) in the navigation request; look at connection and redirect timing too | Compare the same device on another network, then inspect the connection and response path |
| The response arrives, but the main content takes a while to appear | The LCP element and its request, download and render timing | Try making the main image discoverable sooner, or make the heading visible without waiting for a script |
| The page is visible, but taps or motion feel heavy | Record an affected tap and scroll in a performance trace; check JavaScript, layout and paint | Disable just the suspect effect and compare the same action |

TTFB tells you when the first byte arrived, not why it was late. Network conditions, redirects and the server can all be involved. Likewise, a fast first response doesn’t rule out a late image or a heading that starts out hidden. [Google’s guide to LCP](https://web.dev/articles/optimize-lcp) separates response time, resource load delay, download time and render delay. [Chrome’s Network panel documentation](https://developer.chrome.com/docs/devtools/network/reference/) shows where to inspect request timing.

<figure class="ja-editorial-figure">
  <img src="../../../media/website-motion-performance-diagnosis.svg" alt="Three panels show a connection delivering the first response, a browser drawing its main content, and a finger tapping a visible button." width="640" height="360" loading="lazy" decoding="async" />
  <figcaption>Read the page load in three stages: response, display and interaction. The panels represent questions to investigate, not measured durations.</figcaption>
</figure>

## Measure the part users actually feel

Google’s [Core Web Vitals](https://web.dev/articles/vitals) describe three distinct experiences: **LCP** (main visible content appears within 2.5 seconds), **INP** (the page responds to interactions within 200 milliseconds) and **CLS** (unexpected layout shift stays at 0.1 or less). These are the “good” thresholds at the 75th percentile of real visits, assessed separately for mobile and desktop. LCP measures the largest qualifying element in view, not the moment every feature is ready; INP is not a scroll smoothness score. A performance trace and a real-device check are still useful even when those numbers look green.

In [PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about), a Lighthouse run is a controlled snapshot. When available, field data describe eligible Chrome visits collected over the trailing 28 days; they can lag a release and may represent the whole site rather than your exact URL. No field data is not a pass and isn’t evidence of a fault. A no-interaction Lighthouse load cannot establish good INP. Use a recorded interaction to diagnose a known slow tap and field data, where available, to judge how widespread slow interactions are.

## Compare performance before and after the animation change

Pick a real task on one page. For a studio site, try opening a project and reaching its contact button. Make a comparison build that differs in **one** respect: for example, render the opening heading immediately instead of revealing it behind a full-screen wipe. Don’t replace the font or compress the photos in this same comparison. You want to know what moved the result.

1. Run both builds on a modest Android phone with Chrome and an older supported iPhone with Safari. Simulated mobile is useful for repeatability, but it cannot reproduce every browser and device combination. Keep viewport, URL, network conditions and the test task the same within each pair.
2. Alternate the build order to limit drift. Run at least three first-load checks per variant and keep return visits separate, with the cache warm for those. Record device, OS, browser, connection and build. Keep the range and bad runs rather than only the fastest number.
3. Mark when the first response arrived, when the main content appeared and when the task was possible. Record a trace on an affected device if the menu or scroll still stutters. Repeat an anomaly on the same handset over Wi-Fi if it first showed up on mobile data.
4. Sign off on both function and feel: the menu, links and buttons work with touch and keyboard; content remains visible with reduced motion; there is no stuck overlay. If results vary enough to obscure a difference, keep testing rather than declaring a winner.

In a **hypothetical** project page, both variants receive the response at about the same point, but the text appears earlier without the wipe. That makes the wipe a sensible place to start. If both builds are late before the first byte instead, removing the wipe didn’t answer the connection question. If the heading already appears quickly but the menu stalls while a canvas is spinning, compare with only the canvas paused and inspect the interaction.

## Keep only motion that helps people use the page

Use a lightweight CSS transition for a small reveal, a menu state or a visible cue that two things belong together. [Google’s animation guide](https://web.dev/articles/animations-guide) recommends starting with properties such as transform and opacity rather than animating layout or paint on every frame; measure them rather than assuming they are free. Reserve 3D for an interaction where a visitor needs to inspect an object or understand depth. In that case, show a useful still first, load the scene after the essential content, and make the next action work when the scene cannot load.

Take [reduced motion](https://web.dev/learn/accessibility/motion) as a design state, not an afterthought. Start with visible content and add nonessential motion for visitors who have not requested less of it. Replace a sweeping transition with an instant state change, or a quiet fade where appropriate; keep focus and reading order intact. If an effect repeats, make it stoppable and don’t keep it running out of view. The point isn’t to make a site still. It’s to let people follow a story at their own pace. For motion that helps orient a visitor, see [how to give the first seconds a clear job](../first-seconds/).
