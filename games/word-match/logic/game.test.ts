import { describe, expect, it } from 'vitest'
import { createWordDeck, isWordPairMatch, wordPairs } from './game'

describe('word-match core rules', () => {
  it('creates exactly two cards for each word pair', () => {
    const deck = createWordDeck(() => 0.5)

    expect(deck).toHaveLength(wordPairs.length * 2)
    expect(new Set(deck.map((card) => card.id)).size).toBe(deck.length)
    expect(new Set(deck.map((card) => card.pair)).size).toBe(wordPairs.length)
  })

  it('recognizes matching pairs and rejects invalid combinations', () => {
    const deck = createWordDeck(() => 0.5)
    const english = deck.find((card) => card.id === 'e0')
    const chinese = deck.find((card) => card.id === 'z0')
    const other = deck.find((card) => card.id === 'e1')

    expect(isWordPairMatch(english, chinese)).toBe(true)
    expect(isWordPairMatch(english, english)).toBe(false)
    expect(isWordPairMatch(english, other)).toBe(false)
    expect(isWordPairMatch(undefined, chinese)).toBe(false)
  })
})
