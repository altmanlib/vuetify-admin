import { isMockEnabled, request } from '@/utils/request'
import { ROLE_PERMISSIONS, type RoleCode, type UserProfile } from '@/types/auth'

export interface LoginPayload {
  email: string
  password: string
  role?: RoleCode
}

export interface LoginResult {
  token: string
  user: UserProfile
}

function delay(ms = 240) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function loginApi(payload: LoginPayload): Promise<LoginResult> {
  if (isMockEnabled) {
    await delay()
    const role: RoleCode = payload.role || 'admin'
    return {
      token: `mock-jwt-${role}-${Date.now()}`,
      user: {
        id: `u-${role}`,
        name: payload.email.split('@')[0] || 'Admin',
        email: payload.email,
        role,
        permissions: [...ROLE_PERMISSIONS[role]],
      },
    }
  }

  return request<LoginResult>({
    url: '/auth/login',
    method: 'POST',
    data: payload,
  })
}

export async function logoutApi(): Promise<void> {
  if (isMockEnabled) return
  await request<void>({
    url: '/auth/logout',
    method: 'POST',
    silentError: true,
  })
}
