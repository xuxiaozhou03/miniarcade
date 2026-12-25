import {isWordPairMatch,wordPairs,type WordCard} from './game'
export type WordMatchState={cards:WordCard[];chosen:string[];matched:string[];moves:number;phase:'playing'|'resolving'|'completed';lastResult:'match'|'mismatch'|null}
export type Action={type:'FLIP';id:string}|{type:'RESOLVE'}|{type:'RESET';cards:WordCard[]}
export function createWordMatchState(cards:WordCard[]):WordMatchState{return{cards,chosen:[],matched:[],moves:0,phase:'playing',lastResult:null}}
export function wordMatchReducer(s:WordMatchState,a:Action):WordMatchState{
 switch(a.type){
 case 'FLIP':{
  if(s.phase!=='playing'||s.chosen.includes(a.id))return s
  const card=s.cards.find(c=>c.id===a.id);if(!card||s.matched.includes(card.pair))return s
  const chosen=[...s.chosen,a.id];if(chosen.length===1)return{...s,chosen,lastResult:null}
  const first=s.cards.find(c=>c.id===chosen[0]);const match=isWordPairMatch(first,card)
  return{...s,chosen,moves:s.moves+1,matched:match?[...s.matched,card.pair]:s.matched,phase:'resolving',lastResult:match?'match':'mismatch'}
 }
 case 'RESOLVE':if(s.phase!=='resolving')return s;return{...s,chosen:[],phase:s.matched.length===wordPairs.length?'completed':'playing'}
 case 'RESET':return createWordMatchState(a.cards)
 }
}