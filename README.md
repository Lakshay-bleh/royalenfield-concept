# The Thump

**Unofficial concept redesign by Lakshay Jain, not affiliated with Royal Enfield, design proposal only.**

Live: https://lakshay-bleh.github.io/royalenfield-concept/

A single-cylinder engine is the heartbeat of the page. Every scroll notch is one stroke (suck, squeeze, bang, blow) with piston, rod, crank, cam, chain and valves driven by one crank angle, and the giant lettering breathes with the cylinder and kicks on every power stroke. The engine floats apart, a motorcycle gathers round it, and it rides one road from the plains to a mountain pass. At the top you kick-start it (time the kick or it stalls) and hold to rev.

- The engine, motorcycle, rider and lettering are original 3D drawings in three.js, not Royal Enfield designs. No logo, no photos.
- The optional sound is synthesised live in the browser from an oscillator and noise. Nothing recorded.
- Facts are quoted from Royal Enfield's own pages, linked in the footer.
- No forms, logins or payments. `noindex`.

Build: `npm install && npm run build` (source in `src/`, built page in the repo root). Checks: `python tools/check.py "http://localhost:5173/?dev"`, `python tools/perf.py URL`.

Copyright (c) 2026 Lakshay Jain. See LICENSE.
