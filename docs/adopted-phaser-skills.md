# Adopted external Phaser game skills

This project uses the upstream Phaser Game Skills system as its specialist workflow reference.

- Upstream: https://github.com/LeanEntropy/threejs-phaser-game-skills
- Pinned source revision reviewed: `93cd04634ef9990e20a56e8aa03c2da78931df6c`
- Phaser package target in this repo: `phaser ^3.90.0`
- Official API contract: https://docs.phaser.io/api-documentation/3.90.0/

## Specialist routing

| Work | Upstream skill |
|---|---|
| Overall planning and phase gates | `phaser-game-director` |
| Rules, core loop, input and scene architecture | `phaser-gameplay-systems` |
| Visual direction, authored 2D art, rendering and scorecard | `phaser-aaa-graphics-builder` |
| HUD, menus, layout, touch and responsive UI | `phaser-game-ui-designer` |
| Runtime, scale, lifecycle and performance debugging | `phaser-debug-profiler` |
| Browser QA, screenshots and release verification | `phaser-qa-release` |

The upstream skill files and references are maintained at:
https://github.com/LeanEntropy/threejs-phaser-game-skills/tree/93cd04634ef9990e20a56e8aa03c2da78931df6c/phaser/skills

## Project-specific compatibility rules

The upstream skills are guidance, not permission to violate this repository's architecture:

1. Use Phaser 3.90 APIs only; verify unfamiliar calls against the 3.90 docs and installed declarations.
2. All player-facing game UI remains Phaser Canvas-only. Do not adopt the upstream optional DOM-overlay approach.
3. Keep game rules in pure TypeScript and rendering/input in Phaser Scenes.
4. Keep the existing independent-page Vite + TypeScript + Phaser architecture and GitHub Pages base path.
5. For every visual/layout change, use the UI responsive-fit and QA visual-verification checklists. Capture actual screenshots; don't infer visual success from DOM geometry or green CI alone.
6. For visual polish work, load the upstream graphics scorecard and implementation blueprint before implementation. Do not claim premium quality unless the scorecard and blocker checks support it.
7. Distinguish automated browser emulation from real iOS Safari / Android Chrome device sign-off.
8. Do not copy examples blindly: inspect Phaser version, Canvas-only constraints, input hit areas, lifecycle cleanup, and current project tests first.

## Required phase evidence

Every substantial game change should report:
- skills and reference files consulted (with pinned source revision);
- brief / intended layout and interaction states;
- files changed;
- unit, browser, viewport and production build results;
- screenshots for relevant states and viewports;
- visual scorecard / blockers;
- real-device checks and AI review as PASS, FAIL, or NOT RUN.

A build or deployment success is not a visual acceptance result.
