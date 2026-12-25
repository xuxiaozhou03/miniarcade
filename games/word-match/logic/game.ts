export type WordCard = {
  id: string
  text: string
  pair: string
}

export type WordPair = {
  en: string
  zh: string
}

export const wordPairs: WordPair[] = [
  { en: 'apple', zh: '苹果' },
  { en: 'sun', zh: '太阳' },
  { en: 'book', zh: '书本' },
  { en: 'water', zh: '水' },
  { en: 'happy', zh: '快乐' },
]

export function createWordDeck(random: () => number = Math.random): WordCard[] {
  const cards = wordPairs.flatMap((pair, index) => [
    { id: `e${index}`, text: pair.en, pair: String(index) },
    { id: `z${index}`, text: pair.zh, pair: String(index) },
  ])

  for (let index = cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]]
  }

  return cards
}

export function isWordPairMatch(
  first: WordCard | undefined,
  second: WordCard | undefined,
): boolean {
  return Boolean(first && second && first.id !== second.id && first.pair === second.pair)
}
