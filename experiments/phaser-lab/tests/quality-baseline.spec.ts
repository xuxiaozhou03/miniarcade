import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

type ViewportMetric = {
  viewport: { width: number; height: number };
  canvas: { x: number; y: number; width: number; height: number };
  document: { clientWidth: number; clientHeight: number; scrollWidth: number; scrollHeight: number };
  navigation: { responseStart: number; domContentLoaded: number; load: number };
  frameTiming: { samples: number; averageFps: number; p95FrameMs: number };
  memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
};

test('P5 representative viewport geometry and runtime metrics baseline', async ({ page }, testInfo) => {
  const viewports = [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }];
  const metrics: ViewportMetric[] = [];
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto('/?ui=presentation');
    const status = page.locator('#lab-status');
    await expect(status).toHaveText('Phaser 4.3.0 ready');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    await expect.poll(() => canvas.evaluate(el => [el.width, el.height])).toEqual([viewport.width, viewport.height]);
    const hintLeft = Number(await status.getAttribute('data-hint-left'));
    const hintRight = Number(await status.getAttribute('data-hint-right'));
    expect(hintLeft).toBeGreaterThanOrEqual(-1);
    expect(hintRight).toBeLessThanOrEqual(viewport.width + 1);
    const comboX = Number(await status.getAttribute('data-combo-x'));
    const comboY = Number(await status.getAttribute('data-combo-y'));
    await page.mouse.click(comboX, comboY);
    await expect(status).toHaveAttribute('data-animation', 'animating');
    await page.waitForTimeout(80);
    const metric = await page.evaluate(async (): Promise<ViewportMetric> => {
      const canvasElement = document.querySelector('canvas');
      if (!canvasElement) throw new Error('Phaser canvas was not found');
      const rect = canvasElement.getBoundingClientRect();
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const frameIntervals: number[] = [];
      await new Promise<void>(resolve => {
        let previous = 0;
        let rafId = 0;
        const timeoutId = window.setTimeout(() => {
          cancelAnimationFrame(rafId);
          resolve();
        }, 4000);
        const sample = (now: number) => {
          if (previous > 0) frameIntervals.push(now - previous);
          previous = now;
          if (frameIntervals.length >= 120) {
            window.clearTimeout(timeoutId);
            resolve();
          } else {
            rafId = requestAnimationFrame(sample);
          }
        };
        rafId = requestAnimationFrame(sample);
      });
      const sorted = [...frameIntervals].sort((a, b) => a - b);
      const percentileIndex = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
      const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number } }).memory;
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        canvas: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        document: { clientWidth: document.documentElement.clientWidth, clientHeight: document.documentElement.clientHeight, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight },
        navigation: { responseStart: nav.responseStart, domContentLoaded: nav.domContentLoadedEventEnd, load: nav.loadEventEnd },
        frameTiming: { samples: frameIntervals.length, averageFps: frameIntervals.length / (frameIntervals.reduce((sum, value) => sum + value, 0) / 1000), p95FrameMs: sorted[percentileIndex] ?? 0 },
        ...(memory ? { memory: { usedJSHeapSize: memory.usedJSHeapSize, totalJSHeapSize: memory.totalJSHeapSize } } : {}),
      };
    });
    expect(metric.canvas.x).toBeGreaterThanOrEqual(0);
    expect(metric.canvas.y).toBeGreaterThanOrEqual(0);
    expect(metric.canvas.x + metric.canvas.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(metric.canvas.y + metric.canvas.height).toBeLessThanOrEqual(viewport.height + 1);
    expect(metric.document.scrollWidth).toBeLessThanOrEqual(metric.document.clientWidth + 1);
    expect(metric.document.scrollHeight).toBeLessThanOrEqual(metric.document.clientHeight + 1);
    // Frame timing is observational: browsers under CI may throttle RAF.
    // Geometry remains a hard assertion even if fewer timing samples arrive.
    expect(metric.frameTiming.samples).toBeGreaterThan(0);
    metrics.push(metric);
    await page.screenshot({ path: testInfo.outputPath(`p5-${viewport.width}x${viewport.height}.png`), fullPage: true });
  }
  expect(pageErrors).toEqual([]);
  const browser = testInfo.project.name;
  const report = { note: 'Cross-browser CI baseline. Timing and heap values are observational, not pass/fail performance budgets. RAF sampling is capped at 4 seconds per viewport and may return fewer than 120 samples when the browser throttles frames.', browser, metrics };
  const metricsPath = testInfo.outputPath('p5-runtime-metrics.json');
  writeFileSync(metricsPath, JSON.stringify(report, null, 2));
  await testInfo.attach('p5-runtime-metrics.json', { path: metricsPath, contentType: 'application/json' });
});