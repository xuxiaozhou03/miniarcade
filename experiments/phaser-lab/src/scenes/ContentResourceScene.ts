import Phaser from 'phaser';
import { validateLevelConfig, type LevelConfig } from '../content/level-config';
import { clearProgress, loadProgress, saveProgress, type ProgressV2 } from '../content/save-store';

export class ContentResourceScene extends Phaser.Scene {
  private status?: HTMLElement;
  private level?: LevelConfig;
  private controls: Record<string, Phaser.GameObjects.Rectangle | Phaser.GameObjects.Text> = {};
  private readonly query = new URLSearchParams(window.location.search);
  private readonly onResize = (): void => this.layout();
  private loadingLevel = false;
  private onLoadProgress?: (progress: number) => void;
  private onLoadFileError?: (file: Phaser.Loader.File) => void;
  private onLoadComplete?: () => void;

  constructor() {
    super('ContentResourceScene');
  }

  create(): void {
    this.status = document.querySelector<HTMLElement>('#lab-status') ?? undefined;
    if (this.status) {
      this.status.dataset.resourceState = 'idle';
      this.status.dataset.progress = '0';
      this.status.dataset.resourceErrors = '0';
      this.status.dataset.levelId = '';
      this.status.dataset.saveState = 'idle';
      this.status.dataset.loadState = 'idle';
    }
    this.add.text(18, 16, 'Content · Resources · Progress Lab', {
      fontFamily: 'Arial', fontSize: '22px', color: '#f8fafc',
    });
    this.add.text(18, 48, 'Dynamic level loading, validation, cache and versioned local progress', {
      fontFamily: 'Arial', fontSize: '12px', color: '#a9bdd3',
    });

    this.makeButton(68, 'Load level', () => this.loadLevel());
    this.makeButton(108, 'Save progress', () => this.save());
    this.makeButton(148, 'Load progress', () => this.restore());
    this.makeButton(188, 'Clear progress', () => this.clear());
    this.makeButton(228, 'Restart scene', () => this.scene.restart());

    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
      this.cleanupLoadListeners();
      if (this.status) {
        this.status.dataset.sceneShutdownCount = String(Number(this.status.dataset.sceneShutdownCount ?? '0') + 1);
      }
    });
    this.layout();
    this.loadLevel();
  }

  private makeButton(y: number, label: string, action: () => void): void {
    const bg = this.add.rectangle(0, y, 150, 30, 0x315b88).setInteractive({ useHandCursor: true });
    const text = this.add.text(0, y, label, { fontFamily: 'Arial', fontSize: '12px', color: '#fff' }).setOrigin(0.5);
    bg.on(Phaser.Input.Events.POINTER_DOWN, action);
    const key = label.toLowerCase().replaceAll(' ', '-');
    this.controls[key] = bg;
    this.controls[`${key}-label`] = text;
  }

  private layout(): void {
    const width = this.scale.width;
    const center = width / 2;
    const rows: Array<[string, number]> = [
      ['load-level', 82], ['save-progress', 122], ['load-progress', 162], ['clear-progress', 202], ['restart-scene', 242],
    ];
    rows.forEach(([key, y]) => {
      this.controls[key]?.setPosition(center, y);
      this.controls[`${key}-label`]?.setPosition(center, y);
    });
    const board = this.children.getByName('level-board') as Phaser.GameObjects.Container | null;
    board?.setPosition(center, Math.max(360, this.scale.height * 0.58));
    if (this.status) {
      this.status.dataset.loadLevelX = String(center);
      this.status.dataset.loadLevelY = '82';
      this.status.dataset.saveX = String(center);
      this.status.dataset.saveY = '122';
      this.status.dataset.restoreX = String(center);
      this.status.dataset.restoreY = '162';
      this.status.dataset.clearX = String(center);
      this.status.dataset.clearY = '202';
      this.status.dataset.restartSceneX = String(center);
      this.status.dataset.restartSceneY = '242';
    }
  }

  private loadLevel(): void {
    if (this.loadingLevel || this.load.isLoading()) return;
    this.loadingLevel = true;
    this.setResourceState('loading');
    this.status && (this.status.dataset.progress = '0');
    this.status && (this.status.dataset.resourceErrors = '0');
    const failFixture = this.query.get('resource') === 'missing';
    this.load.maxRetries = 0;
    this.onLoadProgress = (progress: number): void => {
      if (this.status) this.status.dataset.progress = String(progress);
    };
    this.onLoadFileError = (file: Phaser.Loader.File): void => {
      if (this.status) {
        this.status.dataset.resourceErrors = String(Number(this.status.dataset.resourceErrors) + 1);
        this.status.dataset.lastFailedKey = file.key;
      }
    };
    this.onLoadComplete = (): void => {
      this.cleanupLoadListeners();
      if (this.status) {
        this.status.dataset.progress = '1';
        this.status.dataset.loadCompleteCount = String(Number(this.status.dataset.loadCompleteCount ?? '0') + 1);
      }
      // Verify the optional texture cache as well as the loader error event.
      if (failFixture && !this.textures.exists('missing-fixture') && Number(this.status?.dataset.resourceErrors ?? '0') === 0) {
        if (this.status) {
          this.status.dataset.resourceErrors = '1';
          this.status.dataset.lastFailedKey = 'missing-fixture';
        }
      }
      const result = validateLevelConfig(this.cache.json.get('level-config'));
      if (!result.valid || !result.level) {
        this.setResourceState('invalid');
        if (this.status) this.status.dataset.validationErrors = result.errors.join('|');
        return;
      }
      this.level = result.level;
      if (this.status) {
        this.status.dataset.levelId = result.level.id;
        this.status.dataset.levelWidth = String(result.level.width);
        this.status.dataset.levelHeight = String(result.level.height);
        this.status.dataset.iconLoaded = String(this.textures.exists('gem-icon'));
      }
      this.renderBoard(result.level);
      const failures = Number(this.status?.dataset.resourceErrors ?? '0');
      this.setResourceState(failures > 0 ? 'partial' : 'loaded');
    };
    this.load.on(Phaser.Loader.Events.PROGRESS, this.onLoadProgress);
    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, this.onLoadFileError);
    this.load.once(Phaser.Loader.Events.COMPLETE, this.onLoadComplete);
    this.load.json('level-config', '/assets/levels/level-01.json');
    this.load.svg('gem-icon', '/assets/gem.svg', { width: 64, height: 64 });
    if (failFixture) this.load.image('missing-fixture', '/assets/does-not-exist.png');
    this.load.start();
  }

  private cleanupLoadListeners(): void {
    if (this.onLoadProgress) this.load.off(Phaser.Loader.Events.PROGRESS, this.onLoadProgress);
    if (this.onLoadFileError) this.load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, this.onLoadFileError);
    if (this.onLoadComplete) this.load.off(Phaser.Loader.Events.COMPLETE, this.onLoadComplete);
    this.onLoadProgress = undefined;
    this.onLoadFileError = undefined;
    this.onLoadComplete = undefined;
    this.loadingLevel = false;
  }

  private renderBoard(level: LevelConfig): void {
    (this.children.getByName('level-board') as Phaser.GameObjects.Container | null)?.destroy();
    const board = this.add.container(this.scale.width / 2, Math.max(360, this.scale.height * 0.58)).setName('level-board');
    const colors: Record<string, number> = {
      blue: 0x5d86c7, red: 0xd47a73, green: 0x6eb39b, yellow: 0xe0b96b,
    };
    const size = Math.min(48, (this.scale.width - 48) / level.width);
    level.tiles.forEach((tile, index) => {
      const x = (index % level.width - (level.width - 1) / 2) * (size + 4);
      const y = (Math.floor(index / level.width) - (level.height - 1) / 2) * (size + 4);
      board.add(this.add.rectangle(x, y, size, size, colors[tile] ?? 0x64748b).setStrokeStyle(1, 0xe2e8f0));
    });
    if (this.textures.exists('gem-icon')) {
      board.add(this.add.image(level.width * (size + 4) / 2 + 20, 0, 'gem-icon').setDisplaySize(28, 28));
    }
  }

  private save(): void {
    const progress: ProgressV2 = {
      version: 2,
      levelId: this.level?.id ?? 'match3-intro',
      bestScore: 480,
      unlockedLevels: ['match3-intro'],
    };
    const result = saveProgress(progress);
    if (this.status) this.status.dataset.saveState = result;
  }

  private restore(): void {
    const result = loadProgress();
    if (this.status) {
      this.status.dataset.loadState = result.status;
      if (result.status === 'loaded') {
        this.status.dataset.restoredLevel = result.progress.levelId;
        this.status.dataset.migrated = String(result.migrated);
        this.status.dataset.saveVersion = String(result.progress.version);
      } else if (result.status === 'corrupted' || result.status === 'unavailable') {
        this.status.dataset.loadError = result.error;
      }
    }
  }

  private clear(): void {
    const cleared = clearProgress();
    if (this.status) this.status.dataset.saveState = cleared ? 'cleared' : 'unavailable';
  }

  private setResourceState(value: string): void {
    if (this.status) this.status.dataset.resourceState = value;
  }
}
