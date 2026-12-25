export type Board = number[]
export type Direction = 'left' | 'right' | 'up' | 'down'
export type MoveResult = { board: Board; scoreGained: number; moved: boolean }

export function createInitialBoard(): Board {
  const board = Array(16).fill(0) as Board
  board[2] = 2
  board[7] = 2
  return board
}

export function spawnTile(board: Board, random: () => number = Math.random): Board {
  const next = [...board]
  const empty = next.map((value, index) => value === 0 ? index : -1).filter((index) => index >= 0)
  if (empty.length === 0) return next
  const position = empty[Math.floor(random() * empty.length)]
  next[position] = random() < 0.9 ? 2 : 4
  return next
}

export function moveBoard(board: Board, direction: Direction): MoveResult {
  if (board.length !== 16 || board.some((value) => value < 0 || (value !== 0 && (value & (value - 1)) !== 0)) {
    return { board: [...board], scoreGained: 0, moved: false }
  }
  const next = [...board]
  let scoreGained = 0
  for (let line = 0; line < 4; line += 1) {
    const ids = Array.from({ length: 4 }, (_, offset) => {
      if (direction === 'left') return line * 4 + offset
      if (direction === 'right') return line * 4 + 3 - offset
      if (direction === 'up') return offset * 4 + line
      return (3 - offset) * 4 + line
    })
    const values = ids.map((id) => next[id]).filter((value) => value !== 0)
    for (let index = 0; index < values.length - 1; index += 1) {
      if (values[index] === values[index + 1]) {
        values[index] *= 2
        scoreGained += values[index]
        values.splice(index + 1, 1)
      }
    }
    while (values.length < 4) values.push(0)
    ids.forEach((id, index) => { next[id] = values[index] })
  }
  const moved = next.some((value, index) => value !== board[index])
  return { board: next, scoreGained, moved }
}
