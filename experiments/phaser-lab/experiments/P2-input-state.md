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
- Run #117: build passed and 9 Playwright tests passed, including mouse tap, drag, invalid move, drag-outside cancellation, rapid-input rejection, pause during swap, stale callback guard, keyboard alternative, and touch taps.
- Run #122 extends this with true pointer-up-outside coverage and visual screenshots; build and all 9 Playwright tests pass.
- Required evidence: Playwright results, compact-mobile and desktop screenshots, status counters (flow, gesture, swaps, cancels, invalid, ignored, stale).


## Run #122 — 自动化与视觉复核通过

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51801783875

- npm ci、Phaser 4.3.0 构建、bundle footprint 报告：通过。
- Playwright：9/9 通过。
- 额外覆盖指针在棋盘外结束、指针离开游戏视口后释放；手势均回到 idle，不残留 pressed/dragging 状态。
- 视口截图：390×844、320×568、1280×800；棋盘尺寸与可点击格子均在边界内。
- 触控 tap 通过独立 hasTouch 浏览器上下文验证。
- Artifact：phaser-lab-test-evidence（746,195 bytes），含输入/状态截图、P1 四方案截图、Playwright 报告和 bundle-size-report。

### 视觉与行为审查

- 5×5 棋盘在 320×568 仍保有约 51px 单格尺寸，满足本实验设定的触控目标尺寸；桌面端棋盘居中并扩大。
- 选中格、键盘光标使用不同边框表现，避免只靠颜色区分。
- 拖出棋盘或视口后，提示 Gesture cancelled，手势状态恢复 idle；没有幽灵拖拽。
- Pause 可在 swapping 期间触发；旧延迟回调通过 roundToken 识别为过期，不会把 paused 状态错误改回 ready。
- 动画期间快速点击被拒绝并计入 ignored；暂停期间棋盘输入同样被拒绝；Resume 后恢复 ready。
- 鼠标 tap、鼠标 drag、键盘箭头+Enter、触控 tap 最终走同一套选择/相邻交换规则。

## 尚未覆盖的边界

- 当前已验证触控 tap，但还未完成真实 touch drag / 多指第二指介入的跨浏览器验证。
- 尚未接入真实三消消除、连锁、计分或资源扣除；本实验只验证输入与状态架构。
- 游戏手柄/控制器、按键重映射、浏览器后台恢复和 Scene 重启后的旧异步回调仍需后续实验。


## 跨浏览器回归补充（Run #51890050038）

- 原有输入/状态核心用例在 Chromium、Firefox、WebKit 全部通过，涵盖 tap、drag、非法移动、取消、快速输入锁、暂停期间旧异步回调保护、键盘箭头+Enter、触控 tap。
- Firefox pointer cancellation 测试已修正为在 viewport 内但棋盘外释放，避免把浏览器视口外 pointerup 当作通用行为前提。
- 三浏览器全套回归 90/90 通过：[Run #51890050038](https://github.com/xuxiaozhou03/miniarcade/actions/runs/51890050038)。
- 真实触屏 drag、多指第二指介入、手柄/重映射、后台恢复和真实设备仍未验证。
