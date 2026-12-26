# Portfolio Manasi

Astro 5 site with hand-written CSS (shared look: `src/styles/look.css`), deployed on Netlify: a push to `main` is live in under a minute.
React is available **only as islands** for animated or interactive pieces (React Bits, shadcn/ui).

## Stack and where things go

- Pages and layouts: `.astro` files with plain CSS. Every page has the same menu (`Header.astro`) and ending (`Footer.astro`).
  - Homepage: `src/pages/index.astro`, `home.css`, `home.js`.
  - Case studies: `src/layouts/CaseLayout.astro`, `case.css`, plus each project's own css (Ponk Nagari and Janatotsav share `fieldwork.css`).
  - About, Mind Palace pages and the two free tools: `src/layouts/PageLayout.astro`, `pages.css` (the tools also use `tools.css`). `BlogLayout`, `PoetryLayout` and `QuoteLayout` are thin wrappers round it.
- Words: the homepage and menu are in `src/data/home.js`; email, links, skills, books and magazine photos are in `src/data/site.js`. Change them there, not in the pages.
- No page uses these any more: `DirectoryLayout.astro`, `global.css`, `directory.css`, `about.css`, and the components `SideBar`, `Button`, `Card`, `LinkText`, `BookCard`, `ImageCard`, `PhotoCard`. Don't build on them.
- React components (shadcn, React Bits): `src/components/react/` (shadcn/ui primitives in `src/components/react/ui/`).
- Tailwind is used **only inside `.tsx`/`.jsx` files**. `src/styles/react-islands.css` loads Tailwind with no Preflight and scans only TSX/JSX, so it can't restyle the Astro pages. Don't add Tailwind classes to `.astro` files (they won't be generated) and don't add `@import "tailwindcss"` anywhere.
- Tokens for islands: `bg-paper`, `text-ink`, `bg-accent`, `font-display`, `font-sans`, `font-mono` (defined in `react-islands.css`). No page uses an island at the moment, and these tokens still hold the old look (Literata, Dosis, cream, yellow): match them to `look.css` before adding one.
- Package manager: the committed lockfile is `pnpm-lock.yaml` (Netlify uses it). After adding a dependency, run `npx pnpm@9 install --lockfile-only` so the lockfile stays in sync.

### Adding React Bits components

- Registry is set in `components.json` as `@react-bits` → `https://reactbits.dev/r/{name}.json`.
- Use the **TypeScript + Tailwind** variant: `npx shadcn@latest add @react-bits/<Name>-TS-TW` (or the shadcn MCP).
- Mount in Astro with a hydration directive, usually `client:visible` (`client:load` only if it's above the fold and must run immediately):
  `<SplitText client:visible text="..." />`
- Every animated island must respect `prefers-reduced-motion: reduce` and render the final, static state instead (check `window.matchMedia("(prefers-reduced-motion: reduce)")` or the component's own prop if it has one).
- The shadcn MCP suggests `pnpm dlx …` commands; pnpm isn't installed on this Mac, so run them with `npx` instead.
- React Bits files are plain source, so they must pass `npx tsc --noEmit` (Astro's strict tsconfig needs type-only imports, e.g. `import { type CSSProperties } from 'react'`).

### Installed React Bits components

Both are in `src/components/react/`, use GSAP, and already handle reduced motion (StrokeText jumps to the finished state; FoldText swaps the fold for a 0.2s fade). Tested on a dev page, no console errors.

- **StrokeText** (`StrokeText.tsx`): outline draws on, then the fill wipes in.
  - Single line of SVG text only, no wrapping: short phrases like "About me." or a pull-quote line.
  - It renders a `role="img"` span with `aria-label`, so put it **inside** the real heading tag: `<h1><StrokeText client:load text="About me." … /></h1>`.
  - Its defaults don't match the site: set `fontFamily`, `fontWeight`, `fontSize` (px number; it shrinks to fit narrower containers), `strokeColor` and `fillColor` (default stroke is purple).
  - With the defaults the fill only finishes about 4s after load. For a hero, shorten it (e.g. `drawDuration={1}` `fillDelay={0}`).
  - Without JS the SVG stays hidden: add a `<noscript>` text fallback inside the heading.
- **FoldText** (`FoldText.tsx`): text unfolds into place like creased paper.
  - Defaults are display-sized (80px, weight 800, tight tracking). For body text pass `fontSize="inherit" fontWeight="inherit" style={{ lineHeight: 1.55, letterSpacing: 0 }}`.
  - `splitBy="line"` splits on `\n` in the text, not on visual line wraps. Put explicit line breaks in the string for a line-by-line unfold.
  - Pieces start at opacity 0, so without JS the text is invisible: add `<noscript><style>[data-fold-piece] { opacity: 1 !important; }</style></noscript>` to the page’s head.

## The current design (live since 26 December 2026)

Manasi chose this look step by step. Keep it, and don't restyle anything unless she asks.

- **Layout**: one narrow column (`--col`, 760px) in the middle of the screen, white and empty on both sides. "[Designing digital experiences]" runs up the left edge on wide screens.
- **Type**: Instrument Sans for everything; DM Mono only for the small x-ray labels. She compared Alegreya Sans, Molengo and Fresca on 26 December and kept Instrument Sans. (The Design Styles page also loads each style's own typeface, for its samples only.)
- **Sizes**: only the steps `--t0` to `--t5` in `look.css`. Reading text is 16px (`--t1`) on every page.
- **Colour**: ink `#101314` on white, `--soft` grey for second lines, one hairline. No accent colour. Colour comes from the project pictures.
- **Homepage order**: tagline with her photo, role and buttons; project pictures; Services; Case studies; About me; My thesis; Process; Free tools; "Come, say hello."
- **Films and the Mind Palace** (poetry, blog, bookhouse, quotes, magazine) are linked only from the About menu (Mind Palace pages also link to each other), never on the homepage itself. The films are listed in `src/data/films.js` and shown on `src/pages/films.astro`; roles and names come from each film’s end credits.
- **Film files** (`public/web/films/`) are small web copies: 1280×720 H.264, under 50 MB each, with a `.webp` still of the same name. The phone number on the poster in Flat no. 34B is covered in the web copy: never replace it with the original. To test playback use a browser with H.264 (the bundled Chromium has none).
- **Motion**: the homepage's one moment is the x-ray box. Case studies have at most one of their own (the book's pages turn, the pile of screenshots sorts itself, the route draws itself on the map).

### The x-ray box (homepage)

A small box shows what lies under the finished work. `home.js` makes a second, dark copy of the page and shows only the part inside the box; the comments at the top of the file explain it.

- Every `.pic` on the homepage needs something underneath, given through `underneath()` in `index.astro`: a sketch or wireframe saved as `<name>-under.webp` next to the picture in `public/web/home/xray/` (same shape, white lines on dark), or for the field studies `report`, with words taken exactly from the case study.
- `sees` is the box's label. `at` is where the box rests, in % across and down; with a `report` it rests on the `key` sentence (`short` on phones). It must never rest on a face, and never on her portrait.
- Keep the box small. It follows the mouse; without one it moves between resting places as the page scrolls; with reduced motion it stays still.
- The hidden copy must line up exactly with the page. In grids write `minmax(0, 1fr)`, not `1fr`, or a picture that hasn't loaded yet stretches its column. After a layout change, jump down from the menu without scrolling and check that the box still shows the right spot.

## Design rules

These apply to every new page, section and component. When a request, a MotionSites prompt, or a React Bits default conflicts with them, the rules win; say what you changed.

### Nothing that looks AI-made
- No purple-blue gradients, no glassmorphism / frosted cards, no emoji icons, no sparkle ✨ icons.
- No "hero + 3 feature cards + testimonials" template, or any section stack that could be any startup's site.
- No generic stock phrases ("Unlock your potential", "Seamless", "Elevate").

### Typography leads
- Max **2 typefaces**: one expressive display face (serif or grotesk) and one quiet body sans.
- A clear type scale (pick a ratio and stick to it); no in-between sizes invented per section.
- Generous line-height for body text (≈1.5–1.7) and comfortable measure (≈60–75 characters).
- Hierarchy comes from size, weight and space before colour or boxes.

### Restrained palette
- Paper / off-white base, **one ink colour**, at most **one accent** — used sparingly, for one job.
- No extra decorative colours, no gradient backgrounds.

### Motion
- React Bits sparingly: **at most one signature motion moment per page**. Everything else is still.
- Always respect `prefers-reduced-motion`.

### Layout and content
- Asymmetric grids and intentional whitespace; avoid centred-everything and evenly repeated cards.
- Real content only. No lorem ipsum: use Manasi's real projects, writing and copy from `src/data/` and existing pages, or ask.

### Existing pages
All pages were moved to the current design in December 2026. If you find one that breaks a rule, point it out and ask before restyling it.

## Workflow

1. **Before building**: propose **2–3 distinct visual directions** (for each: type pairing, palette, grid idea, the one motion moment, and a one-line mood). Wait for me to pick one. Don't write code before that.
2. **Build** the chosen direction.
3. **After building, before showing me**: run the dev server (`.claude/launch.json` → `site`, port 4321), screenshot the page at desktop and mobile widths, and critique it against every rule above as a checklist (pass / fail + fix). Fix the failures, re-screenshot, then show me the result with the critique.

## MotionSites prompts

`design-prompts/` holds prompts pasted from motionsites.ai, one `.md` per prompt. Treat them as a starting direction only: rebuild with React Bits / shadcn and the rules above, never copy the look 1:1. See `design-prompts/README.md`.
