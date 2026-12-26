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

  runtimeMatcher.destroy();
  board.destroy();
  return result;
}