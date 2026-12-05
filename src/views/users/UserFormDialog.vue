<script setup lang="ts">
import FormDialog from '@/components/FormDialog.vue'
import type { UserPayload } from '@/api/users'
import { email as emailRule, required } from '@/utils/rules'
import { USER_DEPARTMENT_OPTIONS, USER_ROLE_OPTIONS } from './useUserManagement'

defineProps<{
  modelValue: boolean
  title: string
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: []
}>()

const form = defineModel<UserPayload>('form', { required: true })

const nameRules = [required('请输入姓名')]
const emailRules = [required('请输入邮箱'), emailRule()]
</script>

<template>
  <FormDialog
    :model-value="modelValue"
    :title="title"
    :loading="loading"
    @update:model-value="(val) => emit('update:modelValue', val)"
    @submit="emit('submit')"
  >
    <v-text-field v-model="form.name" label="姓名" :rules="nameRules" />
    <v-text-field v-model="form.email" label="邮箱" type="email" :rules="emailRules" />
    <v-select v-model="form.department" label="部门" :items="USER_DEPARTMENT_OPTIONS" />
    <v-select v-model="form.role" label="角色" :items="USER_ROLE_OPTIONS" />
    <v-switch
      :model-value="form.status === 'active'"
      label="启用账号"
      hide-details
      @update:model-value="(val) => (form.status = val ? 'active' : 'disabled')"
    />
  </FormDialog>
</template>
