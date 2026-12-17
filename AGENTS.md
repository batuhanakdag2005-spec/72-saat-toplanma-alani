# AGENTS.md — 72 Saat: Toplanma Alanı

Persistent project rules for Antigravity CLI (`agy`). No YAML frontmatter. Loaded automatically from the repository root.

References: Rules https://antigravity.google/docs/rules/ · CLI modes https://antigravity.google/docs/cli/modes/ · Three.js docs https://threejs.org/docs/ · Story, rules and room/phone design: `KURGU.md` · Schedule: `PLAN.md`

## Project summary

**72 Saat: Toplanma Alanı** is a short earthquake-preparedness game set in Taşdelen (Çekmeköy, Istanbul). It is a 3D browser game built with Three.js: first-person in the house; in the street a third-person camera follows a simple primitive player character (V switches to first-person). Simple stylised primitive figures may appear in the street. A big quake happened, power is out, the player is at home, the family waits at the neighborhood assembly area, and the phone is at 15%. The player collects items, leaves the house, follows a route and reaches the family.

Flow (build one step at a time; details in `KURGU.md`):

1. **Start screen** (HTML): title, "Başla", battery text.
2. **3D house:** small imaginary house with 2 rooms (Yatak Odası, Salon-Mutfak). Collect up to 10 of 14 items; each pick shows right/wrong feedback from official AFAD guidance.
3. **3D neighborhood:** small simplified area inspired by a real Taşdelen route. **Route, layout, obstacles (1–2) and the alternative route are TBD** until the student sends photos. Do not invent street details.
4. **Family reunion** scene, then a **score-based result screen**.
5. Phone (T key): flashlight, simple in-game minimap, SMS, call. Battery economy is in `KURGU.md` §4 (confirmed by the student on 7 Dec 2026).

Not in v1: real assembly-area map (Leaflet/OSM), NPC AI, combat, open world, multiplayer, mobile controls, imported or rigged character models (simple stylised primitive street figures, and one simple primitive player character in the street, are allowed). Sound is optional/out.

Student project for a Web Design & Programming course. The author is a beginner (Java / OOP / Git basics; first real web project). Prefer the simplest solution that works. Explain changes in simple language.

## What this project is not

- No in-game AI agent, chatbot, or LLM character.
- **No Google Maps, Street View, Google Earth imagery, or Maps API.** No internet images unless the student confirms a clearly free license (CC0 / CC-BY) and it is credited. Real-photo textures come later and only from the student's own photos.
- **No third-party asset pack (e.g. Kenney) until its license is verified** and the student agrees.
- No invented preparedness facts, item lists, or safety advice. No invented street, building or route details.
- No scraping or copying private e-Devlet data. Link to the official lookup page only.
- No build step, bundler, framework, or npm. No backend, database, or API keys.
- No real address of the student's home anywhere. The house is imaginary.
- No gore, blood, fire, smoke, injured, lying or dead figures, realistic faces, or license plates. Simple stylised primitive figures (box/cylinder bodies, box or cylinder heads, flat colours, simple flat eyes and mouth allowed) are allowed in the street; all are healthy and standing, walking or running. Street damage is moderate and calm: debris at building bases and road edges, fallen pieces, cracks; the walking line stays at least 2.5 m clear. No collapsed buildings.

## Official sources and game text

Preparedness facts come only from official AFAD (or AFAD-published e-Devlet) sources recorded in `content/` with URL and date checked.

- AFAD kit guidance: https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali
- AFAD kit reminder: https://www.afad.gov.tr/afet-cantaniz-hazir-olsun-ki-caniniz-sag-olsun
- Istanbul AFAD first 6 hours: https://istanbul.afad.gov.tr/deprem-sonrasi-ilk-6-saate-dikkat---basin-bulteni
- e-Devlet assembly-area lookup: https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama

If a fact cannot be traced to an official AFAD page, do not put it in the game. Ask the student.

**Source of truth for game text:** `content/esyalar-ve-kararlar.md`. Copy item names, correct/wrong flags, feedback texts, decision situations, options and explanations **verbatim** (exact Turkish and punctuation, including ’ and «»). Do not shorten, rephrase, or add reasons. Allowed exceptions: (1) in decision 2's situation text, `%15` may be replaced by the live battery value; (2) the **`room` field** of items: the "Oda" column in the content file was a game-design choice for an older 6-room draft. The 3D house has **2 rooms**; the item-to-room mapping is in `KURGU.md` §5 and lives only in `js/data/houseData.js`. Do not edit `content/` unless asked.

Game-design text (battery costs, phone messages, score) is **not AFAD**. Never present it as an AFAD recommendation.

## Tech stack

- **HTML, CSS, vanilla JavaScript as ES modules** (`<script type="module">`). No framework.
- **Three.js pinned to 0.187.0** from jsDelivr via an import map in `index.html`. Do not change the version. Allowed APIs: `Scene`, `PerspectiveCamera`, `WebGLRenderer`, `Mesh`, `Group`, `InstancedMesh`, `Object3D`, `BoxGeometry`, `CylinderGeometry`, `ConeGeometry`, `TorusGeometry`, `MeshLambertMaterial` / `MeshBasicMaterial`, `AmbientLight`, `DirectionalLight`, `HemisphereLight`, `SpotLight`, `Fog`, `TextureLoader`, `Raycaster`, `PointerLockControls`. No WebGPU, postprocessing, physics engine, or GLTF models unless asked. Tutorials may use older APIs; check the docs when unsure.

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
  }
}
</script>
<script type="module" src="js/main.js"></script>
```

- The import map comes before any module script.
- **Local testing:** browsers do not load ES modules from `file://`. Run `npx.cmd http-server -p 8000 -c-1` and open `http://localhost:8000` (no Python on this PC; Live Server is not used). Public host: **GitHub Pages** (https). Never tell the student to double-click `index.html`.
- UI text is **Turkish**. Code identifiers (files, functions, CSS classes) are **English**. Comments are short, in simple Turkish.

