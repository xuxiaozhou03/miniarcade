import { isWordPairMatch, wordPairs, type WordCard } from './game'

export type WordMatchState = {
  cards: WordCard[]
  chosen: string[]
  matched: string[]
  moves: number
  phase: 'playing' | 'resolving' | 'completed'
  resolveDelay: number
}

export type WordMatchAction =
  | { type: 'FLIP'; id: string }
  | { type: 'RESOLVE' }
  | { type: 'RESET'; cards: WordCard[] }

export function createWordMatchState(cards: WordCard[]): WordMatchState {
  return {
    cards,
    chosen: [],
    matched: [],
    moves: 0,
    phase: 'playing',
    resolveDelay: 0,
  }
}

export function wordMatchReducer(
  state: WordMatchState,
  action: WordMatchAction,
): WordMatchState {
  switch (action.type) {
    case 'FLIP': {
      if (state.phase !== 'playing' || state.chosen.includes(action.id)) return state

      const card = state.cards.find((item) => item.id === action.id)
      if (!card || state.matched.includes(card.pair)) return state

      const chosen = [...state.chosen, action.id]
      if (chosen.length === 1) return { ...state, chosen }

      const first = state.cards.find((item) => item.id === chosen[0])
      const matched = isWordPairMatch(first, card)

      return {
        ...state,
        chosen,
        moves: state.moves + 1,
        matched: matched ? [...state.matched, card.pair] : state.matched,
        phase: 'resolving',
        resolveDelay: matched ? 450 : 750,
      }
    }

    case 'RESOLVE': {
      if (state.phase !== 'resolving') return state

      const completed = state.matched.length === wordPairs.length
      return {
        ...state,
        chosen: [],
        phase: completed ? 'completed' : 'playing',
        resolveDelay: 0,
      }
    }

    case 'RESET':
      return createWordMatchState(action.cards)
  }
}
