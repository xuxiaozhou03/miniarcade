import { describe, expect, it } from 'vitest'
import { createWordDeck } from './game'
import { createWordMatchState, wordMatchReducer } from './reducer'

describe('word-match state transitions', () => {
  it('records a matching pair and resolves the selection', () => {
    const cards = createWordDeck(() => 0.5)
    const first = cards.find((card) => card.id === 'e0')!
    const second = cards.find((card) => card.id === 'z0')!
    let state = createWordMatchState(cards)

    state = wordMatchReducer(state, { type: 'FLIP', id: first.id })
    state = wordMatchReducer(state, { type: 'FLIP', id: second.id })

    expect(state).toMatchObject({
      moves: 1,
      matched: ['0'],
      phase: 'resolving',
      chosen: [first.id, second.id],
    })

    state = wordMatchReducer(state, { type: 'RESOLVE' })
    expect(state).toMatchObject({ phase: 'playing', chosen: [], moves: 1 })
  })

  it('blocks input while resolving and resets the game', () => {
    const cards = createWordDeck(() => 0.5)
    let state = createWordMatchState(cards)

    state = wordMatchReducer(state, { type: 'FLIP', id: cards[0].id })
    state = wordMatchReducer(state, { type: 'FLIP', id: cards[2].id })

    expect(wordMatchReducer(state, { type: 'FLIP', id: cards[4].id })).toBe(state)
    expect(wordMatchReducer(state, { type: 'RESET', cards })).toMatchObject({
      chosen: [],
      matched: [],
      moves: 0,
      phase: 'playing',
    })
  })
})
