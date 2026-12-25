import {describe,it,expect} from 'vitest'
import {createWordDeck} from './game'
import {createWordMatchState,wordMatchReducer} from './reducer'
describe('word match state',()=>{
 it('ignores invalid and duplicate selections',()=>{const d=createWordDeck(()=>0);const s=createWordMatchState(d);expect(wordMatchReducer(s,{type:'FLIP',id:'bad'})).toBe(s);const one=wordMatchReducer(s,{type:'FLIP',id:d[0].id});expect(wordMatchReducer(one,{type:'FLIP',id:d[0].id})).toBe(one)})
 it('resolves a mismatch',()=>{const d=createWordDeck(()=>0);let s=createWordMatchState(d);s=wordMatchReducer(s,{type:'FLIP',id:d[0].id});s=wordMatchReducer(s,{type:'FLIP',id:d.find(c=>c.pair!==d[0].pair)!.id});expect(s).toMatchObject({phase:'resolving',moves:1,lastResult:'mismatch'});expect(wordMatchReducer(s,{type:'RESOLVE'})).toMatchObject({phase:'playing',chosen:[]})})
 it('completes and resets a round',()=>{let s=createWordMatchState(createWordDeck());for(const p of ['apple','sun','book','water','happy']){s=wordMatchReducer(s,{type:'FLIP',id:`en-${p}`});s=wordMatchReducer(s,{type:'FLIP',id:`zh-${p}`});s=wordMatchReducer(s,{type:'RESOLVE'})}expect(s.phase).toBe('completed');expect(s.matched).toHaveLength(5);expect(wordMatchReducer(s,{type:'RESET',cards:createWordDeck()})).toMatchObject({phase:'playing',moves:0,matched:[]})})
})