# CLAUDE.md — 8mind.co Landing Page

## Deployment
- **Repo:** https://github.com/jamyl123/8mind-landing (public, branch `main`)
- **Hosting:** GitHub Pages (deploy from `main` root). Live & building correctly.
- **Custom domain:** 8-mind.com (set via `CNAME` file in repo root). Registrar/DNS: **Genious Communications SARL** (Morocco).
- **DNS required at registrar** — apex A records for `@` pointing to GitHub Pages:
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  (optionally `www` as CNAME → `jamyl123.github.io`). Until set, the github.io URL 301-redirects to 8-mind.com (which won't resolve yet).
- **To publish updates:** `git add -A && git commit && git push` from this folder; Pages rebuilds automatically in ~1 min. Remember to bump the `?v=N` cache-busters on CSS/JS edits.
- After DNS resolves, GitHub auto-issues HTTPS; then enable "Enforce HTTPS" (Settings → Pages, or `gh api repos/jamyl123/8mind-landing/pages -X PUT -F https_enforced=true`).

## Project Overview
Landing page for **8mind.co** — Jamyl Mamri's AI leadership brand (founded 2022, Rabat/Paris). Positioning: "AI Augmented Leaders" — masterclasses IA, coaching exécutif, conseil & stratégie for executives.

- **Target domain:** 8mind.co
- **Language:** French (lang="fr")
- **Stack:** Static HTML/CSS/JS, no build step. GSAP 3.12 + ScrollTrigger via jsDelivr CDN. Canvas 2D for the hero particle animation (no Three.js — lighter on mobile).
- **Dev server:** `python3 -m http.server 8090` (config "8mind" in the parent folder's `.claude/launch.json`)
- Sister project: `../jamyl-website` (mamri.com personal site, navy/gold, Playfair).

## Files
- `index.html` — single page, all sections. SEO meta, OG/Twitter cards, JSON-LD Organization schema. Asset URLs carry a `?v=N` cache-buster — bump it when editing CSS/JS.
- `style.css` — design tokens in `:root`, fluid type with `clamp()`, breakpoints at 900/768/480px.
- `script.js` — IIFE, vanilla JS + GSAP. Lemniscate particle field, scroll animations, counters, mobile menu, magnetic buttons, card spotlight.

## Design System
- **Background:** #08080C (near-black), soft #0D0D14, cards #101019
- **Ink:** #F4F2EC / dim #9A98A3 / faint #5C5A66
- **Accent gradient:** violet #8B7CFF → cyan #4FD1FF (used on `em`, numbers, primary CTA, logo "8")
- **Fonts:** Space Grotesk (display), Instrument Serif italic (accent words via `em`), Inter (body)
- **Signature motif:** the "8"/infinity — hero & CTA canvases animate particles along a lemniscate of Bernoulli; marquee separators are ∞.

## Sections (in order)
Preloader (spinning "8") → fixed nav → Hero (canvas + headline) → Marquee → Manifeste (word-by-word scrub) → Offres (3 cards) → Méthode (4 steps) → Stats (counters: 25+/50+/200+/8) → Fondateur (quote) → Contact CTA (mailto) → Footer.

## Robustness architecture (important)
The page is built so it can **never get stuck on a blank/half-rendered screen**, even if the GSAP CDN is blocked, JS fails, or the browser throttles `requestAnimationFrame` (background/slow-device). Layers:
- **All content is visible by default.** Hidden "from" states are applied only after JS confirms it can reveal them (`html.reveal-ready`). No JS / no observer ⇒ everything just shows.
- **Scroll reveals + counters use IntersectionObserver + CSS transitions**, NOT GSAP. CSS transitions run on the compositor, so they never freeze with the GSAP ticker. Counters animate via rAF with a wall-clock `setTimeout` that guarantees the final value.
- **Manifesto** is the same IntersectionObserver + CSS cascade (`#manifestoText.is-lit`), not a GSAP scrub. 6s readability safety always lights it.
- **Preloader** has a CSS-only auto-dismiss (`@keyframes preloaderAutoHide`, armed unless `html.js-loaded`) AND JS hide that sets inline styles + `display:none`. Either path alone fully removes it.
- **GSAP is enhancement only** (hero intro, hero/CTA canvas parallax, magnetic buttons, card spotlight). If `gsap`/`ScrollTrigger` are missing, the script returns early after reveals/counters already ran. `gsap.ticker.lagSmoothing(0)` lets the intro catch up instead of freezing; the intro also has a 2.8s `progress(1)` wall-clock safety.
- **Cache-busting:** `style.css`/`script.js` carry `?v=N` in index.html. **Bump N on every CSS/JS edit** so browsers fetch fresh files (a stale cache was a likely cause of the original "page doesn't display" report). Currently v=10.

## Other gotchas / decisions
- **Never put a transform on `.nav-inner`** (or any ancestor of `.nav-links`): a transformed ancestor becomes the containing block for the fixed mobile-menu overlay and collapses it to nav height. The nav intro tween is opacity-only with `clearProps: "all"`.
- `prefers-reduced-motion` is honored: static canvas frame, no reveals/intro, counters + manifesto shown instantly.
- Particle counts halve on touch devices; canvas pauses on `visibilitychange`.
- Hero eyebrow must be allowed to wrap below 480px (white-space: normal override).
- Contact is a `mailto:` to jamyl.mamri@synchronism.com — no backend/form.
- **Verifying in the Claude preview:** the preview tab pauses `requestAnimationFrame` when idle, so GSAP-driven states read as "stuck" via `getComputedStyle` and screenshots may catch mid-animation frames. The IntersectionObserver/CSS reveals and DOM measurements are the reliable signal; a real foreground browser runs all animations normally.

## User context
- Owner does not code — implement changes fully, never explain how to.
- Content in French; brand voice: premium, direct, executive-level.
