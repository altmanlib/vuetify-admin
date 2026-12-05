<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import FormDialog from '@/components/FormDialog.vue'
import StatusChip, { type StatusChipMeta } from '@/components/StatusChip.vue'
import EmptyState from '@/components/EmptyState.vue'
import {
  createUserApi,
  deleteUserApi,
  listUsersApi,
  updateUserApi,
  type UserItem,
  type UserPayload,
  type UserRoleLabel,
} from '@/api/users'
import { useAppStore } from '@/stores/app'
import { usePermission } from '@/composables/usePermission'
import { useAsyncAction } from '@/composables/useAsyncAction'
import { useCopy } from '@/composables/useCopy'
import { confirm } from '@/composables/useConfirm'
import { exportToCsv } from '@/utils/export'
import { email as emailRule, required } from '@/utils/rules'

const appStore = useAppStore()
const { can } = usePermission()
const { copy } = useCopy()

const search = ref('')
const roleFilter = ref<string>('全部')
const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const users = ref<UserItem[]>([])

const form = ref<UserPayload>({
  name: '',
  email: '',
  department: '技术部',
  role: '编辑',
  status: 'active',
})

const headers = computed(() => {
  const base = [
    { title: '姓名', key: 'name' },
    { title: '邮箱', key: 'email' },
    { title: '部门', key: 'department' },
    { title: '角色', key: 'role' },
    { title: '状态', key: 'status' },
    { title: '创建时间', key: 'createdAt' },
  ]
  if (can(['user:update', 'user:delete'])) {
    base.push({ title: '操作', key: 'actions', sortable: false, align: 'end' } as never)
  }
  return base
})

const roleOptions: UserRoleLabel[] = ['管理员', '编辑', '访客']
const departmentOptions = ['技术部', '产品部', '运营部', '市场部', '财务部']

const roleChipMap: Record<UserRoleLabel, StatusChipMeta> = {
  管理员: { label: '管理员', color: 'primary' },
  编辑: { label: '编辑', color: 'info' },
  访客: { label: '访客', color: 'secondary' },
}

const statusChipMap: Record<UserItem['status'], StatusChipMeta> = {
  active: { label: '正常', color: 'success' },
  disabled: { label: '已禁用', color: 'error' },
}

const filteredUsers = computed(() => {
  if (roleFilter.value === '全部') return users.value
  return users.value.filter((u) => u.role === roleFilter.value)
})

const nameRules = [required('请输入姓名')]
const emailRules = [required('请输入邮箱'), emailRule()]

const { loading, run: fetchUsers } = useAsyncAction(
  async () => {
    users.value = await listUsersApi()
  },
  { errorMessage: '获取用户列表失败' },
)

function resetFilters() {
  search.value = ''
  roleFilter.value = '全部'
}

function openCreateDialog() {
  editingId.value = null
  form.value = { name: '', email: '', department: '技术部', role: '编辑', status: 'active' }
  dialogOpen.value = true
}

function openEditDialog(item: UserItem) {
  editingId.value = item.id
  form.value = {
    name: item.name,
    email: item.email,
    department: item.department,
    role: item.role,
    status: item.status,
  }
  dialogOpen.value = true
}

const { loading: submitting, run: saveUser } = useAsyncAction(
  async () => {
    const payload: UserPayload = {
      ...form.value,
      name: form.value.name.trim(),
      email: form.value.email.trim(),
    }
    const isCreate = editingId.value === null
    if (isCreate) {
      const created = await createUserApi(payload)
      users.value.unshift(created)
    } else {
      const updated = await updateUserApi(editingId.value!, payload)
      const idx = users.value.findIndex((u) => u.id === editingId.value)
      if (idx !== -1) users.value[idx] = updated
    }
    dialogOpen.value = false
    return isCreate
  },
  {
    successMessage: (isCreate) => (isCreate ? '已新增用户' : '用户信息已更新'),
    errorMessage: '保存失败，请重试',
  },
)

const { run: deleteUser } = useAsyncAction(
  async (item: UserItem) => {
    await deleteUserApi(item.id)
    users.value = users.value.filter((u) => u.id !== item.id)
    return item.name
  },
  {
    successMessage: (name) => `已删除用户 ${name}`,
    errorMessage: '删除失败，请重试',
  },
)

