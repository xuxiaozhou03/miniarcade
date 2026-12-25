# P2 — Input and game-state experiment

## Purpose

Validate the first-party Phaser 4 input path and an application-level state machine with a small 5×5 board. This is an input/state laboratory, not a match-3 implementation: it isolates tap, drag, cancellation, invalid moves, input lockout, pause/resume, keyboard alternatives, and stale asynchronous callbacks.

## Official guidance used

Read the pinned skills before implementation:

- .agents/skills/phaser4-core/SKILL.md
- .agents/skills/input-keyboard-mouse-touch/SKILL.md
- .agents/skills/events-system/SKILL.md
- .agents/skills/tweens/SKILL.md
- .agents/skills/scenes/SKILL.md

## State model

Game flow states:

- ready: accepts board input.
- swapping: accepts no further board actions; a short visual tween and delayed completion are active.
- paused: rejects board actions and exposes Resume.

Allowed transitions:

- ready → swapping
- ready → paused
- swapping → ready
- swapping → paused
- paused → ready

A monotonically increasing round token guards delayed callbacks. Pausing during a swap invalidates the token; the delayed callback may still fire but must not move the game out of paused or mutate the next state.

Gesture states:

- idle
- pressed
- dragging

Pointer-up inside the board resolves tap or drag. Pointer-up outside the board and pointer-up-outside cancel and reset the gesture. A drag only swaps orthogonally adjacent cells. A tap selects a cell, taps an adjacent cell to swap, and taps a non-adjacent cell to move selection with invalid-move feedback.

Keyboard alternative:

- Arrow keys move a visible cursor.
- Enter/Space select or confirm an adjacent move.
- Repeated keydown events are ignored to avoid OS key-repeat duplicate actions.

## Automated scenarios

1. Tap-select and adjacent tap-swap.
2. Drag to an adjacent cell.
3. Drag outside the board and cancel without swapping.
4. Non-adjacent tap reports an invalid move.
5. Rapid second input during swapping is rejected.
6. Pause during an in-flight swap; stale delayed callback must not resume the game.
7. Board input while paused is ignored; Resume restores ready state.
8. Keyboard arrows + Enter perform the same adjacent swap.
9. Touch taps use the same selection/swap rules.

## Evidence and status

- Browser test file: tests/input-state.spec.ts
- Scene: src/scenes/InputStateScene.ts
- Run #117: build passed and 9 Playwright tests passed, including mouse tap, drag, invalid move, drag-outside cancellation, rapid-input rejection, pause during swap, stale callback guard, keyboard alternative, and touch taps.\n- Run #119 extends this with true pointer-up-outside coverage and visual screenshots; pending.
- Required evidence: Playwright results, compact-mobile and desktop screenshots, status counters (flow, gesture, swaps, cancels, invalid, ignored, stale).
