# AGENTS.md — OpenBreadboard

Context for coding agents (Claude Code, Codex, Gemini). `GEMINI.md` is a symlink to this file.

## What it is

OpenBreadboard is a browser app (TypeScript + Vite, no UI framework) for PCB design, SPICE/MNA
circuit simulation and board-level repair training. The bench renders with WebGPU; the circuit is
solved in a Web Worker. Site: https://openbreadboard.online (homepage `/`, bench `/app.html`,
modding guide `/modding.html`, English mirror `/en/`, Polish SEO pages generated at build time).

## Commands

| Task | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Typecheck | `npm run typecheck` |
| Lint (Biome) | `npm run lint` |
| Unit tests (`node:test` + tsx) | `npm test` |
| Production build | `npm run build` |
| Smoke test of the built app (headless Chromium, WebGPU) | `npm run build && npm run smoke` |
| Bundle size budget (gzip, per chunk) | `npm run build && npm run size` |

All of typecheck, lint, test, build, size and smoke run in CI (`.github/workflows/ci.yml`) and must pass.
On Linux the smoke test uses Playwright's Chromium with the SwiftShader WebGPU adapter. Install it
once with `npx playwright-core install --with-deps chromium` (CI does this), or set `CHROME_PATH`
to use a browser you already have.

## Layout

- `src/main.ts`, `app.html` — bench entry; `src/ui/app.ts` is the main `PcbApp` controller.
- `src/ui/` — panels, modals (lazy-loaded), workbench tools (`tools/`), tutorial, touch input.
- `src/ui/boardCreator.ts` — OpenBreadboard Studio (board editor), lazy-loaded.
- `src/spice/` — MNA engine, device models, power tree, golden-board reference; `solveWorker.ts` runs it off the main thread.
- `src/sim.ts`, `connectivity.ts`, `faults.ts`, `rework.ts`, `thermal.ts`, `scope.ts` — bench physics and rework model.
- `src/render/` — WebGPU renderer, meshes, shaders, camera.
- `src/io/` — KiCad, OpenBoardView `.brd`, Gerber/Excellon, BOM, PDF import/export.
- `src/scenarios/`, `src/boards/`, `src/tickets/` — built-in challenges, board presets, service-desk tickets.
- `src/mods/` — data-only community mods (`openbreadboard-mod/1`); mods never contain code.
- `src/i18n/` — Polish (default) and English UI strings; `src/home/` — homepage; `src/seo/` — static SEO pages and sitemap.
- `public/demos/` — open-hardware demo boards (own licences, see `public/demos/NOTICE.txt`).
- `src/progress.ts` — export / import of player progress (localStorage) as a JSON backup.
- `test/` — unit tests (`*.test.ts`); `scripts/` — demo/mod/video builders and the smoke test.

## Conventions

- Keep solver and physics code deterministic and covered by tests in `test/`.
- Every user-visible string goes through `src/i18n` in both Polish and English.
- Escape any data that comes from boards, mods or user input before putting it in HTML (`esc()`).
- Make focused changes; keep existing comments and formatting.
- Don't put unmodelled electronics claims in docs or UI copy.
- The UI/UX layer is due for a redesign: prefer putting new logic in plain modules that the new UI can reuse rather than deeper into `app.ts`.
