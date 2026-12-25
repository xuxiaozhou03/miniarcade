import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
const symbols=['🍋','🍓','🍇','🍊','🍒','🥝']
function deck(){return [...symbols,...symbols].sort(()=>Math.random()-.5).map((v,i)=>({id:i,value:v}))}
export default function MemoryFlip(){const [cards,setCards]=useState(deck);const [open,setOpen]=useState<number[]>([]);const [found,setFound]=useState<number[]>([]);const [moves,setMoves]=useState(0)
 function flip(i:number){if(open.includes(i)||found.includes(i)||open.length===2)return;const next=[...open,i];setOpen(next);if(next.length===2){setMoves(m=>m+1);if(cards[next[0]].value===cards[next[1]].value){setFound(f=>[...f,next[0],next[1]]);setTimeout(()=>setOpen([]),450)}else setTimeout(()=>setOpen([]),850)}}
 function reset(){setCards(deck());setOpen([]);setFound([]);setMoves(0)}
 return <div className="mini-game"><div className="game-status"><span>已找到 <b>{found.length/2}/6</b></span><span>翻牌次数 <b>{moves}</b></span><button className="icon-button" onClick={reset} aria-label="重新开始"><RefreshCw size={16}/></button></div><p className="instruction">翻开卡片记住图案，找到所有相同的水果！</p><div className="memory-grid">{cards.map((c,i)=><button key={c.id} onClick={()=>flip(i)} className={`memory-card ${open.includes(i)||found.includes(i)?'revealed':''} ${found.includes(i)?'found':''}`}>{open.includes(i)||found.includes(i)?c.value:'✳'}</button>)}</div>{found.length===12&&<div className="win-message">记忆力满分！全部找到了 🎉 <button onClick={reset}>再玩一次</button></div>}</div>
}