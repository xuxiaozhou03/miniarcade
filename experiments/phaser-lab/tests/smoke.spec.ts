import { expect, test } from '@playwright/test';

test('Phaser lab boots and resizes to mobile and desktop viewports', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#lab-status')).toHaveText('Phaser 4.3.0 ready');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([390, 844]);
  await page.screenshot({ path: testInfo.outputPath('lab-mobile.png'), fullPage: true });

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([1280, 800]);
  await page.screenshot({ path: testInfo.outputPath('lab-desktop.png'), fullPage: true });
  expect(pageErrors).toEqual([]);
});

for (const variant of ['native', 'rex', 'pixui', 'dom']) {
  test(`UI candidate ${variant} boots and survives resize`, async ({ page }, testInfo) => {
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/?ui=${variant}`);
    await expect(page.locator('#lab-status')).toHaveText('Phaser 4.3.0 ready');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${variant}-mobile.png`), fullPage: true });
    if (variant === 'dom') {
      await page.getByRole('button', { name: 'Pause' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Resume' }).click();
      await expect(page.getByRole('dialog')).toBeHidden();
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: testInfo.outputPath(`${variant}-desktop.png`), fullPage: true });
    expect(pageErrors).toEqual([]);
  });
}
