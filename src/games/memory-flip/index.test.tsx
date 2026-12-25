import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import MemoryFlip from './index'

afterEach(() => { cleanup(); vi.useRealTimers() })

describe('记忆翻翻乐集成测试', () => {
  it('翻开两张卡片后增加翻牌次数', () => {
    vi.useFakeTimers()
    render(<MemoryFlip />)
    const cards = screen.getAllByRole('button').filter((button) => button.textContent === '✳')
    fireEvent.click(cards[0])
    fireEvent.click(cards[1])
    expect(screen.getByText('翻牌次数').parentElement?.textContent).toContain('1')
    vi.runOnlyPendingTimers()
  })

  it('重新开始会重置已找到数量和翻牌次数', () => {
    render(<MemoryFlip />)
    fireEvent.click(screen.getByRole('button', { name: '重新开始' }))
    expect(screen.getByText('0/6')).toBeTruthy()
    expect(screen.getByText('翻牌次数').parentElement?.textContent).toContain('0')
  })
})
