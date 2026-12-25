# Official Phaser Agent Skills adoption record

- Source repository: https://github.com/phaserjs/skills
- Pinned source tag: `v4.3.0`
- License: MIT (license text vendored at `.agents/skills/PHASER-SKILLS-LICENSE.md`)
- Installed skills: 33 `SKILL.md` files under `.agents/skills/`
- Purpose: use Phaser-maintainer-authored, version-matched guidance instead of relying on remembered Phaser 3 patterns or inventing project conventions.

## Skills directly consulted during P1

- `phaser4-core`: use as the entry point for all Phaser 4 tasks; documents removed v3 APIs, renderer fallbacks, event constants, and Scene SHUTDOWN cleanup.
- `scale-and-responsive`: documents Scale Manager modes and resize lifecycle; our lab uses RESIZE and tests several viewport sizes.
- `groups-and-containers`: informs composite HUD/modal object organization and display-order assumptions.
- `input-keyboard-mouse-touch`: informs pointer and keyboard handling and input cleanup.
- `text-and-bitmaptext`: confirms Phaser Text behavior and the supported `getWrappedText()` API used by the native modal's bounded line-window scroller.
- `masks-and-stencils`: important Phaser 4 distinction: v3 `setMask` / BitmapMask patterns are not valid; GeometryMask is Canvas-only, while the v4 Mask filter is WebGL-specific. The first native clipping attempt was therefore discarded.
- `render-textures`: documents RenderTexture's queued drawing and explicit `render()`; an attempted RenderTexture text viewport was visually rejected and replaced with a simpler bounded line-window scroller.

## Concrete effect on the experiment

The first native Phaser modal attempted a v3-style geometry-mask pattern. It did not provide a renderer-safe result. The official v4 core/masking guidance exposed the compatibility problem, so the native comparison now uses a four-line text window with pointer-drag and wheel scrolling instead of relying on a renderer-specific mask.

PixUI's custom Phaser Text adapter uses the documented Text APIs because PixUI's built-in Text component is BitmapText-oriented. Its intrinsic measurement and fixed-width behavior are explicitly tested by screenshots.

Rex UI's scrollable panel is populated using FixWidthSizer and explicitly laid out. The scroll panel is tested with wheel input and a visible slider.

DOM/CSS uses semantic HTML controls, native overflow scrolling, focus handoff, a Tab focus trap, and Escape dismissal. This is a useful accessibility comparison against canvas-only controls.

## Status and limitations

- The 33 official skills are vendored and version-pinned; `AGENTS.md` instructs future agents to read the core skill and task-specific skills before Phaser changes.
- Installation is not proof of quality. Skills still need to be evaluated against real tasks, including a later controlled comparison of agent output with and without the skills.
- These skills cover Phaser engine APIs. They do not replace game design, UI/UX, accessibility, Playwright, or project-specific workflow guidance.