async function confirmDelete(item: UserItem) {
  const accepted = await confirm({
    title: '确认删除',
    message: `确定要删除用户「${item.name}」吗？此操作无法撤销。`,
    confirmText: '删除',
    confirmColor: 'error',
  })
  if (!accepted) return
  await deleteUser(item)
}

function handleExportCsv() {
  exportToCsv('users', filteredUsers.value, [
    { key: 'id', label: 'ID' },
    { key: 'name', label: '姓名' },
    { key: 'email', label: '邮箱' },
    { key: 'department', label: '部门' },
    { key: 'role', label: '角色' },
    { key: 'status', label: '状态', format: (v) => (v === 'active' ? '正常' : '已禁用') },
    { key: 'createdAt', label: '创建时间' },
  ])
  appStore.notify('用户列表已导出为 CSV', 'success')
}

onMounted(fetchUsers)
</script>

<template>
  <div>
    <PageHeader
      title="用户管理"
      subtitle="集成异步 API、v-permission 按钮级权限控制与 CSV 导出"
    >
      <template #actions>
        <v-btn
          variant="outlined"
          color="secondary"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="fetchUsers"
        >
          刷新
        </v-btn>
        <v-btn
          v-permission="'user:export'"
          variant="outlined"
          color="secondary"
          prepend-icon="mdi-download-outline"
          @click="handleExportCsv"
        >
          导出 CSV
        </v-btn>
        <v-btn
          v-permission="'user:create'"
          color="primary"
          prepend-icon="mdi-plus"
          @click="openCreateDialog"
        >
          新增用户
        </v-btn>
      </template>
    </PageHeader>

    <v-card>
      <div class="d-flex flex-wrap align-center ga-2 px-4 py-3">
        <v-text-field
          v-model="search"
          placeholder="搜索姓名、邮箱或部门..."
          prepend-inner-icon="mdi-magnify"
          clearable
          style="max-width: 300px"
        />
        <v-select
          v-model="roleFilter"
          :items="['全部', ...roleOptions]"
          label="角色筛选"
          style="max-width: 180px"
        />
        <v-spacer />
        <span class="text-body-small text-medium-emphasis">
          共 {{ filteredUsers.length }} 条记录
        </span>
      </div>

      <v-divider />

      <v-data-table
        :headers="headers"
        :items="filteredUsers"
        :search="search"
        :loading="loading"
        items-per-page="10"
      >
        <template #item.email="{ value }">
          <div class="d-inline-flex align-center ga-1">
            <span>{{ value }}</span>
            <v-btn
              icon="mdi-content-copy"
              variant="text"
              size="x-small"
              color="secondary"
              @click="copy(value, '邮箱')"
            />
          </div>
        </template>

        <template #item.role="{ value }">
          <StatusChip :value="value" :map="roleChipMap" />
        </template>

        <template #item.status="{ value }">
          <StatusChip :value="value" :map="statusChipMap" />
        </template>

        <template #item.actions="{ item }">
          <v-btn
            v-permission="'user:update'"
            icon="mdi-pencil-outline"
            variant="text"
            size="small"
            @click="openEditDialog(item)"
          />
          <v-btn
            v-permission="'user:delete'"
            icon="mdi-delete-outline"
            variant="text"
            size="small"
            color="error"
            @click="confirmDelete(item)"
          />
        </template>

        <template #no-data>
          <EmptyState
            icon="mdi-account-search-outline"
            title="暂无匹配的用户"
            description="尝试调整搜索关键词或角色筛选条件"
            :action-text="search || roleFilter !== '全部' ? '重置筛选' : undefined"
            action-icon="mdi-refresh"
            @action="resetFilters"
          />
        </template>
      </v-data-table>
    </v-card>

    <FormDialog
      v-model="dialogOpen"
      :title="editingId === null ? '新增用户' : '编辑用户'"
      :loading="submitting"
      @submit="saveUser"
    >
      <v-text-field v-model="form.name" label="姓名" :rules="nameRules" />
      <v-text-field v-model="form.email" label="邮箱" type="email" :rules="emailRules" />
      <v-select v-model="form.department" label="部门" :items="departmentOptions" />
      <v-select v-model="form.role" label="角色" :items="roleOptions" />
      <v-switch
        :model-value="form.status === 'active'"
        label="启用账号"
        hide-details
        @update:model-value="(val) => (form.status = val ? 'active' : 'disabled')"
      />
    </FormDialog>
  </div>
</template>
