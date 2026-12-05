<script setup lang="ts">
import { computed } from 'vue'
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
import { useChartTokens } from '@/composables/useChartTokens'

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

const { tokens } = useChartTokens()

const themedOption = computed<EChartsCoreOption>(() => {
  const t = tokens.value
  const baseTooltip = {
    backgroundColor: t.surface,
    borderColor: t.borderColor,
    borderWidth: 1,
    padding: [10, 12],
    extraCssText: t.tooltipExtraCssText,
    textStyle: { color: t.tooltipTextColor, fontFamily: t.bodyFont },
  }
  const userTooltip = props.option.tooltip as Record<string, unknown> | undefined
  const mergedTooltip =
    userTooltip && !Array.isArray(userTooltip) && typeof userTooltip === 'object'
      ? {
          ...baseTooltip,
          ...userTooltip,
          textStyle: {
            ...baseTooltip.textStyle,
            ...(userTooltip.textStyle && typeof userTooltip.textStyle === 'object'
              ? (userTooltip.textStyle as Record<string, unknown>)
              : {}),
          },
        }
      : userTooltip ?? baseTooltip

  const userLegend = props.option.legend as Record<string, unknown> | undefined
  const mergedLegend =
    userLegend && !Array.isArray(userLegend) && typeof userLegend === 'object'
      ? {
          icon: 'roundRect',
          itemWidth: 10,
          itemHeight: 10,
          itemGap: 14,
          ...userLegend,
          textStyle: {
            color: t.textColor,
            ...(userLegend.textStyle && typeof userLegend.textStyle === 'object'
              ? (userLegend.textStyle as Record<string, unknown>)
              : {}),
          },
        }
      : userLegend

  return {
    backgroundColor: 'transparent',
    color: t.palette,
    textStyle: {
      color: t.textColor,
      fontFamily: t.bodyFont,
    },
    ...props.option,
    tooltip: mergedTooltip,
    ...(mergedLegend !== undefined ? { legend: mergedLegend } : {}),
  }
})
</script>

<template>
  <VChart :option="themedOption" autoresize :style="{ width: '100%', height }" />
</template>
