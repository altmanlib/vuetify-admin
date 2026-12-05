import { computed } from 'vue'
import { useTheme } from 'vuetify'

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function resolveBodyFont(): string {
  if (typeof window === 'undefined') return 'sans-serif'
  const val = getComputedStyle(document.documentElement)
    .getPropertyValue('--v-font-body')
    .trim()
  return val || 'sans-serif'
}

export function useChartTokens() {
  const theme = useTheme()
  const isDark = computed(() => theme.global.current.value.dark)
  const bodyFont = resolveBodyFont()

  const tokens = computed(() => {
    const c = theme.global.current.value.colors
    const primary = String(c.primary)
    const accent = String(c.accent)
    const success = String(c.success)
    const warning = String(c.warning)
    const info = String(c.info)
    const error = String(c.error)
    const surface = String(c.surface)

    return {
      primary,
      accent,
      success,
      warning,
      info,
      error,
      surface,
      palette: [primary, accent, success, warning, info, error],
      textColor: isDark.value ? '#CBD5E1' : '#475569',
      tooltipTextColor: isDark.value ? '#F8FAFC' : '#0F172A',
      splitLineColor: isDark.value ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)',
      barRadius: [4, 4, 0, 0] as [number, number, number, number],
      bodyFont,
    }
  })

  return {
    isDark,
    tokens,
    hexToRgba,
  }
}
