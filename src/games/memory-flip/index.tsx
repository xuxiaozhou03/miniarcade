import { RefreshCw } from 'lucide-react'
import { useMemoryGame } from './hooks/useMemoryGame'

export default function MemoryFlip() {
  const { cards, open, found, moves, phase, flip, reset } = useMemoryGame()
  const done = phase === 'completed'
  return <div className="mini-game">
    <div className="game-status"><span>已找到 <b>{found.length/2}/6</b></span><span>翻牌次数 <b>{moves}</b></span><button className="icon-button" onClick={reset} aria-label="重新开始"><RefreshCw size={16}/></button></div>
    <p className="instruction">翻开卡片记住图案，找到所有相同的水果！</p>
    <div className="memory-grid">{cards.map((card, index) => <button key={card.id} onClick={() => flip(index)} disabled={phase !== 'playing' || found.includes(index)} className={`memory-card ${open.includes(index)||found.includes(index)?'revealed':''} ${found.includes(index)?'found':''}`}>{open.includes(index)||found.includes(index)?card.value:'✳'}</button>)}</div>
    {done && <div className="win-message">记忆力满分！全部找到了 🎉 <button onClick={reset}>再玩一次</button></div>}
  </div>
}
