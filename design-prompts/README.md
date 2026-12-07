# Design prompts

Prompts pasted from [motionsites.ai](https://motionsites.ai), kept here as starting points.

## How to add one

- One prompt per `.md` file, named after what it is, in kebab-case: `editorial-hero-split.md`, `scroll-story-case-study.md`.
- Paste the prompt as-is, and put the source URL on the first line so you can find it again:

  ```md
  Source: https://motionsites.ai/...

  <pasted prompt>
  ```

- Optional: add a `## My notes` section at the end with what you liked about it (the layout, a transition, the pacing) and what you didn't.

## How Claude uses them

When you say something like *"use design-prompts/editorial-hero-split.md for the about page"*:

1. The prompt is a **starting direction only**, never a spec to copy 1:1.
2. Claude rebuilds the idea with React Bits / shadcn components and this project's own tokens.
3. Every rule in [`CLAUDE.md`](../CLAUDE.md) still applies. Where the prompt conflicts with a rule (a purple gradient, glass cards, three feature cards, several motion effects), the rule wins and Claude says what it changed.
4. Claude still proposes 2–3 visual directions first and waits for you to pick one.
