export type Rect = { x: number; y: number; width: number; height: number }
export type Layout = {
  width: number; height: number; landscape: boolean; columns: number; card: Rect[];
  titleY: number; subtitleY: number; progressY: number; gridY: number; footerY: number;
  cardWidth: number; cardHeight: number; gapX: number; gapY: number;
}

export function calculateLayout(width: number, height: number): Layout {
  const w = Math.max(320, width)
  const h = Math.max(320, height)
  const landscape = w > h
  const columns = landscape ? 5 : 2
  const rows = Math.ceil(10 / columns)
  const margin = landscape ? 34 : 18
  const gapX = landscape ? 12 : 10
  const availableWidth = w - margin * 2
  const cardWidth = Math.floor((availableWidth - gapX * (columns - 1)) / columns)
  const gapY = landscape ? 12 : Math.max(8, Math.min(14, h * 0.014))
  const top = landscape ? Math.max(104, h * 0.27) : Math.max(178, h * 0.235)
  const bottom = landscape ? 30 : 42
  const cardHeight = Math.max(76, Math.min(landscape ? 136 : 112, (h - top - bottom - gapY * (rows - 1)) / rows))
  const gridHeight = cardHeight * rows + gapY * (rows - 1)
  const gridY = Math.max(landscape ? 104 : 168, Math.round((h - gridHeight) / 2 + (landscape ? 20 : 30)))
  const cards = Array.from({ length: 10 }, (_, i) => ({
    x: Math.round((w - (cardWidth * columns + gapX * (columns - 1))) / 2 + (i % columns) * (cardWidth + gapX)),
    y: Math.round(gridY + Math.floor(i / columns) * (cardHeight + gapY)),
    width: cardWidth, height: cardHeight,
  }))
  return {
    width: w, height: h, landscape, columns, card: cards,
    titleY: landscape ? 24 : 24, subtitleY: landscape ? 60 : 66,
    progressY: landscape ? 88 : 112, gridY, footerY: h - (landscape ? 18 : 20),
    cardWidth, cardHeight, gapX, gapY,
  }
}
