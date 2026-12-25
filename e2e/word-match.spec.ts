import { test, expect, type Page } from '@playwright/test'

const viewports = [
  { name: 'compact-phone', width: 320, height: 640 },
  { name: 'common-phone', width: 390, height: 844 },
  { name: 'tall-phone', width: 430, height: 932 },
  { name: 'landscape-phone', width: 844, height: 390 },
]

type TestBridge = {
  snapshot: () => { phase: string; moves: number; matched: string[]; chosen: string[] }
  cards: () => Array<{ id: string; pair: string; x: number; y: number }>
  replayPoint: () => { x: number; y: number }
}

async function getSnapshot(page: Page) {
  return page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: TestBridge }).__WORD_MATCH_TEST__!.snapshot())
}

async function getCards(page: Page) {
  return page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: TestBridge }).__WORD_MATCH_TEST__!.cards())
}

async function getReplayPoint(page: Page) {
  return page.evaluate(() => (window as Window & { __WORD_MATCH_TEST__?: TestBridge }).__WORD_MATCH_TEST__!.replayPoint())
}

async function tapLogicalPoint(page: Page, point: { x: number; y: number }, settleMs = 90) {
  const canvas = page.locator('#game-root canvas')
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Game canvas has no visible bounds')
  await canvas.click({
    position: {
      x: (point.x / 480) * bounds.width,
      y: (point.y / 420) * bounds.height,
    },
  })
  if (settleMs > 0) await page.waitForTimeout(settleMs)
}


test('game interface is rendered entirely inside one canvas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/miniarcade/games/word-match/')
  const root = page.locator('#game-root')
  const canvas = root.locator(':scope > canvas')
  await expect(canvas).toBeVisible()
  await expect(root.locator(':scope > *')).toHaveCount(1)
  await expect(root.locator('button, input, select, textarea, [role="button"]')).toHaveCount(0)
  expect(await canvas.evaluate((node) => node.tagName)).toBe('CANVAS')
})

test('rapid taps are serialized and input stays locked while a mismatch resolves', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/miniarcade/games/word-match/?e2e=1')
  await expect(page.locator('#game-root canvas')).toBeVisible()

  const cards = await getCards(page)
  const first = cards[0]
  const second = cards.find((card) => card.pair !== first.pair)!
  const third = cards.find((card) => card.id !== first.id && card.id !== second.id)!

  // Two different cards tapped inside the press animation must not both flip.
  await tapLogicalPoint(page, first, 0)
  await tapLogicalPoint(page, second, 0)
  await expect.poll(async () => (await getSnapshot(page)).chosen).toHaveLength(1)
  await expect.poll(async () => (await getSnapshot(page)).phase).toBe('playing')

  // After the first press animation has settled, a mismatch can be selected.
  await page.waitForTimeout(90)
  await tapLogicalPoint(page, second)
  await expect.poll(async () => (await getSnapshot(page)).phase).toBe('resolving')
  const resolvingState = await getSnapshot(page)

  // A third tap during the resolve window must be ignored.
  await tapLogicalPoint(page, third, 0)
  expect(await getSnapshot(page)).toEqual(resolvingState)

  await expect.poll(async () => (await getSnapshot(page)).phase).toBe('playing')
  expect(await getSnapshot(page)).toMatchObject({ moves: 1, matched: [], chosen: [] })
})

test('player can make a wrong match, complete the round, and replay', async ({ page }) => {
  const runtimeErrors: string[] = []
  page.on('pageerror', (error) => runtimeErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text())
  })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/miniarcade/games/word-match/?e2e=1')
  await expect(page.locator('#game-root canvas')).toBeVisible()

  const initialCards = await getCards(page)
  const wrongCard = initialCards.find((card) => card.pair !== initialCards[0].pair)
  if (!wrongCard) throw new Error('Could not find a mismatched card')
  await tapLogicalPoint(page, initialCards[0])
  await expect.poll(async () => (await getSnapshot(page)).chosen).toHaveLength(1)
  await tapLogicalPoint(page, wrongCard)
  await expect.poll(async () => (await getSnapshot(page)).moves).toBe(1)
  await expect.poll(async () => (await getSnapshot(page)).phase).toBe('playing')
  expect((await getSnapshot(page)).matched).toHaveLength(0)

  const pairs = new Map<string, typeof initialCards>()
  for (const card of initialCards) {
    pairs.set(card.pair, [...(pairs.get(card.pair) ?? []), card])
  }

  for (const pairCards of pairs.values()) {
    await tapLogicalPoint(page, pairCards[0])
    await expect.poll(async () => (await getSnapshot(page)).chosen).toHaveLength(1)
    await tapLogicalPoint(page, pairCards[1])
    await expect.poll(async () => (await getSnapshot(page)).matched.length).toBeGreaterThanOrEqual(
      [...pairs.entries()].filter(([pair]) => pairCards[0].pair === pair).length,
    )
    await expect.poll(async () => (await getSnapshot(page)).phase).toMatch(/playing|completed/)
  }

  await expect.poll(async () => (await getSnapshot(page)).phase).toBe('completed')
  expect((await getSnapshot(page)).matched).toHaveLength(5)
  await page.screenshot({ path: 'test-results/word-match-complete.png' })

  await tapLogicalPoint(page, await getReplayPoint(page))
  await expect.poll(async () => (await getSnapshot(page)).phase).toBe('playing')
  expect(await getSnapshot(page)).toMatchObject({
    moves: 0,
    matched: [],
    chosen: [],
  })
  expect(runtimeErrors, runtimeErrors.join('\n')).toEqual([])
})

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

    await page.screenshot({ path: `test-results/${viewport.name}.png`, fullPage: true })
    expect(runtimeErrors, runtimeErrors.join('\n')).toEqual([])
  })
}
