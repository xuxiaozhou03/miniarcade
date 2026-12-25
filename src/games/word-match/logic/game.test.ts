import { describe, expect, it } from 'vitest'
import { createWordDeck, isWordPairMatch, wordPairs } from './game'

describe('word-match core rules', () => {
  it('creates one English and one Chinese card for each pair', () => {
    const deck = createWordDeck(() => 0.5)
    expect(deck).toHaveLength(wordPairs.length * 2)
    expect(new Set(deck.map(card => card.id)).size).toBe(deck.length)
  })
  it('recognizes matching pairs but rejects same card and mismatched cards', () => {
    const deck = createWordDeck(() => 0.5)
    expect(isWordPairMatch(deck[0], deck[1])).toBe(true)
    expect(isWordPairMatch(deck[0], deck[0])).toBe(false)
    expect(isWordPairMatch(deck[0], deck[2])).toBe(false)
    expect(isWordPairMatch(undefined, deck[1])).toBe(false)
  })
})
