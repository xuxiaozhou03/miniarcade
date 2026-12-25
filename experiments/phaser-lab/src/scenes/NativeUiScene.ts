import Phaser from 'phaser';

export class NativeUiScene extends Phaser.Scene {
  private title!: Phaser.GameObjects.Text;
  private hud!: Phaser.GameObjects.Container;
  private board!: Phaser.GameObjects.Container;
  private pauseButton!: Phaser.GameObjects.Container;
  private modal!: Phaser.GameObjects.Container;
  private readonly onResize = (): void => this.layout();

  constructor() {
    super('NativeUiScene');
  }

  create(): void {
    const { width, height } = this.scale;
    this.title = this.add.text(0, 0, 'Miniarcade · Native Phaser', {
      fontFamily: 'Arial, sans-serif', fontSize: '24px', color: '#f8fafc',
    });
    this.hud = this.add.container(0, 0);
    this.board = this.add.container(0, 0);
    this.pauseButton = this.makeButton('Pause', 0, 0, () => this.modal.setVisible(true));
    this.modal = this.makeModal();
    this.modal.setVisible(false);
    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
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
    this.board.removeAll(true);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b];
        const color = colors[(row * 3 + col * 5) % colors.length];
        const tile = this.add.rectangle(left + col * (cell + 5), top + row * (cell + 5), cell, cell, color, 1).setOrigin(0);
        this.board.add(tile);
      }
    }
    this.pauseButton?.setPosition(width - 100, 18);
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
    const body = this.add.text(-118, -42, 'Take a break. Your current board is saved while this dialog is open.', {
      fontFamily: 'Arial', fontSize: '14px', color: '#d7e2f0', wordWrap: { width: 236 },
    });
    const resume = this.makeButton('Resume', 0, 72, () => c.setVisible(false));
    c.add([shade, panel, title, body, resume]);
    return c;
  }
}
