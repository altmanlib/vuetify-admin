import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { zhHans } from 'vuetify/locale'

export const lightTheme: ThemeDefinition = {
  dark: false,
  colors: {
    background: '#F6F8FB',
    surface: '#FFFFFF',
    'surface-light': '#F8FAFC',
    'surface-variant': '#EFF3F8',
    'on-background': '#0F172A',
    'on-surface': '#0F172A',
    'on-surface-variant': '#475569',
    primary: '#2563EB',
    'primary-darken-1': '#1D4ED8',
    secondary: '#64748B',
    accent: '#6366F1',
    error: '#DC2626',
    info: '#0284C7',
    success: '#16A34A',
    warning: '#D97706',
  },
  variables: {
    'border-color': '#0F172A',
    'border-opacity': 0.08,
    'high-emphasis-opacity': 0.92,
    'medium-emphasis-opacity': 0.64,
    'disabled-opacity': 0.38,
    'hover-opacity': 0.04,
    'focus-opacity': 0.08,
    'selected-opacity': 0.08,
    'activated-opacity': 0.1,
    'pressed-opacity': 0.12,
    'shadow-key-umbra-opacity': 'rgba(15, 23, 42, 0.06)',
    'shadow-key-penumbra-opacity': 'rgba(15, 23, 42, 0.04)',
    'shadow-key-ambient-opacity': 'rgba(15, 23, 42, 0.03)',
  },
}

export const darkTheme: ThemeDefinition = {
  dark: true,
  colors: {
    background: '#0B1120',
    surface: '#131C2E',
    'surface-light': '#182235',
    'surface-variant': '#1E293B',
    'on-background': '#F1F5F9',
    'on-surface': '#F1F5F9',
    'on-surface-variant': '#94A3B8',
    primary: '#3B82F6',
    'primary-darken-1': '#2563EB',
    secondary: '#94A3B8',
    accent: '#818CF8',
    error: '#F87171',
    info: '#38BDF8',
    success: '#22C55E',
    warning: '#F59E0B',
  },
  variables: {
    'border-color': '#94A3B8',
    'border-opacity': 0.14,
    'high-emphasis-opacity': 0.95,
    'medium-emphasis-opacity': 0.68,
    'disabled-opacity': 0.4,
    'hover-opacity': 0.06,
    'focus-opacity': 0.1,
    'selected-opacity': 0.1,
    'activated-opacity': 0.14,
    'pressed-opacity': 0.16,
    'shadow-key-umbra-opacity': 'rgba(0, 0, 0, 0.36)',
    'shadow-key-penumbra-opacity': 'rgba(0, 0, 0, 0.24)',
    'shadow-key-ambient-opacity': 'rgba(0, 0, 0, 0.18)',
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
        rounded: 'xl',
      },
    },
    VMenu: {
      VList: {
        rounded: 'lg',
        elevation: 4,
        border: true,
        density: 'compact',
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
    VChip: {
      rounded: 'md',
    },
    VAlert: {
      rounded: 'lg',
    },
    VProgressLinear: {
      rounded: true,
    },
    VTextField: {
      variant: 'outlined',
      density: 'compact',
      rounded: 'md',
      hideDetails: 'auto',
    },
    VSelect: {
      variant: 'outlined',
      density: 'compact',
      rounded: 'md',
      hideDetails: 'auto',
    },
    VTextarea: {
      variant: 'outlined',
      density: 'compact',
      rounded: 'md',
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
