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
        .dom-ui-modal { position: fixed; inset: 0; width: 100vw; height: 100vh; max-width: none; max-height: none; margin: 0; border: 0; padding: 20px; background: transparent; overflow: auto; pointer-events: auto; color: #f8fafc; }
        .dom-ui-modal:not([open]) { display: none; }
        .dom-ui-modal[open] { display: grid; place-items: center; }
        .dom-ui-modal::backdrop { background: rgb(0 0 0 / 65%); }
        .dom-ui-panel { width: min(100%, 360px); max-height: min(80%, 520px); display: flex; flex-direction: column; gap: 12px; padding: 20px; border: 1px solid #7799bd; border-radius: 12px; background: #1d2b3e; color: #f8fafc; }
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
      <dialog class="dom-ui-modal" data-modal aria-labelledby="dom-dialog-title">
        <section class="dom-ui-panel">
          <h2 id="dom-dialog-title">Paused</h2>
          <div class="dom-ui-copy" data-dialog-copy>
            Your current board is saved while this dialog is open. The game pauses input so you can read these instructions without accidentally changing the board.

Match three or more adjacent pieces to clear them. Larger matches create special pieces and can trigger chain reactions. Plan a move by looking at the target and the remaining move count.

If you are unsure what to do next, use the highlighted target as a hint. You can change language and sound settings at any time. Reduced motion keeps important state changes visible while limiting decorative animation.

This final paragraph exists to exercise scrolling. The content should continue beyond the visible viewport, wrap naturally at narrow widths, and keep the action buttons reachable without clipping. You can also navigate the buttons using the keyboard and assistive technology because these are native semantic controls.
          </div>
          <div class="dom-ui-actions"><button class="dom-ui-button" data-action="resume" autofocus>Resume</button></div>
        </section>
      </dialog>
    `;

    const status = document.querySelector<HTMLElement>('#lab-status');
    if (status) status.dataset.modal = 'closed';
    const modalElement = root.querySelector<HTMLDialogElement>('[data-modal]');
    const onModalClose = (): void => {
      root.classList.remove('modal-open');
      // Restore game input synchronously with the dialog close event. Deferring
      // this to the next animation frame creates a brief dead-input window.
      this.input.enabled = true;
      const pause = root.querySelector<HTMLButtonElement>('[data-action="pause"]');
      window.requestAnimationFrame(() => pause?.focus());
      if (status) status.dataset.modal = 'closed';
    };
    const onModalKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Tab' && modalElement?.open) {
        event.preventDefault();
        root.querySelector<HTMLButtonElement>('[data-action="resume"]')?.focus();
      }
    };
    modalElement?.addEventListener('close', onModalClose);
    modalElement?.addEventListener('keydown', onModalKeyDown);
    const copy = root.querySelector<HTMLElement>('[data-dialog-copy]');
    copy?.addEventListener('scroll', () => {
      if (status) status.dataset.scroll = String(copy.scrollTop);
    });
    root.querySelector<HTMLButtonElement>('[data-action="pause"]')?.addEventListener('click', () => {
      this.input.enabled = false;
      modalElement?.showModal();
      root.querySelector<HTMLButtonElement>('[data-action="resume"]')?.focus();
      root.classList.add('modal-open');
      if (status) status.dataset.modal = 'open';
    });
    root.querySelector<HTMLButtonElement>('[data-action="resume"]')?.addEventListener('click', () => {
      modalElement?.close();
    });

    this.domRoot = this.add.dom(0, 0, root).setOrigin(0).setScrollFactor(0);
    this.layoutBoard();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      modalElement?.removeEventListener('close', onModalClose);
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
