import Phaser from 'phaser'
import { createWordDeck, wordPairs, type WordCard } from '../logic/game'
import {
  createWordMatchState,
  wordMatchReducer,
  type WordMatchState,
} from '../logic/reducer'

export class WordMatchScene extends Phaser.Scene {
  private state!: WordMatchState
  private cardsLayer!: Phaser.GameObjects.Container
  private timer?: Phaser.Time.TimerEvent
  private matchedText!: Phaser.GameObjects.Text
  private movesText!: Phaser.GameObjects.Text
  private completionText?: Phaser.GameObjects.Text

  constructor() {
    super('WordMatchScene')
  }

  create(): void {
    this.cardsLayer = this.add.container(0, 0)
    this.events.on('restart-game', this.restart, this)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this)

    this.add
      .text(240, 14, '找到英文与中文的正确搭档', {
        fontFamily: 'Arial',
        fontSize: '13px',
        color: '#85869a',
      })
      .setOrigin(0.5, 0)

    this.matchedText = this.add.text(18, 48, '', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#7770df',
    })
    this.movesText = this.add.text(462, 48, '', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#85869a',
    }).setOrigin(1, 0)

    this.state = createWordMatchState(createWordDeck())
    this.drawBoard()
  }

  private cleanup(): void {
    this.timer?.remove()
    this.events.off('restart-game', this.restart, this)
  }

  private restart = (): void => {
    this.timer?.remove()
    this.completionText?.destroy()
    this.completionText = undefined
    this.state = wordMatchReducer(this.state, {
      type: 'RESET',
      cards: createWordDeck(),
    })
    this.drawBoard()
  }

  private flip(id: string): void {
    const next = wordMatchReducer(this.state, { type: 'FLIP', id })
    if (next === this.state) return

    this.state = next
    this.drawBoard()

    if (next.phase === 'resolving') {
      this.timer?.remove()
      this.timer = this.time.delayedCall(next.resolveDelay, () => {
        this.state = wordMatchReducer(this.state, { type: 'RESOLVE' })
        this.drawBoard()
      })
    }
  }

  private drawBoard(): void {
    this.cardsLayer.removeAll(true)
    this.matchedText.setText(`已配对 ${this.state.matched.length} / ${wordPairs.length}`)
    this.movesText.setText(`尝试 ${this.state.moves} 次`)

    const cardWidth = 218
    const cardHeight = 54
    const gapX = 12
    const gapY = 10

    this.state.cards.forEach((card: WordCard, index) => {
      const column = index % 2
      const row = Math.floor(index / 2)
      const x = 10 + column * (cardWidth + gapX)
      const y = 78 + row * (cardHeight + gapY)
      const chosen = this.state.chosen.includes(card.id)
      const matched = this.state.matched.includes(card.pair)
      const disabled = this.state.phase !== 'playing' || matched

      const fill = matched ? 0xedfaf4 : chosen ? 0xf0efff : 0xfafaff
      const stroke = matched ? 0xbce7d8 : chosen ? 0x8179e9 : 0xe9e9f2
      const background = this.add
        .rectangle(0, 0, cardWidth, cardHeight, fill)
        .setStrokeStyle(1.5, stroke)

      const label = this.add.text(0, 0, card.text, {
        fontFamily: 'Arial',
        fontSize: card.text.length > 7 ? '17px' : '20px',
        fontStyle: 'bold',
        color: matched ? '#4caa88' : chosen ? '#655ce0' : '#41415c',
      }).setOrigin(0.5)

      const cardView = this.add.container(x + cardWidth / 2, y + cardHeight / 2, [
        background,
        label,
      ])
      this.cardsLayer.add(cardView)

      if (!disabled) {
        background.setInteractive({ useHandCursor: true })
        background.on('pointerdown', () => this.flip(card.id))
        background.on('pointerover', () => background.setStrokeStyle(2, 0x8179e9))
        background.on('pointerout', () => background.setStrokeStyle(1.5, stroke))
      }
    })

    if (this.state.phase === 'completed' && !this.completionText) {
      this.completionText = this.add.text(240, 405, '太棒了！全部配对成功 🎉', {
        fontFamily: 'Arial',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#4d9c7e',
      }).setOrigin(0.5)
    }
  }
}
