import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { zhHans } from 'vuetify/locale'

export const lightTheme: ThemeDefinition = {
  dark: false,
  colors: {
    background: '#F5F7FA',
    surface: '#FFFFFF',
    'surface-variant': '#EEF2F6',
    primary: '#2563EB',
    'primary-darken-1': '#1D4ED8',
    secondary: '#64748B',
    accent: '#0EA5E9',
    error: '#DC2626',
    info: '#0284C7',
    success: '#16A34A',
    warning: '#D97706',
  },
}

export const darkTheme: ThemeDefinition = {
  dark: true,
  colors: {
    background: '#0F172A',
    surface: '#1E293B',
    'surface-variant': '#334155',
    primary: '#3B82F6',
    'primary-darken-1': '#2563EB',
    secondary: '#94A3B8',
    accent: '#38BDF8',
    error: '#EF4444',
    info: '#0EA5E9',
    success: '#22C55E',
    warning: '#F59E0B',
  },
}

const savedTheme = typeof window !== 'undefined'
  ? localStorage.getItem('vuetify-admin-theme') || 'light'
  : 'light'

export const vuetify = createVuetify({
  locale: {
    locale: 'zhHans',
    messages: { zhHans },
  },
  theme: {
    defaultTheme: savedTheme === 'dark' ? 'dark' : 'light',
    themes: {
      light: lightTheme,
      dark: darkTheme,
    },
  },
  defaults: {
    VCard: {
      rounded: 'lg',
      elevation: 0,
      border: true,
    },
    VDialog: {
      VCard: {
        elevation: 8,
      },
    },
    VBtn: {
      rounded: 'md',
      elevation: 0,
      variant: 'flat',
    },
    VBtnToggle: {
      rounded: 'md',
      divided: true,
      border: true,
      density: 'compact',
      VBtn: {
        rounded: 0,
        size: 'small',
        variant: 'text',
      },
    },
    VTextField: {
      variant: 'outlined',
      density: 'compact',
      hideDetails: 'auto',
    },
    VSelect: {
      variant: 'outlined',
      density: 'compact',
      hideDetails: 'auto',
    },
    VTextarea: {
      variant: 'outlined',
      density: 'compact',
      hideDetails: 'auto',
    },
    VSwitch: {
      density: 'compact',
      color: 'primary',
      hideDetails: 'auto',
    },
    VTable: {
      hover: true,
      density: 'comfortable',
    },
    VDataTable: {
      hover: true,
      density: 'comfortable',
    },
  },
})
