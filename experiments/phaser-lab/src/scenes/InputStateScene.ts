import Phaser from 'phaser';

type FlowState = 'ready' | 'swapping' | 'paused';
type GestureState = 'idle' | 'pressed' | 'dragging';
type Cell = { row: number; col: number; color: number; view: Phaser.GameObjects.Rectangle };
type CellPoint = { row: number; col: number };

const GRID = 5;
const GAP = 6;
const COLORS = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b, 0x9678bd];
const TRANSITIONS: Record<FlowState, FlowState[]> = {
  ready: ['swapping', 'paused'],
  swapping: ['ready', 'paused'],
  paused: ['ready'],
};

export class InputStateScene extends Phaser.Scene {
  private title!: Phaser.GameObjects.Text;
  private board!: Phaser.GameObjects.Container;
  private pauseButton!: Phaser.GameObjects.Container;
  private modal!: Phaser.GameObjects.Container;
  private feedback!: Phaser.GameObjects.Text;
  private cells: Cell[][] = [];
  private boardLeft = 0;
  private boardTop = 0;
  private cellSize = 0;
  private flow: FlowState = 'ready';
  private gesture: GestureState = 'idle';
  private selected: CellPoint | null = null;
  private cursor: CellPoint = { row: 2, col: 2 };
  private startCell: CellPoint | null = null;
  private startPoint = { x: 0, y: 0 };
  private activePointerId = -1;
  private swapCount = 0;
  private cancelCount = 0;
  private invalidCount = 0;
  private ignoredCount = 0;
  private staleCallbackCount = 0;
  private roundToken = 0;
  private status?: HTMLElement;

