<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from 'vuetify'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import type { EChartsCoreOption } from 'echarts/core'
import VChart from 'vue-echarts'

use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
])

const props = withDefaults(
  defineProps<{
    option: EChartsCoreOption
    height?: string
  }>(),
  {
    height: '300px',
  },
)

const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)

const themedOption = computed<EChartsCoreOption>(() => {
  const textColor = isDark.value ? '#CBD5E1' : '#475569'
  const borderColor = isDark.value ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)'
  return {
    backgroundColor: 'transparent',
    textStyle: {
      color: textColor,
      fontFamily: 'inherit',
    },
    tooltip: {
      backgroundColor: isDark.value ? '#1E293B' : '#FFFFFF',
      borderColor,
      textStyle: { color: isDark.value ? '#F8FAFC' : '#0F172A' },
    },
    ...props.option,
  }
})
</script>

<template>
  <VChart :option="themedOption" autoresize :style="{ width: '100%', height }" />
</template>
