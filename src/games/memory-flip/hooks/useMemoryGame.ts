import { useEffect, useReducer } from 'react'
import { createMemoryDeck } from '../logic/game'
import { createMemoryState, memoryReducer } from '../logic/reducer'

export function useMemoryGame() {
  const [state, dispatch] = useReducer(memoryReducer, createMemoryState(createMemoryDeck()))
  useEffect(() => {
    if (state.phase !== 'resolving') return
    const timer = window.setTimeout(() => dispatch({ type: 'RESOLVE' }), state.resolveDelay)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.resolveDelay])
  return {
    ...state,
    flip: (index: number) => dispatch({ type: 'FLIP', index }),
    reset: () => dispatch({ type: 'RESET', cards: createMemoryDeck() }),
  }
}
