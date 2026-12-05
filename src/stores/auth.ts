import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { loginApi, logoutApi } from '@/api/auth'
import {
  ROLE_PERMISSIONS,
  type PermissionCode,
  type RoleCode,
  type UserProfile,
} from '@/types/auth'

const STORAGE_KEY = 'vuetify-admin-auth-v2'

interface PersistedAuth {
  token: string
  user: UserProfile
}

function loadStoredAuth(): PersistedAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PersistedAuth) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const persisted = loadStoredAuth()
  const token = ref<string>(persisted?.token || '')
  const user = ref<UserProfile | null>(persisted?.user || null)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const permissions = computed<PermissionCode[]>(() => user.value?.permissions || [])

  function persist() {
    if (token.value && user.value) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ token: token.value, user: user.value } satisfies PersistedAuth),
      )
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  async function login(email: string, password: string, role?: RoleCode) {
    const res = await loginApi({ email, password, role })
    token.value = res.token
    user.value = res.user
    persist()
  }

  function logout() {
    void logoutApi()
    token.value = ''
    user.value = null
    persist()
  }

  function updateDisplayName(name: string) {
    if (!user.value) return
    user.value = { ...user.value, name }
    persist()
  }

  function switchRole(role: RoleCode) {
    if (!user.value) return
    user.value = {
      ...user.value,
      role,
      permissions: [...ROLE_PERMISSIONS[role]],
    }
    persist()
  }

  function hasPermission(required: PermissionCode | PermissionCode[], mode: 'any' | 'all' = 'any'): boolean {
    const list = Array.isArray(required) ? required : [required]
    if (list.length === 0) return true
    if (mode === 'all') {
      return list.every((perm) => permissions.value.includes(perm))
    }
    return list.some((perm) => permissions.value.includes(perm))
  }

  function hasRole(required: RoleCode | RoleCode[]): boolean {
    if (!user.value) return false
    const list = Array.isArray(required) ? required : [required]
    return list.includes(user.value.role)
  }

  return {
    token,
    user,
    isAuthenticated,
    permissions,
    login,
    logout,
    updateDisplayName,
    switchRole,
    hasPermission,
    hasRole,
  }
})
