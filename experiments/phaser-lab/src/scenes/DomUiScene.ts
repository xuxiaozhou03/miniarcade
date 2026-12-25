import Phaser from 'phaser';

export class DomUiScene extends Phaser.Scene {
  private domRoot?: Phaser.GameObjects.DOMElement;
  private readonly onResize = (): void => this.layoutBoard();
  private board!: Phaser.GameObjects.Container;

  constructor() {
    super('DomUiScene');
  }

  create(): void {
    this.board = this.add.container(0, 0);
    const root = document.createElement('div');
    root.className = 'dom-ui-root';
    root.innerHTML = `
      <style>
        .dom-ui-root { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; color: #f8fafc; font: 14px Arial, sans-serif; }
        .dom-ui-root * { box-sizing: border-box; }
        .dom-ui-root.modal-open { pointer-events: auto; }
        .dom-ui-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; }
        .dom-ui-header h1 { margin: 0; font-size: 24px; font-weight: 600; }
        .dom-ui-hud { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 0 20px; }
        .dom-ui-card { padding: 14px 10px; border-radius: 8px; background: #24364d; text-align: center; }
        .dom-ui-button { pointer-events: auto; border: 0; border-radius: 7px; padding: 10px 16px; color: white; background: #3d6da8; font: inherit; cursor: pointer; }
        .dom-ui-modal[hidden] { display: none; }
        .dom-ui-modal { position: absolute; inset: 0; display: grid; place-items: center; padding: 20px; background: rgb(0 0 0 / 65%); pointer-events: auto; }
        .dom-ui-panel { width: min(100%, 360px); max-height: min(80%, 520px); display: flex; flex-direction: column; gap: 12px; padding: 20px; border: 1px solid #7799bd; border-radius: 12px; background: #1d2b3e; }
        .dom-ui-panel h2 { margin: 0; font-size: 22px; }
        .dom-ui-copy { overflow: auto; max-height: 18vh; line-height: 1.5; color: #d7e2f0; }
        .dom-ui-actions { display: flex; justify-content: flex-end; gap: 8px; }
        @media (max-width: 480px) { .dom-ui-header h1 { font-size: 18px; } .dom-ui-header { padding: 14px 12px; } .dom-ui-hud { margin: 0 12px; gap: 6px; } .dom-ui-card { padding: 10px 4px; font-size: 12px; } }
      </style>
      <header class="dom-ui-header">
        <h1>Miniarcade · DOM/CSS</h1>
        <button class="dom-ui-button" data-action="pause">Pause</button>
      </header>
      <div class="dom-ui-hud" aria-label="Game status">
        <div class="dom-ui-card">Score 120</div>
        <div class="dom-ui-card">Moves 18</div>
        <div class="dom-ui-card">Target 4/8</div>
      </div>
      <div class="dom-ui-modal" data-modal hidden>
        <section class="dom-ui-panel" role="dialog" aria-modal="true" aria-labelledby="dom-dialog-title">
          <h2 id="dom-dialog-title">Paused</h2>
          <div class="dom-ui-copy" data-dialog-copy>
            Your current board is saved while this dialog is open. The game pauses input so you can read these instructions without accidentally changing the board.

Match three or more adjacent pieces to clear them. Larger matches create special pieces and can trigger chain reactions. Plan a move by looking at the target and the remaining move count.

If you are unsure what to do next, use the highlighted target as a hint. You can change language and sound settings at any time. Reduced motion keeps important state changes visible while limiting decorative animation.

This final paragraph exists to exercise scrolling. The content should continue beyond the visible viewport, wrap naturally at narrow widths, and keep the action buttons reachable without clipping. You can also navigate the buttons using the keyboard and assistive technology because these are native semantic controls.
          </div>
          <div class="dom-ui-actions"><button class="dom-ui-button" data-action="resume">Resume</button></div>
        </section>
      </div>
    `;

    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) status.dataset.modal = 'closed';
    const modalElement = root.querySelector<HTMLElement>('[data-modal]');
    const onEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && modalElement) {
        event.preventDefault();
        event.stopPropagation();
        modalElement.hidden = true;
        this.input.mouse.enabled = true;
        this.input.touch.enabled = true;
        root.classList.remove('modal-open');
        const pause = root.querySelector<HTMLButtonElement>('[data-action="pause"]');
        window.requestAnimationFrame(() => pause?.focus());
        if (status) status.dataset.modal = 'closed';
      }
    };
    const onModalKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Tab' && modalElement && !modalElement.hidden) {
        event.preventDefault();
        root.querySelector<HTMLButtonElement>('[data-action="resume"]')?.focus();
      }
    };
    modalElement?.addEventListener('keydown', onModalKeyDown);
    const copy = root.querySelector<HTMLElement>('[data-dialog-copy]');
    copy?.addEventListener('scroll', () => {
      if (status) status.dataset.scroll = String(copy.scrollTop);
    });
    root.querySelector<HTMLButtonElement>('[data-action="pause"]')?.addEventListener('click', () => {
      if (modalElement) modalElement.hidden = false;
      this.input.mouse.enabled = false;
      this.input.touch.enabled = false;
      root.classList.add('modal-open');
      root.querySelector<HTMLButtonElement>('[data-action="resume"]')?.focus();
      if (status) status.dataset.modal = 'open';
    });
    root.querySelector<HTMLButtonElement>('[data-action="resume"]')?.addEventListener('click', () => {
      if (modalElement) modalElement.hidden = true;
      this.input.mouse.enabled = true;
        this.input.touch.enabled = true;
      root.classList.remove('modal-open');
      const pause = root.querySelector<HTMLButtonElement>('[data-action="pause"]');
      window.requestAnimationFrame(() => pause?.focus());
      if (status) status.dataset.modal = 'closed';
    });
    window.addEventListener('keydown', onEscape);

    this.domRoot = this.add.dom(0, 0, root).setOrigin(0).setScrollFactor(0);
    this.layoutBoard();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      window.removeEventListener('keydown', onEscape);
      modalElement?.removeEventListener('keydown', onModalKeyDown);
      this.domRoot?.destroy();
    });
  }

  private layoutBoard(): void {
    const { width, height } = this.scale;
    const boardSize = Math.max(180, Math.min(width - 40, height - 250, 440));
    const cell = (boardSize - 7 * 5) / 8;
    const left = (width - boardSize) / 2;
    const top = Math.max(150, (height - boardSize) / 2 + 20);
    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) {
      status.dataset.boardX = String(left + 5);
      status.dataset.boardY = String(top + boardSize / 2);
      status.dataset.boardClicks ??= '0';
    }
    this.board.removeAll(true);
    const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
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
  }
}
