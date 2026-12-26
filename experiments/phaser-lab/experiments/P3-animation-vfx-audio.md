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

## Current status — FIRST ROUND PASSED; DEVICE/LOAD BOUNDARIES REMAIN

- The historical Run #139 TypeScript blocker was fixed by supplying playback rate through `SoundConfig`; CI now separates TypeScript and Vite build diagnostics.
- P3 first-round runtime verification subsequently passed in Run #142 (13/13) and the full cross-browser regression in Run #51890050038 (90/90 across Chromium, Firefox and WebKit).
- The earlier blocker no longer applies. Web Audio, HTML5 Audio fallback, Canvas effects, WebGL/Canvas renderer checks, mute, pause/resume and reduced-motion scenarios now run in CI.
- Run #135: https://github.com/xuxiaozhou03/miniarcade/actions/runs/51803061594
- Run #139's captured `build.log` confirms TS2339: `Property 'setRate' does not exist on type 'BaseSound'`. Phaser 4.3.0 declares `BaseSoundManager.add()` as returning `BaseSound`, whose public type omits per-instance rate setters. The per-instance playback rate is now supplied through `SoundConfig.rate` at sound creation. A systematic audit is recorded in `P3-ci-and-runtime-audit.md`.
- CI now separates TypeScript and Vite build logs. P3 tests explicitly force and assert WebGL as well as Canvas, and HTML5 Audio also checks mute. Scene-owned one-shot sounds are cleaned up on shutdown.
- A successful build alone does not close P3: the first-round browser scenarios and screenshot evidence have now passed; physical audio quality, real-device behavior and extended lifecycle/pressure tests remain unverified.

## Evidence limitations

Automated state/events and screenshots cannot prove subjective sound quality or physical speaker output. Web Audio and HTML5 Audio must be reported separately. Canvas/WebGL parity requires actual browser runs in both modes.


## Cross-browser regression update (Run #51890050038)

- Chromium、Firefox、WebKit 全量 Playwright 90/90 通过；P3 音频解锁/并发/静音/暂停恢复、HTML5 Audio fallback、Canvas effects 和 reduced-motion tests 均通过。
- 本次 artifact 视觉审查未发现三浏览器截图中明显裁切、控件遮挡或布局异常。
- 这只证明自动化浏览器环境中的 API 状态与交互行为，不证明真实扬声器音质、iOS/Android 真实设备音频路由、蓝牙/系统音量行为或后台恢复体验。
- 当前结论：P3 第一轮技术与 CI 证据通过；真实设备、长时间运行/内存、Scene 反复 shutdown/restart 下的音频生命周期与复杂混音仍是条件性缺口。
