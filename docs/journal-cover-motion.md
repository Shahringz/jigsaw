# Journal cover motion

A new cover starts with the article's headline: identify the one thing that should visibly happen. Draw a complete still illustration first, then separate the props that carry that beat. Move the prop or reveal a layer, not the entire frame as a substitute for the idea.

- Establish the scene, show the action, then give the result a readable hold. Prefer one short sequence on entering the viewport for archive cards.
- Keep the cover frame dimensions and title treatments intact. Keep decorative SVG parts hidden from assistive technology; the linked article title carries the meaning.
- Test touch without hover, reduced motion and disabled JavaScript, the pause control, and FA/EN/AR. Never require audio, autoplay audio, or add a new GPU scene to an archive card for a story that can be told with vector parts.
- Keep the palette and composition brand-specific. For example, on **first-seconds** the playhead switches frames while only the clock hand turns. On **instagram-engagement-quality** hearts pop first, then saves, shares and the graph get their own beats; the whole panel stays put.
- For a photo or raster illustration, derive a precisely registered cutout from the approved artwork and verify the assembled still matches the original framing before animating.

Implementation: add an inline SVG cover in `src/assets/journal`, add named layers/keyframes in `src/styles/journal-scenes.css`, and exercise those layers in `scripts/journal-scenes-smoke.mjs`.

## Motion review and small puzzle signature
Keep captures of the assembled still and preview each cover through its full sequence. Use two or three coordinated layers for one narrative action: a signal or path, then the main subject, then a short confirmation when useful. Never move an unrelated prop just to make the frame busier. Use the connected customer journey cover as the reference for how stages hand off. Add a small version of its puzzle silhouette about every two or three covers, where there is visual room. Choose by article slug/art composition, not the current archive number: adding an article should not reshuffle existing artwork. A puzzle accent is not a substitute for two meaningful subject beats.

Give each small puzzle prop its own role in the cover. For example, it can read like a stamped label, come into focus, slip into a brief, arrive like mail, or brake like a speed cue. Different entry directions alone do not count. Keep the final pose unchanged, stage it after its associated story beat, and verify that reduced motion shows the complete piece. The `data-piece-motion` on each SVG makes that choice explicit and reviewable.
