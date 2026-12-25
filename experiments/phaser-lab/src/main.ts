import Phaser from 'phaser';
import './style.css';
import { LabScene } from './scenes/LabScene';

const status = document.querySelector<HTMLElement>('#lab-status');

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#101827',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 960,
    height: 640,
  },
  scene: [LabScene],
});

game.events.once(Phaser.Core.Events.READY, () => {
  if (status) status.textContent = 'Phaser 4.3.0 ready';
});

window.addEventListener('beforeunload', () => game.destroy(true));
