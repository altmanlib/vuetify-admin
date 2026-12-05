<script setup lang="ts">
import { onMounted } from 'vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusChip from '@/components/StatusChip.vue'
import { useCopy } from '@/composables/useCopy'
import UserFormDialog from './UserFormDialog.vue'
import {
  USER_ROLE_CHIP_MAP,
  USER_ROLE_OPTIONS,
  USER_STATUS_CHIP_MAP,
  useUserManagement,
} from './useUserManagement'

const { copy } = useCopy()
const {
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
} = useUserManagement()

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
          @click="exportCsv"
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
          :items="['全部', ...USER_ROLE_OPTIONS]"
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
          <StatusChip :value="value" :map="USER_ROLE_CHIP_MAP" />
        </template>

        <template #item.status="{ value }">
          <StatusChip :value="value" :map="USER_STATUS_CHIP_MAP" />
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
            :action-text="hasActiveFilter ? '重置筛选' : undefined"
            action-icon="mdi-refresh"
            @action="resetFilters"
          />
        </template>
      </v-data-table>
    </v-card>

    <UserFormDialog
      v-model="dialogOpen"
      v-model:form="form"
      :title="editingId === null ? '新增用户' : '编辑用户'"
      :loading="submitting"
      @submit="saveUser"
    />
  </div>
</template>
