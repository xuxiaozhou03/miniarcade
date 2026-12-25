import Phaser from 'phaser'
import { WordMatchScene } from './scenes/WordMatchScene'

const parent = document.querySelector<HTMLDivElement>('#game-root')

if (!parent) {
  throw new Error('Missing #game-root')
}

const logicalHeight = window.innerHeight > window.innerWidth
  ? Math.round(480 * window.innerHeight / window.innerWidth)
  : 420

const game = new Phaser.Game({
  // AUTO still renders the entire game into one canvas element. It prefers
  // WebGL where available; Canvas-only UI does not require Phaser.CANVAS.
  type: Phaser.AUTO,
  parent,
  width: 480,
  height: logicalHeight,
  backgroundColor: '#fff4e8',
  scene: [WordMatchScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 480,
    height: logicalHeight,
  },
  render: { antialias: true, roundPixels: false },
  input: { activePointers: 2 },
})

window.addEventListener('pagehide', () => game.destroy(true), { once: true })
