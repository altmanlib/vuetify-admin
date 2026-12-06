<script setup lang="ts">
import { computed } from "vue";

export interface StatusChipMeta {
  label: string;
  color: string;
}

const props = defineProps<{ value?: string; map?: Record<string, StatusChipMeta>; color?: string; label?: string }>();

const resolvedColor = computed(() => {
  if (props.color) return props.color;
  if (props.value && props.map?.[props.value]) {
    return props.map[props.value]!.color;
  }
  return "secondary";
});

const resolvedLabel = computed(() => {
  if (props.label) return props.label;
  if (props.value && props.map?.[props.value]) {
    return props.map[props.value]!.label;
  }
  return props.value ?? "";
});
</script>

<template>
  <v-chip :color="resolvedColor" size="x-small" variant="tonal">
    <slot>{{ resolvedLabel }}</slot>
  </v-chip>
</template>
