import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import TileStack from './index'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('数字叠叠乐集成测试', () => {
  it('移动方块时合并相同数字并增加分数', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(<TileStack />)
    fireEvent.click(screen.getByRole('button', { name: '←' }))
    expect(screen.getByText('当前得分').parentElement?.textContent).toContain('4')
    expect(screen.getAllByText('4').length).toBeGreaterThan(0)
  })

  it('重新开始会重置棋盘分数', () => {
    render(<TileStack />)
    fireEvent.click(screen.getByRole('button', { name: '重新开始' }))
    expect(screen.getByText('当前得分').parentElement?.textContent).toContain('0')
    expect(screen.getByText('目标数字').parentElement?.textContent).toContain('2048')
  })
})
