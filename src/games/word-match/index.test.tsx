import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import WordMatch from './index'

afterEach(() => { cleanup(); vi.useRealTimers() })

describe('中英消消乐集成测试', () => {
  it('展示卡片，完成一组正确配对并更新进度', () => {
    vi.useFakeTimers()
    render(<WordMatch />)
    const apple = screen.getByRole('button', { name: 'apple' })
    const cards = screen.getAllByRole('button')
    const applePair = cards.find((button) => button.textContent?.includes('苹果'))
    expect(applePair).toBeTruthy()
    fireEvent.click(apple)
    fireEvent.click(applePair!)
    expect(screen.getByText('1/5')).toBeTruthy()
    expect(screen.getByText('1', { selector: 'b' })).toBeTruthy()
    vi.runOnlyPendingTimers()
  })

  it('重新开始会清空配对进度和尝试次数', () => {
    render(<WordMatch />)
    fireEvent.click(screen.getByRole('button', { name: '重新开始' }))
    expect(screen.getByText('0/5')).toBeTruthy()
    expect(screen.getByText('0', { selector: 'b' })).toBeTruthy()
  })
})
