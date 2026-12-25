import { describe, expect, it } from 'vitest'
import { createMemoryDeck } from './game'
import { createMemoryState, memoryReducer } from './reducer'

describe('memory-flip state transitions', () => {
  it('records a pair and increments moves exactly once', () => {
    const cards = createMemoryDeck(() => 0.5)
    const first = cards.find(card => card.value === '🍋')!
    const second = cards.find(card => card.value === '🍋' && card.id !== first.id)!
    let state = createMemoryState(cards)
    state = memoryReducer(state, { type: 'FLIP', index: cards.indexOf(first) })
    state = memoryReducer(state, { type: 'FLIP', index: cards.indexOf(second) })
    expect(state).toMatchObject({ moves: 1, found: [cards.indexOf(first), cards.indexOf(second)], phase: 'resolving', resolveDelay: 450 })
    state = memoryReducer(state, { type: 'RESOLVE' })
    expect(state).toMatchObject({ open: [], phase: 'playing', moves: 1 })
  })
  it('blocks flips until a mismatch is resolved and supports reset', () => {
    const cards = createMemoryDeck(() => 0.5)
    const firstIndex = 0
    const secondIndex = cards.findIndex(card => card.value !== cards[firstIndex].value)
    let state = createMemoryState(cards)
    state = memoryReducer(state, { type: 'FLIP', index: firstIndex })
    state = memoryReducer(state, { type: 'FLIP', index: secondIndex })
    expect(state).toMatchObject({ phase: 'resolving', resolveDelay: 850, moves: 1 })
    expect(memoryReducer(state, { type: 'FLIP', index: 3 })).toBe(state)
    state = memoryReducer(state, { type: 'RESET', cards })
    expect(state).toMatchObject({ open: [], found: [], moves: 0, phase: 'playing' })
  })
})
