import Phaser from 'phaser'
import { createWordDeck, wordPairs, type WordCard } from '../logic/game'
import {
  createWordMatchState,
  wordMatchReducer,
  type WordMatchState,
} from '../logic/reducer'

declare global {
  interface Window {
    __WORD_MATCH_TEST__?: {
      snapshot: () => { phase: string; moves: number; matched: string[]; chosen: string[] }
      cards: () => Array<{ id: string; pair: string; x: number; y: number }>
      replayPoint: () => { x: number; y: number }
    }
  }
}

export class WordMatchScene extends Phaser.Scene {
  private state!: WordMatchState
  private cardsLayer!: Phaser.GameObjects.Container
  private timer?: Phaser.Time.TimerEvent
  private matchedText!: Phaser.GameObjects.Text
  private movesText!: Phaser.GameObjects.Text
  private completionText?: Phaser.GameObjects.Text
  private replayButton?: Phaser.GameObjects.Container

  constructor() {
    super('WordMatchScene')
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#fff4e8')
    const backdrop = this.add.graphics()
    backdrop.fillStyle(0xfff4e8, 1).fillRect(0, 0, 480, 420)
    backdrop.fillStyle(0xffdfb8, 0.48).fillCircle(22, 22, 54)
    backdrop.fillStyle(0xd9eaff, 0.65).fillCircle(466, 388, 74)
    backdrop.fillStyle(0xffd9e5, 0.6).fillCircle(450, 20, 38)
    backdrop.fillStyle(0xe4f3c8, 0.7).fillCircle(24, 390, 34)

    this.add.rectangle(240, 215, 466, 402, 0xffffff, 0.92)
      .setStrokeStyle(2, 0xf5dfc9)
      .setDepth(0)

    this.cardsLayer = this.add.container(0, 0).setDepth(2)
    this.events.on('restart-game', this.restart, this)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this)

    this.add.text(240, 13, '✨  WORD MATCH PARTY  ✨', {
      fontFamily: 'Arial',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e58b43',
      letterSpacing: 2,
    }).setOrigin(0.5, 0)

    this.add.text(240, 34, '单词配对派对', {
      fontFamily: 'Arial',
      fontSize: '25px',
      fontStyle: 'bold',
      color: '#4b3c52',
    }).setOrigin(0.5, 0)

    this.add.text(240, 66, '找到英文和中文的正确搭档！', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#9b8790',
    }).setOrigin(0.5, 0)

    this.add.rectangle(112, 91, 174, 25, 0xffedcf).setOrigin(0.5)
      .setStrokeStyle(1, 0xf8d9aa)
    this.add.rectangle(368, 91, 174, 25, 0xe5efff).setOrigin(0.5)
      .setStrokeStyle(1, 0xcbdcf8)

    this.matchedText = this.add.text(112, 91, '', {
      fontFamily: 'Arial',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#b8782e',
    }).setOrigin(0.5)
    this.movesText = this.add.text(368, 91, '', {
      fontFamily: 'Arial',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#6384bd',
    }).setOrigin(0.5)

    this.state = createWordMatchState(createWordDeck())
    if (new URLSearchParams(window.location.search).has('e2e')) {
      window.__WORD_MATCH_TEST__ = {
        snapshot: () => ({
          phase: this.state.phase,
          moves: this.state.moves,
          matched: [...this.state.matched],
          chosen: [...this.state.chosen],
        }),
        cards: () => this.state.cards.map((card, index) => ({
          id: card.id,
          pair: card.pair,
          x: 119 + (index % 2) * 230,
          y: 135 + Math.floor(index / 2) * 64,
        })),
        replayPoint: () => ({ x: 240, y: 278 }),
      }
    }
    this.drawBoard()
  }

  private cleanup(): void {
    this.timer?.remove()
    this.events.off('restart-game', this.restart, this)
    delete window.__WORD_MATCH_TEST__
  }

  private restart = (): void => {
    this.timer?.remove()
    this.completionText?.destroy()
    this.completionText = undefined
    this.replayButton?.destroy(true)
    this.replayButton = undefined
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
    this.matchedText.setText(`🏆 配对 ${this.state.matched.length} / ${wordPairs.length}`)
    this.movesText.setText(`👣 尝试 ${this.state.moves} 次`)

    const cardWidth = 218
    const cardHeight = 54
    const gapX = 12
    const gapY = 10

    this.state.cards.forEach((card: WordCard, index) => {
      const column = index % 2
      const row = Math.floor(index / 2)
      const x = 10 + column * (cardWidth + gapX)
      const y = 108 + row * (cardHeight + gapY)
      const chosen = this.state.chosen.includes(card.id)
      const matched = this.state.matched.includes(card.pair)
      const disabled = this.state.phase !== 'playing' || matched

      const fill = matched ? 0xdaf6e8 : chosen ? 0xffdf9e : 0xffffff
      const stroke = matched ? 0x75cda4 : chosen ? 0xf2a83b : 0xf1dfcf
      const shadow = this.add.rectangle(0, 3, cardWidth, cardHeight, 0x80604a, 0.12)
        .setOrigin(0.5)
      const background = this.add.rectangle(0, 0, cardWidth, cardHeight, fill)
        .setOrigin(0.5)
        .setStrokeStyle(chosen || matched ? 2.5 : 1.5, stroke)

      const label = this.add.text(0, 0, card.text, {
        fontFamily: 'Arial',
        fontSize: card.text.length > 7 ? '17px' : '20px',
        fontStyle: 'bold',
        color: matched ? '#27845e' : chosen ? '#9b5c14' : '#4b3c52',
      }).setOrigin(0.5)

      const cardView = this.add.container(x + cardWidth / 2, y + cardHeight / 2, [
        shadow,
        background,
        label,
      ])
      this.cardsLayer.add(cardView)

      if (!disabled) {
        background.setInteractive({ useHandCursor: true })
        background.on('pointerdown', () => {
          this.tweens.add({
            targets: cardView,
            scaleX: 0.96,
            scaleY: 0.96,
            duration: 65,
            yoyo: true,
            onComplete: () => this.flip(card.id),
          })
        })
      } else if (matched) {
        this.tweens.add({
          targets: cardView,
          scale: 1.035,
          duration: 150,
          yoyo: true,
          ease: 'Back.Out',
        })
      }
    })

    if (this.state.phase === 'completed' && !this.completionText) {
      const panel = this.add.rectangle(240, 245, 300, 116, 0xfff9ef, 0.98)
        .setStrokeStyle(3, 0xf2c47f)
        .setDepth(10)
      this.completionText = this.add.text(240, 218, '🎉 太棒了！全部配对成功！', {
        fontFamily: 'Arial',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#27845e',
      }).setOrigin(0.5).setDepth(11)
      const replayBg = this.add.rectangle(240, 278, 148, 38, 0xf2a83b)
        .setStrokeStyle(2, 0xd78c25)
        .setInteractive({ useHandCursor: true })
        .setDepth(11)
      const replayLabel = this.add.text(240, 278, '再玩一次', {
        fontFamily: 'Arial',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
      }).setOrigin(0.5).setDepth(12)
      this.replayButton = this.add.container(0, 0, [panel, this.completionText, replayBg, replayLabel])
        .setDepth(10)
      replayBg.on('pointerdown', this.restart)
      this.tweens.add({
        targets: this.completionText,
        scale: 1.08,
        duration: 250,
        yoyo: true,
        repeat: 1,
      })
    }
  }
}
