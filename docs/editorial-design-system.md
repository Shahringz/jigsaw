# JIGSAW Editorial Design System v3

## Art direction
Core palette: yellow #F5BD13, charcoal #22221F, white #FFFFFF, accent red #AE373A. Warm paper #F1EFE8 is a neutral substrate. Maintain real 400/700 weights from the existing locale font system. No decorative English labels in Persian/Arabic content except the registered brand wordmark and standard technical terms.

Each slug has unique editorial art. AI: brief plus alternative directions; brand identity: print and packaging system; positioning: audience map; campaign goal: target and checklist; ATL/BTL/TTL: mass communication and targeted action joined by an arrow; omnichannel: connected store, website and mobile; Reels: film strip and timer; engagement: interactions and conceptual analytics; owned media: a central owned website and peripheral conversations. The approved studio cover remains unchanged. Illustrations are conceptual, not evidence of actual campaign metrics.

## Motion
Layered SVG and CSS transforms, no heavy engine on ordinary reading routes. Different scene motion for each theme. Pause offscreen, respect reduced-motion and explicit pause, never hide content behind animation. Three.js/Babylon.js are suitable for actual immersive 3D, PixiJS for GPU-heavy 2D; GSAP is appropriate for complex timelines. Introduce such dependencies only when a scene requires them, with a static fallback and measured performance impact.

## Article content blocks
Opening: answer the search intent immediately. Explanation: definitions and distinctions. Evidence: dated research, explicit scope and limitations. Application: original hypothetical example or independently documented case, not invented results. Interactive block: real calculator or practical decision prompts, keyboard-accessible. References: relevant original publications, not a topic-discovery site; attribution must be retained wherever material is used. Close: related reading and relevant service, no forced marketing claim.

## Quality gates
Unique art per slug, three locale routes and numeral systems, 12 viewport site checks, article interaction tests, motion and reduced-motion tests, no uncaught JS, canonical/sitemap/structured-data audit. Record live transient HTTP failures explicitly, retry boundedly, fail persistent failures. No award or SEO ranking guarantee.
