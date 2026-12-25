import Phaser from 'phaser';
import { Component, Container, PhaserObject, Rectangle, SceneMount } from 'phaser-pixui';
import type { ComponentConfig } from 'phaser-pixui';

type LabelConfig = ComponentConfig & { fontSize?: number; color?: string; textAlign?: 'left' | 'center' | 'right' };

class CanvasText extends PhaserObject<Phaser.GameObjects.Text> {
  constructor(parent: Component, value: string, cfg: LabelConfig = {}) {
    const { fontSize = 15, color = '#e5edf8', textAlign = 'left', ...layout } = cfg;
    super(parent, scene => scene.add.text(0, 0, value, {
      fontFamily: 'Arial, sans-serif', fontSize, color, align: textAlign, wordWrap: { width: 240 },
    }), layout);
    this.node.setIntrinsicSize((availableWidth?: number) => {
      this.internal.setWordWrapWidth(availableWidth ?? 0);
      const bounds = this.internal.getBounds();
      return { width: bounds.width, height: bounds.height };
    });
  }

  protected setSizeX(width: number): void {
    this.internal.setWordWrapWidth(width);
  }
}

export class PixUiScene extends Phaser.Scene {
  private mount?: SceneMount;
  private readonly onResize = (): void => this.rebuild();

  constructor() {
    super('PixUiScene');
  }

  create(): void {
    this.rebuild();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.mount?.destroy();
    });
  }

  private rebuild(): void {
    this.mount?.destroy();
    this.mount = new SceneMount(this, { viewport: () => ({ width: this.scale.width, height: this.scale.height }) });
    // SceneMount listens for future resize events; seed the initial viewport explicitly.
    this.mount.node.layout.width = this.scale.width;
    this.mount.node.layout.height = this.scale.height;
    this.mount.resolveLayout();
    const root = this.mount.add(Container, {
      inset: 16, direction: 'column', gap: 12, alignItems: 'center',
    });
    root.add(CanvasText, 'PixUI · Phaser 4', { height: 36, fontSize: 24, color: '#f8fafc' });

    const hud = root.add(Container, { width: this.scale.width - 32, height: 52, direction: 'row', gap: 8 });
    ['Score 120', 'Moves 18', 'Target 4/8'].forEach((label, index) => {
      const card = hud.add(Rectangle, { grow: 1, fillColor: [0x24364d, 0x2b415a, 0x314a63][index] });
      card.add(CanvasText, label, { inset: 8, fontSize: 14 });
    });

    const boardSize = Math.max(180, Math.min(this.scale.width - 40, this.scale.height - 250, 440));
    const board = root.add(Container, {
      width: boardSize, height: boardSize, direction: 'column', gap: 5,
    });
    const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b];
    for (let row = 0; row < 8; row++) {
      const line = board.add(Container, { grow: 1, direction: 'row', gap: 5 });
      for (let col = 0; col < 8; col++) {
        line.add(Rectangle, { grow: 1, fillColor: colors[(row * 3 + col * 5) % colors.length] });
      }
    }

    root.add(CanvasText, 'Layout by PixUI flex containers · board tiles are nested components', {
      width: this.scale.width - 32, fontSize: 12, color: '#a8b6ca', textAlign: 'center',
    });
  }
}
