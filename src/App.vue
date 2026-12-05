<script setup lang="ts">
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<template>
  <v-app>
    <v-progress-linear
      v-if="appStore.routeLoading"
      indeterminate
      color="primary"
      height="3"
      style="position: fixed; top: 0; left: 0; right: 0; z-index: 9999"
    />

    <router-view />

    <ConfirmDialog />

    <v-snackbar
      v-model="appStore.snackbar.show"
      :color="appStore.snackbar.color"
      location="bottom right"
      :timeout="2800"
    >
      {{ appStore.snackbar.message }}
      <template #actions>
        <v-btn variant="text" size="small" @click="appStore.snackbar.show = false">
          关闭
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>
