---
title: "When should you style a dropdown instead of replacing it?"
description: "Recent WebKit notes and MDN guidance explain how to style booking or branch selectors without sacrificing the older-browser experience."
date: 2026-12-14
publishedAt: 2026-12-14T09:55:00Z
author: "Jigsaw Studio"
category: research
---

**Daily editorial roundup | December 14, 2026**

A customer taps “Choose a branch.” On a newer phone the list opens in your brand colors; on an older one the operating system shows its own picker. If the same branch goes through in both cases, the visual difference is fine. A real failure is a polished menu that submits the first branch anyway, or one a keyboard user cannot operate.

## What the sources said

- [WebKit, December 10](https://webkit.org/blog/18658/release-notes-for-safari-technology-preview-258/): Safari Technology Preview 258 fixed a regression in the time it took to add large numbers of options to a select. A preview fix is not a rollout to every Safari user, and the note does not say all dropdowns were slow.
- [WebKit, October 26](https://webkit.org/blog/18515/webkit-features-for-safari-27-2/): Safari 27.2 refined the display of selected text and the positioning of the customizable picker. That describes Safari’s implementation, not cross-browser coverage.
- [MDN’s implementation guide](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Customizable_select): a customizable select builds on the HTML control. Browsers without the enhancement can still present the text options in their ordinary picker. The guide explains the mechanism, not what your own visitors can use.

## Our conclusion: keep the choice native; enhance the appearance

Start a booking form with a labeled select and stable values for each branch. Add brand styling where browsers support it. Don’t bury crucial details such as an unavailable location in a colored dot or icon; the plain-text option must still make sense. A huge list may be a navigation problem, not a styling problem. Choosing a city before a branch can help, but make sure a change of city clears any now-invalid branch rather than submitting its old ID.

<figure class="ja-editorial-figure"><img src="../../../media/journal-roundup-2026-12-14-diagram.svg" alt="Two visually different branch selectors submit the same branch ID." width="640" height="270" loading="lazy" decoding="async" /><figcaption>The dropdown can look different. The choice and the submitted value should not.</figcaption></figure>

## Make one booking choice your release test

In a preview, select the second branch and check the actual value submitted. Do it once with the custom design and once without it, then repeat on an older supported phone and using a keyboard. At narrow widths and enlarged text, check whether you can tell the longest names apart. Try submitting without a selection: the message should say what is missing and the user should be able to return to the field. Turning off styles or scripts can isolate dependencies; it does not simulate a real older browser.

**Release decision:** keep the branded picker only if both versions preserve the choice and the interaction works by touch and keyboard. Otherwise ship the native picker for now.
