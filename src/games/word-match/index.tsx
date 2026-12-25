import { RefreshCw, CheckCircle2 } from 'lucide-react'
import { wordPairs } from './logic/game'
import { useWordMatchGame } from './hooks/useWordMatchGame'

export default function WordMatch() {
  const { cards, chosen, matched, moves, phase, flip, reset } = useWordMatchGame()
  const done = phase === 'completed'
  return <div className="mini-game">
    <div className="game-status"><span>已配对 <b>{matched.length}/{wordPairs.length}</b></span><span>尝试次数 <b>{moves}</b></span><button className="icon-button" onClick={reset} aria-label="重新开始"><RefreshCw size={16}/></button></div>
    <p className="instruction">点击两个意思相同的词语，完成全部配对吧！</p>
    <div className="word-grid">{cards.map(card => <button key={card.id} onClick={() => flip(card.id)} disabled={matched.includes(card.pair) || phase !== 'playing'} className={`word-card ${matched.includes(card.pair) ? 'matched' : ''} ${chosen.includes(card.id) ? 'selected' : ''}`}>{card.text}{matched.includes(card.pair) && <CheckCircle2 size={15}/>}</button>)}</div>
    {done && <div className="win-message">太棒了！你完成了全部配对 🎉 <button onClick={reset}>再玩一次</button></div>}
  </div>
}
