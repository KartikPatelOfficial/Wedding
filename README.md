# Prashant Studio — Wedding Photography Portfolio

A single-page portfolio site for **Prashant Studio**. Pure HTML, CSS, and vanilla JS. No build step, no dependencies. Designed to win bookings, not weddings.

The featured case study is the Kartik & Manshvini getting-ready shoot in Ankleshwar, Gujarat.

## Open it

Just **double-click `index.html`** — opens in your default browser. Works offline. Works at `file://`.

To share it online, drag the entire folder onto **[netlify.com/drop](https://app.netlify.com/drop)** — you'll get a public URL in seconds.

## Files

- `index.html` — page structure & content
- `styles.css` — design system, layout, motion
- `script.js` — splash, reveals, lightbox, parallax, magnetic CTAs, horizontal pinned scroll, custom cursor
- `bride/`, `Couple/`, `Groom/` — the photographs (untouched)

## Edit the content

Open `index.html` in any editor and search for `<!-- EDIT:` — every editable phrase is wrapped like this:

```html
<!-- EDIT: email -->hello@prashantstudio.in<!-- /EDIT -->
```

Replace the text between the markers. The markers can stay (they're invisible HTML comments).

### What you can edit

| Marker | Where it appears |
|---|---|
| `hero-pill` | Hero — "Selected work · Kartik & Manshvini · Ankleshwar · 2026" |
| `featured-intro` | Featured story description |
| `frame-01` … `frame-10` | Captions on the 10 featured-story frames |
| `her-note` · `his-note` | One-line notes under bride / groom portraits |
| `about-bio-1` · `about-bio-2` · `about-bio-3` | Three "Behind the Lens" paragraphs |
| `about-since` · `about-since-2` | Year established |
| `about-based-in` · `about-available` | About meta block |
| `email` · `instagram` · `whatsapp` | Footer contact handles |
| `copyright-year` · `footer-location` | Footer bottom strip |

### Update contact links

Every contact link is in the **footer** (`<footer class="footer">`). Update both the visible handle (inside `<!-- EDIT: -->` markers) and the `href` attribute on the same line:

```html
<a class="footer__channel" href="mailto:YOUR_EMAIL_HERE" data-magnetic>
<a class="footer__channel" href="https://instagram.com/YOUR_HANDLE" ...>
<a class="footer__channel" href="https://wa.me/YOUR_NUMBER" ...>
```

There's also a magnetic email CTA in the **About / Behind the Lens** section — update its `href="mailto:..."` to your real address.

### Swap a photo

Change the `src=""` attribute on any `<img>` tag. All paths are relative — for example `src="Couple/KUNA8800.JPG"`.

The hero photo is preloaded in the `<head>` — if you change the hero image, also update this line near the top of `index.html`:

```html
<link rel="preload" as="image" href="Couple/KUNA8800.JPG" fetchpriority="high">
```

### Add a new featured story (next shoot)

When the next shoot is ready, the simplest path:

1. Drop the new photos into a new folder (e.g. `riya-arjun/`).
2. Update the `hero-pill`, `featured-intro`, and 10 `frame-XX` captions inside `index.html`.
3. Swap the 10 `<img src=…>` paths inside `<section class="featured">`.
4. Decide whether to keep the K&M shoot somewhere or replace it entirely.

For multiple stories, you'd want to graduate to a real CMS — but for a single rotating featured shoot, this works beautifully.

## Optional: optimize images for fast loading

Originals are 4000×2700px DSLR JPGs (~6–8 MB each). The site lazy-loads them, so it still feels fast — but on slow mobile networks they'll be the bottleneck. For an Awwwards-grade Lighthouse score (90+) on mobile, resize them.

### Easiest way — Squoosh (web app, free)

1. Go to [squoosh.app](https://squoosh.app)
2. Drag a photo in
3. Right panel: choose **MozJPEG**, quality **78–82**, resize **width 2400 px**
4. Download → drop back in the same folder, **same filename** (overwrite)

### Batch with `sharp` (Node.js, faster)

```bash
npm i -g sharp-cli
sharp -i "**/*.JPG" -o ./optimized resize 2400 --withoutEnlargement -- jpeg --quality 80 --mozjpeg
```

Move the `optimized/` files back over the originals.

Each photo drops from ~7 MB to ~300 KB. Total page weight drops from ~250 MB to ~10 MB.

## What's already in the design

- **Splash intro** — character-by-character "PRASHANT STUDIO" reveal in brass over deep ink, then the curtain lifts (~2.1s total). Skipped on `prefers-reduced-motion`.
- **Cinematic hero** — full-bleed, with parallax on desktop, tagline + selected-work pill bottom-left, scroll cue bottom-right.
- **Featured story (the magic centerpiece)** — on desktop (≥1024px), the section pins and you scroll vertically to pan **horizontally** through 10 photos with frame numbers and synthetic exposure data (`FRAME 03 · ƒ/1.8 · 1/250s`). On mobile, the same photos stack vertically with the same captions — no horizontal scroll, no battery cost.
- **Kinetic marquee** — "Stories · Frames · Light · Patience" sliding slowly between sections.
- **Mirrored Her / His sections** — light + dark, asymmetric editorial 12-column grids.
- **Masonry album** — 1 → 2 → 3 → 4 columns responsive, with full-screen lightbox (tap to open, swipe / arrow keys / ESC, focus trap).
- **Behind the Lens section** — sticky studio name on desktop, atmospheric backdrop image, three paragraphs, meta block, magnetic CTA.
- **Magnetic CTAs** — every `data-magnetic` link (the email CTA + footer contact channels) pulls toward the cursor on desktop. Disabled on touch + reduced-motion.
- **Custom cursor** — small brass dot scales to a ring over interactive elements (desktop only).
- **Scroll-progress bar** — thin brass line at the top.
- **Sticky nav** — translucent on hero, frosted bone on scroll.
- **Reduced-motion respected** throughout. Keyboard accessible. Skip link present.

## Tweaking the look

The whole design system lives at the top of `styles.css` under `:root`:

```css
--ink:    #0E0D0B;   /* primary surface, dark sections */
--bone:   #F2EEE6;   /* primary surface, light sections */
--brass:  #9B7E4F;   /* accent — rules, eyebrows, CTAs */
```

Try `--brass: #C19A4A` for a warmer accent, or `--ink: #000000` for full-black drama.

## Browser support

Chrome, Edge, Firefox, Safari (15+), Mobile Safari (iOS 15+), Chrome Android. Uses `100svh`, `aspect-ratio`, `content-visibility`, `IntersectionObserver`, `position: sticky` — all baseline-supported.
