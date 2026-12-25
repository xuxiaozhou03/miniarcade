import Phaser from 'phaser'
import { WordMatchScene } from './scenes/WordMatchScene'

const root = document.querySelector<HTMLDivElement>('#game-root')
if (!root) throw new Error('Missing #game-root')

const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: root,
  backgroundColor: '#142d2a',
  scene: [WordMatchScene],
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 480,
    height: 800,
    parent: root,
  },
  render: { antialias: true, roundPixels: false, transparent: false },
  input: { activePointers: 2 },
})

window.addEventListener('pagehide', () => game.destroy(true), { once: true })
