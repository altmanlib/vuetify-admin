import { ref } from 'vue'
import { useAppStore } from '@/stores/app'

export interface UseAsyncActionOptions<R> {
  successMessage?: string | ((result: R) => string)
  errorMessage?: string | ((err: unknown) => string)
  rethrow?: boolean
}

export function useAsyncAction<TArgs extends unknown[], R>(
  action: (...args: TArgs) => Promise<R>,
  options: UseAsyncActionOptions<R> = {},
) {
  const appStore = useAppStore()
  const loading = ref(false)
  const error = ref<unknown>(null)

  async function run(...args: TArgs): Promise<R | undefined> {
    if (loading.value) return undefined
    loading.value = true
    error.value = null
    try {
      const result = await action(...args)
      if (options.successMessage) {
        const msg =
          typeof options.successMessage === 'function'
            ? options.successMessage(result)
            : options.successMessage
        if (msg) appStore.notify(msg, 'success')
      }
      return result
    } catch (err) {
      error.value = err
      if (options.errorMessage) {
        const msg =
          typeof options.errorMessage === 'function'
            ? options.errorMessage(err)
            : options.errorMessage
        if (msg) appStore.notify(msg, 'error')
      }
      if (options.rethrow) throw err
      return undefined
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    run,
  }
}
