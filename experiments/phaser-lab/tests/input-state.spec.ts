import { test, expect, type Page } from '@playwright/test';

async function openInputLab(page: Page): Promise<ReturnType<Page['locator']>> {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?ui=input');
  const status = page.locator('#lab-status');
  await expect(status).toHaveText('Phaser 4.3.0 ready');
  await expect.poll(() => status.getAttribute('data-flow')).toBe('ready');
  return status;
}

async function cellPoint(status: ReturnType<Page['locator']>, row: number, col: number) {
  const left = Number(await status.getAttribute('data-board-left'));
  const top = Number(await status.getAttribute('data-board-top'));
  const size = Number(await status.getAttribute('data-cell-size'));
  const gap = Number(await status.getAttribute('data-cell-gap'));
  return {
    x: left + col * (size + gap) + size / 2,
    y: top + row * (size + gap) + size / 2,
  };
}

test('tap, drag, invalid move and pointer cancellation have deterministic outcomes', async ({ page }, testInfo) => {
  const status = await openInputLab(page);
  await page.screenshot({ path: testInfo.outputPath('input-board-mobile.png'), fullPage: true });

  const selected = await cellPoint(status, 2, 2);
  const adjacent = await cellPoint(status, 2, 3);
  await page.mouse.click(selected.x, selected.y);
  await expect(status).toHaveAttribute('data-selected', '2,2');
  await page.mouse.click(adjacent.x, adjacent.y);
  await expect(status).toHaveAttribute('data-swaps', '1');
  await expect(status).toHaveAttribute('data-flow', 'ready');

  const dragStart = await cellPoint(status, 1, 1);
  const dragEnd = await cellPoint(status, 1, 2);
  await page.mouse.move(dragStart.x, dragStart.y);
  await page.mouse.down();
  await page.mouse.move(dragEnd.x, dragEnd.y, { steps: 5 });
  await page.mouse.up();
  await expect(status).toHaveAttribute('data-swaps', '2');
  await expect(status).toHaveAttribute('data-flow', 'ready');

  await page.mouse.move(dragStart.x, dragStart.y);
  await page.mouse.down();
  await page.mouse.move(10, 10, { steps: 5 });
  await page.mouse.up();
  await expect(status).toHaveAttribute('data-cancels', '1');
  await expect(status).toHaveAttribute('data-gesture', 'idle');
  await expect(status).toHaveAttribute('data-swaps', '2');

  const farA = await cellPoint(status, 0, 0);
  const farB = await cellPoint(status, 4, 4);
  await page.mouse.click(farA.x, farA.y);
  await page.mouse.click(farB.x, farB.y);
  await expect(status).toHaveAttribute('data-invalid', '1');
  await expect(status).toHaveAttribute('data-selected', '4,4');

  const outsideStart = await cellPoint(status, 3, 0);
  await page.mouse.move(outsideStart.x, outsideStart.y);
  await page.mouse.down();
  await page.mouse.move(500, 900, { steps: 5 });
  await page.mouse.up();
  await expect(status).toHaveAttribute('data-cancels', '2');
  await page.screenshot({ path: testInfo.outputPath('input-cancelled-mobile.png'), fullPage: true });

  await page.setViewportSize({ width: 320, height: 568 });
  await expect.poll(async () => Number(await status.getAttribute('data-cell-size'))).toBeGreaterThan(0);
  await page.screenshot({ path: testInfo.outputPath('input-compact-mobile.png'), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: testInfo.outputPath('input-desktop.png'), fullPage: true });
});

