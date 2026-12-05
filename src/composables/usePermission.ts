import { useAuthStore } from '@/stores/auth'
import type { PermissionCode, RoleCode } from '@/types/auth'

export function usePermission() {
  const auth = useAuthStore()

  function can(required: PermissionCode | PermissionCode[], mode: 'any' | 'all' = 'any') {
    return auth.hasPermission(required, mode)
  }

  function isRole(required: RoleCode | RoleCode[]) {
    return auth.hasRole(required)
  }

  return {
    can,
    isRole,
  }
}
