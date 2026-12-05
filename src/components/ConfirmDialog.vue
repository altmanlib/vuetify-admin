<script setup lang="ts">
import { useConfirmState } from '@/composables/useConfirm'

const { state, resolveConfirm } = useConfirmState()
</script>

<template>
  <v-dialog
    :model-value="state.open"
    max-width="420"
    @update:model-value="(val) => { if (!val) resolveConfirm(false) }"
  >
    <v-card>
      <v-card-title class="pa-5 pb-2 text-title-medium font-weight-bold">
        {{ state.title }}
      </v-card-title>
      <v-card-text class="px-5 pb-4 text-body-medium">
        {{ state.message }}
      </v-card-text>
      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" @click="resolveConfirm(false)">
          {{ state.cancelText }}
        </v-btn>
        <v-btn :color="state.confirmColor" variant="flat" @click="resolveConfirm(true)">
          {{ state.confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
