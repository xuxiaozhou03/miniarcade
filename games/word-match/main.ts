import Phaser from 'phaser'
import { WordMatchScene } from './scenes/WordMatchScene'

const parent = document.querySelector<HTMLDivElement>('#game-root')

if (!parent) {
  throw new Error('Missing #game-root')
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent,
  width: 480,
  height: 420,
  backgroundColor: '#ffffff',
  scene: [WordMatchScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 480,
    height: 420,
  },
  render: { antialias: true, roundPixels: false },
  resolution: Math.min(window.devicePixelRatio || 1, 3),
  input: { activePointers: 2 },
})

document.querySelector<HTMLButtonElement>('#restart')?.addEventListener('click', () => {
  game.scene.getScene('WordMatchScene').events.emit('restart-game')
})

window.addEventListener('pagehide', () => game.destroy(true), { once: true })
