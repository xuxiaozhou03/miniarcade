import Phaser from 'phaser';

export class LabScene extends Phaser.Scene {
  private readonly onResize = (gameSize: Phaser.Structs.Size): void => {
    this.title?.setPosition(gameSize.width / 2, gameSize.height / 2 - 28);
    this.hint?.setPosition(gameSize.width / 2, gameSize.height / 2 + 18);
  };

  private title?: Phaser.GameObjects.Text;
  private hint?: Phaser.GameObjects.Text;

  constructor() {
    super('LabScene');
  }

  create(): void {
    const { width, height } = this.scale;
    this.title = this.add.text(width / 2, height / 2 - 28, 'Miniarcade · Phaser Lab', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: '#f8fafc',
    }).setOrigin(0.5);

    this.hint = this.add.text(width / 2, height / 2 + 18, 'P0 baseline · resize the viewport', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#a8b6ca',
    }).setOrigin(0.5);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.title = undefined;
      this.hint = undefined;
    });
  }
}
