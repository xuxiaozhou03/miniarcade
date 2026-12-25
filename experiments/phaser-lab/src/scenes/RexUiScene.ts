import Phaser from 'phaser';
import type RexUIPlugin from 'phaser4-rex-plugins/templates/ui/ui-plugin.js';

declare module 'phaser' {
  interface Scene {
    rexUI: RexUIPlugin;
  }
}

export class RexUiScene extends Phaser.Scene {
  private title!: Phaser.GameObjects.Text;
  private hud?: Phaser.GameObjects.GameObject;
  private board!: Phaser.GameObjects.Container;
  private readonly onResize = (): void => this.layout();

  constructor() {
    super('RexUiScene');
  }

  create(): void {
    this.title = this.add.text(20, 18, 'Miniarcade · Rex UI', {
      fontFamily: 'Arial, sans-serif', fontSize: '24px', color: '#f8fafc',
    });
    this.board = this.add.container(0, 0);
    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
    });
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.title?.setPosition(20, 18);
    this.hud?.destroy();
    const cardWidth = Math.max(88, Math.min(150, (width - 72) / 3));
    const hud = this.rexUI.add.sizer({
      x: width / 2, y: 92, width: Math.min(width - 40, cardWidth * 3 + 24), height: 52,
      orientation: 0, space: { left: 4, right: 4, top: 4, bottom: 4, item: 8 },
    });
    ['Score 120', 'Moves 18', 'Target 4/8'].forEach((label) => {
      const card = this.add.rectangle(0, 0, cardWidth, 44, 0x24364d);
      const text = this.add.text(0, 0, label, { fontFamily: 'Arial', fontSize: '14px', color: '#e5edf8' }).setOrigin(0.5);
      const item = this.rexUI.add.sizer({ width: cardWidth, height: 44, orientation: 0 });
      item.add([card, text]);
      item.layout();
      hud.add(item, { proportion: 1, align: 'center', expand: true });
    });
    hud.layout();
    this.hud = hud;
    const boardSize = Math.max(180, Math.min(width - 40, height - 250, 440));
    const cell = (boardSize - 7 * 5) / 8;
    const left = (width - boardSize) / 2;
    const top = Math.max(150, (height - boardSize) / 2 + 20);
    this.board.removeAll(true);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b];
        const tile = this.add.rectangle(left + col * (cell + 5), top + row * (cell + 5), cell, cell, colors[(row * 3 + col * 5) % colors.length]).setOrigin(0);
        this.board.add(tile);
      }
    }
  }
}
