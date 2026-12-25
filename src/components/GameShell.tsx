import { ArrowLeft, Home, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
export default function GameShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <main className="play-page"><header className="play-header"><Link to="/" className="back-link"><ArrowLeft size={17}/> 返回大厅</Link><Link to="/" className="play-brand"><span className="brand-mark"><Home size={17}/></span> MINI ARCADE</Link><span className="play-pill">小游戏时间</span></header><section className="play-content"><div className="play-title"><div className="eyebrow">MINI GAME</div><h1>{title}</h1><p>{subtitle}</p></div><div className="game-stage">{children}</div><div className="play-foot"><span>玩得开心，随时可以回到大厅。</span><Link to="/"><RotateCcw size={14}/> 换一款游戏</Link></div></section></main>
}