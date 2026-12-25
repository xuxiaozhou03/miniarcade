import { describe, expect, it } from 'vitest'
import { createInitialBoard, moveBoard, spawnTile } from './game'

describe('tile-stack core rules', () => {
  it('merges equal adjacent tiles once per move and reports score', () => {
    const board = Array(16).fill(0)
    board.splice(0, 4, 2, 2, 2, 2)
    const result = moveBoard(board, 'left')
    expect(result.board.slice(0, 4)).toEqual([4, 4, 0, 0])
    expect(result.scoreGained).toBe(8)
    expect(result.moved).toBe(true)
  })
  it('does not report a move or score when the board cannot change', () => {
    const board = [2, 4, 8, 16, 4, 8, 16, 2, 8, 16, 2, 4, 16, 2, 4, 8]
    expect(moveBoard(board, 'left')).toMatchObject({ board, scoreGained: 0, moved: false })
  })
  it('spawns only into an empty cell and leaves a full board unchanged', () => {
    const board = createInitialBoard()
    const spawned = spawnTile(board, () => 0)
    expect(spawned.filter(Boolean)).toHaveLength(3)
    expect(board.filter(Boolean)).toHaveLength(2)
    const full = Array(16).fill(2)
    expect(spawnTile(full, () => 0)).toEqual(full)
  })
  it('returns a safe no-op for malformed board input', () => {
    expect(moveBoard([2, 2], 'left')).toMatchObject({ moved: false, scoreGained: 0 })
  })
})
