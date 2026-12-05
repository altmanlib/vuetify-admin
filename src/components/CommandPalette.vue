<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTheme } from 'vuetify'
import { menuRoutes } from '@/router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { ROLE_LABELS, type RoleCode } from '@/types/auth'

interface CommandItem {
  id: string
  group: '页面跳转' | '快捷操作'
  title: string
  subtitle?: string
  icon: string
  keywords: string
  run: () => void
}

const router = useRouter()
const route = useRoute()
const theme = useTheme()
const appStore = useAppStore()
const authStore = useAuthStore()

const query = ref('')
const activeIndex = ref(0)

const isDark = computed(() => theme.global.current.value.dark)

const commands = computed<CommandItem[]>(() => {
  const navCommands: CommandItem[] = menuRoutes
    .filter((r) => {
      if (!r.meta?.showInMenu) return false
      if (r.meta.permissions?.length) {
        return authStore.hasPermission(r.meta.permissions)
      }
      return true
    })
    .map((r) => ({
      id: `nav-${String(r.name)}`,
      group: '页面跳转',
      title: r.meta?.title || String(r.name),
      subtitle: `/${r.path}`,
      icon: r.meta?.icon || 'mdi-file-outline',
      keywords: `${r.meta?.title || ''} ${r.path} ${String(r.name)}`.toLowerCase(),
      run: () => {
        router.push(`/${r.path}`)
      },
    }))

  const actionCommands: CommandItem[] = [
    {
      id: 'action-theme',
      group: '快捷操作',
      title: isDark.value ? '切换到浅色主题' : '切换到深色主题',
      subtitle: '外观设置',
      icon: isDark.value ? 'mdi-weather-sunny' : 'mdi-weather-night',
      keywords: 'theme dark light 主题 浅色 深色 暗黑',
      run: () => {
        const next = isDark.value ? 'light' : 'dark'
        theme.global.name.value = next
        localStorage.setItem('vuetify-admin-theme', next)
        appStore.notify(`已切换为${next === 'dark' ? '深色' : '浅色'}主题`, 'info')
      },
    },
    ...(['admin', 'editor', 'viewer'] as RoleCode[]).map((role) => ({
      id: `action-role-${role}`,
      group: '快捷操作' as const,
      title: `切换演示角色：${ROLE_LABELS[role]}`,
      subtitle: authStore.user?.role === role ? '当前角色' : 'RBAC 演示',
      icon: 'mdi-shield-account-outline',
      keywords: `role rbac 角色 权限 ${role} ${ROLE_LABELS[role]}`.toLowerCase(),
      run: () => {
        authStore.switchRole(role)
        appStore.notify(`已切换演示角色为「${ROLE_LABELS[role]}」`, 'info')
        if (route.meta.permissions?.length && !authStore.hasPermission(route.meta.permissions)) {
          router.push({ name: 'Forbidden' })
        }
      },
    })),
    {
      id: 'action-logout',
      group: '快捷操作',
      title: '退出登录',
      subtitle: '结束当前会话',
      icon: 'mdi-logout',
      keywords: 'logout exit 退出 登出',
      run: () => {
        authStore.logout()
        appStore.notify('已退出登录', 'info')
        router.push({ name: 'Login' })
      },
    },
  ]

  return [...navCommands, ...actionCommands]
})

const filteredCommands = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return commands.value
  return commands.value.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      (item.subtitle?.toLowerCase().includes(q) ?? false) ||
      item.keywords.includes(q),
  )
})

watch(
  () => appStore.commandPaletteOpen,
  (open) => {
    if (open) {
      query.value = ''
      activeIndex.value = 0
    }
  },
)

watch(filteredCommands, () => {
  activeIndex.value = 0
})

function execute(item: CommandItem) {
  appStore.commandPaletteOpen = false
  item.run()
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    appStore.commandPaletteOpen = !appStore.commandPaletteOpen
    return
  }

  if (!appStore.commandPaletteOpen) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (filteredCommands.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % filteredCommands.value.length
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (filteredCommands.value.length > 0) {
      activeIndex.value =
        (activeIndex.value - 1 + filteredCommands.value.length) % filteredCommands.value.length
    }
  } else if (e.key === 'Enter') {
    const target = filteredCommands.value[activeIndex.value]
    if (target) {
      e.preventDefault()
      execute(target)
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <v-dialog v-model="appStore.commandPaletteOpen" max-width="540" location="top" class="mt-16">
    <v-card rounded="lg" elevation="8">
      <div class="px-4 py-2">
        <v-text-field
          v-model="query"
          autofocus
          placeholder="搜索页面或快捷操作（如：用户、主题、角色）..."
          prepend-inner-icon="mdi-magnify"
          variant="plain"
          density="compact"
          hide-details
          clearable
          class="command-input"
        />
      </div>

      <v-divider />

      <v-list density="compact" max-height="360" class="pa-2 overflow-y-auto">
        <template v-if="filteredCommands.length > 0">
          <v-list-item
            v-for="(item, idx) in filteredCommands"
            :key="item.id"
            :prepend-icon="item.icon"
            :active="idx === activeIndex"
            color="primary"
            rounded="lg"
            @mouseenter="activeIndex = idx"
            @click="execute(item)"
          >
            <v-list-item-title class="text-body-medium font-weight-medium">
              {{ item.title }}
            </v-list-item-title>
            <v-list-item-subtitle v-if="item.subtitle" class="text-body-small">
              {{ item.subtitle }}
            </v-list-item-subtitle>
            <template #append>
              <v-chip size="x-small" variant="tonal">{{ item.group }}</v-chip>
            </template>
          </v-list-item>
        </template>

        <div v-else class="text-center text-body-medium text-medium-emphasis py-8">
          未找到匹配的页面或命令
        </div>
      </v-list>

      <v-divider />

      <div class="d-flex align-center justify-space-between px-4 py-2 text-body-small text-medium-emphasis">
        <span>↑↓ 选择 · Enter 执行 · Esc 关闭</span>
        <span>⌘K / Ctrl+K</span>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.command-input :deep(input) {
  font-size: 0.875rem;
}
</style>
