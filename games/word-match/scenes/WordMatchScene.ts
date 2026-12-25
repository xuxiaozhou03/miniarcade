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
      logicalSize: () => { width: number; height: number }
    }
  }
}

const W = 480
let H = 420
const palette = {
  ink: '#29365d',
  muted: '#7b83a7',
  cream: '#fff8e9',
  board: '#fffdf7',
  orange: '#ff9c55',
  yellow: '#ffd36e',
  blue: '#75b9ed',
  pink: '#f49ab2',
  mint: '#82d6b0',
}

export class WordMatchScene extends Phaser.Scene {
  private state!: WordMatchState
  private cardsLayer!: Phaser.GameObjects.Container
  private timer?: Phaser.Time.TimerEvent
  private matchedText!: Phaser.GameObjects.Text
  private movesText!: Phaser.GameObjects.Text
  private completionText?: Phaser.GameObjects.Text
  private replayButton?: Phaser.GameObjects.Container
  private pressInFlight = false

  constructor() {
    super('WordMatchScene')
  }

  create(): void {
    H = this.scale.gameSize.height
    this.drawBackdrop()
    this.drawHeader()
    this.cardsLayer = this.add.container(0, 0).setDepth(3)
    this.events.on('restart-game', this.restart, this)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this)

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
          y: this.cardTop(index) + this.cardHeight() / 2,
        })),
        logicalSize: () => ({ width: W, height: H }),
        replayPoint: () => ({ x: 240, y: this.completionCenterY() + 30 }),
      }
    }
    this.drawBoard()
  }

  private cardHeight(): number { return H > 600 ? 78 : 48 }

  private cardTop(index: number): number {
    const cardHeight = this.cardHeight()
    const rowGap = H > 600 ? 24 : 5
    const gridHeight = cardHeight * 5 + rowGap * 4
    const startY = H > 600 ? Math.round(145 + (H - 165 - gridHeight) / 2) : 137
    return startY + Math.floor(index / 2) * (cardHeight + rowGap)
  }

  private completionCenterY(): number { return H > 600 ? Math.round(H / 2) : 245 }

  private drawBackdrop(): void {
    this.cameras.main.setBackgroundColor('#29365d')
    const bg = this.add.graphics()
    bg.fillGradientStyle(0x354675, 0x29365d, 0x202b4e, 0x29365d, 1)
    bg.fillRect(0, 0, W, H)
    bg.fillStyle(0x52649a, 0.22)
    for (let i = 0; i < 18; i += 1) {
      const x = (i * 83 + 29) % W
      const y = (i * 47 + 13) % H
      bg.fillCircle(x, y, i % 3 === 0 ? 3 : 1.5)
    }
    bg.fillStyle(0xffd36e, 0.9).fillCircle(26, 52, 4)
    bg.fillStyle(0xf49ab2, 0.9).fillCircle(452, 38, 5)
    bg.fillStyle(0x75b9ed, 0.9).fillCircle(455, 378, 4)
    bg.fillStyle(0x82d6b0, 0.9).fillCircle(24, 376, 5)

    // The playfield is intentionally a single illustrated toy-board, not a web card.
    this.add.graphics()
      .fillStyle(0x111a37, 0.24)
      .fillRoundedRect(10, H > 600 ? 150 : 91, 460, H > 600 ? H - 175 : 319, 24)
    this.add.graphics()
      .fillStyle(0xffe8bf, 1)
      .fillRoundedRect(8, H > 600 ? 143 : 84, 464, H > 600 ? H - 166 : 324, 24)
      .lineStyle(2, 0xffffff, 0.75)
      .strokeRoundedRect(8, H > 600 ? 143 : 84, 464, H > 600 ? H - 166 : 324, 24)
    this.add.graphics()
      .fillStyle(0xfffdf7, 1)
      .fillRoundedRect(15, H > 600 ? 150 : 91, 450, H > 600 ? H - 181 : 310, 19)
  }

  private drawHeader(): void {
    this.add.text(240, 10, 'WORD MATCH CLUB', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#b9c8f2',
      letterSpacing: 4,
    }).setOrigin(0.5, 0)

    this.add.text(240, 27, '单词配对派对', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '25px',
      fontStyle: 'bold',
      color: palette.cream,
      stroke: '#202b4e',
      strokeThickness: 3,
      shadow: { offsetX: 0, offsetY: 2, color: '#17213f', blur: 0, fill: true },
    }).setOrigin(0.5, 0)

    this.add.text(240, 59, '找到英文和中文的好朋友！', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#d2dcf5',
      letterSpacing: 1,
    }).setOrigin(0.5, 0)

    this.add.text(35, 103, '✦', {
      fontFamily: 'Arial', fontSize: '18px', color: '#ffbd65',
    }).setOrigin(0.5)
    this.add.text(445, 103, '✦', {
      fontFamily: 'Arial', fontSize: '18px', color: '#8ec9f3',
    }).setOrigin(0.5)

    const hud = this.add.graphics()
    hud.fillStyle(0xffefd0, 1).fillRoundedRect(28, 105, 174, 26, 13)
    hud.fillStyle(0xe5f1ff, 1).fillRoundedRect(278, 105, 174, 26, 13)
    hud.lineStyle(1, 0xf4d6a5, 1).strokeRoundedRect(28, 105, 174, 26, 13)
    hud.lineStyle(1, 0xc8def6, 1).strokeRoundedRect(278, 105, 174, 26, 13)

    this.matchedText = this.add.text(115, 118, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#a86b2f',
    }).setOrigin(0.5)
    this.movesText = this.add.text(365, 118, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#527cad',
    }).setOrigin(0.5)
  }

  private cleanup(): void {
    this.timer?.remove()
    this.events.off('restart-game', this.restart, this)
    delete window.__WORD_MATCH_TEST__
  }

  private restart = (): void => {
    this.timer?.remove()
    this.pressInFlight = false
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
    this.matchedText.setText(`★ 配对 ${this.state.matched.length} / ${wordPairs.length}`)
    this.movesText.setText(`✦ 挑战步数  ${this.state.moves}`)

    const cardWidth = 218
    const cardHeight = this.cardHeight()

    this.state.cards.forEach((card: WordCard, index) => {
      const column = index % 2
      const x = 10 + column * 230
      const y = this.cardTop(index)
      const chosen = this.state.chosen.includes(card.id)
      const matched = this.state.matched.includes(card.pair)
      const english = card.id.startsWith('e')
      const disabled = this.state.phase !== 'playing' || matched
      const base = matched ? 0xe2f8ed : chosen ? 0xffe5a5 : english ? 0xeaf5ff : 0xffedf1
      const edge = matched ? 0x72cda4 : chosen ? 0xf1aa43 : english ? 0x9bc9ec : 0xe8b2c0
      const textColor = matched ? '#287c5d' : chosen ? '#87551d' : palette.ink

      const art = this.add.graphics()
      art.fillStyle(0x34405e, 0.13).fillRoundedRect(1, 4, cardWidth, cardHeight, 15)
      art.fillStyle(base, 1).fillRoundedRect(0, 0, cardWidth, cardHeight, 15)
      art.lineStyle(chosen || matched ? 2.5 : 1.5, edge, 1)
        .strokeRoundedRect(0, 0, cardWidth, cardHeight, 15)
      art.fillStyle(0xffffff, 0.58).fillRoundedRect(7, 4, cardWidth - 14, 7, 3.5)

      const tagColor = english ? 0x68aee2 : 0xe68ca7
      art.fillStyle(tagColor, 1).fillRoundedRect(11, cardHeight / 2 - 11, 35, 22, 8)
      const tag = this.add.text(28.5, cardHeight / 2, english ? 'EN' : '中', {
        fontFamily: 'Arial, sans-serif',
        fontSize: english ? (H > 600 ? '12px' : '10px') : (H > 600 ? '14px' : '12px'),
        fontStyle: 'bold',
        color: '#ffffff',
      }).setOrigin(0.5)

      const label = this.add.text(57, cardHeight / 2, card.text, {
        fontFamily: 'Arial, sans-serif',
        fontSize: H > 600 ? (card.text.length > 7 ? '20px' : '23px') : (card.text.length > 7 ? '17px' : '19px'),
        fontStyle: 'bold',
        color: textColor,
      }).setOrigin(0, 0.5)

      const cardView = this.add.container(x, y, [art, tag, label])
      this.cardsLayer.add(cardView)

      if (!disabled) {
        const hit = this.add.rectangle(0, 0, cardWidth, cardHeight, 0xffffff, 0)
          .setOrigin(0, 0)
          .setInteractive({ useHandCursor: true })
        cardView.add(hit)
        hit.on('pointerdown', () => {
          if (this.pressInFlight || this.state.phase !== 'playing') return
          this.pressInFlight = true
          this.tweens.add({
            targets: cardView,
            scaleX: 0.965,
            scaleY: 0.965,
            duration: 65,
            yoyo: true,
            onComplete: () => {
              this.flip(card.id)
              this.pressInFlight = false
            },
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
      const overlay = this.add.container(0, 0).setDepth(20)
      const centerY = this.completionCenterY()
      const shade = this.add.rectangle(240, centerY, 450, 310, 0x29365d, 0.38)
      const panel = this.add.graphics()
      panel.fillStyle(0x34436f, 0.22).fillRoundedRect(91, centerY - 57, 300, 126, 18)
      panel.fillStyle(0xfff9eb, 1).fillRoundedRect(88, centerY - 62, 300, 126, 18)
      panel.lineStyle(3, 0xffd36e, 1).strokeRoundedRect(88, centerY - 62, 300, 126, 18)
      this.completionText = this.add.text(240, centerY - 27, '太棒了！全部配对成功！', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#287c5d',
      }).setOrigin(0.5)
      const replayBg = this.add.graphics()
      replayBg.fillStyle(0xb86d28, 1).fillRoundedRect(168, centerY + 13, 144, 39, 15)
      replayBg.fillStyle(0xffb94f, 1).fillRoundedRect(168, centerY + 9, 144, 39, 15)
      replayBg.lineStyle(1.5, 0xffdf9a, 1).strokeRoundedRect(168, centerY + 9, 144, 39, 15)
      const replayHit = this.add.rectangle(240, centerY + 29, 144, 39, 0xffffff, 0)
        .setInteractive({ useHandCursor: true })
      const replayLabel = this.add.text(240, centerY + 29, '再玩一次  ↻', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      }).setOrigin(0.5)
      overlay.add([shade, panel, this.completionText, replayBg, replayHit, replayLabel])
      this.replayButton = overlay
      replayHit.on('pointerdown', this.restart)
      this.tweens.add({
        targets: this.completionText,
        scale: 1.07,
        duration: 250,
        yoyo: true,
        repeat: 1,
      })
      this.tweens.add({
        targets: panel,
        y: -3,
        duration: 420,
        yoyo: true,
        ease: 'Sine.InOut',
      })
    }
  }
}
