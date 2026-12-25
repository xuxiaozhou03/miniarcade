import { test, expect, type Page } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const viewports = [
  { name: 'compact-phone', width: 320, height: 640 },
  { name: 'common-phone', width: 390, height: 844 },
  { name: 'tall-phone', width: 430, height: 932 },
  { name: 'landscape-phone', width: 844, height: 390 },
]
type Bridge = {
  snapshot: () => { phase: string; moves: number; matched: string[]; chosen: string[] }
  cards: () => Array<{ id: string; pair: string; x: number; y: number; width: number; height: number }>
  replayPoint: () => { x: number; y: number }
  logicalSize: () => { width: number; height: number }
}
const snapshot = async (page: Page) => page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: Bridge }).__WORD_MATCH_TEST__!.snapshot())
const cards = async (page: Page) => page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: Bridge }).__WORD_MATCH_TEST__!.cards())
const logicalSize = async (page: Page) => page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: Bridge }).__WORD_MATCH_TEST__!.logicalSize())
const replayPoint = async (page: Page) => page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: Bridge }).__WORD_MATCH_TEST__!.replayPoint())

async function tap(page: Page, point: { x: number; y: number }) {
  const canvas = page.locator('#game-root canvas')
  const bounds = await canvas.boundingBox()
  const size = await logicalSize(page)
  if (!bounds) throw new Error('Canvas bounds missing')
  await canvas.click({ position: { x: point.x / size.width * bounds.width, y: point.y / size.height * bounds.height } })
  await page.waitForTimeout(260)
}

async function evidence(page: Page, name: string) {
  const dir = 'test-results/word-match-evidence'
  await mkdir(dir, { recursive: true })
  const data = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#game-root canvas')!
    const r = canvas.getBoundingClientRect()
    const b = (window as Window & { __WORD_MATCH_TEST__?: Bridge }).__WORD_MATCH_TEST__!
    return { url: location.href, viewport: { width: innerWidth, height: innerHeight }, dpr: devicePixelRatio,
      canvas: { x: r.x, y: r.y, width: r.width, height: r.height, pixelWidth: canvas.width, pixelHeight: canvas.height },
      logical: b.logicalSize(), state: b.snapshot(), cards: b.cards() }
  })
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true })
  await writeFile(`${dir}/${name}.json`, JSON.stringify(data, null, 2))
}

test('canvas-only game surface', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/miniarcade/games/word-match/')
  const root = page.locator('#game-root')
  await expect(root.locator(':scope > canvas')).toBeVisible()
  await expect(root.locator(':scope > *')).toHaveCount(1)
  await expect(root.locator('button, input, select, textarea, [role="button"]')).toHaveCount(0)
})

test('real pointer completes a round and replay resets state', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/miniarcade/games/word-match/?e2e=1')
  await expect(page.locator('canvas')).toBeVisible()
  await evidence(page, '390x844-start')
  const initial = await cards(page)
  const mismatch = initial.find((c) => c.pair !== initial[0].pair)!
  await tap(page, initial[0])
  await expect.poll(async () => (await snapshot(page)).chosen).toHaveLength(1)
  await tap(page, mismatch)
  await expect.poll(async () => (await snapshot(page)).phase).toBe('resolving')
  await evidence(page, '390x844-mismatch')
  await expect.poll(async () => (await snapshot(page)).phase).toBe('playing')
  await page.waitForTimeout(260)
  expect((await snapshot(page)).matched).toHaveLength(0)

  const pairs = new Map<string, typeof initial>()
  for (const card of initial) pairs.set(card.pair, [...(pairs.get(card.pair) ?? []), card])
  let count = 0
  for (const pair of pairs.values()) {
    await tap(page, pair[0])
    await expect.poll(async () => (await snapshot(page)).chosen).toHaveLength(1)
    await tap(page, pair[1])
    count += 1
    await expect.poll(async () => (await snapshot(page)).matched).toHaveLength(count)
    await expect.poll(async () => (await snapshot(page)).phase).toMatch(/playing|completed/)
    await evidence(page, `390x844-match-${count}`)
  }
  await expect.poll(async () => (await snapshot(page)).phase).toBe('completed')
  await evidence(page, '390x844-complete')
  await tap(page, await replayPoint(page))
  await expect.poll(async () => (await snapshot(page)).phase).toBe('playing')
  expect(await snapshot(page)).toMatchObject({ moves: 0, matched: [], chosen: [] })
  await evidence(page, '390x844-replay')
  expect(errors).toEqual([])
})

for (const vp of viewports) {
  test(`layout fits ${vp.name}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    await page.setViewportSize({ width: vp.width, height: vp.height })
    await page.goto('/miniarcade/games/word-match/?e2e=1')
    const canvas = page.locator('#game-root canvas')
    await expect(canvas).toBeVisible()
    await expect.poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(0)
    const bounds = await canvas.boundingBox()
    expect(bounds).not.toBeNull()
    expect(bounds!.x).toBeGreaterThanOrEqual(-1)
    expect(bounds!.y).toBeGreaterThanOrEqual(-1)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(vp.width + 1)
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(vp.height + 1)
    const diagnostics = await page.evaluate(() => {
      const b = (window as Window & { __WORD_MATCH_TEST__?: Bridge }).__WORD_MATCH_TEST__!
      return { logical: b.logicalSize(), cards: b.cards() }
    })
    const logical = diagnostics.logical
    const cardRects = diagnostics.cards
    expect(cardRects).toHaveLength(10)
    for (const card of cardRects) {
      expect(card.x - card.width / 2).toBeGreaterThanOrEqual(0)
      expect(card.y - card.height / 2).toBeGreaterThanOrEqual(0)
      expect(card.x + card.width / 2).toBeLessThanOrEqual(logical.width)
      expect(card.y + card.height / 2).toBeLessThanOrEqual(logical.height)
    }
    for (let i = 0; i < cardRects.length; i++) for (let j = i + 1; j < cardRects.length; j++) {
      const a = cardRects[i], b = cardRects[j]
      const overlapX = Math.abs(a.x - b.x) < (a.width + b.width) / 2
      const overlapY = Math.abs(a.y - b.y) < (a.height + b.height) / 2
      expect(overlapX && overlapY).toBe(false)
    }
    await evidence(page, `${vp.width}x${vp.height}-viewport`)
    expect(errors).toEqual([])
  })
}
