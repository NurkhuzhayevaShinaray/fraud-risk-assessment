# Alay-Aq frontend foundation

Vanilla HTML, CSS and JavaScript. Presentation adapted from the supplied Figma Make source (`code.zip`), preserving original color tokens, editorial typography, asymmetric hero, light information band and three-step process. The Figma project is unchanged. No React, Vite or Tailwind dependency is required.

Run from repo root: `python -m http.server 5500 --bind 127.0.0.1 --directory src/frontend`.

Open http://127.0.0.1:5500/. Stop with Ctrl+C. Fonts use Google Fonts when available; Georgia and Arial are offline fallbacks. No content is sent to an analysis API in this version.

## Scope
- FE-01: shell, five hash routes, responsive navigation, shared token-based styles and the existing API client configuration.
- FE-02: initial Home visual layout only. The educational examples are explicitly illustrative, not actual news. Verified source/date/link and loading/empty/error states remain outstanding.
- Checker, Results, Learn and Safety Assistant are placeholders, not finished pages. The backend and ML code are unchanged.

## Check before committing
Navigate all five routes; reload a non-home route; try an unknown route; use the keyboard and mobile menu; check desktop and 320–390px layouts; inspect console for errors. Confirm actual YouTrack ID before committing. Do not mark the full Home or other page tasks complete based on this patch.
