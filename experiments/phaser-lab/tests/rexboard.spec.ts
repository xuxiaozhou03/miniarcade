import { expect, test } from '@playwright/test';

test('RexBoard logic board and match helper expose documented match-3 primitives', async ({ page }) => {
  await page.goto('/rexboard-smoke.html');
  const status = page.locator('#rexboard-smoke-status');
  await expect(status).toHaveAttribute('data-state', 'passed');
  const result = JSON.parse((await status.textContent()) ?? '{}');
  expect(result).toMatchObject({
    width: 8,
    height: 8,
    containsLastCell: true,
    rejectsOutsideCell: true,
    coordinateRoundTrip: true,
    threeMatchCount: 1,
    threeMatch: ['0,0', '1,0', '2,0'],
    fourMatchWindows: [
      ['0,2', '1,2', '2,2'],
      ['1,2', '2,2', '3,2'],
    ],
    fourMatchUniqueTiles: 4,
    matchCallbackResultReused: true,
    noMatchReturnIsMatcher: true,
    verticalMatchCount: 1,
    wildcardMatchCount: 1,
    groupSize: 3,
    tShapeConnectedGroupSize: 5,
    lShapeConnectedGroupSize: 5,
    emptyCellBreaksLine: true,
    fiveMatchWindowCount: 3,
    fiveMatchUniqueTiles: 5,
    anyMatchFoundReturnIsResult: true,
    anyMatchNotFoundReturnIsMatcher: true,
    invalidSwapRejected: true,
    invalidSwapRestored: true,
    validSwapRecognized: true,
    validSwapMatchLength: 3,
    matchWindowCountAfterValidSwap: 2,
    clearedUniqueTiles: 6,
    emptyAfterClear: 6,
    refillOccupancy: 6,
    cascadeDetected: true,
    cascadeMatchLength: 3,
    noMatchAfterSettledRefill: true,
    layeredBoardChessCount: 12,
    layerZeroAndOneOccupancyDistinct: true,
    layerZeroMatchAbsent: true,
    layerOneMatchDetected: true,
    layerOneMatchLength: 3,
  });
});
test('RexBoard ScenePlugin integrates board data, input and shutdown with Phaser 4', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?ui=rexboard');
  const status = page.locator('#lab-status');
  await expect(status).toHaveAttribute('data-board-ready', 'true');
  await expect(status).toHaveAttribute('data-board-width', '8');
  await expect(status).toHaveAttribute('data-board-height', '8');
  await expect(status).toHaveAttribute('data-chess-count', '64');
  await expect(status).toHaveAttribute('data-swap-model-updated', 'true');
  await expect(status).toHaveAttribute('data-match-count', '2');
  const left = Number(await status.getAttribute('data-board-left'));
  const top = Number(await status.getAttribute('data-board-top'));
  const pixelSize = Number(await status.getAttribute('data-board-pixel-size'));
  const cellSize = Number(await status.getAttribute('data-cell-size'));
  const firstX = Number(await status.getAttribute('data-first-tile-x'));
  const firstY = Number(await status.getAttribute('data-first-tile-y'));
  const lastX = Number(await status.getAttribute('data-last-tile-x'));
  const lastY = Number(await status.getAttribute('data-last-tile-y'));
  expect(left).toBeGreaterThanOrEqual(0);
  expect(left + pixelSize).toBeLessThanOrEqual(391);
  expect(firstX).toBeCloseTo(left + cellSize / 2, 1);
  expect(firstY).toBeCloseTo(top + cellSize / 2, 1);
  expect(lastX).toBeCloseTo(left + cellSize * 7.5, 1);
  expect(lastY).toBeCloseTo(top + cellSize * 7.5, 1);
  await page.screenshot({ path: testInfo.outputPath('rexboard-8x8-swap.png'), fullPage: true });
  const tileX = Number(await status.getAttribute('data-tile-x'));
  const tileY = Number(await status.getAttribute('data-tile-y'));
  await page.mouse.click(tileX, tileY);
  await expect(status).toHaveAttribute('data-last-tile', '3,4');
  await page.keyboard.press('Escape');
  await expect(status).toHaveAttribute('data-board-destroyed', 'true');
  await expect(status).toHaveAttribute('data-scene-shutdown', 'true');
});
test('RexBoard board geometry fits a compact mobile viewport', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?ui=rexboard');
  const status = page.locator('#lab-status');
  await expect(status).toHaveAttribute('data-board-ready', 'true');
  const left = Number(await status.getAttribute('data-board-left'));
  const top = Number(await status.getAttribute('data-board-top'));
  const pixelSize = Number(await status.getAttribute('data-board-pixel-size'));
  const cellSize = Number(await status.getAttribute('data-cell-size'));
  const firstX = Number(await status.getAttribute('data-first-tile-x'));
  const firstY = Number(await status.getAttribute('data-first-tile-y'));
  const lastX = Number(await status.getAttribute('data-last-tile-x'));
  const lastY = Number(await status.getAttribute('data-last-tile-y'));
  expect(left).toBeGreaterThanOrEqual(0);
  expect(left + pixelSize).toBeLessThanOrEqual(321);
  expect(firstX).toBeCloseTo(left + cellSize / 2, 1);
  expect(firstY).toBeCloseTo(top + cellSize / 2, 1);
  expect(lastX).toBeCloseTo(left + cellSize * 7.5, 1);
  expect(lastY).toBeCloseTo(top + cellSize * 7.5, 1);
  await page.screenshot({ path: testInfo.outputPath('rexboard-320x568.png'), fullPage: true });
});