import { test, expect, type Page } from '@playwright/test';

async function openContent(page: Page, query = '') {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/?ui=content-resource${query}`);
  const status = page.locator('#lab-status');
  await expect(status).toHaveText('Phaser 4.3.0 ready');
  return status;
}

async function clickAt(page: Page, status: ReturnType<Page['locator']>, name: string) {
  const x = Number(await status.getAttribute(`data-${name}-x`));
  const y = Number(await status.getAttribute(`data-${name}-y`));
  await page.mouse.click(x, y);
}

test('dynamic level JSON and SVG resources load, validate and render', async ({ page }, testInfo) => {
  const status = await openContent(page);
  await expect(status).toHaveAttribute('data-resource-state', 'loaded');
  await expect(status).toHaveAttribute('data-level-id', 'match3-intro');
  await expect(status).toHaveAttribute('data-level-width', '4');
  await expect(status).toHaveAttribute('data-level-height', '4');
  await expect(status).toHaveAttribute('data-icon-loaded', 'true');
  await expect(status).toHaveAttribute('data-progress', '1');
  await page.screenshot({ path: testInfo.outputPath('content-resource-mobile.png'), fullPage: true });
});

test('a missing optional asset is reported without discarding valid level data', async ({ page }) => {
  const status = await openContent(page, '&resource=missing');
  await expect(status).toHaveAttribute('data-resource-state', 'partial');
  await expect(status).toHaveAttribute('data-resource-errors', '1');
  await expect(status).toHaveAttribute('data-last-failed-key', 'missing-fixture');
  await expect(status).toHaveAttribute('data-level-id', 'match3-intro');
});

test('progress saves as version 2 and restores after reload', async ({ page }) => {
  const status = await openContent(page);
  await expect(status).toHaveAttribute('data-resource-state', 'loaded');
  await clickAt(page, status, 'save');
  await expect(status).toHaveAttribute('data-save-state', 'saved');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('miniarcade.progress') ?? 'null'));
  expect(stored).toMatchObject({ version: 2, levelId: 'match3-intro', bestScore: 480 });
  await page.reload();
  const reloaded = page.locator('#lab-status');
  await expect(reloaded).toHaveText('Phaser 4.3.0 ready');
  await clickAt(page, reloaded, 'restore');
  await expect(reloaded).toHaveAttribute('data-load-state', 'loaded');
  await expect(reloaded).toHaveAttribute('data-restored-level', 'match3-intro');
  await expect(reloaded).toHaveAttribute('data-migrated', 'false');
});

test('version 1 progress migrates to version 2', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('miniarcade.progress', JSON.stringify({
    version: 1, levelId: 'legacy-level', bestScore: 900,
  })));
  const status = await openContent(page);
  await clickAt(page, status, 'restore');
  await expect(status).toHaveAttribute('data-load-state', 'loaded');
  await expect(status).toHaveAttribute('data-migrated', 'true');
  await expect(status).toHaveAttribute('data-save-version', '2');
});

test('corrupt progress is reported and does not crash the scene', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('miniarcade.progress', '{broken json'));
  const status = await openContent(page);
  await clickAt(page, status, 'restore');
  await expect(status).toHaveAttribute('data-load-state', 'corrupted');
  await expect(status).toHaveAttribute('data-load-error', 'Progress JSON is invalid');
});

test('storage write failure is reported as unavailable when saving', async ({ page }) => {
  const status = await openContent(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = function () { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
  });
  await clickAt(page, status, 'save');
  await expect(status).toHaveAttribute('data-save-state', 'unavailable');
});

test('storage read failure is reported as unavailable, not corrupted', async ({ page }) => {
  const status = await openContent(page);
  await page.evaluate(() => {
    Storage.prototype.getItem = function () { throw new DOMException('Storage blocked', 'SecurityError'); };
  });
  await clickAt(page, status, 'restore');
  await expect(status).toHaveAttribute('data-load-state', 'unavailable');
  await expect(status).toHaveAttribute('data-load-error', 'Storage is unavailable');
});

test('failed v1 migration write is reported as unavailable', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('miniarcade.progress', JSON.stringify({
    version: 1, levelId: 'legacy-level', bestScore: 900,
  })));
  const status = await openContent(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = function () { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
  });
  await clickAt(page, status, 'restore');
  await expect(status).toHaveAttribute('data-load-state', 'unavailable');
  await expect(status).toHaveAttribute('data-load-error', 'Storage is unavailable during migration');
});

test('unsupported progress schema is reported as corrupted', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('miniarcade.progress', JSON.stringify({
    version: 2, levelId: 'broken-level', bestScore: 100, unlockedLevels: [1, 2],
  })));
  const status = await openContent(page);
  await clickAt(page, status, 'restore');
  await expect(status).toHaveAttribute('data-load-state', 'corrupted');
  await expect(status).toHaveAttribute('data-load-error', 'Progress data does not match schema v2');
});

test('clearing progress removes the persisted save', async ({ page }) => {
  const status = await openContent(page);
  await clickAt(page, status, 'save');
  await expect(status).toHaveAttribute('data-save-state', 'saved');
  await clickAt(page, status, 'clear');
  await expect(status).toHaveAttribute('data-save-state', 'cleared');
  const stored = await page.evaluate(() => localStorage.getItem('miniarcade.progress'));
  expect(stored).toBeNull();
});


test('repeated level loading completes cleanly without accumulating loader listeners', async ({ page }) => {
  const status = await openContent(page);
  await expect(status).toHaveAttribute('data-load-complete-count', '1');
  await clickAt(page, status, 'load-level');
  await expect(status).toHaveAttribute('data-load-complete-count', '2');
  await expect(status).toHaveAttribute('data-resource-state', 'loaded');
  await expect(status).toHaveAttribute('data-resource-errors', '0');
});

test('a failed optional asset can be retried successfully', async ({ page }) => {
  let attempts = 0;
  await page.route('**/assets/does-not-exist.png', async route => {
    attempts += 1;
    if (attempts === 1) {
      await route.abort('failed');
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p1sAAAAASUVORK5CYII=', 'base64'),
    });
  });
  const status = await openContent(page, '&resource=missing');
  await expect(status).toHaveAttribute('data-resource-state', 'partial');
  await expect(status).toHaveAttribute('data-resource-errors', '1');
  await clickAt(page, status, 'load-level');
  await expect(status).toHaveAttribute('data-resource-state', 'loaded');
  await expect(status).toHaveAttribute('data-resource-errors', '0');
  await expect(status).toHaveAttribute('data-load-complete-count', '2');
  expect(attempts).toBe(2);
});


test('scene restart cleans up and reloads content resources', async ({ page }) => {
  const status = await openContent(page);
  await expect(status).toHaveAttribute('data-resource-state', 'loaded');
  await expect(status).toHaveAttribute('data-load-complete-count', '1');
  await clickAt(page, status, 'restart-scene');
  await expect(status).toHaveAttribute('data-scene-shutdown-count', '1');
  await expect(status).toHaveAttribute('data-load-complete-count', '2');
  await expect(status).toHaveAttribute('data-resource-state', 'loaded');
  await expect(status).toHaveAttribute('data-resource-errors', '0');
});
