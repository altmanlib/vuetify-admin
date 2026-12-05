import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAppStore } from '@/stores/app'
import { useCopy } from '../useCopy'

describe('useCopy', () => {
  const originalNavigator = globalThis.navigator

  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      configurable: true,
    })
  })

  it('copies text via clipboard API and shows notification', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis, 'navigator', {
      value: { clipboard: { writeText } },
      configurable: true,
    })

    const appStore = useAppStore()
    const { copy, copied } = useCopy()

    const ok = await copy('admin@example.com', '邮箱')
    expect(ok).toBe(true)
    expect(copied.value).toBe(true)
    expect(writeText).toHaveBeenCalledWith('admin@example.com')
    expect(appStore.snackbar.message).toBe('已复制邮箱')
  })
})
