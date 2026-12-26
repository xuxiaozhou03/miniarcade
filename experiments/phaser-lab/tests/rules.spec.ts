import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { foodVocabulary, validateVocabulary } from '../src/content/food-vocabulary.ts';
import { areAdjacent, createBoard, findMatches, hasValidMove, matchedIndices, resolveCascades, reshuffleBoard, seededRandom, swapTiles, trySwap } from '../src/game/rules.ts';
import type { Board, Tile } from '../src/game/types.ts';
import { commitResolution, createSession, pauseSession, restartSession, resumeSession } from '../src/game/session.ts';

const tile = (id: string, n: number, language: 'zh' | 'en' = 'zh'): Tile => ({ tileId: `tile-${n}`, conceptId: id, displayLanguage: language });
const emptyBoard = (width = 8, height = 8): Board => Array.from({ length: width * height }, (_, i) => tile(`unique-${i}`, i));

describe('bilingual match-3 rules', () => {
  it('validates the first vocabulary pack and unique semantic IDs', () => {
    assert.deepEqual(validateVocabulary(foodVocabulary), []);
    assert.ok(validateVocabulary([{ ...foodVocabulary[0] }, { ...foodVocabulary[0] }]).some((error) => error.includes('duplicate')));
  });

  it('accepts only orthogonally adjacent swaps', () => {
    assert.equal(areAdjacent(0, 1), true);
    assert.equal(areAdjacent(0, 8), true);
    assert.equal(areAdjacent(0, 9), false);
    assert.equal(areAdjacent(7, 8), false);
    assert.equal(areAdjacent(-1, 0), false);
  });

  it('matches by conceptId, regardless of display language', () => {
    const board = emptyBoard();
    board[0] = tile('food.apple', 0, 'zh');
    board[1] = tile('food.apple', 1, 'en');
    board[2] = tile('food.apple', 2, 'zh');
    const matches = findMatches(board);
    assert.equal(matches.length, 1);
    assert.deepEqual(matches[0].indices, [0, 1, 2]);
  });

  it('finds horizontal, vertical and long runs', () => {
    const board = emptyBoard();
    board[0] = tile('a', 0); board[1] = tile('a', 1); board[2] = tile('a', 2); board[3] = tile('a', 3);
    board[8] = tile('b', 8); board[16] = tile('b', 16); board[24] = tile('b', 24);
    const matches = findMatches(board);
    assert.ok(matches.some((match) => match.orientation === 'horizontal' && match.indices.length === 4));
    assert.ok(matches.some((match) => match.orientation === 'vertical' && match.indices.length === 3));
  });

  it('detects five-in-a-row as one full match', () => {
    const board = emptyBoard();
    for (let i = 0; i < 5; i++) board[i] = tile('five', i);
    const matches = findMatches(board);
    assert.ok(matches.some((match) => match.orientation === 'horizontal' && match.indices.length === 5));
  });

  it('treats empty cells as breaks in a match line', () => {
    const board = emptyBoard();
    board[0] = tile('gap', 0);
    board[1] = tile('gap', 1);
    board[2] = null;
    board[3] = tile('gap', 3);
    board[4] = tile('gap', 4);
    assert.deepEqual(findMatches(board), []);
  });

  it('deduplicates intersections for T/L style overlaps', () => {
    const board = emptyBoard();
    for (const i of [1, 9, 17, 0, 2]) board[i] = tile('cross', i);
    const groups = findMatches(board);
    assert.equal(groups.length, 2);
    assert.equal(matchedIndices(groups).length, 5);
  });

  it('rejects non-adjacent and non-matching swaps without mutating source', () => {
    const board = emptyBoard();
    const before = [...board];
    assert.equal(trySwap(board, 0, 9).legal, false);
    assert.equal(trySwap(board, 0, 1).legal, false);
    assert.deepEqual(board, before);
  });

  it('accepts a swap that creates a match and returns a new board', () => {
    const board = emptyBoard();
    board[0] = tile('a', 0); board[1] = tile('b', 1); board[2] = tile('a', 2);
    board[9] = tile('a', 9);
    const result = trySwap(board, 1, 9);
    assert.equal(result.legal, true);
    assert.ok(result.matches.length > 0);
    assert.notEqual(result.board, board);
  });

  it('reshuffles a deterministic deadlock without losing tile instances', () => {
    const board = Array.from({ length: 64 }, (_, i) => {
      const x = i % 8;
      const y = Math.floor(i / 8);
      return tile(`concept.${(x + 2 * y) % 6}`, i, i % 2 ? 'en' : 'zh');
    });
    assert.deepEqual(findMatches(board), []);
    assert.equal(hasValidMove(board), false);
    const reshuffled = reshuffleBoard(board, 42);
    assert.deepEqual(findMatches(reshuffled), []);
    assert.equal(hasValidMove(reshuffled), true);
    assert.deepEqual(reshuffled.map((entry) => entry!.tileId).sort(), board.map((entry) => entry!.tileId).sort());
  });

  it('creates deterministic boards with no starting matches and at least one legal move', () => {
    const first = createBoard(foodVocabulary, 12345);
    const second = createBoard(foodVocabulary, 12345);
    assert.deepEqual(first, second);
    assert.equal(first.length, 64);
    assert.deepEqual(findMatches(first), []);
    assert.equal(hasValidMove(first), true);
  });

  it('resolves a real match, applies gravity and refills every cleared cell', () => {
    const board = emptyBoard();
    board[0] = tile('food.apple', 0);
    board[1] = tile('food.apple', 1, 'en');
    board[2] = tile('food.apple', 2);
    const result = resolveCascades(board, foodVocabulary, 999);
    assert.ok(result.cascades >= 1);
    assert.equal(result.cleared.length, 3);
    assert.equal(result.board.length, 64);
    assert.ok(result.board.every((entry) => entry !== null));
    assert.deepEqual(findMatches(result.board), []);
  });

  it('resolves a deterministic second cascade after refill', () => {
    const board = emptyBoard();
    board[0] = tile('food.apple', 0);
    board[1] = tile('food.apple', 1, 'en');
    board[2] = tile('food.apple', 2);
    const result = resolveCascades(board, foodVocabulary, 252);
    assert.ok(result.cascades >= 2);
    assert.ok(result.cleared.length >= 6);
    assert.deepEqual(findMatches(result.board), []);
    assert.deepEqual(result.board, resolveCascades(board, foodVocabulary, 252).board);
  });

  it('enforces the configured cascade safety limit', () => {
    const board = emptyBoard();
    board[0] = tile('food.apple', 0);
    board[1] = tile('food.apple', 1, 'en');
    board[2] = tile('food.apple', 2);
    assert.throws(
      () => resolveCascades(board, foodVocabulary, 252, 8, 1),
      /Cascade limit exceeded/,
    );
  });

  it('commits one move for a full cascade and updates score and target progress', () => {
    const session = createSession({ moveLimit: 5, goalTarget: 8 });
    const cleared = Array.from({ length: 6 }, (_, i) => tile('food.apple', i));
    const next = commitResolution(session, { board: [], cleared, cascades: 2 });
    assert.equal(next.movesLeft, 4);
    assert.equal(next.goalProgress, 6);
    assert.equal(next.score, 75);
    assert.equal(next.swapsMade, 1);
    assert.equal(next.cascadeDepth, 2);
  });

  it('caps the cascade score bonus at three extra cascade steps', () => {
    const session = createSession({ moveLimit: 5, goalTarget: 99 });
    const cleared = Array.from({ length: 6 }, (_, i) => tile('food.apple', i));
    const next = commitResolution(session, { board: [], cleared, cascades: 9 });
    assert.equal(next.score, 105);
    assert.equal(next.cascadeDepth, 9);
  });

  it('rejects invalid session configuration', () => {
    assert.throws(() => createSession({ moveLimit: 0, goalTarget: 1 }), /moveLimit/);
    assert.throws(() => createSession({ moveLimit: 1.5, goalTarget: 1 }), /moveLimit/);
    assert.throws(() => createSession({ moveLimit: 1, goalTarget: 0 }), /goalTarget/);
  });

  it('does not consume a move for an invalid swap or while paused', () => {
    const session = createSession({ moveLimit: 5, goalTarget: 8 });
    assert.equal(commitResolution(session, { board: [], cleared: [], cascades: 0 }), session);
    const paused = pauseSession(session);
    assert.equal(paused.phase, 'paused');
    assert.equal(commitResolution(paused, { board: [], cleared: [tile('a', 1)], cascades: 1 }), paused);
    assert.equal(resumeSession(paused).phase, 'playing');
  });

  it('prioritizes victory when the target is reached on the final move', () => {
    const session = { ...createSession({ moveLimit: 1, goalTarget: 3 }), goalProgress: 1 };
    const won = commitResolution(session, { board: [], cleared: [tile('a', 1), tile('a', 2)], cascades: 1 });
    assert.equal(won.phase, 'won');
    assert.equal(won.movesLeft, 0);
  });

  it('enters failure only when the final move is used before reaching the goal', () => {
    const session = createSession({ moveLimit: 1, goalTarget: 8 });
    const lost = commitResolution(session, { board: [], cleared: [tile('a', 1)], cascades: 1 });
    assert.equal(lost.phase, 'lost');
    assert.equal(lost.movesLeft, 0);
  });

  it('keeps terminal sessions closed and restarts from a clean state', () => {
    const session = createSession({ moveLimit: 1, goalTarget: 1 });
    const won = commitResolution(session, { board: [], cleared: [tile('a', 1)], cascades: 1 });
    assert.equal(pauseSession(won), won);
    assert.equal(resumeSession(won), won);
    assert.deepEqual(restartSession({ moveLimit: 1, goalTarget: 1 }), createSession({ moveLimit: 1, goalTarget: 1 }));
  });

  it('uses a repeatable seeded random sequence', () => {
    const a = seededRandom(42), b = seededRandom(42);
    assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  });
});
