import Phaser from 'phaser';

export class LabScene extends Phaser.Scene {
  constructor() {
    super('LabScene');
  }

  create(): void {
    const { width, height } = this.scale;
    const title = this.add.text(width / 2, height / 2 - 28, 'Miniarcade · Phaser Lab', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: '#f8fafc',
    }).setOrigin(0.5);

    const hint = this.add.text(width / 2, height / 2 + 18, 'P0 baseline · resize the viewport', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#a8b6ca',
    }).setOrigin(0.5);

    this.scale.on(Phaser.Scale.Events.RESIZE, (gameSize: Phaser.Structs.Size) => {
      title.setPosition(gameSize.width / 2, gameSize.height / 2 - 28);
      hint.setPosition(gameSize.width / 2, gameSize.height / 2 + 18);
    });
  }
}
