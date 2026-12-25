# Phaser Lab

An isolated, evidence-producing experiment workspace for Phase 2. It does not replace the product game or the Phase 1 research documents.

## Baseline

- Phaser: 4.3.0 (exactly pinned)
- Language: TypeScript
- Bundler/dev server: Vite
- Browser automation: Playwright + Chromium
- CI: GitHub Actions workflow `.github/workflows/phaser-lab.yml`

## Commands

```bash
npm install
npm run dev
npm run build
npx playwright install chromium
npm run test:e2e
```

## Evidence

The smoke test verifies that Phaser boots without uncaught page errors at a narrow mobile viewport and a desktop viewport. It saves screenshots and Playwright reports under `test-results/` and `playwright-report/`; CI uploads them as the `phaser-lab-test-evidence` artifact.

This is only a P0 infrastructure smoke test. It does **not** prove that Phaser UI/layout is suitable, nor does it count as completion of E01/E02. Those experiments will add task-based layouts, geometry assertions, input checks and human visual review.

## Official references

- [Phaser installation and Create Game CLI](https://phaser.io/oss/docs/phaser/getting-started/installation)
- [Phaser 4.3.0 Agent Skills](https://github.com/phaserjs/phaser/tree/master/skills)
- [Version-pinned Phaser 4.3.0 skills](https://phaser.io/skills/v4.3.0)

The current scaffold is a deliberately small Vite baseline. The official Create Phaser Game CLI is interactive and supports several framework/bundler combinations; its generated templates will be inspected and compared before deciding whether to replace or retain this minimal setup.

## P1 UI comparison

The same minimal 8×8 board/HUD scene can be opened through query variants:

- `/?ui=native` — Phaser Game Objects with hand-written positioning.
- `/?ui=rex` — Rex UI Sizer for HUD layout, with Phaser Game Objects for board tiles.
- `/?ui=pixui` — Phaser PixUI component tree and flex-style layout.
- `/?ui=dom` — official Phaser DOM Element overlay with HTML/CSS HUD and semantic modal; Canvas continues to render the board.
- Default `/` remains the P0 baseline smoke scene.

Playwright now boots each candidate at a narrow mobile viewport and a desktop viewport, capturing screenshots and checking for uncaught page errors. This is a first integration smoke test only; later P1 experiments must add geometry, text wrapping, modal/input blocking, scrolling, and keyboard/accessibility checks.

PhaserJSX is intentionally not installed in this experiment workspace pending license review: its current repository/package metadata states GPL-3.0-only.
