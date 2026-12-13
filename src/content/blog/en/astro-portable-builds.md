---
title: "Astro 7.5: Build once, deploy the same output"
description: "Astro 7.5 makes server builds easier to move. See what ships with dist, what still depends on the destination, and how to prove a release is portable."
date: 2026-12-13
publishedAt: 2026-12-13T06:25:00Z
author: "Jigsaw Studio"
category: research
---

Your build passes in CI. On a new server, the homepage loads, but a pre-rendered page or image can’t be found. If the generated server is looking for a directory from the build machine, running the build again at the destination may hide the problem. It also means the release you tested isn’t the release you shipped.

[Astro 7.5, released December 10, 2026](https://astro.build/blog/astro-750/), addresses that specific problem: generated server code now finds the files it needs relative to the server entry point, rather than relying on absolute paths from the build machine. You can move the finished build to a different directory or machine without rebuilding it, provided the target can run that build.

## What moves, and what doesn’t

If you use the [Astro Node adapter in standalone mode](https://docs.astro.build/en/guides/integrations-guide/node/#standalone), keep the complete `dist/` directory and place the required runtime dependencies in `node_modules/` next to it. Start the server from the release directory with `node dist/server/entry.mjs`. Build-only dependencies are not automatically runtime requirements; decide what needs to accompany the release based on your project. Keep the lockfile with your release records so you can reproduce the dependency versions.

The change removes a dependency on **where** you built, not **what** you built for. Use a compatible Node runtime. If a dependency includes native code, use packages built for the target operating system and CPU architecture; don’t assume a dependency directory copied from a Mac will work on a Linux server. Supply the destination’s runtime environment variables separately, and check which values your project already baked in at build time. An adapter for a different hosting platform is a separate choice, not something portability silently changes.

<figure class="ja-editorial-figure">
  <img src="../../../media/astro-portable-builds.svg" alt="A sealed build is copied from a build machine to a new server, where a page and an image are checked." width="600" height="220" loading="lazy" decoding="async" />
  <figcaption>Portable output is one part of a release. The destination still supplies compatible dependencies and runtime settings.</figcaption>
</figure>

## A rehearsal for your next release

Imagine a small studio with a Node-rendered contact page and pre-rendered portfolio pages. The build runs in a CI checkout, but staging receives it in a fresh directory that has never contained the source code. Here’s the release test we’d use:

1. Build once. Record the commit and checksum of the artifact, and give the previous working artifact a release name you can find.
2. Transfer the unchanged artifact to staging. Provide runtime dependencies for that target and use staging-only configuration. Start the server without rerunning the build.
3. Request an ordinary page, a pre-rendered page and one of its images directly. Then test a real server-rendered route and one sandboxed form submission if the site has a form. A homepage returning 200 is not enough.
4. Promote that same artifact only after those checks pass. If the release fails, restore the previous artifact and its compatible configuration. If data or database changes are part of the rollout, check rollback compatibility separately.

If a static asset is missing, verify that the whole build was copied and that routing or the reverse proxy matches the intended public path. If the server won’t start, check runtime versions, dependencies and environment variables before trying another build. Those failures call for different fixes.

## When this matters

For a purely static blog, the usual release is already a set of generated files and there may be no Node server to move. For a self-hosted mixed site, a move to a new host or promotion of the same tested artifact from staging to production is where the change pays off. **Our rule: move the release, check a real route and a real asset, and keep a way back.** Treat the Rust image service and experimental collection changes from the same announcement as separate decisions.
