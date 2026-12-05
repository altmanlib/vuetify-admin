import { computed, ref } from 'vue'
import {
  createUserApi,
  deleteUserApi,
  listUsersApi,
  updateUserApi,
  type UserItem,
  type UserPayload,
  type UserRoleLabel,
} from '@/api/users'
import type { StatusChipMeta } from '@/components/StatusChip.vue'
import { useAsyncAction } from '@/composables/useAsyncAction'
import { confirm } from '@/composables/useConfirm'
import { usePermission } from '@/composables/usePermission'
import { useAppStore } from '@/stores/app'
import { exportToCsv } from '@/utils/export'

export const USER_ROLE_OPTIONS: UserRoleLabel[] = ['管理员', '编辑', '访客']
export const USER_DEPARTMENT_OPTIONS = ['技术部', '产品部', '运营部', '市场部', '财务部']

export const USER_ROLE_CHIP_MAP: Record<UserRoleLabel, StatusChipMeta> = {
  管理员: { label: '管理员', color: 'primary' },
  编辑: { label: '编辑', color: 'info' },
  访客: { label: '访客', color: 'secondary' },
}

export const USER_STATUS_CHIP_MAP: Record<UserItem['status'], StatusChipMeta> = {
  active: { label: '正常', color: 'success' },
  disabled: { label: '已禁用', color: 'error' },
}

function createEmptyForm(): UserPayload {
  return {
    name: '',
    email: '',
    department: '技术部',
    role: '编辑',
    status: 'active',
  }
}

export function useUserManagement() {
  const appStore = useAppStore()
  const { can } = usePermission()

  const search = ref('')
  const roleFilter = ref<string>('全部')
  const dialogOpen = ref(false)
  const editingId = ref<number | null>(null)
  const users = ref<UserItem[]>([])
  const form = ref<UserPayload>(createEmptyForm())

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

  const filteredUsers = computed(() => {
    if (roleFilter.value === '全部') return users.value
    return users.value.filter((u) => u.role === roleFilter.value)
  })

  const hasActiveFilter = computed(() => Boolean(search.value) || roleFilter.value !== '全部')

  const { loading, run: fetchUsers } = useAsyncAction(
    async () => {
      users.value = await listUsersApi()
    },
    { errorMessage: '获取用户列表失败' },
  )

  const { loading: submitting, run: saveUser } = useAsyncAction(
    async (payloadInput: UserPayload = form.value) => {
      const payload: UserPayload = {
        ...payloadInput,
        name: payloadInput.name.trim(),
        email: payloadInput.email.trim(),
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

  function resetFilters() {
    search.value = ''
    roleFilter.value = '全部'
  }

  function openCreateDialog() {
    editingId.value = null
    form.value = createEmptyForm()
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

  function exportCsv() {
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

  return {
    users,
    filteredUsers,
    headers,
    search,
    roleFilter,
    hasActiveFilter,
    loading,
    submitting,
    dialogOpen,
    editingId,
    form,
    fetchUsers,
    resetFilters,
    openCreateDialog,
    openEditDialog,
    saveUser,
    confirmDelete,
    exportCsv,
  }
}
