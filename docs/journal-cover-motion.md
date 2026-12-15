# Journal cover motion

A new cover starts with the article's headline: identify the one thing that should visibly happen. Draw a complete still illustration first, then separate the props that carry that beat. Move the prop or reveal a layer, not the entire frame as a substitute for the idea.

- Establish the scene, show the action, then give the result a readable hold. Prefer one short sequence on entering the viewport for archive cards.
- Keep the cover frame dimensions and title treatments intact. Keep decorative SVG parts hidden from assistive technology; the linked article title carries the meaning.
- Test touch without hover, reduced motion and disabled JavaScript, the pause control, and FA/EN/AR. Never require audio, autoplay audio, or add a new GPU scene to an archive card for a story that can be told with vector parts.
- Keep the palette and composition brand-specific. For example, on **first-seconds** the playhead switches frames while only the clock hand turns. On **instagram-engagement-quality** hearts pop first, then saves, shares and the graph get their own beats; the whole panel stays put.
- For a photo or raster illustration, derive a precisely registered cutout from the approved artwork and verify the assembled still matches the original framing before animating.

Implementation: add an inline SVG cover in `src/assets/journal`, add named layers/keyframes in `src/styles/journal-scenes.css`, and exercise those layers in `scripts/journal-scenes-smoke.mjs`.

## Motion review and puzzle placement

Use two or three coordinated layers for one narrative action: a signal or path, the main subject, and a short confirmation when useful. Never move an unrelated prop just to make the frame busier.

A puzzle is optional, not a quota or an archive interval. Compare the composition with and without it. Keep it only if it represents a missing input, connection or completed step and sits on the path it affects. If a more literal object already tells that part of the story (receipt, warning, dial, label, lens, or message), use that object and leave the puzzle out. Don't add a second small puzzle to a cover whose key illustration already uses one.

The connected customer journey is the reference for stages handing off. On the comment-to-series cover, a piece replaces a dot at the junction between a question and the resulting episodes; it is not an extra corner badge. Compare the assembled still and motion at card size, on desktop and phone, and with motion disabled. The focal subject must remain obvious in all versions.
