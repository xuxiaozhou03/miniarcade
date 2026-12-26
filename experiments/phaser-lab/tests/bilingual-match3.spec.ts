import { expect, test } from '@playwright/test';

test('bilingual match-3 prototype renders its 8x8 board and state explorer', async ({ page }, testInfo) => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
  ];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto('/prototypes/bilingual-match3/index.html');
    await expect(page.locator('.brand')).toContainText('词语消消乐');
    await expect(page.locator('#board .tile')).toHaveCount(64);
    await expect(page.locator('[data-state]')).toHaveCount(10);

    const geometry = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      board: document.querySelector('.board-wrap')!.getBoundingClientRect().toJSON(),
      tile: document.querySelector('.tile')!.getBoundingClientRect().toJSON(),
    }));
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
    expect(geometry.board.width).toBeLessThanOrEqual(viewport.width);
    expect(geometry.tile.width).toBeGreaterThan(20);
    const textFits = await page.locator('#board .tile.long').evaluateAll((tiles) => {
      const context = document.createElement('canvas').getContext('2d');
      if (!context) return false;
      return tiles.every((tile) => {
        const style = getComputedStyle(tile);
        context.font = style.font;
        const label = tile.textContent ?? '';
        const letterSpacing = Number.parseFloat(style.letterSpacing) || 0;
        const renderedWidth = context.measureText(label).width + letterSpacing * Math.max(0, label.length - 1);
        return renderedWidth <= tile.clientWidth - 4;
      });
    });
    expect(textFits).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`bilingual-match3-${viewport.width}x${viewport.height}-initial.png`), fullPage: true });

    await page.locator('[data-state="match"]').evaluate((element: HTMLButtonElement) => element.click());
    await expect(page.locator('#feedback')).toContainText('苹果');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('[data-state="paused"]').evaluate((element: HTMLButtonElement) => element.click());
    await expect(page.locator('#overlay')).toHaveClass(/show/);
    await page.screenshot({ path: testInfo.outputPath(`bilingual-match3-${viewport.width}x${viewport.height}-paused.png`), fullPage: false });
    await page.locator('#resume').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/show/);
  }
  expect(errors).toEqual([]);
});