  private readonly onResize = (): void => this.layout();
  private readonly onPointerDown = (pointer: Phaser.Input.Pointer): void => {
    const cell = this.cellAt(pointer.x, pointer.y);
    if (!cell) return;
    if (this.flow !== 'ready') {
      this.ignoredCount += 1;
      this.writeStatus();
      return;
    }
    this.activePointerId = pointer.id;
    this.startCell = cell;
    this.startPoint = { x: pointer.x, y: pointer.y };
    this.gesture = 'pressed';
    this.writeStatus();
  };
  private readonly onPointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (this.activePointerId !== pointer.id || !pointer.isDown || this.gesture === 'idle') return;
    if (this.gesture === 'pressed' && Phaser.Math.Distance.Between(
      this.startPoint.x, this.startPoint.y, pointer.x, pointer.y,
    ) > 12) {
      this.gesture = 'dragging';
      this.writeStatus();
    }
  };
  private readonly onPointerUp = (pointer: Phaser.Input.Pointer): void => {
    if (this.activePointerId !== pointer.id || !this.startCell) return;
    const start = this.startCell;
    const target = this.cellAt(pointer.x, pointer.y);
    if (this.gesture === 'dragging') {
      if (target && this.isAdjacent(start, target)) this.performSwap(start, target);
      else this.cancelGesture();
    } else if (target) {
      this.handleTap(target);
    } else {
      this.cancelGesture();
    }
    this.resetGesture();
  };
  private readonly onPointerUpOutside = (pointer: Phaser.Input.Pointer): void => {
    if (this.activePointerId === pointer.id) this.cancelGesture();
  };
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    if (this.flow !== 'ready') return;
    const next = { ...this.cursor };
    if (event.key === 'ArrowUp') next.row = Math.max(0, next.row - 1);
    else if (event.key === 'ArrowDown') next.row = Math.min(GRID - 1, next.row + 1);
    else if (event.key === 'ArrowLeft') next.col = Math.max(0, next.col - 1);
    else if (event.key === 'ArrowRight') next.col = Math.min(GRID - 1, next.col + 1);
    else if (event.key === 'Enter' || event.key === ' ') {
      this.handleTap(this.cursor);
      return;
    } else return;
    this.cursor = next;
    this.renderSelection();
    this.writeStatus();
  };

  constructor() {
    super('InputStateScene');
  }

  create(): void {
    this.status = document.querySelector<HTMLElement>('#lab-status') ?? undefined;
    if (this.status) {
      this.status.dataset.flow = 'ready';
      this.status.dataset.gesture = 'idle';
      this.status.dataset.swaps = '0';
      this.status.dataset.cancels = '0';
      this.status.dataset.invalid = '0';
      this.status.dataset.ignored = '0';
      this.status.dataset.stale = '0';
      this.status.dataset.boardClicks = '0';
    }

    this.title = this.add.text(20, 18, 'Input & State Lab', {
      fontFamily: 'Arial, sans-serif', fontSize: '24px', color: '#f8fafc',
    });
    this.board = this.add.container(0, 0);
    this.feedback = this.add.text(0, 0, 'Tap a tile, then an adjacent tile. Drag also works.', {
      fontFamily: 'Arial', fontSize: '13px', color: '#a9bdd3',
      align: 'center', wordWrap: { width: 340 },
    }).setOrigin(0.5, 0);
    this.pauseButton = this.makeButton('Pause', 0, 0, () => this.pause());
    this.modal = this.makeModal();
    this.modal.setVisible(false);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUpOutside);
    this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, this.onKeyDown);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown);
      this.input.off(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove);
      this.input.off(Phaser.Input.Events.POINTER_UP, this.onPointerUp);
      this.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUpOutside);
      this.input.keyboard?.off(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, this.onKeyDown);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.modal.destroy(true);
    });

    this.layout();
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.title?.setPosition(20, 18);
    const boardSize = Math.max(180, Math.min(width - 40, height - 280, 420));
    this.cellSize = (boardSize - (GRID - 1) * GAP) / GRID;
    this.boardLeft = (width - boardSize) / 2;
    this.boardTop = Math.max(150, (height - boardSize) / 2 + 30);
    this.board.removeAll(true);
    this.cells = [];

    for (let row = 0; row < GRID; row++) {
      const line: Cell[] = [];
      for (let col = 0; col < GRID; col++) {
        const color = (row * 3 + col * 2) % COLORS.length;
        const x = this.boardLeft + col * (this.cellSize + GAP);
        const y = this.boardTop + row * (this.cellSize + GAP);
        const view = this.add.rectangle(x, y, this.cellSize, this.cellSize, COLORS[color])
          .setOrigin(0)
          .setStrokeStyle(2, 0x26364a, 1);
        this.board.add(view);
        line.push({ row, col, color, view });
      }
      this.cells.push(line);
    }

    this.pauseButton?.setPosition(width - 60, 38);
    this.feedback?.setPosition(width / 2, this.boardTop + boardSize + 16);
    this.modal?.setPosition(width / 2, height / 2);
    if (this.status) {
      this.status.dataset.boardLeft = String(this.boardLeft);
      this.status.dataset.boardTop = String(this.boardTop);
      this.status.dataset.cellSize = String(this.cellSize);
      this.status.dataset.cellGap = String(GAP);
      this.status.dataset.boardX = String(this.boardLeft + this.cellSize / 2);
      this.status.dataset.boardY = String(this.boardTop + this.cellSize / 2);
      this.status.dataset.resumeX = String(width / 2);
      this.status.dataset.resumeY = String(height / 2 + 72);
    }
    this.renderSelection();
    this.writeStatus();
  }

  private cellAt(x: number, y: number): CellPoint | null {
    const step = this.cellSize + GAP;
    const col = Math.floor((x - this.boardLeft) / step);
    const row = Math.floor((y - this.boardTop) / step);
    if (row < 0 || row >= GRID || col < 0 || col >= GRID) return null;
    const localX = x - this.boardLeft - col * step;
    const localY = y - this.boardTop - row * step;
    if (localX > this.cellSize || localY > this.cellSize) return null;
    return { row, col };
  }

  private isAdjacent(a: CellPoint, b: CellPoint): boolean {
    return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
  }

  private sameCell(a: CellPoint, b: CellPoint): boolean {
    return a.row === b.row && a.col === b.col;
  }

  private handleTap(target: CellPoint): void {
    if (!this.selected) {
      this.selected = target;
      this.feedback.setText('Selected. Choose an adjacent tile.');
    } else if (this.sameCell(this.selected, target)) {
      this.selected = null;
      this.feedback.setText('Selection cleared.');
    } else if (this.isAdjacent(this.selected, target)) {
      this.performSwap(this.selected, target);
    } else {
      this.invalidCount += 1;
      this.selected = target;
      this.feedback.setText('Invalid move: choose an adjacent tile.');
    }
    this.renderSelection();
    this.writeStatus();
  }

  private performSwap(a: CellPoint, b: CellPoint): void {
    if (this.flow !== 'ready') {
      this.ignoredCount += 1;
      this.writeStatus();
      return;
    }
    if (!this.transition('swapping')) return;
    const first = this.cells[a.row][a.col];
    const second = this.cells[b.row][b.col];
    const color = first.color;
    first.color = second.color;
    second.color = color;
    first.view.setFillStyle(COLORS[first.color]);
    second.view.setFillStyle(COLORS[second.color]);
    this.selected = null;
    this.swapCount += 1;
    this.feedback.setText('Swapping… input is locked briefly.');
    this.renderSelection();
    this.writeStatus();

    const token = ++this.roundToken;
    this.tweens.add({
      targets: [first.view, second.view],
      scaleX: 0.86, scaleY: 0.86,
      duration: 100, yoyo: true,
    });
    this.time.delayedCall(260, () => {
      if (token !== this.roundToken || this.flow !== 'swapping') {
        this.staleCallbackCount += 1;
        this.writeStatus();
        return;
      }
      this.transition('ready');
      this.feedback.setText('Move complete. Continue playing.');
    });
  }

  private transition(next: FlowState): boolean {
    if (!TRANSITIONS[this.flow].includes(next)) return false;
    this.flow = next;
    this.writeStatus();
    return true;
  }

  private pause(): void {
    if (this.flow === 'paused') return;
    if (this.flow === 'swapping') {
      this.roundToken += 1;
      this.tweens.killAll();
      this.cells.flat().forEach(cell => cell.view.setScale(1));
    }
    if (this.transition('paused')) {
      this.modal.setVisible(true);
      this.feedback.setText('Paused. Board input is disabled.');
    }
  }

  private resume(): void {
    if (this.flow !== 'paused') return;
    this.modal.setVisible(false);
    this.transition('ready');
    this.feedback.setText('Resumed. Continue playing.');
  }

  private cancelGesture(): void {
    this.cancelCount += 1;
    this.feedback.setText('Gesture cancelled. Try again.');
    this.resetGesture();
  }

  private resetGesture(): void {
    this.gesture = 'idle';
    this.startCell = null;
    this.activePointerId = -1;
    this.writeStatus();
  }

  private renderSelection(): void {
    for (const row of this.cells) {
      for (const cell of row) {
        const isSelected = this.selected && this.sameCell(this.selected, cell);
        const isCursor = this.sameCell(this.cursor, cell);
        cell.view.setStrokeStyle(isSelected ? 4 : isCursor ? 3 : 2, isSelected ? 0xffffff : isCursor ? 0xf4d35e : 0x26364a, 1);
      }
    }
  }

  private writeStatus(): void {
    if (!this.status) return;
    this.status.dataset.flow = this.flow;
    this.status.dataset.gesture = this.gesture;
    this.status.dataset.swaps = String(this.swapCount);
    this.status.dataset.cancels = String(this.cancelCount);
    this.status.dataset.invalid = String(this.invalidCount);
    this.status.dataset.ignored = String(this.ignoredCount);
    this.status.dataset.stale = String(this.staleCallbackCount);
    this.status.dataset.selected = this.selected ? `${this.selected.row},${this.selected.col}` : '';
  }

  private makeButton(label: string, x: number, y: number, onClick: () => void): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 80, 40, 0x3d6da8).setInteractive({ useHandCursor: true });
    const text = this.add.text(0, 0, label, { fontFamily: 'Arial', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5);
    bg.on(Phaser.Input.Events.POINTER_DOWN, onClick);
    c.add([bg, text]);
    return c;
  }

  private makeModal(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const shade = this.add.rectangle(0, 0, 2000, 1400, 0x000000, 0.65).setInteractive();
    const panel = this.add.rectangle(0, 0, 300, 250, 0x1d2b3e).setStrokeStyle(2, 0x7799bd);
    const title = this.add.text(0, -82, 'Paused', { fontFamily: 'Arial', fontSize: '22px', color: '#ffffff' }).setOrigin(0.5);
    const body = this.add.text(0, -30, 'Board input is locked until you resume. Any in-flight swap callback is guarded by a round token.', {
      fontFamily: 'Arial', fontSize: '14px', color: '#d7e2f0',
      wordWrap: { width: 250 }, align: 'center',
    }).setOrigin(0.5);
    const resume = this.makeButton('Resume', 0, 72, () => this.resume());
    c.add([shade, panel, title, body, resume]);
    return c;
  }
}
