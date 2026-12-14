---
title: "How to test AI accuracy on Persian-language video"
description: "A practical Persian-video test for verbatim speech, on-screen text and timestamps, with checks you can run before using the output."
date: 2026-12-14
publishedAt: 2026-12-14T06:03:00Z
author: "Jigsaw Studio"
category: research
---

A presenter says an offer ends on Friday. A small caption flashes “in-store only.” An AI summary gets the day right but leaves out the condition. That may be fine for an internal recap and wrong for a caption going live. **Check speech, visible text and event timing separately before you rely on an AI video analysis.**

## What the launch tells us

On 11 December 2026, [OpenAI announced that audio and video understanding was rolling out with GPT‑6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) in ChatGPT and Codex. Its [API changelog](https://developers.openai.com/api/docs/changelog) describes a video tool that can select parts of a recording to inspect. A rollout is not proof of access in your account, and a summary is not evidence that every frame was inspected. The announcement does not tell you how accurately a tool handles your Persian footage. The test below is a proposed workflow, not a measured result.

## Make the answer key before running the test

Film a short, staged clip with informal Persian, low background music, a price or a proper name, a fleeting caption and one clear edit. Have another person work directly from the source file to log the spoken words, visible words and event times on the editing timeline. Mark muffled words as unclear rather than guessing. A staged clip is enough for the first pass; avoid client or patient footage unless you have permission to process it in that specific tool.

<figure class="ja-editorial-figure">
  <img src="../../../media/test-persian-video-ai.svg" alt="A single example timeline showing a speech waveform, an on-screen text interval and two separate event markers." width="600" height="220" loading="lazy" decoding="async" />
  <figcaption>Place all three signals on one timeline, but score them separately. A correct transcript does not prove that the model found the caption or the cut.</figcaption>
</figure>

## Score the errors that will cost you time

| Layer | Ask for | Check against the source |
| --- | --- | --- |
| Speech | Verbatim dialogue, with unclear portions marked | Track substitutions, insertions and deletions. Flag names, numbers and negation separately because a single mistake can reverse the meaning. |
| On-screen text | The exact wording and display interval, separate from speech | Mark missed text, misread words and additions that never appeared. |
| Event times | Start and end from the beginning of the file | Record elapsed-time error in seconds. Count missed events separately rather than treating them as zero-error timestamps. |

Agree in advance on whether character variants, numeral formatting and Persian spacing count as errors. Normalize those conventions when judging speech recognition, but do not normalize away a changed number or meaning. For a small sample, report error counts alongside any rate. Set time tolerances for the job: an interview chapter marker can be approximate; a cut point may not be.

## Decide based on the work you need to do

Give each tool the same file and instruction: “Separate speech, text and events; mark uncertainty and don’t fill in gaps.” Record the tool version, total turnaround and manual correction time. Repeat on unseen clips with different speakers, noise, small type and fast edits before you rely on it at scale. Keep a dedicated speech-to-text tool in the comparison if spoken words are all you need.

**Our conclusion:** Match the review to the deliverable. Check names and numbers for subtitles, verify any offer conditions before writing a caption, and go back to the original timeline for a precise edit. Pick the tool that gets the work to a usable state with the least repair, not the one that produces the slickest summary.
