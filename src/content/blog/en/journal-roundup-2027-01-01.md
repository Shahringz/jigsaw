---
title: "How can businesses stop AI assistants quoting the wrong price?"
description: "A practical source-checking workflow for verifying branch, product, price and freshness before replying to a customer."
date: 2027-01-01
publishedAt: 2027-01-01T09:55:00Z
author: "Jigsaw Studio"
category: ai
---

A customer messages a restaurant asking how much its family meal costs at their nearest branch. The AI assistant replies with a price and a menu link. It looks helpful until the customer opens the link and discovers it belongs to a different location.

In commercial customer service, the right number is not enough. It must describe the right product, at the right location, under the terms that apply now.

## What the sources tell us

Following our recent review of 50 marketing and technology news indexes, we examined three relevant direct sources. Not all 50 indexes covered automated customer service.

- [FindOurCar's X Developer Exhibit entry, 27 December 2026](https://developer.x.com/exhibit/findourcar-couples-car-questions), describes a workflow for public car-buying questions. Its developer says it matches questions to useful pages, checks the destination and prepares replies for human review. That is a developer account, not independently measured accuracy or sales performance.
- [FindOurCar's guide for couples choosing a car](https://findourcar.com/guides/how-to-choose-a-car-as-a-couple/), checked on 1 January, genuinely covers shared needs and purchase decisions. The guide's existence and relevance can be assessed; this does not establish that the reply automation works reliably.
- [Google Merchant Center's guidance on inconsistent product prices](https://support.google.com/merchants/answer/9773429?hl=en) requires the displayed offer to agree with its shopping destination and discusses changes in prices and product selection. These are Google shopping rules. We apply the underlying consistency principle to customer-service assistants, not to claim it is an Instagram requirement.

## Our conclusion

Resolve the customer's intent before looking up an offer. Identify the product, branch and type of price, then retrieve the matching authoritative record. If one of these details is missing, ask for it rather than borrowing a price from a different branch.

<figure class="ja-editorial-figure"><img src="../../../media/journal-roundup-2027-01-01-en-diagram.svg" alt="Four checks for a reliable reply: correct branch, product, price and validity. Withhold the price if they do not match." width="640" height="390" loading="lazy" decoding="async" /><figcaption>Even when two branches charge the same amount, a link to the wrong one must fail the test.</figcaption></figure>

## Give every reply a source receipt

Instead of dropping an entire price list into the model, build a small record for each answer: branch ID, product ID and variant, price and currency, starting-price or promotion conditions, the official destination and the time it was checked. Where a listing says a price starts at a certain amount, retain that qualifier.

Make that receipt visible to the human reviewer. Let the language model write naturally; let deterministic checks compare the data fields. If the record is outside the business's chosen validity window or the page cannot be reached, withhold the amount and allow a human to confirm it. There is no universal expiry interval for every restaurant menu or shop catalogue.

## A small test before connecting a live account

Use a fictional restaurant with three branches. A and C share the same starting price; B has a different one. Give similar menu names distinct identifiers. Try ten synthetic questions, including the family meal versus a family basket, the price at branch C, and whether yesterday's promotion is still available. Deliberately attach branch A's link to an answer about branch C. Reject it even if the number matches.

Measure the product and branch match, freshness and price match, destination correctness, and whether the system abstains when it lacks information. Time only the answers that pass those checks. After managerial review, test the real workflow with official, restricted account permissions. This is a proposed test, not a reported commercial result or a sales guarantee.

<details><summary>Practice: the amount is correct, but the link opens another branch. Pass or fail?</summary><p>Fail. The requested branch and the order destination must match. Equal prices do not make two branch pages interchangeable.</p></details>

Our team would rather have an assistant answer fewer questions with dependable sources than produce dozens of fast, untraceable replies. Sometimes its most useful answer is a short question about the branch or product variant.
