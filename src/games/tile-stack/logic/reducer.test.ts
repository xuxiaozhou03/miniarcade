import { describe, expect, it } from 'vitest'
import { createTileStackState, tileStackReducer } from './reducer'

describe('tile-stack state transitions', () => {
  it('updates score and board for a valid move using injected randomness', () => {
    const state = createTileStackState()
    const next = tileStackReducer(state, { type: 'MOVE', direction: 'left', randomValues: [0, 0] })
    expect(next.score).toBe(4)
    expect(next.board.slice(0, 3)).toEqual([4, 2, 0])
    expect(state.score).toBe(0)
  })
  it('does not change state for an invalid move and resets cleanly', () => {
    const state = { board: [2, 4, 8, 16, 4, 8, 16, 2, 8, 16, 2, 4, 16, 2, 4, 8], score: 12 }
    const unchanged = tileStackReducer(state, { type: 'MOVE', direction: 'left', randomValues: [0, 0] })
    expect(unchanged).toBe(state)
    expect(tileStackReducer(state, { type: 'RESET' })).toMatchObject({ score: 0, board: expect.any(Array) })
  })
})
