---
title: "Is Astra on High enough to fix a bug, or is Max worth it?"
description: "Compare two reasoning levels on the same form bug. Check the fix, regressions, and time to verification."
date: 2026-12-21
publishedAt: 2026-12-21T05:56:00Z
author: "Jigsaw Studio"
category: ai
---

A customer fills out half a booking form, refreshes the page and loses everything. Should your team reach for Max immediately, or start with High? Our rule: start on High when you can reproduce the bug in one sentence and describe what a fix must preserve. Try Max independently if the first patch fails those checks or review uncovers behavior spanning several parts of the app.

## What OpenAI documents

[The ChatGPT Learn model guide](https://learn.chatgpt.com/docs/models) describes the trade-off: higher effort can help on complex tasks but takes longer and uses more tokens. Record that cost separately from patch quality. Sources checked December 21, 2026.

[OpenAI’s guide to reasoning levels](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt) says Max gives supported models more time to reason. It doesn’t say every patch will improve. Available levels vary by model, plan and environment. If you cannot select both levels for the same model in Codex, don’t describe a comparison between different models as a High-versus-Max test.

## Give both runs the same bug

1. Make two disposable copies of one commit. Use the same browser, dependencies, permissions and prompt. Neither run needs production access or customer data. Don’t let the Max run see the High run’s patch or notes.
2. Give both runs this brief: “In the sample booking form, preserve a synthetic draft when this form is refreshed. Clear it after a successful submission or a deliberate reset. Leave booking history alone. Show a failing test first, make the smallest fix that works, then report your test commands.”
3. Review both against the same checklist. Text comes back after refresh. A reset or successful submission clears it. A failed submission preserves it. A draft can’t show up in a separate form. Check the normal submission path as well. If you time each attempt, measure through review and verification, not just to the first reply.

<figure class="ja-editorial-figure"><img src="../../../media/astra-high-or-max-bug-fix-en-diagram.svg" alt="Same starting point, separate patches, shared checks" width="640" height="270" loading="lazy" decoding="async" /><figcaption>Same starting point, separate patches, shared checks.</figcaption></figure>

## Make the choice after review

If High passes every test and review turns up no material issue, keep that patch. If only Max passes, Max earned the extra effort on this particular bug, not across the whole codebase. If both fail, clarify the requirements and reproduction steps before retrying. Don’t combine the two patches automatically.

**Record:** starting commit, reasoning level, tests passed or failed, time to verification, and review findings. Record cost or usage only if it’s actually visible. This is a test design, not a reported benchmark. Before changing the team’s default, repeat it on several representative bugs.
