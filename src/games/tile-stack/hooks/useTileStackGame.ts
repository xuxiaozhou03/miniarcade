import { useReducer } from 'react'
import { tileStackReducer, createTileStackState } from '../logic/reducer'
import type { Direction } from '../logic/game'

export function useTileStackGame() {
  const [state, dispatch] = useReducer(tileStackReducer, undefined, createTileStackState)
  return {
    ...state,
    move: (direction: Direction) => dispatch({ type: 'MOVE', direction, randomValues: [Math.random(), Math.random()] }),
    reset: () => dispatch({ type: 'RESET' }),
  }
}
