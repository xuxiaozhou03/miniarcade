import Phaser from 'phaser';

type PresentationState = 'idle' | 'animating';

export class PresentationScene extends Phaser.Scene {
  private tiles: Phaser.GameObjects.Rectangle[] = [];
  private buttons: Record<string, Phaser.GameObjects.Container> = {};
  private emitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private state: PresentationState = 'idle';
  private reducedMotion = false;
  private muted = false;
  private comboCount = 0;
  private skipCount = 0;
  private ignoredCount = 0;
  private particleBursts = 0;
  private cameraEffects = 0;
  private loopSounds: Phaser.Sound.BaseSound[] = [];
  private transientSounds: Phaser.Sound.BaseSound[] = [];
  private status?: HTMLElement;
  private boardCenter = { x: 0, y: 0 };
  private readonly onResize = (): void => this.layout();
  private readonly onUnlocked = (): void => {
    if (this.status) {
      this.status.dataset.audioUnlocks = String(Number(this.status.dataset.audioUnlocks ?? '0') + 1);
      this.status.dataset.audioLocked = String(this.sound.locked);
      this.writeAudioStatus();
    }
  };

  constructor() {
    super('PresentationScene');
  }

  preload(): void {
    this.load.audio('tone', ['/assets/tone.mp3', '/assets/tone.wav'], { instances: 4 });
  }

