# Contributing to OpenBreadboard

Thank you for helping improve **OpenBreadboard**, an open-source PCB design studio, SPICE/MNA circuit simulator, and board-level electronics repair trainer.

## Local Development

Requirements: Node.js 20.19+ or 22.12+ (required by Vite 8) and a WebGPU-capable browser (Chrome/Edge 113+, Safari 26+, or Firefox 141+ Windows / 145+ Apple Silicon).

```bash
npm install
npm run dev         # Start local Vite dev server
npm run typecheck   # TypeScript verification
npm run lint        # Biome static checks
npm test            # Full circuit physics, Gerber, i18n, and UI test suites
npm run build       # Production build (emits dist/, /en/, static docs, and sitemap.xml)
```

## Contributing Custom Boards & Repair Mods

You don't need to modify the simulator core to add new repair challenges:
- Package a KiCad `.kicad_pcb` or OpenBoardView `.brd` layout alongside `mod.json` following `docs/MODDING.md`.
- Start with the bundled example in `public/examples/starter-kit.zip`.
- Open an Issue or Pull Request on [GitHub](https://github.com/merx666/openbreadboard/issues) to propose new open-hardware repair scenarios or part models.

## Code Guidelines

- Keep physics and solver logic strictly deterministic and test-covered under `test/`.
- Do not add speculative/unmodeled electronic claims in documentation or UI copy.
- Ensure all pull requests pass `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
