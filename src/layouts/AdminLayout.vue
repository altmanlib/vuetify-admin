<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay, useTheme } from 'vuetify'
import CommandPalette from '@/components/CommandPalette.vue'
import { menuRoutes } from '@/router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { ROLE_LABELS, type RoleCode } from '@/types/auth'

const route = useRoute()
const router = useRouter()
const theme = useTheme()
const { mobile } = useDisplay()
const appStore = useAppStore()
const authStore = useAuthStore()

const isDark = computed(() => theme.global.current.value.dark)

const navItems = computed(() =>
  menuRoutes
    .filter((r) => {
      if (!r.meta?.showInMenu) return false
      if (r.meta.permissions?.length) {
        return authStore.hasPermission(r.meta.permissions)
      }
      return true
    })
    .map((r) => ({
      title: r.meta?.title || String(r.name),
      icon: r.meta?.icon || 'mdi-circle-outline',
      to: `/${r.path}`,
    })),
)

const breadcrumbs = computed(() => [
  { title: '首页', to: '/dashboard', disabled: false },
  {
    title: route.meta.title || '页面',
    disabled: true,
  },
])

const userInitials = computed(() => {
  const name = authStore.user?.name || 'A'
  return name.slice(0, 2).toUpperCase()
})

const currentRoleLabel = computed(() =>
  authStore.user ? ROLE_LABELS[authStore.user.role] : '',
)

const demoRoles: RoleCode[] = ['admin', 'editor', 'viewer']

function toggleTheme() {
  const next = isDark.value ? 'light' : 'dark'
  theme.global.name.value = next
  localStorage.setItem('vuetify-admin-theme', next)
}

function handleDrawerToggle() {
  if (mobile.value) {
    appStore.drawer = !appStore.drawer
  } else {
    appStore.toggleRail()
  }
}

function handleSwitchRole(role: RoleCode) {
  if (authStore.user?.role === role) return
  authStore.switchRole(role)
  appStore.notify(`已切换演示角色为「${ROLE_LABELS[role]}」`, 'info')
  if (route.meta.permissions?.length && !authStore.hasPermission(route.meta.permissions)) {
    router.push({ name: 'Forbidden' })
  }
}

function handleLogout() {
  authStore.logout()
  appStore.notify('已退出登录', 'info')
  router.push({ name: 'Login' })
}
</script>

<template>
  <v-navigation-drawer
    v-model="appStore.drawer"
    :rail="!mobile && appStore.rail"
    :temporary="mobile"
    :permanent="!mobile"
    width="228"
    border="e"
  >
    <div class="d-flex align-center px-3 py-2" style="height: 56px">
      <v-avatar color="primary" size="32" rounded="lg" class="flex-shrink-0">
        <v-icon icon="mdi-shield-crown-outline" size="18" />
      </v-avatar>
      <div v-if="!appStore.rail || mobile" class="ml-3 text-truncate">
        <div class="text-title-small font-weight-bold">Vuetify Admin</div>
        <div class="text-body-small text-medium-emphasis">管理后台脚手架</div>
      </div>
    </div>

    <v-divider />

    <v-list nav density="compact" class="pa-2">
      <v-list-item
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
        color="primary"
        rounded="lg"
      />
    </v-list>

    <template #append>
      <v-divider />
      <v-list nav density="compact" class="pa-2">
        <v-list-item
          prepend-icon="mdi-logout"
          title="退出登录"
          rounded="lg"
          base-color="error"
          @click="handleLogout"
        />
      </v-list>
    </template>
  </v-navigation-drawer>

  <v-app-bar flat border="b" height="56" color="surface">
    <v-app-bar-nav-icon @click="handleDrawerToggle" />

    <v-breadcrumbs :items="breadcrumbs" density="compact" class="px-2 d-none d-sm-flex" />
    <span class="text-title-medium font-weight-medium d-sm-none">
      {{ route.meta.title }}
    </span>

    <v-spacer />

    <v-btn
      variant="outlined"
      size="small"
      color="secondary"
      prepend-icon="mdi-magnify"
      class="mr-2 d-none d-sm-inline-flex text-none"
      @click="appStore.openCommandPalette"
    >
      快捷搜索
      <span class="ml-3 text-body-small opacity-70">⌘K</span>
    </v-btn>

    <v-chip
      v-if="currentRoleLabel"
      color="primary"
      variant="tonal"
      size="small"
      class="mr-2 d-none d-md-inline-flex"
    >
      {{ currentRoleLabel }}
    </v-chip>

    <v-tooltip :text="isDark ? '切换浅色模式' : '切换深色模式'" location="bottom">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          variant="text"
          @click="toggleTheme"
        />
      </template>
    </v-tooltip>

    <v-menu location="bottom end" offset="8">
      <template #activator="{ props }">
        <v-btn v-bind="props" variant="text" class="text-none ml-1 mr-2" rounded="pill">
          <v-avatar color="primary" size="30" class="mr-2">
            <span class="text-body-small font-weight-bold">{{ userInitials }}</span>
          </v-avatar>
          <span class="d-none d-sm-inline text-body-medium font-weight-medium">
            {{ authStore.user?.name || 'Admin' }}
          </span>
          <v-icon icon="mdi-chevron-down" size="18" class="ml-1" />
        </v-btn>
      </template>

      <v-list nav width="230" density="compact" rounded="lg" border class="pa-2">
        <v-list-item :title="authStore.user?.name" :subtitle="authStore.user?.email" />
        <v-divider class="my-1" />
        <v-list-subheader class="text-body-small">切换演示角色 (RBAC)</v-list-subheader>
        <v-list-item
          v-for="role in demoRoles"
          :key="role"
          :title="ROLE_LABELS[role]"
          :active="authStore.user?.role === role"
          color="primary"
          rounded="lg"
          @click="handleSwitchRole(role)"
        >
          <template #prepend>
            <v-icon
              :icon="authStore.user?.role === role ? 'mdi-check-circle' : 'mdi-account-outline'"
              size="18"
            />
          </template>
        </v-list-item>
        <v-divider class="my-1" />
        <v-list-item
          v-if="authStore.hasPermission('settings:manage')"
          title="系统设置"
          to="/settings"
          rounded="lg"
        >
          <template #prepend>
            <v-icon icon="mdi-cog-outline" size="18" />
          </template>
        </v-list-item>
        <v-list-item
          title="退出登录"
          base-color="error"
          rounded="lg"
          @click="handleLogout"
        >
          <template #prepend>
            <v-icon icon="mdi-logout" size="18" />
          </template>
        </v-list-item>
      </v-list>
    </v-menu>
  </v-app-bar>

  <v-main>
    <v-container fluid class="pa-4 pa-md-5">
      <router-view />
    </v-container>
  </v-main>

  <CommandPalette />
</template>
