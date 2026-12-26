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