# Mohamed Alaa — portfolio (v2, hand-drawn)

A static site: plain HTML, CSS and a little JavaScript. No build step, no framework, no
dependencies. Open `index.html` in a browser and it works.

```
portfolio/
  index.html        all the content
  styles.css        all the styling
  script.js         typewriter, Cairo clock, scroll reveal, draggable stickers
  assets/favicon.svg
  assets/shots/     the VIBE and Kayan screenshots pinned around the page
  .nojekyll         tells GitHub Pages to serve the files as they are
  README.md         this file
```

## Edit the content

Everything you would normally change is in `index.html`:

- **Name, headline, typewriter lines** — the `<section class="hero">` block. The three
  typewriter phrases are in `script.js` (`phrases`).
- **The intro card** ("Hi, I'm Mohamed.") — the `<div class="note">` block.
- **The six package cards** — each `<a class="pkg-card">`: name, version, text, tags, link.
- **VIBE** — the `<article class="project">` block in the Work section: the "Coming soon"
  badge, the "All platforms" chip, the intro line and the sixteen `<li class="feat">` items in the VIBE panel.
  VIBE is not released, so the panel says "Coming soon" and names no platform.
- **Kayan** — the second `<article class="project kayan-panel">` block: badge, intro line,
  the chat example and its ten `<li class="feat">` items. The panel has `id="kayan"`
  so the Kayan item in the VIBE list can link to it.
- **About** — `<section class="about">`: the paragraphs, the sticky note, the tech stack
  chips (`<div class="techstack">`, two lists: languages and frameworks/tools) and the facts list.
- **Contact** — `<section class="contact">`: the five round buttons (GitHub, X, Telegram,
  Instagram, Packages) and the hint line.
- **Title and description** — the `<title>` and `<meta name="description">` tags.
- **Colors and fonts** — the `:root` block at the top of `styles.css`.

The clock shows Cairo time and is set from the browser, so it is always current.

## Add or change app screenshots

The app screenshots are small polaroid-style snaps pinned at scattered spots across the
page, each with a hand-drawn arrow and a short handwritten note pointing at it. Clicking a
snap grows it to a large centered view (with a dimmed page behind it); clicking the picture
or the dimmed area, or pressing Esc, shrinks it back. On a phone the snaps become
full-width rows that alternate between the right and left edges.

The images live in `assets/shots/` and the list sits near the bottom of `script.js` under
`var SNAPS`, one entry per snap:

```js
{ src: 'assets/shots/vibe-home.jpg', alt: 'what the shot shows', caption: 'short label',
  note: 'handwritten note', spot: '#packages .section-head', how: 'after', side: 'right', rot: 3 },
```

- `src` is the path from `index.html`; `alt` describes the picture for screen readers.
- `caption` is the label written on the polaroid frame. `note` is the handwritten note next
  to the arrow (optional; leave it out for no arrow).
- `spot` is a CSS selector for the element the snap sits next to, and `how` is `after`
  (default) or `before`. The script inserts the snap there itself, so `index.html` needs
  no markup for snaps.
- `side` is `right` or `left`: which edge the snap floats toward on desktop.
- `rot` is the tilt of the polaroid in degrees.
- Optional extras: `mt` (a negative top margin in px, to pull a snap up over the element
  above it) and `callout: 'below'` (puts the arrow and note under the snap instead of
  beside it).

Around 1200-1600 px wide is plenty for an image. To remove a snap, delete its line; to add
one, copy a line and change the fields. The snaps lazy-load.

## Publish it on GitHub Pages

1. Create a repository on GitHub. Name it `portfolio`, or `MRJ-dev6.github.io` if you want
   the site at `https://mrj-dev6.github.io/`.
2. Upload the contents of this folder to the root of the repository (`index.html` must sit
   at the top level, not inside a subfolder).
3. In the repository: **Settings → Pages**. Set **Source** to "Deploy from a branch",
   branch `main`, folder `/ (root)`. Save.
4. Wait a minute. The site is live at `https://<username>.github.io/<repo>/`.

## Point your own domain at it

Do this after the GitHub Pages URL works.

1. In **Settings → Pages → Custom domain**, type the domain (for example
   `mr-j.work.gd` or `www.mr-j.work.gd`) and save. GitHub adds a `CNAME` file to the repo.
2. At DNSExit, add one record:

   | Type  | Name                     | Value                |
   |-------|--------------------------|----------------------|
   | CNAME | `mr-j.work.gd` (or `www`) | `mrj-dev6.github.io` |

   For an apex domain instead of a subdomain, GitHub asks for four A records pointing to
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   (from GitHub's own docs, checked 29 Nov 2026).
3. Wait for DNS (minutes to a few hours), then tick **Enforce HTTPS** in Settings → Pages.
   It can take up to 24 hours before that checkbox becomes available.

Cloudflare Pages and Netlify also accept a folder dragged into their dashboard, and both
give you the DNS values to enter at DNSExit.

## The inside of a building

A building page is the inside of that building, not a document about it. `interior.js`
draws the plan, and everything in it comes from `data.js`:

- `form` picks the shape. `vibe` is a record, so its plan is round: the platter in the
  middle, the rooms as sectors round it. `madyan` is a dome with an open court, so its
  plan is a court with four rooms round it and the nine houses outside the wall. `kayan`
  is one lit room. Every package is one hall: a wall of windows and the lane through it.
- `rooms` says what stands in the plan. A room's `caps` name entries in the building's
  own `features`, so the card never restates copy that already exists. MADYAN's rooms
  carry `items` because the app has no feature list.
- `parts` is the lane through a package's hall. A package with no `parts` falls back to
  its `topics`.

One room is open at a time and the address keeps it: `#/building/vibe/3` opens the
engine room, `#/building/vibe/closed` opens none. Hover and focus preview a room
without opening it. The spindle turns only when pressed, and not at all under
`prefers-reduced-motion`.

## Not included

- No photo by choice: the MA monogram stands in for it. There is no empty photo slot anywhere.
- No email address, no CV.
- The app screenshots are real captures Mohamed supplied; they show his own library and desktop.
- Telegram and Instagram both point to `ll_cdz`.
- No analytics, no cookies, no tracking.
- Fonts come from Google Fonts (Caveat, Instrument Sans, JetBrains Mono, Permanent Marker).
  Offline, the browser falls back to system fonts and the page still works.
