# Portfolio Manasi

Astro 5 site with hand-written CSS (`src/styles/site.css`), deployed on Netlify.
React is available **only as islands** for animated or interactive pieces (React Bits, shadcn/ui).

## Stack and where things go

- Pages and layouts: `.astro` files with plain CSS. Most pages use `src/layouts/SiteLayout.astro`.
- React components (shadcn, React Bits): `src/components/react/` (shadcn/ui primitives in `src/components/react/ui/`).
- Tailwind is used **only inside `.tsx`/`.jsx` files**. `src/styles/react-islands.css` loads Tailwind with no Preflight and scans only TSX/JSX, so it can't restyle the Astro pages. Don't add Tailwind classes to `.astro` files (they won't be generated) and don't add `@import "tailwindcss"` anywhere.
- Tokens for islands: `bg-paper`, `text-ink`, `bg-accent`, `font-display`, `font-sans`, `font-mono` (defined in `react-islands.css`, mirroring `site.css`).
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
  - Pieces start at opacity 0; `SiteLayout.astro` has a `<noscript>` style that shows them flat without JS.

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
Some existing pages predate these rules (e.g. `site.css` uses more than two families and more than one accent). Apply the rules to new work; if you touch an existing page, point out where it breaks a rule and ask before restyling it.

## Workflow

1. **Before building**: propose **2–3 distinct visual directions** (for each: type pairing, palette, grid idea, the one motion moment, and a one-line mood). Wait for me to pick one. Don't write code before that.
2. **Build** the chosen direction.
3. **After building, before showing me**: run the dev server (`.claude/launch.json` → `site`, port 4321), screenshot the page at desktop and mobile widths, and critique it against every rule above as a checklist (pass / fail + fix). Fix the failures, re-screenshot, then show me the result with the critique.

## MotionSites prompts

`design-prompts/` holds prompts pasted from motionsites.ai, one `.md` per prompt. Treat them as a starting direction only: rebuild with React Bits / shadcn and the rules above, never copy the look 1:1. See `design-prompts/README.md`.
