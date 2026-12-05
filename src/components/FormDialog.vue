<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    maxWidth?: number | string
    loading?: boolean
    confirmText?: string
    cancelText?: string
    confirmColor?: string
    persistent?: boolean
  }>(),
  {
    maxWidth: 480,
    loading: false,
    confirmText: '保存',
    cancelText: '取消',
    confirmColor: 'primary',
    persistent: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: []
}>()

const formValid = ref(false)

watch(
  () => props.modelValue,
  (open) => {
    if (!open) formValid.value = false
  },
)

function handleClose() {
  if (props.loading) return
  emit('update:modelValue', false)
}

function handleSubmit() {
  if (!formValid.value || props.loading) return
  emit('submit')
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    :max-width="maxWidth"
    :persistent="persistent || loading"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <v-card>
      <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
        {{ title }}
      </v-card-title>
      <v-divider />
      <v-form v-model="formValid" @submit.prevent="handleSubmit">
        <v-card-text class="pa-4 d-flex flex-column ga-3">
          <slot />
        </v-card-text>
        <v-divider />
        <v-card-actions class="px-4 py-3">
          <v-spacer />
          <slot name="actions" :valid="formValid" :close="handleClose">
            <v-btn variant="text" :disabled="loading" @click="handleClose">
              {{ cancelText }}
            </v-btn>
            <v-btn
              :color="confirmColor"
              type="submit"
              :loading="loading"
              :disabled="!formValid"
            >
              {{ confirmText }}
            </v-btn>
          </slot>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>
