import { expect, test } from '@playwright/test';

test('Phaser lab boots and remains healthy after viewport resize', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Phaser 4.3.0 ready');
  await expect(page.locator('canvas')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('lab-mobile.png'), fullPage: true });

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('canvas')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('lab-desktop.png'), fullPage: true });
  expect(pageErrors).toEqual([]);
});
