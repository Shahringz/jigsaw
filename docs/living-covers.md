# Living Journal artwork

The featured Instagram cover and its article hero use Three.js 0.180.0 geometry and a GSAP 3.13.0 sequence: warning, profile displacement, a screen scan, the opening lock and moving recovery tiles. Light and depth move separately. Only one WebGL canvas is instantiated per page, after visibility and preference checks. The archive and related cards use short, composited image entrances with pointer depth on desktop and a still image in reduced-motion or no-JavaScript browsers. Inline recovery artwork gives the existing three-step practice panel a matching visual sequence.

The article cover has an independently animated vector fallback. Explicit pause, visibility, tab suspension, context loss and navigation cleanup are handled. No external runtime CDN. The existing poster and social preview still work without JavaScript. Journal and Contact text reveals are preserved.
