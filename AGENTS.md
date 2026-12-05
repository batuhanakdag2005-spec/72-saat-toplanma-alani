# AGENTS.md — 72 Saat: Toplanma Alanı

Persistent project rules for Antigravity CLI (`agy`). This file has no YAML frontmatter. Antigravity loads it automatically from the repository root and keeps it always on.

Official references:

- Rules: https://antigravity.google/docs/rules/
- Skills: https://antigravity.google/docs/skills/
- CLI modes: https://antigravity.google/docs/cli/modes/
- Getting started: https://antigravity.google/docs/getting-started/

## Project summary

**72 Saat: Toplanma Alanı** is a short earthquake-preparedness web game set in Taşdelen (Çekmeköy, Istanbul). A quake has just happened. The player's phone battery is at 15%, and they must reach their family at an assembly area.

Game flow (build in this order, one step at a time):

1. **House scene:** The player moves room by room and picks 10 items. Each pick gets immediate right/wrong feedback based on official AFAD guidance.
2. **Neighborhood route:** Three decision points on a simple illustrated Taşdelen scene (one clickable drawing or a Tiled scene — not Google Maps screenshots).
3. **Result card:** A short summary of what the player packed, which decisions they made, and how much battery remains.
4. **Real map:** A Leaflet + OpenStreetMap map showing `emergency=assembly_point` points, plus a link to the official e-Devlet AFAD assembly-area lookup. The page must say that OSM data may be incomplete and that **AFAD / e-Devlet is the official source**.

Core mechanic: the 15% battery is real. Every meaningful action costs charge. If charge reaches 0%, the phone "dies" and the player should see a clear, calm consequence (for later implementation — do not invent this behavior until asked).

This is a student project for a Web Design & Programming course. The author is a beginner (Java / OOP / Git basics; first real web project). Prefer the simplest solution that works. Explain changes in simple language.

## What this project is not

- Do not add an in-game AI agent, chatbot, or LLM character.
- Do not use Google Maps screenshots, Google Street View, or the Google Maps JavaScript API.
- Do not invent preparedness facts, item lists, or safety advice.
- Do not scrape or copy private e-Devlet data. Link to the official lookup page only.
- Do not add a build step, bundler, framework, or npm dependencies unless the student explicitly agrees.

## Official sources

Preparedness facts must come from official AFAD (or AFAD-published e-Devlet) sources. Record every fact in a content file under `content/` together with the exact source URL and the date it was checked.

Primary links:

- AFAD home: https://www.afad.gov.tr/
- AFAD emergency kit guidance: https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali
- AFAD emergency kit reminder: https://www.afad.gov.tr/afet-cantaniz-hazir-olsun-ki-caniniz-sag-olsun
- Official e-Devlet assembly-area lookup: https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama
- Istanbul AFAD page confirming the e-Devlet lookup: https://istanbul.afad.gov.tr/toplanma-alanina-erisim

OpenStreetMap / Leaflet (for the final map only, and only when that feature is requested):

- Leaflet: https://leafletjs.com/
- OSM assembly-point tag: https://wiki.openstreetmap.org/wiki/Tag:emergency%3Dassembly_point

If a fact cannot be traced to an official AFAD page, do not put it in the game. Ask the student instead.

## Tech stack

- Plain **HTML, CSS, and JavaScript**. No framework (no React, Vue, Svelte, etc.).
- No bundler and no build step (no Vite, webpack, npm scripts, TypeScript compile step). The site must open as static files and deploy on **GitHub Pages** from the repository root.
- Leaflet is allowed later, loaded from the official Leaflet CDN (or a local copy of the official dist files). Do not add it until the map phase.
- No backend, no database, no API keys.
- UI text is **Turkish**. Code identifiers (file names, function names, CSS classes) are **English**. Comments are short and in **simple Turkish**, so a beginner can follow them.

## Folder structure

Keep this layout. Do not invent a deeper tree unless there is a clear reason and the student agrees.

```
/
  AGENTS.md
  README.md
  index.html
  css/
    style.css
  js/
    main.js
  content/          # AFAD-sourced facts, item lists, decision text, with source URLs
  assets/           # images and other static media (add when needed)
  data/             # later: OSM points or other static JSON (add when needed)
```

