import Phaser from 'phaser';
import './style.css';
import { LabScene } from './scenes/LabScene';

const status = document.querySelector<HTMLElement>('#lab-status');
const params = new URLSearchParams(window.location.search);
const variant = params.get('ui');
const rendererMode = params.get('renderer');
const audioMode = params.get('audio');
if (variant && status) status.style.display = 'none';

async function boot(): Promise<void> {
  let selectedScene: any = LabScene;
  let rexPlugin: any;
  let rexBoardPlugin: any;

  switch (variant) {
    case 'native':
      selectedScene = (await import('./scenes/NativeUiScene')).NativeUiScene;
      break;
    case 'rex':
      selectedScene = (await import('./scenes/RexUiScene')).RexUiScene;
      rexPlugin = (await import('phaser4-rex-plugins/templates/ui/ui-plugin.js')).default;
      break;
    case 'pixui':
      selectedScene = (await import('./scenes/PixUiScene')).PixUiScene;
      break;
    case 'dom':
      selectedScene = (await import('./scenes/DomUiScene')).DomUiScene;
      break;
    case 'input':
      selectedScene = (await import('./scenes/InputStateScene')).InputStateScene;
      break;
    case 'presentation':
      selectedScene = (await import('./scenes/PresentationScene')).PresentationScene;
      break;
    case 'content-resource':
      selectedScene = (await import('./scenes/ContentResourceScene')).ContentResourceScene;
      break;
    case 'rexboard':
      selectedScene = (await import('./scenes/RexBoardScene')).RexBoardScene;
      rexBoardPlugin = (await import('phaser4-rex-plugins/plugins/board-plugin.js')).default;
      break;
  }

  const game = new Phaser.Game({
    type: rendererMode === 'canvas' ? Phaser.CANVAS : rendererMode === 'webgl' ? Phaser.WEBGL : Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#101827',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: 960,
      height: 640,
    },
    ...(variant === 'dom' ? { dom: { createContainer: true } } : {}),
    ...(audioMode === 'html5' ? { audio: { disableWebAudio: true } } : {}),
    ...(rexPlugin || rexBoardPlugin ? {
      plugins: {
        scene: [
          ...(rexPlugin ? [{ key: 'rexUI', plugin: rexPlugin, mapping: 'rexUI' }] : []),
          ...(rexBoardPlugin ? [{ key: 'rexBoard', plugin: rexBoardPlugin, mapping: 'rexBoard' }] : []),
        ],
      },
    } : {}),
    scene: [selectedScene],
  });

  game.events.once(Phaser.Core.Events.READY, () => {
    if (status && variant !== 'rexboard') status.textContent = 'Phaser 4.3.0 ready';
  });
  window.addEventListener('beforeunload', () => game.destroy(true), { once: true });
}

void boot();
