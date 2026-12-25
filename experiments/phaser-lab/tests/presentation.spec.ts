import { test, expect, type Page } from '@playwright/test';

async function openPresentation(page: Page, query = '') {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/?ui=presentation${query}`);
  const status = page.locator('#lab-status');
  await expect(status).toHaveText('Phaser 4.3.0 ready');
  await expect(status).toHaveAttribute('data-animation', 'idle');
  return status;
}

async function buttonPoint(status: ReturnType<Page['locator']>, name: string) {
  return {
    x: Number(await status.getAttribute(`data-${name}-x`)),
    y: Number(await status.getAttribute(`data-${name}-y`)),
  };
}

test('combo animation locks input, supports skip and honors reduced motion', async ({ page }, testInfo) => {
  const status = await openPresentation(page, '&renderer=webgl');
  await expect(status).toHaveAttribute('data-renderer', 'webgl');
  const combo = await buttonPoint(status, 'combo');
  const skip = await buttonPoint(status, 'skip');
  const reduce = await buttonPoint(status, 'reduce');

  await page.mouse.click(combo.x, combo.y);
  await expect(status).toHaveAttribute('data-animation', 'animating');
  await expect(status).toHaveAttribute('data-particle-bursts', '1');
  await expect(status).toHaveAttribute('data-camera-effects', '1');
  await page.waitForTimeout(80);
  await page.screenshot({ path: testInfo.outputPath('presentation-combo-active.png'), fullPage: true });

  await page.mouse.click(combo.x, combo.y);
  await expect(status).toHaveAttribute('data-ignored', '1');
  await page.mouse.click(skip.x, skip.y);
  await expect(status).toHaveAttribute('data-animation', 'idle');
  await expect(status).toHaveAttribute('data-combos', '1');
  await expect(status).toHaveAttribute('data-skips', '1');

  await page.mouse.click(reduce.x, reduce.y);
  await expect(status).toHaveAttribute('data-reduced-motion', 'true');
  await page.mouse.click(combo.x, combo.y);
  await expect(status).toHaveAttribute('data-animation', 'idle');
  await expect(status).toHaveAttribute('data-combos', '2');
  await expect(status).toHaveAttribute('data-particle-bursts', '1');
  await expect(status).toHaveAttribute('data-camera-effects', '1');
  await page.screenshot({ path: testInfo.outputPath('presentation-reduced-motion.png'), fullPage: true });
});

test('Web Audio unlock, concurrent sounds, mute, pause and resume work', async ({ page }) => {
  const status = await openPresentation(page);
  const play = await buttonPoint(status, 'play');
  const concurrent = await buttonPoint(status, 'concurrent');
  const mute = await buttonPoint(status, 'mute');
  const pause = await buttonPoint(status, 'pause');
  const resume = await buttonPoint(status, 'resume');
  const stop = await buttonPoint(status, 'stop');

  // Chromium may start Web Audio already unlocked in headless CI depending
  // on autoplay policy. Accept either valid initial state, then verify the
  // Play interaction leaves the manager unlocked.
  const initiallyLocked = await status.getAttribute('data-audio-locked') === 'true';
  await page.mouse.click(play.x, play.y);
  await expect(status).toHaveAttribute('data-audio-locked', 'false');
  await expect(status).toHaveAttribute('data-audio-unlocks', initiallyLocked ? '1' : '0');
  await expect(status).toHaveAttribute('data-play-accepted', 'true');

  await page.mouse.click(concurrent.x, concurrent.y);
  await expect(status).toHaveAttribute('data-playing', '3');
  await page.mouse.click(pause.x, pause.y);
  await expect(status).toHaveAttribute('data-paused', '3');
  await page.mouse.click(resume.x, resume.y);
  await expect(status).toHaveAttribute('data-playing', '3');

  await page.mouse.click(mute.x, mute.y);
  await expect(status).toHaveAttribute('data-mute', 'true');
  await page.mouse.click(mute.x, mute.y);
  await expect(status).toHaveAttribute('data-mute', 'false');
  await page.mouse.click(stop.x, stop.y);
  await expect(status).toHaveAttribute('data-playing', '0');
});

test('HTML5 Audio fallback unlocks on touch and supports concurrent instances', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const page = await context.newPage();
  try {
    const status = await openPresentation(page, '&audio=html5');
    const play = await buttonPoint(status, 'play');
    const concurrent = await buttonPoint(status, 'concurrent');
    const pause = await buttonPoint(status, 'pause');
    const resume = await buttonPoint(status, 'resume');
    const stop = await buttonPoint(status, 'stop');
    const mute = await buttonPoint(status, 'mute');

    await expect(status).toHaveAttribute('data-audio-mode', /HTML5/);
    await expect(status).toHaveAttribute('data-audio-locked', 'true');
    await page.touchscreen.tap(play.x, play.y);
    await expect(status).toHaveAttribute('data-audio-locked', 'false');
    await expect(status).toHaveAttribute('data-audio-unlocks', '1');
    await page.touchscreen.tap(concurrent.x, concurrent.y);
    await expect(status).toHaveAttribute('data-playing', '3');
    await page.touchscreen.tap(pause.x, pause.y);
    await expect(status).toHaveAttribute('data-paused', '3');
    await page.touchscreen.tap(resume.x, resume.y);
    await expect(status).toHaveAttribute('data-playing', '3');
    await page.touchscreen.tap(mute.x, mute.y);
    await expect(status).toHaveAttribute('data-mute', 'true');
    await page.touchscreen.tap(mute.x, mute.y);
    await expect(status).toHaveAttribute('data-mute', 'false');
    await page.touchscreen.tap(stop.x, stop.y);
    await expect(status).toHaveAttribute('data-playing', '0');
  } finally {
    await context.close();
  }
});

test('Canvas renderer keeps particle and camera effects available', async ({ page }, testInfo) => {
  const status = await openPresentation(page, '&renderer=canvas');
  await expect(status).toHaveAttribute('data-renderer', 'canvas');
  const combo = await buttonPoint(status, 'combo');
  await page.mouse.click(combo.x, combo.y);
  await expect(status).toHaveAttribute('data-animation', 'animating');
  await expect(status).toHaveAttribute('data-particle-bursts', '1');
  await expect(status).toHaveAttribute('data-camera-effects', '1');
  await page.screenshot({ path: testInfo.outputPath('presentation-canvas-active.png'), fullPage: true });
});
