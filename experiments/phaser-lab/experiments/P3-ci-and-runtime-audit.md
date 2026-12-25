# P3 CI and runtime systematic audit

Audit date: 2026-12-25
Scope: Phaser Lab CI workflow, TypeScript/Vite build, Phaser 4.3.0 audio typings, P3 scene, P3 Playwright scenarios, artifact evidence.
Status: audit findings confirmed; remediation and re-verification pending.

## Executive result

Run #139 reaches dependency installation and Chromium installation successfully, then fails during the TypeScript build. Its captured `build.log` contains one compiler error:

```text
src/scenes/PresentationScene.ts(261,13): error TS2339:
Property 'setRate' does not exist on type 'BaseSound'.
```

The attempted change from `rate` to `setRate()` was not a valid fix because the scene stores sounds as `Phaser.Sound.BaseSound[]`. Phaser 4.3.0's type declarations define `BaseSoundManager.add()` as returning `BaseSound`; the base class does not declare per-sound rate setters. The official audio Skill documents per-sound `setRate()`, but that method belongs to concrete sound implementations, not the declared return type of `add()`. The supported cross-backend solution for this experiment is to set `rate` in each sound's `SoundConfig` when calling `add()`.

## Evidence

- Run #139: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51804869920
- Captured artifact: `phaser-lab-test-evidence`, containing `build.log` and `package-lock.json`.
- Phaser version pinned in package and lockfile: `4.3.0`.
- Official pinned Phaser source type declarations: `types/phaser.d.ts` at tag `v4.3.0`.
- Local official skill: `.agents/skills/audio-and-sound/SKILL.md`.

## Findings

### F01 — Blocking: BaseSound type does not expose per-instance rate setter

Severity: P0 / build blocker.
Evidence: `SoundManager.add()` returns `Phaser.Sound.BaseSound`; `BaseSound` does not declare `rate` or `setRate()`. The implementation calls `setRate()` through a `BaseSound[]`.
Action: supply `rate` in the `SoundConfig` passed to `this.sound.add()`; retain the base type for backend-neutral lifecycle operations.

### F02 — Documentation/type boundary was not checked

Severity: P1 / process defect.
Evidence: the skill describes per-sound `setRate()`, while the manager factory's public TypeScript return type is the narrower `BaseSound`. A skill example cannot be assumed to type-check when used through a broader factory return type.
Action: for engine APIs, cross-check (1) pinned skill, (2) pinned source/type declaration, and (3) actual call-site static type before implementation. Record mismatches in the research notes.

### F03 — CI hides later-stage health while typecheck fails

Severity: P1 / observability.
Evidence: the workflow combines `tsc -b` and `vite build` in one `npm run build` step. A type error prevents Vite build, bundle analysis and every Playwright scenario from running.
Action: split typecheck and Vite production build into separately logged CI steps while preserving the aggregate local `npm run build` command. Upload both diagnostic logs even on failure.

### F04 — P3 browser coverage does not explicitly prove WebGL

Severity: P1 / evidence gap.
Evidence: the animation test uses default `Phaser.AUTO` and does not assert `data-renderer=webgl`; the Canvas test explicitly asserts Canvas. Therefore the current test suite cannot claim explicit WebGL coverage.
Action: add a forced WebGL scenario and assert the renderer selected. Keep Canvas as a separate scenario. If CI cannot provide WebGL, record it as an environment limitation rather than silently treating AUTO as WebGL.

### F05 — Scene shutdown can leave one-shot audio alive

Severity: P1 / lifecycle risk.
Evidence: the combo one-shot sound is created through the game-level Sound Manager and is not retained in a scene-owned collection. The shutdown handler only stops/destroys `loopSounds`. Phaser's Sound Manager outlives a Scene.
Action: track transient combo sounds and stop/destroy them on Scene SHUTDOWN; remove them from the collection on completion.

### F06 — P3 audio assertions are narrower than the report wording

Severity: P2 / coverage gap.
Evidence: Web Audio checks unlock, concurrent playback, global mute, pause/resume and stop; HTML5 Audio checks unlock and concurrent playback, pause/resume and stop, but does not check mute. Automated tests do not establish subjective sound quality or physical speaker output.
Action: add HTML5 mute coverage if the same behavior is supported; explicitly state that tests establish browser state/behavior, not subjective audio quality or speaker output.

