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
  test(`UI candidate ${variant} supports a modal, scrollable copy and dismissal`, async ({ page }, testInfo) => {
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/?ui=${variant}`);
    const status = page.locator('#lab-status');
    const canvas = page.locator('canvas');
    await expect(status).toHaveText('Phaser 4.3.0 ready');
    await expect(canvas).toBeVisible();
    await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([320, 568]);
    if (variant === 'pixui') {
      const left = Number(await status.getAttribute('data-board-left'));
      const width = Number(await status.getAttribute('data-board-width'));
      expect(left).toBeGreaterThanOrEqual(-1);
      expect(left + width).toBeLessThanOrEqual(321);
      expect(Math.abs(left + width / 2 - 160)).toBeLessThanOrEqual(2);
    }
    await page.screenshot({ path: testInfo.outputPath(`${variant}-compact-mobile.png`), fullPage: true });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([390, 844]);
    if (variant === 'pixui') {
      const left = Number(await status.getAttribute('data-board-left'));
      const width = Number(await status.getAttribute('data-board-width'));
      expect(left).toBeGreaterThanOrEqual(-1);
      expect(left + width).toBeLessThanOrEqual(391);
      expect(Math.abs(left + width / 2 - 195)).toBeLessThanOrEqual(2);
    }
    await page.screenshot({ path: testInfo.outputPath(`${variant}-mobile.png`), fullPage: true });

    if (variant === 'pixui') {
      const boardX = Number(await status.getAttribute('data-first-tile-x'));
      const boardY = Number(await status.getAttribute('data-first-tile-y'));
      await page.mouse.click(boardX, boardY);
      await expect(status).toHaveAttribute('data-board-clicks', '1');
    }

    if (variant === 'dom') {
      await page.getByRole('button', { name: 'Pause' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Resume' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Resume' })).toBeFocused();
      const copy = page.locator('[data-dialog-copy]');
      await expect.poll(() => copy.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
      const bounds = await copy.boundingBox();
      if (!bounds) throw new Error('DOM dialog copy has no visible bounds');
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await page.mouse.wheel(0, 500);
      await expect.poll(() => copy.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    } else {
      await page.mouse.click(330, 35);
    }

    await expect(status).toHaveAttribute('data-modal', 'open');
    await page.screenshot({ path: testInfo.outputPath(`${variant}-modal-mobile.png`), fullPage: true });

    if (variant === 'pixui' || variant === 'native') {
      await page.mouse.move(195, 405);
      await page.mouse.down();
      await page.mouse.move(195, 330, { steps: 8 });
      await page.mouse.up();
    } else if (variant !== 'dom') {
      await page.mouse.move(195, 420);
      await page.mouse.wheel(0, 500);
    }

    await expect.poll(async () => Number(await status.getAttribute('data-scroll') ?? '0')).toBeGreaterThan(0);
    await page.screenshot({ path: testInfo.outputPath(`${variant}-modal-scrolled-mobile.png`), fullPage: true });

    const boardX = Number(await status.getAttribute(variant === 'pixui' ? 'data-first-tile-x' : 'data-board-x'));
    const boardY = Number(await status.getAttribute(variant === 'pixui' ? 'data-first-tile-y' : 'data-board-y'));
    await expect(status).toHaveAttribute('data-board-clicks', variant === 'pixui' ? '1' : '0');
    await page.mouse.click(boardX, boardY);
    await expect(status).toHaveAttribute('data-board-clicks', variant === 'pixui' ? '1' : '0');

    await page.keyboard.press('Escape');
    await expect(status).toHaveAttribute('data-modal', 'closed');
    if (variant === 'dom') await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
    await page.mouse.move(0, 0);
    await page.mouse.move(boardX, boardY);
    await page.mouse.click(boardX, boardY);
    await expect(status).toHaveAttribute('data-board-clicks', variant === 'pixui' ? '2' : '1');
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([768, 1024]);
    if (variant === 'pixui') {
      const left = Number(await status.getAttribute('data-board-left'));
      const width = Number(await status.getAttribute('data-board-width'));
      expect(left).toBeGreaterThanOrEqual(-1);
      expect(left + width).toBeLessThanOrEqual(769);
      expect(Math.abs(left + width / 2 - 384)).toBeLessThanOrEqual(2);
    }
    await page.screenshot({ path: testInfo.outputPath(`${variant}-tablet-portrait.png`), fullPage: true });
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([1280, 800]);
    await page.screenshot({ path: testInfo.outputPath(`${variant}-desktop.png`), fullPage: true });
    if (variant === 'dom') await expect(page.getByRole('dialog')).toBeHidden();
    expect(pageErrors).toEqual([]);
  });
}
