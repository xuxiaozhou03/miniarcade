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
  // Keep the renderer on the previously verified path until the WebGL
  // browser-timer regression is isolated and covered by E2E.
  type: Phaser.CANVAS,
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