### F07 — Screenshot evidence is generated but not a human visual verdict

Severity: P1 / validation boundary.
Evidence: Playwright saves screenshots, but CI success alone does not inspect composition, clipping, visual parity, or effect quality.
Action: keep technical test status and visual-review status separate. Review screenshots from both renderers at compact mobile, mobile and desktop sizes before marking visual pass.

### F08 — Broader browser/device coverage remains intentionally limited

Severity: P2 / known limitation.
Evidence: workflow installs Chromium only; touch is emulated in Chromium. There is no Firefox/WebKit matrix or physical iOS/Android device run.
Action: record the environment boundary. Add browser matrix only where it improves confidence without turning this engine capability experiment into an unsupported claim of physical-device validation.

## CI pipeline audit

- Dependency installation: Run #139 passes `npm ci`.
- Browser installation: Run #139 passes Chromium installation.
- TypeScript: fails at F01.
- Vite production bundle: not reached.
- Bundle report: not reached.
- Playwright: not reached.
- Artifact upload: succeeds and now includes `build.log`.
- Workflow path filters: watch the Phaser Lab tree and workflow file; changes elsewhere in the repository do not trigger this isolated experiment workflow.
- Lockfile: lockfile v3 is committed; `npm ci` enforces it.
- Package scripts: bundle report script path matches `scripts/report-bundle-sizes.mjs`.

## Acceptance gates after remediation

1. `npm ci` succeeds from a clean checkout.
2. TypeScript check succeeds as its own CI step.
3. Vite production build succeeds as its own CI step.
4. Bundle report is generated and uploaded.
5. Full Playwright suite runs to completion.
6. WebGL and Canvas are explicitly identified and both tested, or a precise environment limitation is recorded.
7. P3 screenshots are reviewed; technical and visual status are reported separately.
8. Scene shutdown leaves no scene-owned active audio behind.
9. The experiment report and coverage matrix reflect only evidence actually collected.

## Current conclusion

P3 remains **BLOCKED / NOT VERIFIED** until all acceptance gates above are met. This audit does not convert the current failure into a pass.


## Run #141 diagnosis and Run #142 verification

### Run #141 failures

Run #141: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51805521107

The typecheck, Vite build and bundle report passed. Two Playwright scenarios failed:
- Combo animation input-lock assertion was vulnerable to timing: the test attempted the second click after a screenshot operation, allowing the animation window to close. The test now asserts the second input immediately, then captures the active-state screenshot; animation duration is extended to create a stable observation window.
- Web Audio mute state was read back through a backend getter that reflects an AudioParam value with scheduling semantics. The scene now mirrors Phaser's GLOBAL_MUTE event into its test-visible state rather than trusting that getter immediately after the command.

### Run #142 result

Run #142: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51805934165

- npm ci: PASS
- Chromium install: PASS
- TypeScript: PASS
- Vite build: PASS
- Bundle report: PASS
- Playwright: **13/13 PASS**
- Artifact upload: PASS; artifact ID `17856601307`.

Manual review of the mobile captures confirms the basic WebGL tween/reduced-motion state and Canvas particle feedback are visible and controls are not clipped in the captured viewport. This does not establish cross-device visual acceptance.

### Updated findings

- F01–F04: remediated and verified in Run #142.
- F05: transient sound tracking and Scene SHUTDOWN cleanup implemented; dedicated active-sound shutdown/restart test remains outstanding.
- F06: HTML5 Audio mute assertions added and passed; physical sound quality remains outside browser automation.
- F07: initial mobile screenshot review completed; desktop/physical-device and broader visual review remains open.
- F08: Chromium-only emulated environment remains a known limitation.

### Additional finding F09 — oversized lab chunks

Severity: P1 for shipping; P2 for the isolated research lab.
Evidence: Run #142 Vite output reports main chunk 1,577,771 bytes raw / 432,147 gzip and UI plugin chunk 925,541 raw / 228,523 gzip. The lab bundles multiple candidate UI approaches and should not be used as a production bundle benchmark.
Action: split lab candidates and scenes via dynamic imports; measure the actual game entry and establish a product-specific compressed bundle budget before release.

## Current conclusion

Run #142 closes the original CI blocker and verifies the current first-round P3 test set. P3 is **first-round technical PASS / overall CONDITIONAL**, not full domain closure. Outstanding gates are explicitly listed in the P3 experiment report.
