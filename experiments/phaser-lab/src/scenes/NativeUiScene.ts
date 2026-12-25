import Phaser from 'phaser';

const LONG_COPY = [
  'Your current board is saved while this dialog is open. The game pauses input so you can read these instructions without accidentally changing the board.',
  'Match three or more adjacent pieces to clear them. Larger matches create special pieces and can trigger chain reactions. Plan a move by looking at the target and the remaining move count.',
  'If you are unsure what to do next, use the highlighted target as a hint. You can change language and sound settings at any time. Reduced motion keeps important state changes visible while limiting decorative animation.',
  'This final paragraph exists to exercise scrolling. The content should continue beyond the visible viewport, wrap naturally at narrow widths, and keep the action button reachable without clipping.',
].join('\n\n');

const VISIBLE_LINES = 4;

export class NativeUiScene extends Phaser.Scene {
  private title!: Phaser.GameObjects.Text;
  private hud!: Phaser.GameObjects.Container;
  private board!: Phaser.GameObjects.Container;
  private pauseButton!: Phaser.GameObjects.Container;
  private modal!: Phaser.GameObjects.Container;
  private modalBody?: Phaser.GameObjects.Text;
  private modalLines: string[] = [];
  private modalScrollOffset = 0;
  private dragging = false;
  private dragStartY = 0;
  private dragStartOffset = 0;
  private readonly onResize = (): void => this.layout();
  private readonly onPointerDown = (pointer: Phaser.Input.Pointer): void => {
    const { width, height } = this.scale;
    if (!this.modal?.visible || !this.modalBody) return;
    if (pointer.x >= width / 2 - 120 && pointer.x <= width / 2 + 120
      && pointer.y >= height / 2 - 42 && pointer.y <= height / 2 + 48) {
      this.dragging = true;
      this.dragStartY = pointer.y;
      this.dragStartOffset = this.modalScrollOffset;
    }
  };
  private readonly onPointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.dragging || !pointer.isDown || !this.modalBody) return;
    const deltaLines = Math.round((pointer.y - this.dragStartY) / 20);
    this.modalScrollOffset = Phaser.Math.Clamp(
      this.dragStartOffset - deltaLines,
      0,
      Math.max(0, this.modalLines.length - VISIBLE_LINES),
    );
    this.updateModalBody();
  };
  private readonly onPointerUp = (): void => { this.dragging = false; };
  private readonly onWheel = (pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _dx: number, dy: number): void => {
    if (!this.modal?.visible || !this.modalBody) return;
    const { width, height } = this.scale;
    const inside = pointer.x >= width / 2 - 120 && pointer.x <= width / 2 + 120
      && pointer.y >= height / 2 - 42 && pointer.y <= height / 2 + 48;
    if (!inside) return;
    const deltaLines = Math.max(1, Math.round(Math.abs(dy) / 80)) * Math.sign(dy);
    this.modalScrollOffset = Phaser.Math.Clamp(
      this.modalScrollOffset + deltaLines,
      0,
      Math.max(0, this.modalLines.length - VISIBLE_LINES),
    );
    this.updateModalBody();
  };

  constructor() {
    super('NativeUiScene');
  }

  create(): void {
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) status.dataset.modal = 'closed';
    this.title = this.add.text(0, 0, 'Native Phaser UI', {
      fontFamily: 'Arial, sans-serif', fontSize: '24px', color: '#f8fafc',
    });
    this.hud = this.add.container(0, 0);
    this.board = this.add.container(0, 0);
    this.pauseButton = this.makeButton('Pause', 0, 0, () => this.openModal());
    this.modal = this.makeModal();
    this.modal.setVisible(false);
    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.input.on(Phaser.Input.Events.POINTER_WHEEL, this.onWheel);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp);
    this.input.keyboard?.on('keydown-ESC', () => this.closeModal());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.input.off(Phaser.Input.Events.POINTER_WHEEL, this.onWheel);
      this.input.off(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown);
      this.input.off(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove);
      this.input.off(Phaser.Input.Events.POINTER_UP, this.onPointerUp);
      this.modal.destroy(true);
    });
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.title?.setPosition(20, 18);
    this.hud?.removeAll(true);
    const cardWidth = Math.max(88, Math.min(150, (width - 72) / 3));
    ['Score 120', 'Moves 18', 'Target 4/8'].forEach((label, i) => {
      const x = 20 + i * (cardWidth + 8);
      const bg = this.add.rectangle(x, 68, cardWidth, 48, 0x24364d).setOrigin(0);
      const text = this.add.text(x + 10, 82, label, { fontFamily: 'Arial', fontSize: '14px', color: '#e5edf8' });
      this.hud.add([bg, text]);
    });
    const boardSize = Math.max(180, Math.min(width - 40, height - 250, 440));
    const cell = (boardSize - 7 * 5) / 8;
    const left = (width - boardSize) / 2;
    const top = Math.max(132, (height - boardSize) / 2 + 20);
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) {
      status.dataset.boardX = String(width / 2);
      status.dataset.boardY = String(top + boardSize / 2);
      status.dataset.boardClicks ??= '0';
    }
    this.board.removeAll(true);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b];
        const color = colors[(row * 3 + col * 5) % colors.length];
        const tile = this.add.rectangle(left + col * (cell + 5), top + row * (cell + 5), cell, cell, color, 1).setOrigin(0);
        this.board.add(tile);
      }
    }
    const boardHit = this.add.rectangle(width / 2, top + boardSize / 2, boardSize, boardSize, 0xffffff, 0)
      .setInteractive();
    boardHit.on(Phaser.Input.Events.POINTER_DOWN, () => {
      const current = Number(status?.dataset.boardClicks ?? '0');
      if (status) status.dataset.boardClicks = String(current + 1);
    });
    this.board.add(boardHit);
    this.pauseButton?.setPosition(width - 60, 38);
    this.modal?.setPosition(width / 2, height / 2);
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
    const body = this.add.text(-118, -42, LONG_COPY, {
      fontFamily: 'Arial', fontSize: '14px', color: '#d7e2f0',
      wordWrap: { width: 236 }, lineSpacing: 5,
    }).setOrigin(0, 0);
    this.modalLines = body.getWrappedText();
    this.modalBody = body;
    this.modalScrollOffset = 0;
    body.setText(this.modalLines.slice(0, VISIBLE_LINES).join('\n'));
    const resume = this.makeButton('Resume', 0, 72, () => this.closeModal());
    c.add([shade, panel, title, body, resume]);
    return c;
  }

  private updateModalBody(): void {
    this.modalBody?.setText(this.modalLines.slice(this.modalScrollOffset, this.modalScrollOffset + VISIBLE_LINES).join('\n'));
    this.setModalState('open', String(this.modalScrollOffset));
  }

  private openModal(): void {
    this.modalScrollOffset = 0;
    this.updateModalBody();
    this.modal.setVisible(true);
    this.setModalState('open', '0');
  }

  private closeModal(): void {
    this.modal?.setVisible(false);
    this.setModalState('closed');
  }

  private setModalState(state: string, scroll?: string): void {
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) {
      status.dataset.modal = state;
      if (scroll !== undefined) status.dataset.scroll = scroll;
    }
  }
}
