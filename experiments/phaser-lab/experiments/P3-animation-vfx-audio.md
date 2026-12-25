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
- Latest CI runs #128–#135 all fail at `npm run build`; dependency installation and Chromium installation succeed.
- Because build fails, bundle reporting and all P3 browser tests are skipped. No P3 runtime, audio, renderer-parity or visual-pass claim is currently justified.
- Run #135: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51803061594
- The GitHub connection exposes the job step conclusion but not the step's compiler output. The workflow is being instrumented to preserve build stdout/stderr as an artifact before attempting a targeted fix.
- A later successful build alone will not close P3: all Playwright scenarios must run, screenshots must be reviewed, and browser audio limitations must be recorded.

## Evidence limitations

Automated state/events and screenshots cannot prove subjective sound quality or physical speaker output. Web Audio and HTML5 Audio must be reported separately. Canvas/WebGL parity requires actual browser runs in both modes.
