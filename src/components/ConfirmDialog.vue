<script setup lang="ts">
import { useConfirmState } from "@/composables/useConfirm";

const { state, resolveConfirm } = useConfirmState();
</script>

<template>
  <v-dialog
    :model-value="state.open"
    max-width="420"
    @update:model-value="
      (val) => {
        if (!val) resolveConfirm(false);
      }
    ">
    <v-card>
      <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
        {{ state.title }}
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-4 text-body-medium">
        {{ state.message }}
      </v-card-text>
      <v-divider />
      <v-card-actions class="px-4 py-3">
        <v-spacer />
        <v-btn variant="text" @click="resolveConfirm(false)">
          {{ state.cancelText }}
        </v-btn>
        <v-btn :color="state.confirmColor" @click="resolveConfirm(true)">
          {{ state.confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