  create(): void {
    this.status = document.querySelector<HTMLElement>('#lab-status') ?? undefined;
    if (this.status) {
      this.status.dataset.animation = 'idle';
      this.status.dataset.reducedMotion = 'false';
      this.status.dataset.combos = '0';
      this.status.dataset.skips = '0';
      this.status.dataset.ignored = '0';
      this.status.dataset.particleBursts = '0';
      this.status.dataset.cameraEffects = '0';
      this.status.dataset.audioUnlocks = '0';
      this.status.dataset.audioLocked = String(this.sound.locked);
      this.muted = this.sound.mute;
      this.status.dataset.mute = String(this.muted);
    }

    this.add.text(18, 16, 'Animation · VFX · Audio Lab', {
      fontFamily: 'Arial', fontSize: '22px', color: '#f8fafc',
    });

    const g = this.make.graphics({}, false);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('presentation-dot', 16, 16);
    g.destroy();

    this.emitter = this.add.particles(0, 0, 'presentation-dot', {
      emitting: false,
      speed: { min: 90, max: 260 },
      angle: { min: 0, max: 360 },
      lifespan: { min: 300, max: 700 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.9, end: 0 },
      gravityY: 180,
      maxAliveParticles: 80,
      maxParticles: 500,
    }).setDepth(20);

    this.sound.once(Phaser.Sound.Events.UNLOCKED, this.onUnlocked, this);
    this.sound.pauseOnBlur = true;

    this.buttons.combo = this.makeButton('Combo', () => this.startCombo());
    this.buttons.skip = this.makeButton('Skip', () => this.skipAnimation());
    this.buttons.reduce = this.makeButton('Reduce motion', () => this.toggleReducedMotion());
    this.buttons.play = this.makeButton('Play SFX', () => this.playSfx());
    this.buttons.concurrent = this.makeButton('Concurrent', () => this.playConcurrent());
    this.buttons.mute = this.makeButton('Mute', () => this.toggleMute());
    this.buttons.pause = this.makeButton('Pause audio', () => this.pauseAudio());
    this.buttons.resume = this.makeButton('Resume audio', () => this.resumeAudio());
    this.buttons.stop = this.makeButton('Stop audio', () => this.stopAudio());

    this.add.text(0, 0, 'Tap Combo to animate · Skip to finish · Reduce motion to disable non-essential effects', {
      fontFamily: 'Arial', fontSize: '12px', color: '#a9bdd3',
      align: 'center', wordWrap: { width: 360 },
    }).setOrigin(0.5, 0).setName('presentation-hint');
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.sound.off(Phaser.Sound.Events.UNLOCKED, this.onUnlocked, this);
      this.loopSounds.forEach(sound => {
        sound.stop();
        sound.destroy();
      });
      this.transientSounds.forEach(sound => {
        sound.stop();
        sound.destroy();
      });
      this.loopSounds = [];
      this.transientSounds = [];
      this.emitter.destroy();
    });

    this.layout();
    this.writeAudioStatus();
  }

  private layout(): void {
    const { width, height } = this.scale;
    const boardSize = Math.max(180, Math.min(width - 40, height - 360, 420));
    const gap = 8;
    const cell = (boardSize - gap * 2) / 3;
    const left = (width - boardSize) / 2;
    const top = Math.max(210, (height - boardSize) / 2 + 40);
    this.boardCenter = { x: width / 2, y: top + boardSize / 2 };

    this.tiles.forEach(tile => tile.destroy());
    this.tiles = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const colors = [0x5d86c7, 0xd47a73, 0x6eb39b, 0xe0b96b, 0x9678bd];
        const tile = this.add.rectangle(
          left + col * (cell + gap) + cell / 2,
          top + row * (cell + gap) + cell / 2,
          cell,
          cell,
          colors[(row * 2 + col) % colors.length],
        ).setStrokeStyle(2, 0xe2e8f0, 0.7);
        this.tiles.push(tile);
      }
    }

    const buttonWidth = Math.min(100, width / 3 - 8);
    const xPositions = [width / 6, width / 2, width * 5 / 6];
    const yPositions = [62, 104, 146];
    const order = ['combo', 'skip', 'reduce', 'play', 'concurrent', 'mute', 'pause', 'resume', 'stop'];
    order.forEach((key, index) => {
      const button = this.buttons[key];
      if (!button) return;
      button.setPosition(xPositions[index % 3], yPositions[Math.floor(index / 3)]);
      const bg = button.getAt(0) as Phaser.GameObjects.Rectangle;
      bg.setSize(buttonWidth, 34);
      const label = button.getAt(1) as Phaser.GameObjects.Text;
      label.setWordWrapWidth(buttonWidth - 8);
    });

    const hint = this.children.getByName('presentation-hint') as Phaser.GameObjects.Text | null;
    hint?.setPosition(width / 2, top + boardSize + 18);
    hint?.setWordWrapWidth(Math.max(120, width - 32));
    if (hint && this.status) {
      const bounds = hint.getBounds();
      this.status.dataset.hintLeft = String(bounds.left);
      this.status.dataset.hintRight = String(bounds.right);
    }
    if (this.status) {
      this.status.dataset.boardLeft = String(left);
      this.status.dataset.boardTop = String(top);
      this.status.dataset.boardSize = String(boardSize);
      this.status.dataset.comboX = String(xPositions[0]);
      this.status.dataset.comboY = String(yPositions[0]);
      this.status.dataset.skipX = String(xPositions[1]);
      this.status.dataset.skipY = String(yPositions[0]);
      this.status.dataset.reduceX = String(xPositions[2]);
      this.status.dataset.reduceY = String(yPositions[0]);
      this.status.dataset.playX = String(xPositions[0]);
      this.status.dataset.playY = String(yPositions[1]);
      this.status.dataset.concurrentX = String(xPositions[1]);
      this.status.dataset.concurrentY = String(yPositions[1]);
      this.status.dataset.muteX = String(xPositions[2]);
      this.status.dataset.muteY = String(yPositions[1]);
      this.status.dataset.pauseX = String(xPositions[0]);
      this.status.dataset.pauseY = String(yPositions[2]);
      this.status.dataset.resumeX = String(xPositions[1]);
      this.status.dataset.resumeY = String(yPositions[2]);
      this.status.dataset.stopX = String(xPositions[2]);
      this.status.dataset.stopY = String(yPositions[2]);
      this.status.dataset.renderer = this.renderer.type === Phaser.WEBGL ? 'webgl' : 'canvas';
    }
  }

  private makeButton(label: string, onClick: () => void): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);
    const bg = this.add.rectangle(0, 0, 100, 34, 0x315b88)
      .setInteractive({ useHandCursor: true });
    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial', fontSize: '11px', color: '#ffffff',
      align: 'center', wordWrap: { width: 90 },
    }).setOrigin(0.5);
    bg.on(Phaser.Input.Events.POINTER_DOWN, onClick);
    container.add([bg, text]);
    return container;
  }

  private startCombo(): void {
    if (this.state !== 'idle') {
      this.ignoredCount += 1;
      this.writeAnimationStatus();
      return;
    }
    this.state = 'animating';
    const startedAt = performance.now();
    if (this.status) this.status.dataset.comboStartedAt = String(startedAt);
    this.writeAnimationStatus();

    const sound = this.sound.add('tone', { volume: 0.25 });
    this.transientSounds.push(sound);
    sound.once(Phaser.Sound.Events.PLAY, () => {
      if (this.status) this.status.dataset.comboSoundAt = String(performance.now());
    });
    sound.once(Phaser.Sound.Events.COMPLETE, () => {
      sound.destroy();
      this.transientSounds = this.transientSounds.filter(active => active !== sound);
    });
    sound.play();

    if (this.reducedMotion) {
      this.finishCombo();
      return;
    }

    this.particleBursts += 1;
    this.emitter.explode(28, this.boardCenter.x, this.boardCenter.y);
    this.cameraEffects += 1;
    this.cameras.main.flash(110, 255, 255, 255);
    this.cameras.main.shake(130, 0.004);
    this.writeAnimationStatus();

    this.tweens.add({
      targets: this.tiles,
      scaleX: 1.16,
      scaleY: 1.16,
      alpha: 0.45,
      duration: 1200,
      ease: 'Back.easeOut',
      yoyo: true,
      delay: this.tweens.stagger(32, { from: 'center' }),
      onComplete: () => this.finishCombo(),
    });
  }

  private finishCombo(): void {
    if (this.state !== 'animating') return;
    this.tiles.forEach(tile => this.tweens.killTweensOf(tile));
    this.tiles.forEach(tile => tile.setScale(1).setAlpha(1));
    this.cameras.main.resetFX();
    this.state = 'idle';
    this.comboCount += 1;
    this.writeAnimationStatus();
  }

  private skipAnimation(): void {
    if (this.state !== 'animating') return;
    this.skipCount += 1;
    this.finishCombo();
    this.writeAnimationStatus();
  }

  private toggleReducedMotion(): void {
    this.reducedMotion = !this.reducedMotion;
    if (this.status) this.status.dataset.reducedMotion = String(this.reducedMotion);
  }

  private playSfx(): void {
    // Resume synchronously from the actual Phaser input callback. Firefox can
    // reject the manager's later body-level resume after Phaser cancels the
    // canvas mousedown default action.
    const context = (this.sound as unknown as { context?: AudioContext }).context;
    if (context?.state === 'suspended') {
      void context.resume().catch(error => {
        if (this.status) this.status.dataset.audioResumeError = String(error);
      });
    }
    const accepted = this.sound.play('tone', { volume: 0.35 });
    if (this.status) this.status.dataset.playAccepted = String(accepted);
    this.writeAudioStatus();
  }

  private playConcurrent(): void {
    if (this.loopSounds.length === 0) {
      this.loopSounds = Array.from({ length: 3 }, (_, index) => this.sound.add('tone', {
        loop: true,
        volume: 0.06,
        rate: 0.85 + index * 0.15,
      }));
    }
    this.loopSounds.forEach(sound => {
      if (!sound.isPlaying) sound.play();
    });
    this.writeAudioStatus();
  }

  private toggleMute(): void {
    this.muted = !this.muted;
    this.sound.setMute(this.muted);
    this.writeAudioStatus();
  }

  private pauseAudio(): void {
    this.sound.pauseAll();
    this.writeAudioStatus();
  }

  private resumeAudio(): void {
    this.sound.resumeAll();
    this.writeAudioStatus();
  }

  private stopAudio(): void {
    this.sound.stopAll();
    this.writeAudioStatus();
  }

  private writeAnimationStatus(): void {
    if (!this.status) return;
    this.status.dataset.animation = this.state;
    this.status.dataset.combos = String(this.comboCount);
    this.status.dataset.skips = String(this.skipCount);
    this.status.dataset.ignored = String(this.ignoredCount);
    this.status.dataset.particleBursts = String(this.particleBursts);
    this.status.dataset.cameraEffects = String(this.cameraEffects);
  }

  private writeAudioStatus(): void {
    if (!this.status) return;
    this.status.dataset.audioLocked = String(this.sound.locked);
    this.status.dataset.mute = String(this.muted);
    this.status.dataset.playing = String(this.loopSounds.filter(sound => sound.isPlaying).length);
    this.status.dataset.paused = String(this.loopSounds.filter(sound => sound.isPaused).length);
    this.status.dataset.audioMode = this.sound.constructor.name;
    const context = (this.sound as unknown as { context?: AudioContext }).context;
    this.status.dataset.audioContext = context?.state ?? 'not-web-audio';
  }
}
