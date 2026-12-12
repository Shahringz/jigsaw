# Journal archive order

Each article's `date` is its editorial day. Leave it unchanged when revising a published article. Set `publishedAt` to the same ISO 8601 UTC publication timestamp for the article’s Persian, English, and Arabic frontmatter. For scheduled editions this can be the release timestamp planned for all three locales, e.g.:

```yaml
date: 2026-12-13
publishedAt: 2026-12-13T06:00:00Z
```

The archive sorts newest first and displays 01, 02, and onward with locale-appropriate digits. A title shared by a batch uses alphabetical slug order as a deterministic tie breaker when genuinely published at the same instant. Legacy entries without a timestamp are treated as dated at 00:00 UTC. Use `modified` for later substantial edits; they do not move an article back to 01. Search and filters preserve the article's full-archive rank.

December 12 timestamps use the successful initial deployment, not later revisions. The morning edition was one deployment, so both titles use the same timestamp.
