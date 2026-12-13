---
title: "How to make AI outfit recommendations shoppers can actually buy"
description: "Our daily roundup uses GUESS, Google and Shopify to build a practical test for outfit recommendations, stock and checkout."
date: 2026-12-13
publishedAt: 2026-12-13T09:55:00Z
author: "Jigsaw Studio"
category: research
---

**Our daily roundup | December 13, 2026**

A shopper needs an outfit for a wedding, with black shoes in size 6 and a budget of $180. The stylist delivers a good-looking outfit in seconds. Then the shopper discovers the shoes are sold out in size 6 and the total is $197 before shipping. The styling may be good. The shopping experience isn't.

Two updates from this week's watchlist show how fashion discovery and checkout can get closer together. Shopify's documentation makes clear what can still go wrong in between.

## What the sources reported

1. **GUESS uses its catalog to build looks.** In a [December 10 write-up co-authored with AWS](https://aws.amazon.com/blogs/machine-learning/how-guess-builds-shoppable-looks-with-amazon-bedrock/), GUESS describes using a model to interpret the brief, application code to find and filter products, and another model to assemble outfits from those candidates. The worked example illustrates the flow. It isn't evidence of a sales lift.
2. **Google is moving checkout closer to discovery.** On [December 10](https://blog.google/products-and-platforms/products/shopping/ucp-checkout-expansion/), Google described the U.S. rollout of direct checkout from YouTube ads on phones and TVs. That is a rollout announcement, not a feature guarantee for every advertiser or market, and it doesn't validate GUESS's approach.
3. **Shopify distinguishes product variants.** The [Storefront API documentation](https://shopify.dev/docs/api/storefront/latest/objects/ProductVariant) treats different sizes and colours as separate variants. It also notes that a variant can be available for sale even when it can only be collected in-store.

## Our take: verify the model’s suggestions against the store’s inventory

Let the stylist suggest combinations. Let your storefront verify the exact size, actual price and available delivery option. Keep non-negotiables separate from preferences: if black shoes in size 6 are a requirement, size 7 shouldn't silently slip into the look just because it matches the dress. If you can't retrieve stock, say it couldn't be verified instead of promising availability.

<figure class="ja-editorial-figure"><img src="../../../media/journal-roundup-2026-12-13-diagram.svg" alt="Three suggestions are checked, and only the one that meets size, budget and fulfillment requirements reaches the shopping bag" width="600" height="240" loading="lazy" decoding="async" /><figcaption>Check each item before showing a purchase button. A good match isn't necessarily a purchasable one.</figcaption></figure>

### Test one purchasable outfit before building a full assistant

Pick one occasion and one small collection. In a hypothetical basket, a $95 dress, $65 shoes and $37 bag total $197 before tax and shipping. Even if each item looks affordable in isolation, the outfit fails the $180 brief. If only two pieces qualify, show them as a partial match. Ask before changing the budget.

Try four cases: the requested size sells out; a price changes; an item switches to pickup only; a required piece has no match. For each, record whether the shopper sees an accurate explanation, whether they have to re-enter information, and whether the same set remains purchasable when it reaches the bag. Keep a count of complete, verified outfits alongside the number shown.

**This week's decision:** walk one outfit from size selection to basket using ordinary filters. If the storefront can't carry size, price and delivery correctly through that path, fix that before you commission an AI stylist.
