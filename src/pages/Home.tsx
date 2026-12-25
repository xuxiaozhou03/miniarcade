import { ArrowRight, Gamepad2, Sparkles, Clock3, Trophy, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { games } from '../data/games'
export default function Home() {
  return <div className="site">
    <header className="topbar"><Link to="/" className="brand"><span className="brand-mark"><Gamepad2 size={21}/></span><span>mini<span className="brand-accent">arcade</span><small>迷你游戏厅</small></span></Link><nav><a href="#games">游戏大厅</a><a href="#about">关于我们</a></nav><a className="top-cta" href="#games">开始玩 <ArrowRight size={15}/></a></header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> YOUR LITTLE PLAYGROUND</div><h1>休息一下，<br/><span>玩点有趣的。</span></h1><p>欢迎来到 Mini Arcade！这里有各种轻松好玩的<br className="desktop-break"/>小游戏，给日常加一点小小的快乐。</p><a className="primary-btn" href="#games">探索游戏 <ArrowRight size={17}/></a><div className="hero-meta"><span><span className="status-dot"/> 3 款游戏已上线</span><span><Clock3 size={14}/> 随时开始，想玩就玩</span></div></div>
        <div className="hero-art" aria-label="彩色游戏卡片插画"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="float-card card-back">✦</div><div className="float-card card-mid"><span>2</span><span>＋</span><span>2</span></div><div className="float-card card-front"><span className="big-letter">A</span><span className="mini-letter">あ</span><span className="spark">✳</span></div><div className="art-caption">PLAY · LEARN · REPEAT</div></div>
      </section>
      <section className="stats-strip"><div><Gamepad2/><span><b>轻松开玩</b><small>无需复杂准备</small></span></div><div><Trophy/><span><b>挑战自己</b><small>每一局都有新目标</small></span></div><div><Sparkles/><span><b>持续更新</b><small>更多玩法，陆续加入</small></span></div></section>
      <section className="games-section" id="games"><div className="section-heading"><div><div className="eyebrow">PICK YOUR GAME</div><h2>今天想玩哪一款？</h2><p>选一个喜欢的，马上开始你的小游戏时间。</p></div><div className="game-count">目前开放 <b>03</b> 款</div></div>
        <div className="game-grid">{games.map((game, i) => <article className="game-card" key={game.id}><div className={`game-art ${game.color}`}><span className="game-index">0{i+1}</span><span className="game-symbol">{game.icon}</span><span className="game-tag">{game.tag}</span></div><div className="game-info"><div className="game-category">{game.category}</div><h3>{game.title}</h3><p>{game.description}</p><div className="game-footer"><span><Clock3 size={13}/>{game.duration}</span><Link to={`/games/${game.id}`} aria-label={`开始${game.title}`}>开始游戏 <ArrowRight size={15}/></Link></div></div></article>)}</div>
      </section>
      <section className="bottom-note" id="about"><div className="note-icon"><Search size={20}/></div><div><b>小小游戏，大大乐趣。</b><p>这是 Mini Arcade 的第一站。新游戏正在路上，敬请期待！</p></div><span className="note-spark">✳</span></section>
    </main><footer><span>© 2026 Mini Arcade</span><span>MADE FOR A LITTLE FUN <span className="footer-heart">♥</span></span></footer>
  </div>
}