test('rapid input is rejected during swap and stale async callbacks cannot leave pause', async ({ page }, testInfo) => {
  const status = await openInputLab(page);
  const a = await cellPoint(status, 3, 1);
  const b = await cellPoint(status, 3, 2);
  const c = await cellPoint(status, 3, 3);

  await page.mouse.click(a.x, a.y);
  await page.mouse.click(b.x, b.y);
  await expect(status).toHaveAttribute('data-flow', 'swapping');
  await page.mouse.click(c.x, c.y);
  await expect(status).toHaveAttribute('data-ignored', '1');
  await expect(status).toHaveAttribute('data-swaps', '1');
  await expect(status).toHaveAttribute('data-flow', 'ready', { timeout: 1500 });

  const pauseX = 330;
  const pauseY = 38;
  const nextA = await cellPoint(status, 0, 0);
  const nextB = await cellPoint(status, 0, 1);
  await page.mouse.click(nextA.x, nextA.y);
  await page.mouse.click(nextB.x, nextB.y);
  await expect(status).toHaveAttribute('data-flow', 'swapping');
  await page.mouse.click(pauseX, pauseY);
  await expect(status).toHaveAttribute('data-flow', 'paused');
  await page.screenshot({ path: testInfo.outputPath('input-paused-during-swap.png'), fullPage: true });
  await page.waitForTimeout(320);
  await expect(status).toHaveAttribute('data-flow', 'paused');
  await expect(status).toHaveAttribute('data-stale', '1');

  await page.mouse.click(a.x, a.y);
  await expect(status).toHaveAttribute('data-swaps', '2');
  await expect(status).toHaveAttribute('data-flow', 'paused');
  const resumeX = Number(await status.getAttribute('data-resume-x'));
  const resumeY = Number(await status.getAttribute('data-resume-y'));
  await page.mouse.click(resumeX, resumeY);
  await expect(status).toHaveAttribute('data-flow', 'ready');
});

test('keyboard arrows and Enter complete the same adjacent-swap task', async ({ page }, testInfo) => {
  const status = await openInputLab(page);
  const selected = await cellPoint(status, 2, 2);
  await page.mouse.click(selected.x, selected.y);
  await expect(status).toHaveAttribute('data-selected', '2,2');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(status).toHaveAttribute('data-swaps', '1');
  await expect(status).toHaveAttribute('data-flow', 'ready');
  await page.screenshot({ path: testInfo.outputPath('input-keyboard-swap.png'), fullPage: true });
});

test('touch taps use the same selection and swap rules', async ({ browser }, testInfo) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const page = await context.newPage();
  try {
    const status = await openInputLab(page);
    const selected = await cellPoint(status, 2, 2);
    const adjacent = await cellPoint(status, 2, 3);
    await page.touchscreen.tap(selected.x, selected.y);
    await expect(status).toHaveAttribute('data-selected', '2,2');
    await page.touchscreen.tap(adjacent.x, adjacent.y);
    await expect(status).toHaveAttribute('data-swaps', '1');
    await expect(status).toHaveAttribute('data-flow', 'ready');

    const dragStart = await cellPoint(status, 1, 1);
    const dragEnd = await cellPoint(status, 1, 2);
    await page.locator('canvas').evaluate((canvas, points) => {
      const base = {
        pointerId: 1, pointerType: 'touch', isPrimary: true,
        button: 0, buttons: 1, bubbles: true, cancelable: true,
      };
      canvas.dispatchEvent(new PointerEvent('pointerdown', {
        ...base, clientX: points.start.x, clientY: points.start.y,
      }));
      canvas.dispatchEvent(new PointerEvent('pointermove', {
        ...base, clientX: points.end.x, clientY: points.end.y,
      }));
      canvas.dispatchEvent(new PointerEvent('pointerup', {
        ...base, buttons: 0, clientX: points.end.x, clientY: points.end.y,
      }));
    }, { start: dragStart, end: dragEnd });
    await expect(status).toHaveAttribute('data-swaps', '2');
    await expect(status).toHaveAttribute('data-flow', 'ready');
    await page.screenshot({ path: testInfo.outputPath('input-touch-swap-and-drag.png'), fullPage: true });
  } finally {
    await context.close();
  }
});
