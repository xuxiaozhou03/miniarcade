import Phaser from 'phaser';
import RexUIPlugin from 'phaser4-rex-plugins/templates/ui/ui-plugin.js';
import './style.css';
import { LabScene } from './scenes/LabScene';
import { DomUiScene } from './scenes/DomUiScene';
import { NativeUiScene } from './scenes/NativeUiScene';
import { PixUiScene } from './scenes/PixUiScene';
import { RexUiScene } from './scenes/RexUiScene';

const status = document.querySelector<HTMLElement>('#lab-status');
const variant = new URLSearchParams(window.location.search).get('ui');
const scenes = {
  native: NativeUiScene,
  rex: RexUiScene,
  pixui: PixUiScene,
  dom: DomUiScene,
} as const;
if (variant && status) status.style.display = 'none';
const selectedScene = variant && variant in scenes
  ? scenes[variant as keyof typeof scenes]
  : LabScene;

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#101827',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 960,
    height: 640,
  },
  ...(variant === 'dom' ? { dom: { createContainer: true } } : {}),
  ...(variant === 'rex' ? {
    plugins: {
      scene: [{ key: 'rexUI', plugin: RexUIPlugin, mapping: 'rexUI' }],
    },
  } : {}),
  scene: [selectedScene],
});

game.events.once(Phaser.Core.Events.READY, () => {
  if (status) status.textContent = 'Phaser 4.3.0 ready';
});

window.addEventListener('beforeunload', () => game.destroy(true));
