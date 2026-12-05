import { describe, expect, it } from 'vitest'
import { confirm, resolveConfirm, useConfirmState } from '../useConfirm'

describe('useConfirm', () => {
  it('resolves true when confirmed and closes dialog', async () => {
    const { state } = useConfirmState()
    const promise = confirm({
      title: '删除确认',
      message: '确认删除这条记录吗？',
      confirmColor: 'error',
    })

    expect(state.open).toBe(true)
    expect(state.title).toBe('删除确认')
    expect(state.confirmColor).toBe('error')

    resolveConfirm(true)
    expect(await promise).toBe(true)
    expect(state.open).toBe(false)
  })

  it('resolves false when cancelled', async () => {
    const promise = confirm('确定取消？')
    resolveConfirm(false)
    expect(await promise).toBe(false)
  })
})
