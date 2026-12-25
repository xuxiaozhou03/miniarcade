# P3 — Animation, visual effects and audio experiment

## Purpose

Validate Phaser 4.3.0 tween orchestration, skip/reduced-motion behavior, particles, camera effects, browser audio unlock, concurrent sounds, mute, pause/resume and HTML5 Audio fallback.

## Official skills consulted

- .agents/skills/phaser4-core/SKILL.md
- .agents/skills/tweens/SKILL.md
- .agents/skills/particles/SKILL.md
- .agents/skills/cameras/SKILL.md
- .agents/skills/audio-and-sound/SKILL.md
- .agents/skills/filters-and-postfx/SKILL.md

## Version-specific implementation notes

- Phaser 4 uses Tween Chains, not the old v3 this.tweens.timeline/createTimeline pattern.
- ParticleEmitter is a Game Object returned by this.add.particles; there is no ParticleEmitterManager/createEmitter.
- explode(count, x, y) positions are relative to the emitter. The burst emitter stays at (0, 0) and receives world coordinates.
- Particle color/tint is WebGL-only; this experiment uses a white particle texture so the effect remains visible in Canvas too.
- Camera effects are applied through this.cameras.main.
- Phaser Sound Manager unlocks after a user interaction; don't call unlock manually.
- this.sound.play returns a boolean; persistent loops use this.sound.add.
- HTML5 Audio requires instances when concurrent copies of a sound should overlap.

## Experiment implementation

Scene: src/scenes/PresentationScene.ts

- Combo animation uses a staggered tween; Skip kills active tile tweens and completes the state transition immediately.
- Reduced Motion skips non-essential tween, particle and camera effects.
- Particle burst uses one reusable emitter with a finite pool.
- Camera flash and shake are tracked separately from particle emission.
- Original tone.wav and tone.mp3 assets are used for audio tests.
- Three looping sound instances exercise concurrency, global mute, pauseAll/resumeAll and stopAll.
- Query modes allow forced Canvas rendering and HTML5 Audio fallback.

## Automated scenarios

1. Start combo animation; verify state animating and particle/camera effects fire.
2. Send another combo input during animation; verify it is rejected.
3. Skip; verify the state returns to idle and increments exactly once.
4. Enable Reduced Motion; verify combo completes without particle or camera effects.
5. Verify audio begins locked before user interaction and unlocks on the first Play SFX interaction.
6. Verify concurrent sound instances, global mute, pauseAll/resumeAll and stopAll.
7. Repeat audio checks with HTML5 Audio fallback.
8. Run visual effects in WebGL and Canvas renderer modes.
9. Inspect screenshots for animation start, reduced motion and renderer parity.

## Current status — BLOCKED, NOT VERIFIED

- Implementation and Playwright scenarios are committed.
- Runs #128–#139 were blocked before P3 runtime verification. Run #139 passes dependency and Chromium installation, then fails TypeScript at `PresentationScene.ts` because `setRate()` is called on `BaseSound`.
- Because build fails, bundle reporting and all P3 browser tests are skipped. No P3 runtime, audio, renderer-parity or visual-pass claim is currently justified.
- Run #135: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51803061594
- Run #139's captured `build.log` confirms TS2339: `Property 'setRate' does not exist on type 'BaseSound'`. Phaser 4.3.0 declares `BaseSoundManager.add()` as returning `BaseSound`, whose public type omits per-instance rate setters. The per-instance playback rate is now supplied through `SoundConfig.rate` at sound creation. A systematic audit is recorded in `P3-ci-and-runtime-audit.md`.
- CI now separates TypeScript and Vite build logs. P3 tests explicitly force and assert WebGL as well as Canvas, and HTML5 Audio also checks mute. Scene-owned one-shot sounds are cleaned up on shutdown.
- A successful build alone will not close P3: all Playwright scenarios must run, screenshots must be reviewed, and browser audio limitations must be recorded.

## Evidence limitations

Automated state/events and screenshots cannot prove subjective sound quality or physical speaker output. Web Audio and HTML5 Audio must be reported separately. Canvas/WebGL parity requires actual browser runs in both modes.


## Run #142 — first complete technical verification

- Workflow: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51805934165
- Commit: `13518e21d3549390cb9b7eb61da4bd9eef1d2984`
- Environment: GitHub Actions Ubuntu 26.04, Node 22.24.0, npm 10.9.9, Chromium / Playwright.
- `npm ci`: passed.
- Chromium installation: passed.
- TypeScript (`tsc -b`): passed.
- Vite production build: passed.
- Bundle report: generated.
- Playwright: **13/13 passed** (input/state, animation/reduced motion, Web Audio, HTML5 Audio, Canvas, viewport smoke, four UI candidates).
- Evidence artifact: [phaser-lab-test-evidence](https://github.com/xuxiaozhou03/miniarcade/actions/runs/51805934165/artifacts/17856601307).

### Screenshot review

Reviewed the Run #142 mobile screenshots for WebGL combo animation, reduced-motion state, Canvas particle/camera feedback, and input board. No clipping or missing controls was apparent in these captured states. Canvas visibly renders the particle burst; WebGL visibly renders the tweened board and particle points. This is a limited manual review of the supplied Chromium mobile captures, not a full visual acceptance across desktop, physical devices, or all UI states.

### Verified scope versus remaining scope

**First-round verified:** staggered tile tween, input lock during animation, skip, reduced-motion path, particle burst, camera flash/shake state, WebGL selection, Canvas rendering, audio unlock, three concurrent loops, global mute, pause/resume/stop, HTML5 Audio fallback and mute.

**Not yet verified:** subjective/physical audio quality, actual background/foreground suspension on mobile devices, Scene shutdown/restart with active sounds, audio loading failure/retry, sound priority/group mixing, audio/animation sync tolerances, dense particle stress, frame-time/memory profiling, Firefox/WebKit and physical iOS/Android. Scene shutdown cleanup is implemented but still needs a dedicated runtime assertion.

### Bundle-size warning

Vite emitted a chunk-size warning:
- main chunk: 1,577,771 bytes raw / 432,147 bytes gzip.
- UI plugin chunk: 925,541 bytes raw / 228,523 bytes gzip.
This is acceptable for the isolated lab's current build gate but is a material production optimization issue. The experiment imports multiple UI candidates into one lab entry; before shipping a game, split experiments/candidates with dynamic imports and measure the actual production game's reachable bundle. Do not treat package installation directory size as shipped bundle size.

### P3 conclusion

**First-round technical verification: PASS. Overall capability domain: CONDITIONAL / PARTIAL.** The tested Phaser 4.3.0 paths work in Chromium CI. The remaining scope above is deliberately not counted as passed. Proceed to P4 while carrying lifecycle, device, performance and visual-coverage gaps into P5/final audit.
