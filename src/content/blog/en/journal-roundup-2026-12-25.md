---
title: "Video views are up. Are more people really watching?"
description: "YouTube has revised its TV co-viewing count and added a post-impressions API metric. Here is how to keep audience measurement and business outcomes separate."
date: 2026-12-25
publishedAt: 2026-12-25T09:55:00Z
author: "Jigsaw Studio"
category: social
---

A marketing manager has two reports from the same YouTube channel. Video views are rising, yet genuine product enquiries barely move. Did the campaign improve, or has measurement changed? Recent YouTube updates make this a particularly useful question to ask.

## What the sources say

Last night we screened the headline lists of 50 public sources across marketing, engineering, AI and social media. For this article we examined four relevant documents from YouTube itself.

- The [YouTube Data API revision history, 21 December 2026](https://developers.google.com/youtube/data/revision_history?hl=en) added a lifetime impression metric for YouTube posts, accessible through requests authorised by the owner or a channel delegate. Posts API access entered a restricted pilot on 16 November; wider public availability is planned for 2027, not available to every developer today.
- In its [announcement about shared TV viewing](https://support.google.com/youtube/blog/472646918/updating-tv-view-counts-to-reflect-your-true-audience-introducing-co-view-rate-?hl=en), YouTube explains that its public video-view totals have incorporated estimated TV co-viewers since 16 November. These are statistical estimates, not an actual headcount in the room.
- The [engagement-counting guide](https://support.google.com/youtube/answer/2991785?hl=en) distinguishes public views from advertising TrueView views. The API history also says that the co-viewing change does not itself alter creator earnings, ad revenue or partner programme eligibility.
- The [Studio content performance guide](https://support.google.com/youtube/answer/12220281?hl=en) explains separate measures for content types, views, engaged views, watch time and co-viewing.

These are four documents from one platform, not independent outcome studies. We have not tested a live channel or API account for this article.

## Our conclusion

A monthly report with one column called “views” is overdue for a revision. Post impressions, public video views and estimated unique viewers answer different questions. Do not sum them or treat a rise in any one of them as proof that sales or customer counts increased.

<figure class="ja-editorial-figure"><img src="../../../media/journal-roundup-2026-12-25-en-diagram.svg" alt="Three separate measures: post impressions, public video views and business outcomes. None substitutes for the others." width="640" height="270" loading="lazy" decoding="async" /><figcaption>Keep each measure with its own definition, source and time window.</figcaption></figure>

## Turn a view count into a business decision

Consider a hypothetical retailer publishing product videos over two months. Public views increase from 10,000 to 13,000; qualified purchase enquiries remain at 40 each month. That is a 30% increase in views, without an increase in enquiries. It does not prove that co-viewing caused the entire increase, nor that the videos sold less effectively. Device mix, creative format, pricing and seasonality may have changed.

Before making a budget decision:

1. Compare equivalent formats over equal time windows. Mark the date of any measurement-definition change beside the chart.
2. Examine device mix, watch time, engaged views and estimated shared viewing where available. Unique viewers are estimates too, not a customer list.
3. Track relevant traffic, qualified enquiries and confirmed sales in a separate outcome table. If the origin of a sale is unknown, record it as unknown.

Retailers and service businesses in Iran, Oman or the UAE can use this reporting principle. Do not assume YouTube's specific definitions or feature availability also apply to Instagram or to every market.

## What this means for an automated dashboard

Store each number with its content type, precise metric name, time window, source and retrieval timestamp. A post's lifetime total is not a weekly figure. If authorised post data is inaccessible, display “not available” instead of zero. Start by reviewing a manual Studio export; no paid integration or access to anyone else's account is needed for that first step.

Before increasing spend, ask what has actually increased and whether it brings the business closer to its goal.

<details><summary>A quick check for page managers</summary><p>Public views rise by 30%, while qualified enquiries stay flat. What can you defend? Report the measured increase in views, but leave the cause and sales impact unproven. Next, inspect device mix, watch time and enquiry origin.</p></details>