## Folder structure

Keep this layout; do not invent deeper trees without asking.

```
/
  AGENTS.md  KURGU.md  PLAN.md  README.md
  index.html
  css/style.css
  js/
    main.js              # entry module: screens, scene switching
    streetPhase.js       # mahalle başlangıcı ve varış
    core/  battery.js  hud.js  engine.js  controls.js  followCamera.js
    data/  houseData.js  decisionData.js  streetEventData.js
    scenes/  house3d.js  houseLighting.js  houseLayout.js  houseFurniture.js  houseItems.js  itemModels.js  houseExit.js  street3d.js  streetPaths.js  streetLayout.js  streetRoads.js  streetBuildings.js  streetProps.js  streetQuake.js  streetLighting.js  streetEvents.js  streetPeople.js  streetPeopleDraw.js  streetEventsExtra.js  streetDamage.js  streetPlayer.js  streetAtmosphere.js
    ui/  bag.js  phone.js  exitDialog.js  streetEvent.js  resultScreen.js
  assets/textures/       # later, student's own photos only
  content/               # AFAD-sourced facts
```

- The old 2D prototype (`js/house.js`, old `js/houseData.js`) lives only in git tag `v0-2d-prototype`. `houseData.js` moved to `js/data/` in step 2 and `house.js` was deleted in step 3 after its bag logic was ported to `js/ui/bag.js`.
- Do not overwrite `AGENTS.md`, `KURGU.md`, `PLAN.md` unless the student asks.

## Coding conventions

- Small readable files. If a JS file passes ~200–250 lines, split by feature. `const` / `let`, no `var`.
- **Scene contract:** each scene exports `createXScene(context)` returning `{ scene, camera, update(dt), dispose() }`. `main.js` owns screen switching; scenes never touch each other. `dispose()` frees geometries, materials, textures, listeners and stops animation.
- Semantic HTML. Interactive UI is a real `<button>`. Overlays (feedback, bag, phone, pause, result) are HTML, not drawn in 3D. **No `innerHTML` with dynamic strings**; use `textContent` and DOM APIs. When a list re-renders, keep keyboard focus on a sensible element.
- **Battery:** only `js/core/battery.js` holds the value. API: `getBattery()`, `spendBattery(amount)`, `onBatteryChange(callback)`, `resetBattery()`. Start 15, never below 0. `hud.js` renders from `onBatteryChange`, also as text "Şarj: %X". Costs live as named constants in one place.
- **Confirmed economy (game design, confirmed 7 Dec 2026; see `KURGU.md` §4):** flashlight = 1% on first entry to each room; map open = 2%; SMS = 1% (first SMS adds score); voice call = 3% and never connects (network load); at 0% the phone is off (map and messages disabled) but the game stays finishable; picking items and walking are free; wrong choices never change the battery. Do not change these numbers on your own.
- **Controls:** WASD and arrow keys move, mouse look via PointerLock, **E** interact, **B** bag, **T** phone, **C** crouch during the aftershock event (street), **V** switches third-person and first-person (street), **Shift** sprints (street), **Esc** pause (pointer released, focusable "Devam et" button). Show only the keys that work in the current step. Desktop only.
- **Performance:** low-poly boxes, shared geometries/materials, no shadow maps, `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`, ≤~200 meshes per scene, loop paused when the game is paused or the tab is hidden.
- **Accessibility:** good contrast; meaning never by color alone (✓ Doğru / ✕ Yanlış with words); visible focus; every HTML panel operable with Tab/Enter; battery also as text; respect `prefers-reduced-motion`.
- Comment only when the reason is not obvious. Do not reformat unrelated files. Change only what the current task needs. No new dependency, library, or font without asking.

## Workflow for the agent (agy)

1. For every new feature or non-trivial change, start in **plan mode** (`agy --mode=plan`). Present a short plan with the files you will touch; write no code until the student approves.
2. After approval, implement in **accept-edits** mode. It still asks before terminal commands.
3. **Never use auto mode.** If a session starts in auto, tell the student to switch before editing.
4. Small steps: one feature or scene at a time. Do not scaffold the whole game in one pass.
5. After changes, explain briefly in simple Turkish: what changed, which files, and how to test it over the local server.
6. **Do not run any git command** (no commit, push, add, mv, rm, tag). The student runs Git. Move or delete files only when the task says so.
7. If unsure, ask. Do not guess AFAD content, street details, folder layout, or new libraries.

## Definition of done

- Works over the local server and on GitHub Pages (https); no build command.
- No console errors on the tested path; Esc pause works; `dispose()` done on scene switch.
- UI text Turkish; game text matches `content/` exactly.
- Battery behavior, if touched, matches the rules above and the HUD shows the same value everywhere.
- Files stay small; no new dependency; new preparedness text has a source entry in `content/`.
