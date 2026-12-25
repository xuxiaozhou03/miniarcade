import { useEffect, useReducer } from 'react'
import { createWordDeck } from '../logic/game'
import { createWordMatchState, wordMatchReducer } from '../logic/reducer'

export function useWordMatchGame() {
  const [state, dispatch] = useReducer(wordMatchReducer, createWordMatchState(createWordDeck()))
  useEffect(() => {
    if (state.phase !== 'resolving') return
    const timer = window.setTimeout(() => dispatch({ type: 'RESOLVE' }), state.resolveDelay)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.resolveDelay])
  return {
    ...state,
    flip: (id: string) => dispatch({ type: 'FLIP', id }),
    reset: () => dispatch({ type: 'RESET', cards: createWordDeck() }),
  }
}
