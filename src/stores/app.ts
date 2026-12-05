import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface SnackbarState {
  show: boolean
  message: string
  color: 'success' | 'error' | 'info' | 'warning'
}

export const useAppStore = defineStore('app', () => {
  const drawer = ref(true)
  const rail = ref(false)
  const routeLoading = ref(false)
  const commandPaletteOpen = ref(false)
  const snackbar = ref<SnackbarState>({
    show: false,
    message: '',
    color: 'info',
  })

  function notify(message: string, color: SnackbarState['color'] = 'success') {
    snackbar.value = {
      show: true,
      message,
      color,
    }
  }

  function toggleRail() {
    rail.value = !rail.value
  }

  function setRouteLoading(value: boolean) {
    routeLoading.value = value
  }

  function openCommandPalette() {
    commandPaletteOpen.value = true
  }

  return {
    drawer,
    rail,
    routeLoading,
    commandPaletteOpen,
    snackbar,
    notify,
    toggleRail,
    setRouteLoading,
    openCommandPalette,
  }
})
