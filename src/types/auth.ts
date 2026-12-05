export type RoleCode = 'admin' | 'editor' | 'viewer'

export type PermissionCode =
  | 'dashboard:read'
  | 'analytics:read'
  | 'user:read'
  | 'user:create'
  | 'user:update'
  | 'user:delete'
  | 'user:export'
  | 'settings:manage'

export interface UserProfile {
  id: string
  name: string
  email: string
  role: RoleCode
  permissions: PermissionCode[]
  avatar?: string
}

export const ROLE_PERMISSIONS: Record<RoleCode, PermissionCode[]> = {
  admin: [
    'dashboard:read',
    'analytics:read',
    'user:read',
    'user:create',
    'user:update',
    'user:delete',
    'user:export',
    'settings:manage',
  ],
  editor: [
    'dashboard:read',
    'analytics:read',
    'user:read',
    'user:create',
    'user:update',
    'user:export',
  ],
  viewer: [
    'dashboard:read',
    'analytics:read',
    'user:read',
  ],
}

export const ROLE_LABELS: Record<RoleCode, string> = {
  admin: '超级管理员',
  editor: '编辑人员',
  viewer: '只读访客',
}
