import assert from 'node:assert/strict';
import LogicBoard from 'phaser4-rex-plugins/plugins/board/board/LogicBoard.js';
import Match from 'phaser4-rex-plugins/plugins/board/match/Match.js';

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

assert.equal(board.width, 8);
assert.equal(board.height, 8);
assert.equal(board.contains(7, 7), true);
assert.equal(board.contains(8, 7), false);
const world = board.tileXYToWorldXY(3, 4);
const tile = board.worldXYToTileXY(world.x, world.y);
assert.deepEqual({ x: tile.x, y: tile.y }, { x: 3, y: 4 });

// Three-in-a-row: exact 3-symbol line is detected.
matcher.setSymbol(0, 0, 'A');
matcher.setSymbol(1, 0, 'A');
matcher.setSymbol(2, 0, 'A');
const three = [];
matcher.match(3, result => {
  three.push(result.tileXY.map(({ x, y }) => `${x},${y}`));
});
assert.equal(three.length, 1);
assert.deepEqual(three[0], ['0,0', '1,0', '2,0']);

// A run of four produces two overlapping exact-length windows.
matcher.clearSymbols();
for (let x = 0; x < 4; x++) matcher.setSymbol(x, 2, 'B');
const fourWindows = [];
const resultRefs = [];
matcher.match(3, result => {
  resultRefs.push(result);
  fourWindows.push(result.tileXY.map(({ x, y }) => `${x},${y}`));
});
assert.equal(fourWindows.length, 2);
assert.deepEqual(fourWindows, [
  ['0,2', '1,2', '2,2'],
  ['1,2', '2,2', '3,2'],
]);
assert.equal(resultRefs[0], resultRefs[1], 'Match callback reuses one mutable result object; copy data inside callback');
const uniqueTiles = new Set(fourWindows.flat());
assert.equal(uniqueTiles.size, 4, 'Application must deduplicate overlapping match windows');

// Vertical direction and direction masking.
matcher.clearSymbols();
for (let y = 0; y < 3; y++) matcher.setSymbol(5, y, 'C');
matcher.setDirMask(1, false);
assert.equal(matcher.anyMatch(3), matcher, 'No match returns the matcher instance, not false');
matcher.setDirMask(1, true);
const vertical = [];
matcher.match(3, result => vertical.push(result.tileXY.map(({ x, y }) => `${x},${y}`)));
assert.equal(vertical.length, 1);
assert.deepEqual(vertical[0], ['5,0', '5,1', '5,2']);

// Wildcards participate in exact-length runs and connected groups.
matcher.clearSymbols();
matcher.setWildcard('*');
matcher.setSymbol(0, 4, 'D');
matcher.setSymbol(1, 4, '*');
matcher.setSymbol(2, 4, 'D');
const wildcardMatches = [];
matcher.match(3, result => wildcardMatches.push(result.tileXY.map(({ x, y }) => `${x},${y}`)));
assert.equal(wildcardMatches.length, 1);
assert.deepEqual(wildcardMatches[0], ['0,4', '1,4', '2,4']);
assert.equal(matcher.group(0, 4).length, 3);

matcher.destroy();
board.destroy();
process.stdout.write('RexBoard smoke: grid, coordinate conversion, line match, overlapping runs, direction mask, wildcard and group passed.\n');