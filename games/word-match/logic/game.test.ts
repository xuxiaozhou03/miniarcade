import {describe,it,expect} from 'vitest'
import {createWordDeck,isWordPairMatch,wordPairs} from './game'
describe('word deck',()=>{
 it('creates two language cards per pair',()=>{const d=createWordDeck(()=>0.5);expect(d).toHaveLength(10);expect(new Set(d.map(c=>c.id)).size).toBe(10);expect(wordPairs.every(p=>d.filter(c=>c.pair===p.id).length===2)).toBe(true)})
 it('is deterministic with injected randomness',()=>expect(createWordDeck(()=>0)).toEqual(createWordDeck(()=>0)))
 it('matches only different languages of same pair',()=>{const d=createWordDeck();expect(isWordPairMatch(d.find(c=>c.id==='en-apple'),d.find(c=>c.id==='zh-apple'))).toBe(true);expect(isWordPairMatch(d[0],d[0])).toBe(false)})
})