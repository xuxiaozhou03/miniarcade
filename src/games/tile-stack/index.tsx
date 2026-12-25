import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { createInitialBoard, moveBoard, spawnTile, type Board, type Direction } from './logic/game'

export default function TileStack(){const [board,setBoard]=useState<Board>(createInitialBoard);const [score,setScore]=useState(0)
 function move(direction:Direction){const result=moveBoard(board,direction);if(result.moved){setBoard(spawnTile(result.board));setScore(value=>value+result.scoreGained)}}
 return <div className="mini-game"><div className="game-status"><span>当前得分 <b>{score}</b></span><span>目标数字 <b>2048</b></span><button className="icon-button" onClick={()=>{setBoard(createInitialBoard());setScore(0)}} aria-label="重新开始"><RefreshCw size={16}/></button></div><p className="instruction">选择方向移动方块，相同数字会合并。试试下面的方向键！</p><div className="tile-board">{board.map((v,i)=><div key={i} className={`tile ${v?'v'+Math.min(v,2048):'empty'}`}>{v||''}</div>)}</div><div className="direction-pad"><button onClick={()=>move('up')}>↑</button><div><button onClick={()=>move('left')}>←</button><button onClick={()=>move('down')}>↓</button><button onClick={()=>move('right')}>→</button></div></div><p className="tiny-hint">小提示：合并数字，看看能不能得到更大的方块。</p></div>
}
