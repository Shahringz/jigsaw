---
title: "How to check that website form submissions actually reach your team"
description: "Test a website enquiry form all the way to a monitored inbox, with practical checks for confirmation, validation errors and safe retries."
date: 2026-12-12
publishedAt: 2026-12-12T06:27:49Z
author: "Jigsaw Studio"
category: research
---

The green tick appears. Two days later, the customer still hasn’t heard back. From their side, a request that never reached the site, a notification that went to spam and a message that sat in an unattended inbox all look the same. From your side, each needs a different fix. **A form test ends when someone on the team can find the enquiry at its real destination and knows who owns the next step.**

## A green tick is not proof of delivery

| Checkpoint | What proves it | What it doesn’t prove |
| --- | --- | --- |
| Recorded by the site | A saved entry has a reference | The email or notification arrived |
| Delivered to the team | The same reference appears in the monitored inbox or work queue | Anyone opened it or replied |
| Picked up for follow-up | An owner has taken the request in the team’s workflow | The customer has received an answer |

If work is queued for later processing, say so. The [HTTP specification for 202 Accepted](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3) explicitly separates acceptance from completion. The visitor doesn’t need the protocol detail; “We’ve recorded your request. Your reference is …” is enough if the entry has genuinely been recorded. The [GOV.UK confirmation pattern](https://design-system.service.gov.uk/patterns/confirmation-pages/) also makes room for what happens next and a reference where useful. Only promise a response window your team actually covers.

<figure class="ja-editorial-figure">
  <img src="../../../media/enquiry-form-delivery.svg" alt="Three separate checkpoints: the form records a request, an envelope reaches its destination, and the team sees it." width="600" height="220" loading="lazy" decoding="async" />
  <figcaption>Follow one reference from the website to the team inbox and into active follow-up. Evidence at one checkpoint doesn’t prove the next.</figcaption>
</figure>

## Send one controlled enquiry through the real path

Arrange the test with the person who looks after the queue. Submit a clearly labelled fictional enquiry with an approved test contact, through the same public page a visitor uses. Put a short marker such as QA-014 in the message; use a different marker for each run. Try one on a phone and another on a desktop browser. Keep a small record of the marker, submission time, first time it was found at the destination and who owns follow-up. A prospect’s real details add nothing to this test.

Suppose the website records QA-014 at 10:00 and the work queue shows it at 10:01, but nobody takes it until 15:00. That’s a hypothetical handover problem, not an email-delivery problem: name a queue owner on shift and agree who covers absences. If the site saved the entry but the destination has no matching reference, look at the delivery queue, service failures and spam handling before redesigning the form. If the request never made it into storage, start even earlier. The point of the marker is to stop every team debugging a different event.

## Rehearse what happens when the connection drops

On a test environment, or in a coordinated test on a site you’re authorised to check, try three things: leave a required field blank, lose the connection during submission and press Submit twice. For an invalid field, keep previously entered values where appropriate and explain what can be fixed right beside the field. For several errors, give visitors a keyboard-accessible summary linked to those fields, as in the [GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/). For a status that appears dynamically, [W3C’s guidance on status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) explains why screen readers should be able to announce it without relying on colour, animation or a visitor hunting for the message.

A disconnect isn’t always a failure to save. The site may have recorded the enquiry but lost the reply to the browser. “We couldn’t confirm that your request was recorded” is honest in this state. Keep appropriate input available in the current form, without needlessly retaining personal details in persistent browser storage. If you offer Retry, test that repeating the same submission results in one request. Disabling the button helps against a quick double click, but it does not prevent duplicate records after a timeout; the service receiving the request must handle that case.

## Label the action the website actually takes

A downloadable brief is useful, but the download is not an enquiry. “Download your project brief” is a better button than “Send to the team” if all the page does is create a file. Then say explicitly that nothing has been sent and offer a contact route only if someone monitors it. For a first enquiry, collect one way to reply and enough context to route it; save sensitive details for an appropriate later step. Operational records need a reference, timestamp and state. Don’t include the entire message in a page URL or analytics event.

After any change to the form or its destination, repeat one controlled enquiry from click to real receipt. A release passes when the visitor knows what happened, the destination can find the same reference, and someone owns the response. If the page feels slow before you even click Submit, [the guide to diagnosing website motion and speed](../website-motion-performance/) deals with that separate problem.
