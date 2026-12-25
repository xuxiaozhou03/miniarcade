---
name: phaser-mobile-game
description: Build, review, and accept polished mobile-first 2D games using Phaser 3.90. Use when implementing Phaser scenes, touch input, responsive scaling, game feel, visual quality, automated gameplay tests, screenshots, or AI-assisted game acceptance.
---

# Phaser 3.90 Mobile Game Engineering Skill

## Mission

Deliver a complete, readable, responsive, touch-first game—not a web page with a canvas. A successful TypeScript build is necessary but never sufficient for acceptance.

## Version discipline

- This repository currently pins Phaser `^3.90.0`. Treat Phaser 3.90 documentation and installed TypeScript declarations as the API contract.
- Never copy Phaser 4 examples into Phaser 3 code without verifying equivalent APIs and types.
- Before using an unfamiliar API, inspect the Phaser 3.90 API docs and the installed package declarations/source. Record the relevant official URL in the change or review notes.
- Primary references:
  - https://docs.phaser.io/api-documentation/3.90.0/
  - https://docs.phaser.io/api-documentation/3.90.0/class/scale-scalemanager
  - https://docs.phaser.io/api-documentation/3.90.0/class/input-inputplugin
  - https://docs.phaser.io/api-documentation/3.90.0/class/tweens-tweenmanager
  - https://docs.phaser.io/api-documentation/3.90.0/class/scenes-sceneplugin

## Required workflow

### 1. Define the experience before coding

Write a one-page game brief containing:
- target player, primary device/orientation, session length;
- core loop in one sentence;
- start, playing, feedback, pause (if needed), completion and replay states;
- input rules, scoring rules, invalid-input behavior;
- visual references and an explicit art direction (palette, typography, shape language, material, lighting, motion);
- accessibility and reduced-motion considerations.

Create a screen/state inventory and an interaction matrix. Every visible control must have a defined action and feedback.

### 2. Verify the Phaser architecture

- Keep rules/state transitions in pure TypeScript modules; keep Phaser rendering and input in Scenes.
- Use Phaser Scene lifecycle and Scene plugins deliberately. Avoid unmanaged global listeners and timers.
- Use Scale Manager as the single authority for game canvas sizing. Do not fight it with CSS width/height overrides.
- Choose a logical game coordinate system based on the designed composition; test actual CSS display size and backing-store size on target DPRs.
- Validate touch hit areas, pointer behavior, safe areas, orientation changes and resize handling on real viewport profiles.
- Avoid rebuilding the entire display list for every small state change. Update/reuse Game Objects where practical.
- Guard input during transitions and asynchronous resolution; every timer, tween, listener and scene-owned object must have a clear lifecycle.
- Prefer data-driven card/entity definitions and deterministic random injection for tests.

### 3. Build game feel intentionally

For each important action define:
- anticipation / pressed state;
- action animation;
- success or failure feedback;
- audio feedback (respect browser gesture unlock rules);
- recovery to a stable interactive state.

Motion must communicate state, not decorate it. Use consistent timing/easing, avoid competing effects, and respect reduced-motion preferences where feasible.

### 4. Art direction and asset quality

- Establish design tokens before laying out screens: palette, spacing, typography scale, corner language, shadows, outlines and motion durations.
- Prefer coherent original assets or a coherent asset family over emoji and generic primitive rectangles as the final art direction.
- Check image resolution, aspect ratio, transparency, cropping, font loading/fallback and asset licensing.
- Every state (start, play, mismatch, match, completion) must look intentionally designed.
- Keep HUD hierarchy clear; game content must dominate. Do not add unnecessary web headers/navigation to an immersive game page.

### 5. Test at multiple levels

Required layers:
1. Pure logic tests: deterministic setup, matching/mismatch, duplicate selection, invalid IDs, lockout, scoring, completion, reset and edge cases.
2. Browser smoke/viewport tests are the first CI layer. Full gameplay E2E must additionally interact through real pointer/touch input, assert visible state changes, complete a whole round, replay, and collect console/page errors. A canvas-visible smoke test alone is not gameplay acceptance.
3. Device/viewport tests: at minimum a compact phone, a common phone, a tall phone and landscape; assert no clipping, overlap, unreachable controls or unintended scrolling.
4. Visual regression: capture named states with fixed browser/runtime and compare to reviewed baselines. Baselines are reviewed artifacts, not auto-updated to hide regressions.
5. Manual device spot-check: at least one real iOS Safari and one Android Chrome device before calling touch feel and rendering final.

### 6. AI-assisted acceptance

AI review is an additional reviewer, never a substitute for deterministic tests or human review.

Provide the reviewer with:
- the brief and art direction;
- viewport/device metadata;
- screenshots for every named state;
- browser test summary and console errors;
- interaction recording where available;
- changed-file summary and known limitations.

Require structured output:
- score each dimension from 0–5: art direction/cohesion, hierarchy/readability, mobile layout, interaction feedback, gameplay clarity/completeness, polish;
- cite screenshot/state evidence for every deduction;
- list blocking defects separately;
- distinguish observed defects from uncertain suspicions;
- provide actionable fixes, not generic praise.

Hard-fail regardless of score for: unplayable core loop, blocked controls, state deadlock, severe clipping/overlap, unreadable critical text, uncaught runtime errors, or broken completion/replay.
A suggested release threshold is 4/5 average with zero blockers. AI output must be stored as a CI artifact. If the model/API is unavailable, mark AI review as NOT RUN and block release when AI review is configured as required; never silently pass.

## Definition of done

A game is done only when:
- [ ] the brief and state/interaction matrix are satisfied;
- [ ] Phaser 3.90 APIs and lifecycle are verified;
- [ ] unit tests, browser gameplay tests and production build pass;
- [ ] viewport checks and reviewed visual baselines pass;
- [ ] AI review has no blockers and meets the agreed threshold (when enabled);
- [ ] manual mobile spot-check has been recorded;
- [ ] the release report links test evidence, screenshots and known limitations.

## Anti-patterns

- Do not equate “Phaser is imported” with “Phaser is used professionally”.
- Do not equate build success with playability or visual quality.
- Do not scale a low-resolution fixed canvas up and call it crisp.
- Do not combine CSS canvas sizing overrides with Phaser Scale Manager without a documented, tested reason.
- Do not ship placeholder emoji/primitive shapes as final art without an intentional art direction.
- Do not let AI self-grade without screenshots, evidence, blockers and reproducible test results.
- Do not claim tests, real-device checks or AI review ran unless they actually ran.