- Put project skills (when they exist) in `.agents/skills/<skill-name>/SKILL.md`.
- Optional extra rules go in `.agents/rules/*.md` and must start with YAML `trigger` frontmatter. Prefer keeping standing rules in this `AGENTS.md` instead.
- Do not overwrite `AGENTS.md` unless the student asks you to update the rules.

## Coding conventions

- Write small, readable files. If a JS file grows past roughly 200–250 lines, split it by feature (for example `js/battery.js`, `js/house.js`) rather than building a framework.
- Use semantic HTML (`header`, `main`, `button`, `nav`). Give interactive elements a real `<button>` or `<a>`, not a clickable `div`.
- Keep CSS simple: clear class names, no CSS-in-JS, no utility framework unless agreed.
- Vanilla JavaScript only. Use `const` / `let`, no `var`. Prefer functions and small modules over classes unless a class clearly helps.
- Do not use `innerHTML` with untrusted or dynamic strings. Prefer `textContent` and DOM APIs.
- The battery value is the source of truth in one place (for example a single module or object). The on-screen indicator must always reflect that value.
- Start the battery at **15%**. Do not silently change the starting value.
- All visible text is Turkish, including buttons, feedback, errors, and the result card.
- Accessibility basics (required, not optional):
  - Sufficient color contrast; do not convey meaning by color alone.
  - Visible focus styles on buttons and links.
  - Keyboard support: the game must be playable with Tab and Enter, not only a mouse.
  - Images need `alt` text. Decorative images use empty `alt=""`.
  - The battery indicator should also be available as text (for example "Şarj: %15").
- Do not add comments that narrate obvious code. Comment only when the reason is not obvious.
- Do not add dependencies, libraries, fonts-from-npm, or build tools without asking. A single official CDN stylesheet/script (Leaflet, later) is the exception when that feature is in scope.
- Do not reformat unrelated files. Change only what the current task needs.

## Content rules

- Every preparedness fact, item judgment (right/wrong), and safety recommendation must come from an official AFAD source and must be recorded in `content/` with:
  - the fact or item,
  - why it is correct or incorrect (in Turkish, close to the official wording),
  - the source URL,
  - the date checked.
- Never invent kit items, evacuation advice, or assembly-area locations.
- The map must include a visible disclaimer: OSM may be incomplete or outdated; the official source is AFAD via e-Devlet. Link to: https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama
- Tone: calm, respectful, and practical. This is a sensitive topic. No shock imagery, no blame, no dark humor about death or injury.
- The game teaches preparation. It is not an official warning system and must not look like one.

## Workflow for the agent (agy)

The student works like this and you must follow it:

1. For every new feature or non-trivial change, start in **plan mode** (`agy --mode=plan`, or Shift+Tab until the status bar shows `plan`). Present a short plan first. Do not write code until the student reviews the plan.
2. After the plan is approved, implement in **accept-edits** mode (`agy --mode=accept-edits`, or Shift+Tab until the status bar shows `accept-edits`). This auto-applies workspace file edits but still asks before running terminal commands. The student will approve or deny those commands.
3. **Never use auto mode.** Do not suggest `--mode=auto`. If the session started in auto (the CLI default where auto is available, as of v1.5.7), tell the student to switch away with Shift+Tab before you edit anything.
4. Work in small steps. One feature or one scene at a time. Do not scaffold the entire game in a single pass.
5. After changes, explain in a few short Turkish-friendly, simple English or mixed sentences: what you changed, which files, and how the student can test it in the browser (open `index.html`).
6. Do not run `git commit` or `git push` unless the student explicitly asks you to. The student runs Git commands themselves.
7. If you are unsure, ask. Do not guess AFAD content, folder layout, or new libraries.

## Definition of done for a feature

- The feature works by opening `index.html` in a browser (no build command).
- UI text is Turkish.
- Battery behavior, if touched, is consistent and visible.
- No new dependency was added without agreement.
- New preparedness text has a source entry in `content/`.
- The student can test the path without a console error.
