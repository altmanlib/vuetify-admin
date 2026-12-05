<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string
    title?: string
    description?: string
    actionText?: string
    actionIcon?: string
  }>(),
  {
    icon: 'mdi-inbox-outline',
    title: '暂无数据',
  },
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="d-flex flex-column align-center justify-center text-center py-10 px-4">
    <v-avatar color="secondary" variant="tonal" size="48" rounded="lg" class="mb-3">
      <v-icon :icon="icon" size="24" />
    </v-avatar>
    <div class="text-title-small font-weight-medium">{{ title }}</div>
    <p v-if="description" class="text-body-small text-medium-emphasis mt-1">
      {{ description }}
    </p>
    <div v-if="actionText || $slots.actions" class="mt-4">
      <slot name="actions">
        <v-btn
          color="primary"
          size="small"
          :prepend-icon="actionIcon"
          @click="emit('action')"
        >
          {{ actionText }}
        </v-btn>
      </slot>
    </div>
  </div>
</template>
