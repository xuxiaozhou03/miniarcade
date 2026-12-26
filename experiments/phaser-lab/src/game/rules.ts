import type { Board, MatchGroup, ResolutionResult, Tile, VocabularyEntry } from './types';

export const BOARD_WIDTH = 8;
export const BOARD_HEIGHT = 8;
export const MATCH_LENGTH = 3;

export function areAdjacent(a: number, b: number, width = BOARD_WIDTH): boolean {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) return false;
  const ax = a % width;
  const ay = Math.floor(a / width);
  const bx = b % width;
  const by = Math.floor(b / width);
  return Math.abs(ax - bx) + Math.abs(ay - by) === 1;
}

export function swapTiles(board: Board, a: number, b: number, width = BOARD_WIDTH): Board {
  if (!areAdjacent(a, b, width) || a >= board.length || b >= board.length) return [...board];
  const next = [...board];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export function findMatches(board: Board, width = BOARD_WIDTH, minLength = MATCH_LENGTH): MatchGroup[] {
  if (width < 1 || board.length % width !== 0) throw new Error('Board length must be divisible by width');
  const height = board.length / width;
  const groups: MatchGroup[] = [];
  const scan = (indices: number[], orientation: MatchGroup['orientation']) => {
    let start = 0;
    while (start < indices.length) {
      const tile = board[indices[start]];
      if (!tile) { start++; continue; }
      let end = start + 1;
      while (end < indices.length && board[indices[end]]?.conceptId === tile.conceptId) end++;
      if (end - start >= minLength) {
        groups.push({ conceptId: tile.conceptId, indices: indices.slice(start, end), orientation });
      }
      start = end;
    }
  };
  for (let y = 0; y < height; y++) scan(Array.from({ length: width }, (_, x) => y * width + x), 'horizontal');
  for (let x = 0; x < width; x++) scan(Array.from({ length: height }, (_, y) => y * width + x), 'vertical');
  return groups;
}

export function matchedIndices(groups: MatchGroup[]): number[] {
  return [...new Set(groups.flatMap((group) => group.indices))].sort((a, b) => a - b);
}

export function hasValidMove(board: Board, width = BOARD_WIDTH): boolean {
  for (let i = 0; i < board.length; i++) {
    for (const j of [i + 1, i + width]) {
      if (j >= board.length || !areAdjacent(i, j, width)) continue;
      const swapped = swapTiles(board, i, j, width);
      if (findMatches(swapped, width).length > 0) return true;
    }
  }
  return false;
}

export function trySwap(board: Board, a: number, b: number, width = BOARD_WIDTH): { legal: boolean; board: Board; matches: MatchGroup[] } {
  if (!areAdjacent(a, b, width) || a >= board.length || b >= board.length) {
    return { legal: false, board: [...board], matches: [] };
  }
  const swapped = swapTiles(board, a, b, width);
  const matches = findMatches(swapped, width);
  return matches.length ? { legal: true, board: swapped, matches } : { legal: false, board: [...board], matches: [] };
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function createTile(conceptId: string, serial: number, random: () => number): Tile {
  return { tileId: `tile-${serial}`, conceptId, displayLanguage: random() < 0.5 ? 'zh' : 'en' };
}

export function reshuffleBoard(board: Board, seed: number, width = BOARD_WIDTH, maxAttempts = 1000): Board {
  if (board.some((tile) => tile === null)) throw new Error('Cannot reshuffle a board with empty cells');
  const tiles = board.filter((tile): tile is Tile => tile !== null);
  const random = seededRandom(seed);
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const shuffled = [...tiles];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (findMatches(shuffled, width).length === 0 && hasValidMove(shuffled, width)) return shuffled;
  }
  throw new Error('Unable to reshuffle into a stable, playable board');
}

export function createBoard(
  vocabulary: VocabularyEntry[],
  seed: number,
  width = BOARD_WIDTH,
  height = BOARD_HEIGHT,
  maxAttempts = 1000,
): Board {
  if (vocabulary.length < 3) throw new Error('At least three vocabulary concepts are required');
  const random = seededRandom(seed);
  let serial = 0;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const board: Board = [];
    for (let i = 0; i < width * height; i++) {
      const choices = vocabulary.filter((entry) => {
        const x = i % width;
        const y = Math.floor(i / width);
        const left2 = x >= 2 ? board[i - 1]?.conceptId === entry.conceptId && board[i - 2]?.conceptId === entry.conceptId : false;
        const up2 = y >= 2 ? board[i - width]?.conceptId === entry.conceptId && board[i - width * 2]?.conceptId === entry.conceptId : false;
        return !left2 && !up2;
      });
      const entry = choices[Math.floor(random() * choices.length)];
      board.push(createTile(entry.conceptId, serial++, random));
    }
    if (findMatches(board, width).length === 0 && hasValidMove(board, width)) return board;
  }
  throw new Error('Unable to generate a stable board with at least one legal move');
}

export function applyGravityAndRefill(
  board: Board,
  clearedIndices: number[],
  vocabulary: VocabularyEntry[],
  random: () => number,
  width = BOARD_WIDTH,
  nextSerial = 0,
): { board: Board; nextSerial: number } {
  const next = [...board];
  const cleared = new Set(clearedIndices);
  for (const index of cleared) next[index] = null;
  let serial = nextSerial;
  const height = board.length / width;
  for (let x = 0; x < width; x++) {
    const survivors: Tile[] = [];
    for (let y = height - 1; y >= 0; y--) {
      const tile = next[y * width + x];
      if (tile) survivors.push(tile);
    }
    for (let y = height - 1; y >= 0; y--) {
      const tile = survivors[height - 1 - y];
      if (tile) next[y * width + x] = tile;
      else {
        const entry = vocabulary[Math.floor(random() * vocabulary.length)];
        next[y * width + x] = createTile(entry.conceptId, serial++, random);
      }
    }
  }
  return { board: next, nextSerial: serial };
}

export function resolveCascades(
  initialBoard: Board,
  vocabulary: VocabularyEntry[],
  seed: number,
  width = BOARD_WIDTH,
  maxCascades = 100,
): ResolutionResult {
  let board = [...initialBoard];
  let cleared: Tile[] = [];
  let cascades = 0;
  let serial = board.reduce((max, tile) => Math.max(max, Number(tile?.tileId.replace('tile-', '') ?? -1) + 1), 0);
  const random = seededRandom(seed);
  while (cascades < maxCascades) {
    const groups = findMatches(board, width);
    if (!groups.length) return { board, cleared, cascades };
    const indices = matchedIndices(groups);
    cleared.push(...indices.map((index) => board[index]).filter((tile): tile is Tile => tile !== null));
    const result = applyGravityAndRefill(board, indices, vocabulary, random, width, serial);
    board = result.board;
    serial = result.nextSerial;
    cascades++;
  }
  throw new Error('Cascade limit exceeded; possible non-terminating refill sequence');
}
