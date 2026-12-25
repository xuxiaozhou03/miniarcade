import { canFlipCard, isMemoryMatch, type MemoryCard } from './game'

export type MemoryState = {
  cards: MemoryCard[]
  open: number[]
  found: number[]
  moves: number
  phase: 'playing' | 'resolving' | 'completed'
  resolveDelay: number
}

export type MemoryAction =
  | { type: 'FLIP'; index: number }
  | { type: 'RESOLVE' }
  | { type: 'RESET'; cards: MemoryCard[] }

export function createMemoryState(cards: MemoryCard[]): MemoryState {
  return { cards, open: [], found: [], moves: 0, phase: 'playing', resolveDelay: 0 }
}

export function memoryReducer(state: MemoryState, action: MemoryAction): MemoryState {
  switch (action.type) {
    case 'FLIP': {
      if (state.phase !== 'playing' || !canFlipCard(action.index, state.open, state.found, state.cards.length)) return state
      const open = [...state.open, action.index]
      if (open.length === 1) return { ...state, open }
      const [first, second] = open
      const matched = isMemoryMatch(state.cards[first], state.cards[second])
      return {
        ...state,
        open,
        moves: state.moves + 1,
        found: matched ? [...state.found, first, second] : state.found,
        phase: 'resolving',
        resolveDelay: matched ? 450 : 850,
      }
    }
    case 'RESOLVE': {
      if (state.phase !== 'resolving') return state
      const completed = state.found.length === state.cards.length
      return { ...state, open: [], phase: completed ? 'completed' : 'playing', resolveDelay: 0 }
    }
    case 'RESET':
      return createMemoryState(action.cards)
    default:
      return state
  }
}
