---
title: "Why does a booking change dates on a customer’s phone?"
description: "Use a Dubai–Tehran example to separate a calendar day from an exact appointment, then test the booking on older browsers."
date: 2026-12-16
publishedAt: 2026-12-16T09:55:00Z
author: "Jigsaw Studio"
category: research
---

**Our daily roundup | December 16, 2026**

A customer books a day pass for December 21. Their confirmation should still say December 21. But if your site silently turns that date into midnight UTC, a phone displaying Los Angeles time will show December 20. A live appointment is different: two people can see different local dates and still join the same call. Decide which promise the form is making before changing the date picker.

## What the sources say

[WebKit’s December 14, 2026 release note](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/) announces JavaScript Temporal support in Safari 27.3. That tells you when support arrived, not whether your customers have upgraded. [TC39’s Temporal documentation](https://tc39.es/proposal-temporal/docs/) separates calendar dates, exact instants and times tied to a region. We paired these two items from the recent source watch because the release note and the technical definitions answer different questions. Neither verifies your checkout.

## Our conclusion: decide what must stay the same

- **A day on the calendar.** Keep a validated date such as `2026-12-21` as a date, not as midnight in an arbitrary zone. Use `Temporal.PlainDate` when you need calendar arithmetic. Switching the language or calendar used for display is not a time-zone conversion.
- **An appointment at an exact time.** Interpret the time in the booking location’s zone, then keep the exact instant and zone identifier. December 21 at 00:15 in Dubai is December 20 at 23:45 in Tehran. For an in-person visit, make the venue’s local time the primary label. For a call, show the recipient’s local time with a clear city or time-zone label.

<figure class="ja-editorial-figure"><img src="../../../media/journal-roundup-2026-12-16-diagram.svg" alt="Two paths: a date-only value remains December 21, while one appointment displays December 21 00:15 in Dubai and December 20 23:45 in Tehran." width="640" height="270" loading="lazy" decoding="async" /><figcaption>The top row preserves the day. In the bottom row, different local times represent one instant.</figcaption></figure>

## Follow one booking all the way to the receipt

1. Open a date-only booking from two device time zones. Compare the selected day, saved value and confirmation. The underlying day must stay fixed.
2. Run an appointment near midnight using `Asia/Dubai` and `Asia/Tehran`. Verify that both views represent the same instant even when the displayed dates differ. If a location uses daylight saving, test a skipped or repeated local hour and require an explicit resolution.
3. Repeat without native Temporal. For dates, preserve the validated string. For appointments, use a tested library or convert and format on the server. Don’t replace the venue’s time zone with the browser’s guess.

**The decision:** If the picker is right and the receipt is wrong, fix the value you store and pass between systems before redesigning the calendar. Then repeat that same booking end to end.
