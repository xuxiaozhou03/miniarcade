import { RefreshCw } from 'lucide-react'
import { useTileStackGame } from './hooks/useTileStackGame'

export default function TileStack() {
  const { board, score, move, reset } = useTileStackGame()
  return <div className="mini-game">
    <div className="game-status"><span>当前得分 <b>{score}</b></span><span>目标数字 <b>2048</b></span><button className="icon-button" onClick={reset} aria-label="重新开始"><RefreshCw size={16}/></button></div>
    <p className="instruction">选择方向移动方块，相同数字会合并。试试下面的方向键！</p>
    <div className="tile-board">{board.map((value, index) => <div key={index} className={`tile ${value? 'v'+Math.min(value,2048):'empty'}`}>{value||''}</div>)}</div>
    <div className="direction-pad"><button onClick={() => move('up')}>↑</button><div><button onClick={() => move('left')}>←</button><button onClick={() => move('down')}>↓</button><button onClick={() => move('right')}>→</button></div></div>
    <p className="tiny-hint">小提示：合并数字，看看能不能得到更大的方块。</p>
  </div>
}
