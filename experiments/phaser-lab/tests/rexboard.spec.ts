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
  });
});
test('RexBoard ScenePlugin integrates board data, input and shutdown with Phaser 4', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?ui=rexboard');
  const status = page.locator('#lab-status');
  await expect(status).toHaveAttribute('data-board-ready', 'true');
  await expect(status).toHaveAttribute('data-board-width', '8');
  await expect(status).toHaveAttribute('data-board-height', '8');
  await expect(status).toHaveAttribute('data-chess-count', '64');
  await expect(status).toHaveAttribute('data-swap-model-updated', 'true');
  await expect(status).toHaveAttribute('data-match-count', '1');
  const tileX = Number(await status.getAttribute('data-tile-x'));
  const tileY = Number(await status.getAttribute('data-tile-y'));
  await page.mouse.click(tileX, tileY);
  await expect(status).toHaveAttribute('data-last-tile', '3,4');
  await page.keyboard.press('Escape');
  await expect(status).toHaveAttribute('data-board-destroyed', 'true');
  await expect(status).toHaveAttribute('data-scene-shutdown', 'true');
});