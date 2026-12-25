import { describe, expect, it } from 'vitest'
import { canFlipCard, createMemoryDeck, isMemoryMatch, memorySymbols } from './game'

describe('memory-flip core rules', () => {
  it('creates two cards per symbol with unique ids', () => {
    const deck = createMemoryDeck(() => 0.5)
    expect(deck).toHaveLength(memorySymbols.length * 2)
    expect(new Set(deck.map(card => card.id)).size).toBe(deck.length)
  })
  it('allows only valid unopened cards while fewer than two are open', () => {
    expect(canFlipCard(1, [], [], 12)).toBe(true)
    expect(canFlipCard(1, [1], [], 12)).toBe(false)
    expect(canFlipCard(2, [1, 3], [], 12)).toBe(false)
    expect(canFlipCard(12, [], [], 12)).toBe(false)
    expect(canFlipCard(-1, [], [], 12)).toBe(false)
    expect(canFlipCard(2, [], [2], 12)).toBe(false)
  })
  it('matches equal values on distinct cards only', () => {
    expect(isMemoryMatch({ id: 1, value: '🍋' }, { id: 2, value: '🍋' })).toBe(true)
    expect(isMemoryMatch({ id: 1, value: '🍋' }, { id: 1, value: '🍋' })).toBe(false)
    expect(isMemoryMatch({ id: 1, value: '🍋' }, { id: 2, value: '🍓' })).toBe(false)
  })
})
