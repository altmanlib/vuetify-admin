import { createMemoryHistory, createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import type { PermissionCode } from '@/types/auth'
import AdminLayout from '@/layouts/AdminLayout.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    requiresAuth?: boolean
    guestOnly?: boolean
    showInMenu?: boolean
    permissions?: PermissionCode[]
  }
}

export const menuRoutes: RouteRecordRaw[] = [
  {
    path: 'dashboard',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: {
      title: '仪表盘',
      icon: 'mdi-view-dashboard-outline',
      requiresAuth: true,
      showInMenu: true,
      permissions: ['dashboard:read'],
    },
  },
  {
    path: 'analytics',
    name: 'Analytics',
    component: () => import('@/views/AnalyticsView.vue'),
    meta: {
      title: '数据分析',
      icon: 'mdi-chart-areaspline',
      requiresAuth: true,
      showInMenu: true,
      permissions: ['analytics:read'],
    },
  },
  {
    path: 'users',
    name: 'Users',
    component: () => import('@/views/users/UsersView.vue'),
    meta: {
      title: '用户管理',
      icon: 'mdi-account-group-outline',
      requiresAuth: true,
      showInMenu: true,
      permissions: ['user:read'],
    },
  },
  {
    path: 'settings',
    name: 'Settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: {
      title: '系统设置',
      icon: 'mdi-cog-outline',
      requiresAuth: true,
      showInMenu: true,
      permissions: ['settings:manage'],
    },
  },
]

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: {
      title: '登录',
      guestOnly: true,
    },
  },
  {
    path: '/',
    component: AdminLayout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      ...menuRoutes,
      {
        path: '403',
        name: 'Forbidden',
        component: () => import('@/views/ForbiddenView.vue'),
        meta: {
          title: '无权访问',
          requiresAuth: true,
          showInMenu: false,
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: {
      title: '页面不存在',
    },
  },
]

export const router = createRouter({
  history: typeof window !== 'undefined' ? createWebHistory() : createMemoryHistory(),
  routes,
})

router.beforeEach((to) => {
  const app = useAppStore()
  const auth = useAuthStore()
  app.setRouteLoading(true)

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'Dashboard' }
  }

  if (to.meta.permissions?.length && !auth.hasPermission(to.meta.permissions)) {
    return { name: 'Forbidden' }
  }

  const appTitle = import.meta.env.VITE_APP_TITLE || 'Vuetify Admin'
  if (to.meta.title) {
    document.title = `${to.meta.title} - ${appTitle}`
  }

  return true
})

router.afterEach(() => {
  useAppStore().setRouteLoading(false)
})

router.onError(() => {
  useAppStore().setRouteLoading(false)
})
