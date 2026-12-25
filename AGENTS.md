# Repository agent guidance

This repository targets Phaser 4.3.0. Before changing Phaser code:

1. Read `.agents/skills/phaser4-core/SKILL.md` first.
2. Read the task-specific official skill(s) under `.agents/skills/` (for UI work, usually scale-and-responsive, groups-and-containers, input-keyboard-mouse-touch, text-and-bitmaptext, and masks-and-stencils).
3. Use the pinned Phaser 4.3.0 APIs. Do not copy Phaser 3 examples without checking the v3-to-v4-migration skill.
4. Check renderer-specific behavior: Phaser.AUTO may run WebGL or Canvas. Guard WebGL-only features and test the actual renderer used.
5. Clean up listeners on Scene SHUTDOWN. Use Phaser event constants rather than raw event strings.
6. Treat build success as insufficient: run browser tests, inspect screenshots at multiple viewports, and record evidence in the experiment log.
7. Record any skill-derived API constraint or correction in the relevant research note when it changes an implementation decision.
