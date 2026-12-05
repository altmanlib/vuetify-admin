<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTheme } from 'vuetify'
import PageHeader from '@/components/PageHeader.vue'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { ROLE_LABELS } from '@/types/auth'

const theme = useTheme()
const appStore = useAppStore()
const authStore = useAuthStore()

const siteTitle = ref(import.meta.env.VITE_APP_TITLE || 'Vuetify Admin')
const displayName = ref(authStore.user?.name || 'Admin')
const emailNotify = ref(true)
const compactSidebar = computed({
  get: () => appStore.rail,
  set: (val: boolean) => {
    appStore.rail = val
  },
})

const themeMode = computed({
  get: () => (theme.global.current.value.dark ? 'dark' : 'light'),
  set: (val: 'light' | 'dark') => {
    theme.global.name.value = val
    localStorage.setItem('vuetify-admin-theme', val)
  },
})

function saveSettings() {
  if (displayName.value.trim()) {
    authStore.updateDisplayName(displayName.value.trim())
  }
  appStore.notify('设置已保存', 'success')
}
</script>

<template>
  <div>
    <PageHeader title="系统设置" subtitle="自定义后台外观、个人资料、权限与通知偏好" />

    <v-row>
      <v-col cols="12" md="7">
        <v-card class="mb-6">
          <v-card-title class="pa-5 pb-3 text-subtitle-1 font-weight-bold">
            基础信息
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5 d-flex flex-column ga-4">
            <v-text-field v-model="siteTitle" label="系统名称" />
            <v-text-field v-model="displayName" label="管理员昵称" />
            <v-text-field
              :model-value="authStore.user?.email"
              label="登录邮箱"
              disabled
            />
          </v-card-text>
          <v-divider />
          <v-card-actions class="pa-4">
            <v-spacer />
            <v-btn color="primary" @click="saveSettings">保存更改</v-btn>
          </v-card-actions>
        </v-card>

        <v-card>
          <v-card-title class="pa-5 pb-3 text-subtitle-1 font-weight-bold">
            当前账号权限 ({{ authStore.user ? ROLE_LABELS[authStore.user.role] : '-' }})
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5 d-flex flex-wrap ga-2">
            <v-chip
              v-for="perm in authStore.permissions"
              :key="perm"
              size="small"
              color="primary"
              variant="tonal"
            >
              {{ perm }}
            </v-chip>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="5">
        <v-card>
          <v-card-title class="pa-5 pb-3 text-subtitle-1 font-weight-bold">
            界面与通知
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5">
            <div class="mb-5">
              <div class="text-body-2 font-weight-medium mb-2">主题外观</div>
              <v-btn-toggle v-model="themeMode" mandatory color="primary" variant="outlined" divided>
                <v-btn value="light" prepend-icon="mdi-weather-sunny">浅色</v-btn>
                <v-btn value="dark" prepend-icon="mdi-weather-night">深色</v-btn>
              </v-btn-toggle>
            </div>

            <v-divider class="my-4" />

            <v-switch
              v-model="compactSidebar"
              label="默认收起侧边栏（图标模式）"
              color="primary"
              hide-details
              class="mb-3"
            />
            <v-switch
              v-model="emailNotify"
              label="开启关键操作邮件提醒"
              color="primary"
              hide-details
            />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>
