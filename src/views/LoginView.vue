<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { ROLE_LABELS, type RoleCode } from '@/types/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()

const formValid = ref(false)
const email = ref('admin@example.com')
const password = ref('admin123')
const role = ref<RoleCode>('admin')
const showPassword = ref(false)
const loading = ref(false)

const roleOptions: Array<{ title: string; value: RoleCode }> = [
  { title: `${ROLE_LABELS.admin}（全部权限）`, value: 'admin' },
  { title: `${ROLE_LABELS.editor}（无删除/系统设置权限）`, value: 'editor' },
  { title: `${ROLE_LABELS.viewer}（仅只读查看）`, value: 'viewer' },
]

const emailRules = [
  (v: string) => Boolean(v?.trim()) || '请输入邮箱',
  (v: string) => /.+@.+\..+/.test(v) || '邮箱格式不正确',
]

const passwordRules = [
  (v: string) => Boolean(v) || '请输入密码',
  (v: string) => v.length >= 6 || '密码长度至少 6 位',
]

async function handleSubmit() {
  if (!formValid.value) return
  loading.value = true
  try {
    await authStore.login(email.value.trim(), password.value, role.value)
    appStore.notify(`登录成功，当前角色：${ROLE_LABELS[role.value]}`, 'success')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await router.push(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-main class="d-flex align-center justify-center pa-4">
    <v-card width="100%" max-width="430" class="pa-6 pa-sm-8">
      <div class="text-center mb-6">
        <v-avatar color="primary" size="48" rounded="lg" class="mb-3">
          <v-icon icon="mdi-shield-crown-outline" size="26" />
        </v-avatar>
        <h1 class="text-headline-small font-weight-bold">Vuetify Admin</h1>
        <p class="text-body-medium text-medium-emphasis mt-1">请登录您的管理员账号</p>
      </div>

      <v-form v-model="formValid" @submit.prevent="handleSubmit">
        <v-text-field
          v-model="email"
          label="邮箱"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          :rules="emailRules"
          class="mb-4"
        />

        <v-text-field
          v-model="password"
          label="密码"
          :type="showPassword ? 'text' : 'password'"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          :rules="passwordRules"
          class="mb-4"
          @click:append-inner="showPassword = !showPassword"
        />

        <v-select
          v-model="role"
          label="演示登录角色"
          prepend-inner-icon="mdi-shield-account-outline"
          :items="roleOptions"
          class="mb-6"
        />

        <v-btn
          type="submit"
          color="primary"
          size="large"
          block
          :loading="loading"
          :disabled="!formValid"
        >
          登录
        </v-btn>
      </v-form>

      <v-alert type="info" variant="tonal" density="compact" class="mt-5 text-body-small">
        演示模式：可选择不同角色登录体验 RBAC 菜单与按钮权限，登录后也可在右上角随时切换角色。
      </v-alert>
    </v-card>
  </v-main>
</template>
