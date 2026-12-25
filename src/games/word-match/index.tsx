import { useState } from 'react'
import { RefreshCw, CheckCircle2 } from 'lucide-react'
import { createWordDeck, isWordPairMatch, wordPairs, type WordCard } from './logic/game'

export default function WordMatch() {
 const [cards,setCards]=useState<WordCard[]>(()=>createWordDeck())
 const [chosen,setChosen]=useState<string[]>([]); const [matched,setMatched]=useState<string[]>([]); const [moves,setMoves]=useState(0)
 function pick(id:string) {
  if(chosen.includes(id)||matched.includes(cards.find(c=>c.id===id)?.pair ?? '')||chosen.length===2)return
  const next=[...chosen,id];setChosen(next)
  if(next.length===2){setMoves(m=>m+1);const a=cards.find(c=>c.id===next[0]);const b=cards.find(c=>c.id===next[1]);if(isWordPairMatch(a,b)){setMatched(m=>[...m,a!.pair]);setTimeout(()=>setChosen([]),450)}else setTimeout(()=>setChosen([]),750)}
 }
 function reset(){setCards(createWordDeck());setChosen([]);setMatched([]);setMoves(0)}
 const done=matched.length===wordPairs.length
 return <div className="mini-game"><div className="game-status"><span>已配对 <b>{matched.length}/{wordPairs.length}</b></span><span>尝试次数 <b>{moves}</b></span><button className="icon-button" onClick={reset} aria-label="重新开始"><RefreshCw size={16}/></button></div><p className="instruction">点击两个意思相同的词语，完成全部配对吧！</p><div className="word-grid">{cards.map(c=><button key={c.id} onClick={()=>pick(c.id)} disabled={matched.includes(c.pair)} className={`word-card ${matched.includes(c.pair)?'matched':''} ${chosen.includes(c.id)?'selected':''}`}>{c.text}{matched.includes(c.pair)&&<CheckCircle2 size={15}/>}</button>)}</div>{done&&<div className="win-message">太棒了！你完成了全部配对 🎉 <button onClick={reset}>再玩一次</button></div>}</div>
}
