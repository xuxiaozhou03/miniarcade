import { useState } from 'react'
import { RefreshCw, CheckCircle2 } from 'lucide-react'
const pairs = [{en:'apple',zh:'苹果'},{en:'sun',zh:'太阳'},{en:'book',zh:'书本'},{en:'water',zh:'水'},{en:'happy',zh:'快乐'}]
type Card = { id: string; text: string; pair: string }
function shuffle<T,>(a:T[]) { return [...a].sort(() => Math.random() - .5) }
export default function WordMatch() {
 const [cards,setCards]=useState<Card[]>(()=>shuffle(pairs.flatMap((p,i)=>[{id:`e${i}`,text:p.en,pair:String(i)},{id:`z${i}`,text:p.zh,pair:String(i)}])))
 const [chosen,setChosen]=useState<string[]>([]); const [matched,setMatched]=useState<string[]>([]); const [moves,setMoves]=useState(0)
 function pick(id:string) { if(chosen.includes(id)||matched.includes(id)||chosen.length===2)return; const next=[...chosen,id];setChosen(next);if(next.length===2){setMoves(m=>m+1);const a=cards.find(c=>c.id===next[0])!,b=cards.find(c=>c.id===next[1])!;if(a.pair===b.pair){setMatched(m=>[...m,a.pair]);setTimeout(()=>setChosen([]),450)}else setTimeout(()=>setChosen([]),750)} }
 function reset(){setCards(shuffle(pairs.flatMap((p,i)=>[{id:`e${i}`,text:p.en,pair:String(i)},{id:`z${i}`,text:p.zh,pair:String(i)}])));setChosen([]);setMatched([]);setMoves(0)}
 const done=matched.length===pairs.length
 return <div className="mini-game"><div className="game-status"><span>已配对 <b>{matched.length}/{pairs.length}</b></span><span>尝试次数 <b>{moves}</b></span><button className="icon-button" onClick={reset} aria-label="重新开始"><RefreshCw size={16}/></button></div><p className="instruction">点击两个意思相同的词语，完成全部配对吧！</p><div className="word-grid">{cards.map(c=><button key={c.id} onClick={()=>pick(c.id)} disabled={matched.includes(c.pair)} className={`word-card ${matched.includes(c.pair)?'matched':''} ${chosen.includes(c.id)?'selected':''}`}>{c.text}{matched.includes(c.pair)&&<CheckCircle2 size={15}/>}</button>)}</div>{done&&<div className="win-message">太棒了！你完成了全部配对 🎉 <button onClick={reset}>再玩一次</button></div>}</div>
}