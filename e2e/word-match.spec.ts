import { test, expect } from '@playwright/test'

const viewports = [
  { name: 'compact-phone', width: 320, height: 640 },
  { name: 'common-phone', width: 390, height: 844 },
  { name: 'tall-phone', width: 430, height: 932 },
  { name: 'landscape-phone', width: 844, height: 390 },
]

for (const viewport of viewports) {
  test(`word match renders without clipping at ${viewport.name}`, async ({ page }) => {
    const runtimeErrors: string[] = []
    page.on('pageerror', (error) => runtimeErrors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') runtimeErrors.push(message.text())
    })

    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/miniarcade/games/word-match/')
    const canvas = page.locator('#game-root canvas')
    await expect(canvas).toBeVisible()
    await expect.poll(async () => canvas.evaluate((node: HTMLCanvasElement) => node.width)).toBeGreaterThan(0)

    const bounds = await canvas.boundingBox()
    expect(bounds).not.toBeNull()
    expect(bounds!.x).toBeGreaterThanOrEqual(-1)
    expect(bounds!.y).toBeGreaterThanOrEqual(-1)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width + 1)
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height + 1)

    await page.screenshot({
      path: `test-results/${viewport.name}.png`,
      fullPage: true,
    })
    expect(runtimeErrors, runtimeErrors.join('\n')).toEqual([])
  })
}
