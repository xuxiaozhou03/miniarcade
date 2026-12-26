import Phaser from 'phaser';
import { Button, Component, Container, Modal, PhaserObject, Rectangle, SceneMount, ScrollArea } from 'phaser-pixui';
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
      this.internal.setFixedSize(availableWidth ?? 0, 0);
      const bounds = this.internal.getBounds();
      return { width: bounds.width, height: bounds.height };
    });
  }

  protected setSizeX(width: number): void {
    this.internal.setWordWrapWidth(width);
    this.internal.setFixedSize(width, 0);
  }
}

const LONG_COPY = [
  'Your current board is saved while this dialog is open. The game pauses input so you can read these instructions without accidentally changing the board.',
  'Match three or more adjacent pieces to clear them. Larger matches create special pieces and can trigger chain reactions. Plan a move by looking at the target and the remaining move count.',
  'If you are unsure what to do next, use the highlighted target as a hint. You can change language and sound settings at any time. Reduced motion keeps important state changes visible while limiting decorative animation.',
  'This final paragraph exists to exercise scrolling. The content should continue beyond the visible viewport, wrap naturally at narrow widths, and keep the action button reachable without clipping.',
].join('\n\n');

export class PixUiScene extends Phaser.Scene {
  private mount?: SceneMount;
  private activeScroll?: ScrollArea;
  private activeModal?: Modal;
  private modalDepth?: number;
  private readonly onEscape = (): void => {
    if (this.activeModal) {
      this.activeModal.visible = false;
      this.setModalInputEnabled(false);
    }
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) status.dataset.modal = 'closed';
  };
  private readonly onPostUpdate = (): void => {
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status && this.activeScroll) status.dataset.scroll = String(this.activeScroll.scrollY);
  };
  private readonly onResize = (): void => this.rebuild();

  constructor() {
    super('PixUiScene');
  }

  create(): void {
    this.rebuild();
    this.input.keyboard?.on('keydown-ESC', this.onEscape);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.input.keyboard?.off('keydown-ESC', this.onEscape);
      this.mount?.destroy();
    });
  }

  private setModalInputEnabled(enabled: boolean): void {
    if (this.modalDepth === undefined) return;
    let matched = 0;
    for (const gameObject of this.children.list) {
      const interactive = gameObject as Phaser.GameObjects.GameObject & {
        depth?: number;
        input?: { enabled: boolean } | null;
      };
      if ((interactive.depth ?? -1) >= this.modalDepth && interactive.input) {
        matched++;
        interactive.input.enabled = enabled;
      }
    }
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) {
      status.dataset.modalDepth = String(this.modalDepth);
      status.dataset.modalInputZones = String(matched);
    }
  }

  private rebuild(): void {
    this.events.off('postupdate', this.onPostUpdate);
    this.activeScroll = undefined;
    this.mount?.destroy();
    this.mount = new SceneMount(this, { viewport: () => ({ width: this.scale.width, height: this.scale.height }) });
    this.mount.node.layout.width = this.scale.width;
    this.mount.node.layout.height = this.scale.height;
    this.mount.resolveLayout();

    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) status.dataset.modal = 'closed';

    const root = this.mount.add(Container, {
      left: 16, top: 16, width: this.scale.width - 32, height: this.scale.height - 32,
      direction: 'column', gap: 12, alignItems: 'center',
    });

    const panelWidth = Math.min(320, this.scale.width - 40);
    const modal = this.mount.add(Modal, { width: this.scale.width, height: this.scale.height, backdropAlpha: 0.68, visible: false });
    this.activeModal = modal;
    const previousModalLayout = modal.node.onLayout;
    modal.node.onLayout = (rect, depth) => {
      previousModalLayout?.(rect, depth);
      this.modalDepth = depth;
      this.setModalInputEnabled(false);
    };
    const modalPanel = modal.content.add(Container, {
      width: panelWidth, height: 360, direction: 'column', gap: 10, padding: 14, alignItems: 'center',
    });
    modalPanel.add(Rectangle, { inset: 0, fillColor: 0x1d2b3e, zIndex: -1 });
    modalPanel.add(CanvasText, 'Paused', { width: panelWidth - 28, height: 30, fontSize: 22, color: '#f8fafc', textAlign: 'center' });
    const scroll = modalPanel.add(ScrollArea, { width: panelWidth - 28, height: 210, axis: 'y' });
    this.activeScroll = scroll;
    this.events.on('postupdate', this.onPostUpdate);
    scroll.content.add(CanvasText, LONG_COPY, { width: panelWidth - 28, fontSize: 14, color: '#d7e2f0' });
    const resume = modalPanel.add(Button, {
      width: 112, height: 40, alignItems: 'center', justifyContent: 'center',
      onClick: () => {
        modal.visible = false;
        this.setModalInputEnabled(false);
        if (status) status.dataset.modal = 'closed';
      },
    });
    resume.add(Rectangle, { inset: 0, fillColor: 0x3d6da8 });
    resume.add(CanvasText, 'Resume', { width: 112, height: 40, textAlign: 'center', color: '#ffffff' });
    const header = root.add(Container, {
      width: this.scale.width - 32, height: 40, direction: 'row',
      alignItems: 'center',
    });
    header.add(CanvasText, 'PixUI · Phaser 4', { height: 36, fontSize: 24, color: '#f8fafc' });
    const pause = header.add(Button, {
      width: 80, height: 36, marginLeft: 'auto', alignItems: 'center', justifyContent: 'center',
      onClick: () => {
        modal.visible = true;
        this.setModalInputEnabled(true);
        if (status) status.dataset.modal = 'open';
      },
    });
    pause.add(Rectangle, { inset: 0, fillColor: 0x3d6da8 });
    pause.add(CanvasText, 'Pause', { width: 80, height: 36, textAlign: 'center', color: '#ffffff' });

    const hud = root.add(Container, { width: this.scale.width - 32, height: 52, direction: 'row', gap: 8 });
    ['Score 120', 'Moves 18', 'Target 4/8'].forEach((label, index) => {
      const card = hud.add(Rectangle, { grow: 1, fillColor: [0x24364d, 0x2b415a, 0x314a63][index] });
      card.add(CanvasText, label, { inset: 8, fontSize: 14 });
    });

    const boardSize = Math.max(180, Math.min(this.scale.width - 40, this.scale.height - 250, 440));
    const boardTop = 132;
    if (status) {
      status.dataset.boardX = String(this.scale.width / 2);
      status.dataset.boardY = String(boardTop + boardSize / 2);
      status.dataset.boardClicks ??= '0';
    }
    const board = root.add(Container, {
      width: boardSize, height: boardSize, direction: 'column', gap: 5,
    });
    board.node.onLayout = rect => {
      if (!status) return;
      status.dataset.boardLeft = String(rect.x);
      status.dataset.boardWidth = String(rect.width);
      status.dataset.boardRight = String(rect.x + rect.width);
    };

    const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b];
    for (let row = 0; row < 8; row++) {
      const line = board.add(Container, { width: boardSize, grow: 1, direction: 'row', gap: 5 });
      for (let col = 0; col < 8; col++) {
        const tile = line.add(Button, {
          grow: 1,
          onClick: () => {
            const current = Number(status?.dataset.boardClicks ?? '0');
            if (status) status.dataset.boardClicks = String(current + 1);
          },
        });
        if (row === 0 && col === 0) {
          const previousTileLayout = tile.node.onLayout;
          tile.node.onLayout = (rect, depth) => {
            previousTileLayout?.(rect, depth);
            if (!status) return;
            status.dataset.firstTileX = String(rect.x + rect.width / 2);
            status.dataset.firstTileY = String(rect.y + rect.height / 2);
          };
        }
        tile.add(Rectangle, { inset: 0, fillColor: colors[(row * 3 + col * 5) % colors.length] });
      }
    }

    root.add(CanvasText, 'Layout by PixUI flex containers · scrollable modal content', {
      width: this.scale.width - 32, fontSize: 12, color: '#a8b6ca', textAlign: 'center',
    });
  }
}
