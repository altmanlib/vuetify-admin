<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-4">
    <div>
      <h1 class="text-title-large font-weight-bold">{{ title }}</h1>
      <p v-if="subtitle" class="text-body-medium text-medium-emphasis mt-1">
        {{ subtitle }}
      </p>
    </div>
    <div v-if="$slots.actions" class="d-flex flex-wrap align-center ga-2">
      <slot name="actions" />
    </div>
  </div>
</template>
