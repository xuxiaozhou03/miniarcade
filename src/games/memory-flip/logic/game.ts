export type MemoryCard = { id: number; value: string }
export const memorySymbols = ['🍋', '🍓', '🍇', '🍊', '🍒', '🥝']

export function createMemoryDeck(random: () => number = Math.random): MemoryCard[] {
  return [...memorySymbols, ...memorySymbols]
    .map((value, index) => ({ card: { id: index, value }, sort: random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ card }) => card)
}

export function canFlipCard(index: number, open: number[], found: number[], cardCount: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < cardCount
    && !open.includes(index) && !found.includes(index) && open.length < 2
}

export function isMemoryMatch(first: MemoryCard | undefined, second: MemoryCard | undefined): boolean {
  return Boolean(first && second && first.id !== second.id && first.value === second.value)
}
