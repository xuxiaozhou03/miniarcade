import LogicBoard from 'phaser4-rex-plugins/plugins/board/board/LogicBoard.js';
import Match from 'phaser4-rex-plugins/plugins/board/match/Match.js';

export function runRexBoardSmoke() {
  const board = new LogicBoard({
    grid: {
      gridType: 'quadGrid',
      x: 0,
      y: 0,
      cellWidth: 40,
      cellHeight: 40,
      type: 'orthogonal',
      dir: '4dir',
    },
    width: 8,
    height: 8,
  });
  const matcher = new Match({ board, wildcard: '*' });
  const runtimeMatcher = matcher as unknown as { clearSymbols(): void; destroy(): void };

  const result: Record<string, unknown> = {
    width: board.width,
    height: board.height,
    containsLastCell: board.contains(7, 7),
    rejectsOutsideCell: !board.contains(8, 7),
  };
  const world = board.tileXYToWorldXY(3, 4);
  const tile = board.worldXYToTileXY(world.x, world.y);
  result.coordinateRoundTrip = tile.x === 3 && tile.y === 4;

  matcher.setSymbol(0, 0, 'A');
  matcher.setSymbol(1, 0, 'A');
  matcher.setSymbol(2, 0, 'A');
  const three: string[][] = [];
  matcher.match(3, match => { three.push(match.tileXY.map(({ x, y }) => `${x},${y}`)); });
  result.threeMatchCount = three.length;
  result.threeMatch = three[0];

  runtimeMatcher.clearSymbols();
  for (let x = 0; x < 4; x++) matcher.setSymbol(x, 2, 'B');
  const fourWindows: string[][] = [];
  const resultRefs: unknown[] = [];
  matcher.match(3, match => {
    resultRefs.push(match);
    fourWindows.push(match.tileXY.map(({ x, y }) => `${x},${y}`));
  });
  result.fourMatchWindows = fourWindows;
  result.fourMatchUniqueTiles = new Set(fourWindows.flat()).size;
  result.matchCallbackResultReused = resultRefs.length > 1 && resultRefs[0] === resultRefs[1];

  runtimeMatcher.clearSymbols();
  for (let y = 0; y < 3; y++) matcher.setSymbol(5, y, 'C');
  matcher.setDirMask(1, false);
  result.noMatchReturnIsMatcher = (matcher.anyMatch(3) as unknown) === matcher;
  matcher.setDirMask(1, true);
  const vertical = [];
  matcher.match(3, match => { vertical.push(match.tileXY.map(({ x, y }) => `${x},${y}`)); });
  result.verticalMatchCount = vertical.length;

  runtimeMatcher.clearSymbols();
  matcher.setWildcard('*');
  matcher.setSymbol(0, 4, 'D');
  matcher.setSymbol(1, 4, '*');
  matcher.setSymbol(2, 4, 'D');
  const wildcard = [];
  matcher.match(3, match => { wildcard.push(match.tileXY.map(({ x, y }) => `${x},${y}`)); });
  result.wildcardMatchCount = wildcard.length;
  result.groupSize = matcher.group(0, 4).length;

  runtimeMatcher.clearSymbols();
  [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([x, y]) => matcher.setSymbol(x, y, 'T'));
  result.tShapeConnectedGroupSize = matcher.group(1, 1).length;

  runtimeMatcher.clearSymbols();
  [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]].forEach(([x, y]) => matcher.setSymbol(x, y, 'L'));
  result.lShapeConnectedGroupSize = matcher.group(2, 1).length;

  runtimeMatcher.clearSymbols();
  matcher.setSymbol(0, 5, 'H');
  matcher.setSymbol(1, 5, 'H');
  matcher.setSymbol(3, 5, 'H');
  result.emptyCellBreaksLine = (matcher.anyMatch(3) as unknown) === matcher;

  runtimeMatcher.clearSymbols();
  for (let x = 0; x < 5; x++) matcher.setSymbol(x, 6, 'F');
  const fiveWindows: string[][] = [];
  matcher.match(3, match => { fiveWindows.push(match.tileXY.map(({ x, y }) => `${x},${y}`)); });
  result.fiveMatchWindowCount = fiveWindows.length;
  result.fiveMatchUniqueTiles = new Set(fiveWindows.flat()).size;

  // Match.anyMatch returns the first match result when found, but returns
  // the Match instance itself when no match exists (runtime source behavior).
  result.anyMatchFoundReturnIsResult = (matcher.anyMatch(3) as unknown) !== matcher;
  runtimeMatcher.clearSymbols();
  result.anyMatchNotFoundReturnIsMatcher = (matcher.anyMatch(3) as unknown) === matcher;

  const swapBoard = new LogicBoard({
    grid: {
      gridType: 'quadGrid',
      x: 0,
      y: 0,
      cellWidth: 40,
      cellHeight: 40,
      type: 'orthogonal',
      dir: '4dir',
    },
    width: 3,
    height: 3,
  });
  const swapPieces: Record<string, unknown>[][] = [];
  for (let y = 0; y < 3; y++) {
    swapPieces[y] = [];
    for (let x = 0; x < 3; x++) {
      const piece = { uid: `${x},${y}`, symbol: (x + y) % 2 === 0 ? 'A' : 'B' };
      swapBoard.addChess(piece, x, y, 0, false);
      swapPieces[y][x] = piece;
    }
  }
  const swapMatcher = new Match({ board: swapBoard });
  const readSymbol = (tileXY: { x: number; y: number }, targetBoard: typeof swapBoard) => {
    const piece = targetBoard.tileXYZToChess(tileXY.x, tileXY.y, 0) as { symbol?: string } | null;
    return piece?.symbol ?? null;
  };
  swapMatcher.refreshSymbols(readSymbol);
  const invalidA = swapPieces[0][0];
  const invalidB = swapPieces[0][1];
  swapBoard.swapChess(invalidA, invalidB, false);
  swapMatcher.refreshSymbols(readSymbol);
  const invalidSwapFoundMatch = (swapMatcher.anyMatch(3) as unknown) !== swapMatcher;
  swapBoard.swapChess(invalidA, invalidB, false);
  swapMatcher.refreshSymbols(readSymbol);
  const invalidAAfter = swapBoard.chessToTileXYZ(invalidA);
  const invalidBAfter = swapBoard.chessToTileXYZ(invalidB);
  result.invalidSwapRejected = !invalidSwapFoundMatch;
  result.invalidSwapRestored = invalidAAfter?.x === 0 && invalidAAfter?.y === 0
    && invalidBAfter?.x === 1 && invalidBAfter?.y === 0;

  const validA = swapPieces[0][1];
  const validB = swapPieces[1][1];
  swapBoard.swapChess(validA, validB, false);
  swapMatcher.refreshSymbols(readSymbol);
  const validMatch = swapMatcher.anyMatch(3) as unknown;
  result.validSwapRecognized = validMatch !== swapMatcher;
  result.validSwapMatchLength = validMatch === swapMatcher ? 0 : (validMatch as { tileXY: unknown[] }).tileXY.length;

  const matchWindows: string[][] = [];
  swapMatcher.match(3, match => {
    matchWindows.push(match.tileXY.map(({ x, y }) => `${x},${y}`));
  });
  result.matchWindowCountAfterValidSwap = matchWindows.length;
  const clearTiles = [...new Set(matchWindows.flat())];
  for (const key of clearTiles) {
    const [x, y] = key.split(',').map(Number);
    swapBoard.removeChess(null, x, y, 0, false);
  }
  swapMatcher.refreshSymbols(readSymbol);
  const emptyAfterClear = [];
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      if (!swapBoard.tileXYZToChess(x, y, 0)) emptyAfterClear.push(`${x},${y}`);
    }
  }
  result.clearedUniqueTiles = clearTiles.length;
  result.emptyAfterClear = emptyAfterClear.length;

  for (let x = 0; x < 3; x++) {
    swapBoard.addChess({ uid: `cascade-${x}`, symbol: 'D' }, x, 0, 0, false);
  }
  swapMatcher.refreshSymbols(readSymbol);
  const cascadeMatch = swapMatcher.anyMatch(3) as unknown;
  result.refillOccupancy = 9 - emptyAfterClear.length + 3;
  result.cascadeDetected = cascadeMatch !== swapMatcher;
  result.cascadeMatchLength = cascadeMatch === swapMatcher ? 0 : (cascadeMatch as { tileXY: unknown[] }).tileXY.length;

  for (let x = 0; x < 3; x++) {
    swapBoard.removeChess(null, x, 0, 0, false);
    swapBoard.addChess({ uid: `settled-${x}`, symbol: ['E', 'F', 'G'][x] }, x, 0, 0, false);
  }
  swapMatcher.refreshSymbols(readSymbol);
  result.noMatchAfterSettledRefill = (swapMatcher.anyMatch(3) as unknown) === swapMatcher;

  const layeredBoard = new LogicBoard({
    grid: {
      gridType: 'quadGrid',
      x: 0,
      y: 0,
      cellWidth: 40,
      cellHeight: 40,
      type: 'orthogonal',
      dir: '4dir',
    },
    width: 3,
    height: 3,
  });
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      layeredBoard.addChess(
        { uid: `ground-${x}-${y}`, symbol: (x + y) % 2 === 0 ? 'A' : 'B' },
        x, y, 0, false
      );
    }
  }
  for (let x = 0; x < 3; x++) {
    layeredBoard.addChess({ uid: `upper-${x}`, symbol: 'U' }, x, 0, 1, false);
  }
  const layerZeroPiece = layeredBoard.tileXYZToChess(1, 0, 0) as { uid?: string } | null;
  const layerOnePiece = layeredBoard.tileXYZToChess(1, 0, 1) as { uid?: string } | null;
  let layeredOccupiedCount = 0;
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      for (let z = 0; z < 2; z++) {
        if (layeredBoard.tileXYZToChess(x, y, z)) layeredOccupiedCount++;
      }
    }
  }
  result.layeredBoardChessCount = layeredOccupiedCount;
  result.layerZeroAndOneOccupancyDistinct = Boolean(layerZeroPiece && layerOnePiece && layerZeroPiece.uid !== layerOnePiece.uid);
  const layerZeroMatcher = new Match({ board: layeredBoard });
  const layerOneMatcher = new Match({ board: layeredBoard });
  layerZeroMatcher.refreshSymbols((tileXY, targetBoard) => {
    const piece = targetBoard.tileXYZToChess(tileXY.x, tileXY.y, 0) as { symbol?: string } | null;
    return piece?.symbol ?? null;
  });
  layerOneMatcher.refreshSymbols((tileXY, targetBoard) => {
    const piece = targetBoard.tileXYZToChess(tileXY.x, tileXY.y, 1) as { symbol?: string } | null;
    return piece?.symbol ?? null;
  });
  result.layerZeroMatchAbsent = (layerZeroMatcher.anyMatch(3) as unknown) === layerZeroMatcher;
  const layerOneMatch = layerOneMatcher.anyMatch(3) as unknown;
  result.layerOneMatchDetected = layerOneMatch !== layerOneMatcher;
  result.layerOneMatchLength = layerOneMatch === layerOneMatcher ? 0 : (layerOneMatch as { tileXY: unknown[] }).tileXY.length;

  (layerZeroMatcher as unknown as { destroy(): void }).destroy();
  (layerOneMatcher as unknown as { destroy(): void }).destroy();
  layeredBoard.destroy();
  (swapMatcher as unknown as { destroy(): void }).destroy();
  swapBoard.destroy();
  runtimeMatcher.destroy();
  board.destroy();
  return result;
}