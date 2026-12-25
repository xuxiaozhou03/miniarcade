import Phaser from 'phaser';
import type RexUIPlugin from 'phaser4-rex-plugins/templates/ui/ui-plugin.js';
import type { ScrollablePanel } from 'phaser4-rex-plugins/templates/ui/ui-components.js';

declare module 'phaser' {
  interface Scene {
    rexUI: RexUIPlugin;
  }
}

const LONG_COPY = [
  'Your current board is saved while this dialog is open. The game pauses input so you can read these instructions without accidentally changing the board.',
  'Match three or more adjacent pieces to clear them. Larger matches create special pieces and can trigger chain reactions. Plan a move by looking at the target and the remaining move count.',
  'If you are unsure what to do next, use the highlighted target as a hint. You can change language and sound settings at any time. Reduced motion keeps important state changes visible while limiting decorative animation.',
  'This final paragraph exists to exercise scrolling. The content should continue beyond the visible viewport, wrap naturally at narrow widths, and keep the action button reachable without clipping.',
].join('\n\n');

export class RexUiScene extends Phaser.Scene {
  private title!: Phaser.GameObjects.Text;
  private hud?: Phaser.GameObjects.GameObject;
  private board!: Phaser.GameObjects.Container;
  private pauseButton!: Phaser.GameObjects.Container;
  private modal?: Phaser.GameObjects.Container;
  private scrollPanel?: ScrollablePanel;
  private readonly onResize = (): void => this.layout();

  constructor() {
    super('RexUiScene');
  }

  create(): void {
    this.title = this.add.text(20, 18, 'Rex UI · Phaser 4', {
      fontFamily: 'Arial, sans-serif', fontSize: '24px', color: '#f8fafc',
    });
    this.board = this.add.container(0, 0);
    this.pauseButton = this.makeButton('Pause', 0, 0, () => this.openModal());
    this.modal = this.makeModal();
    this.modal.setVisible(false);
    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.input.keyboard?.on('keydown-ESC', () => this.closeModal());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.modal?.destroy(true);
    });
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.title?.setPosition(20, 18);
    this.pauseButton?.setPosition(width - 60, 38);
    this.hud?.destroy();
    const cardWidth = Math.max(88, Math.min(150, (width - 72) / 3));
    const hud = this.rexUI.add.sizer({
      x: width / 2, y: 92, width: Math.min(width - 40, cardWidth * 3 + 24), height: 52,
      orientation: 0, space: { left: 4, right: 4, top: 4, bottom: 4, item: 8 },
    });
    ['Score 120', 'Moves 18', 'Target 4/8'].forEach((label) => {
      const card = this.add.container(0, 0);
      card.add(this.add.rectangle(0, 0, cardWidth, 44, 0x24364d));
      card.add(this.add.text(0, 0, label, { fontFamily: 'Arial', fontSize: '14px', color: '#e5edf8' }).setOrigin(0.5));
      hud.add(card, { proportion: 1, align: 'center', expand: true });
    });
    hud.layout();
    this.hud = hud;
    const boardSize = Math.max(180, Math.min(width - 40, height - 250, 440));
    const cell = (boardSize - 7 * 5) / 8;
    const left = (width - boardSize) / 2;
    const top = Math.max(150, (height - boardSize) / 2 + 20);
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
        const tile = this.add.rectangle(left + col * (cell + 5), top + row * (cell + 5), cell, cell, colors[(row * 3 + col * 5) % colors.length]).setOrigin(0);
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
    if (this.modal) {
      const wasVisible = this.modal.visible;
      this.modal.destroy(true);
      this.modal = this.makeModal();
      this.modal.setVisible(wasVisible);
      if (!wasVisible) this.setModalState('closed');
    }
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
    const width = Math.min(320, this.scale.width - 40);
    const modal = this.add.container(this.scale.width / 2, this.scale.height / 2);
    const shade = this.add.rectangle(0, 0, this.scale.width * 2, this.scale.height * 2, 0x000000, 0.68).setInteractive();
    const panel = this.rexUI.add.sizer({
      x: 0, y: 0, width, height: 360, orientation: 1,
      space: { left: 14, right: 14, top: 14, bottom: 14, item: 10 },
    });
    panel.addBackground(this.rexUI.add.roundRectangle(0, 0, width, 360, 10, 0x1d2b3e));
    const title = this.add.text(0, 0, 'Paused', { fontFamily: 'Arial', fontSize: '22px', color: '#f8fafc' }).setOrigin(0.5);
    panel.add(title, { proportion: 0, align: 'center', expand: false });

    const content = this.rexUI.add.fixWidthSizer({
      space: { left: 3, right: 3, top: 3, bottom: 3, item: 0, line: 8 },
    });
    const scroll = this.rexUI.add.scrollablePanel({
      x: 0, y: 0, width: width - 32, height: 220, scrollMode: 0,
      background: this.rexUI.add.roundRectangle(0, 0, width - 32, 220, 8, 0x142235),
      panel: { child: content, mask: { padding: 2 } },
      slider: {
        track: this.rexUI.add.roundRectangle(0, 0, 8, 10, 4, 0x30445d),
        thumb: this.rexUI.add.roundRectangle(0, 0, 8, 24, 4, 0x7b9abd),
      },
      scroller: { threshold: 10 },
      mouseWheelScroller: { focus: false, speed: 0.35 },
      space: { left: 6, right: 6, top: 6, bottom: 6, panel: { top: 4, bottom: 4 } },
    });
    const contentSizer = scroll.getElement('panel') as typeof content;
    LONG_COPY.split('\n\n').forEach((paragraph, paragraphIndex) => {
      paragraph.split(' ').forEach((word) => {
        contentSizer.add(this.add.text(0, 0, `${word} `, {
          fontFamily: 'Arial', fontSize: '14px', color: '#d7e2f0',
        }));
      });
      if (paragraphIndex < LONG_COPY.split('\n\n').length - 1) contentSizer.addNewLine();
    });
    scroll.layout();
    this.scrollPanel = scroll;
    scroll.on('scroll', () => this.setModalState('open', String(scroll.t)));
    panel.add(scroll, { proportion: 0, align: 'center', expand: false });

    const resume = this.makeButton('Resume', 0, 135, () => this.closeModal());
    panel.layout();
    modal.add([shade, panel, resume]);
    return modal;
  }

  private openModal(): void {
    this.modal?.setVisible(true);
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
