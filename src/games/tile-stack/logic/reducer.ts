import { createInitialBoard, moveBoard, spawnTile, type Direction } from './game'

export type TileStackState = { board: number[]; score: number }
export type TileStackAction =
  | { type: 'MOVE'; direction: Direction; randomValues: [number, number] }
  | { type: 'RESET' }

export function createTileStackState(): TileStackState {
  return { board: createInitialBoard(), score: 0 }
}

export function tileStackReducer(state: TileStackState, action: TileStackAction): TileStackState {
  switch (action.type) {
    case 'MOVE': {
      const result = moveBoard(state.board, action.direction)
      if (!result.moved) return state
      let cursor = 0
      const board = spawnTile(result.board, () => action.randomValues[cursor++] ?? 0)
      return { board, score: state.score + result.scoreGained }
    }
    case 'RESET':
      return createTileStackState()
    default:
      return state
  }
}
