import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Home from '../pages/Home'
import GameShell from '../components/GameShell'
const WordMatch = lazy(() => import('../games/word-match'))
const TileStack = lazy(() => import('../games/tile-stack'))
const MemoryFlip = lazy(() => import('../games/memory-flip'))
export default function App() {
  return <Suspense fallback={<div className="loading">正在准备游戏…</div>}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/games/word-match" element={<GameShell title="中英消消乐" subtitle="找到意思相同的词语配对"><WordMatch /></GameShell>} />
      <Route path="/games/tile-stack" element={<GameShell title="数字叠叠乐" subtitle="合并相同数字，挑战更高分数"><TileStack /></GameShell>} />
      <Route path="/games/memory-flip" element={<GameShell title="记忆翻翻乐" subtitle="记住卡片位置，找出所有相同图案"><MemoryFlip /></GameShell>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
}