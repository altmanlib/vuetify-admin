<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { EChartsCoreOption } from 'echarts/core'
import PageHeader from '@/components/PageHeader.vue'
import BaseChart from '@/components/BaseChart.vue'
import StatusChip from '@/components/StatusChip.vue'
import EmptyState from '@/components/EmptyState.vue'
import { fetchAnalyticsApi, type AnalyticsRangeData } from '@/api/dashboard'
import { exportToCsv } from '@/utils/export'
import { formatNumber } from '@/utils/format'
import { useAppStore } from '@/stores/app'
import { useChartTokens } from '@/composables/useChartTokens'

const appStore = useAppStore()
const { tokens: chartTokens } = useChartTokens()

const range = ref<'7d' | '30d' | '90d'>('7d')
const loading = ref(false)
const data = ref<AnalyticsRangeData>({
  labels: [],
  visits: [],
  conversions: [],
  conversionRate: [],
  channels: [],
})

async function loadData() {
  loading.value = true
  try {
    data.value = await fetchAnalyticsApi(range.value)
  } finally {
    loading.value = false
  }
}

watch(range, loadData, { immediate: true })

const comboOption = computed<EChartsCoreOption>(() => {
  const t = chartTokens.value
  return {
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
    },
    grid: { left: 12, right: 16, top: 44, bottom: 12, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.value.labels,
      axisLine: { lineStyle: { color: t.splitLineColor } },
    },
    yAxis: [
      {
        type: 'value',
        name: '访问/转化',
        splitLine: { lineStyle: { color: t.splitLineColor } },
      },
      {
        type: 'value',
        name: '转化率 %',
        min: 0,
        max: 12,
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '访问量',
        type: 'bar',
        barMaxWidth: 28,
        itemStyle: { color: t.primary, borderRadius: t.barRadius },
        data: data.value.visits,
      },
      {
        name: '转化数',
        type: 'bar',
        barMaxWidth: 28,
        itemStyle: { color: t.accent, borderRadius: t.barRadius },
        data: data.value.conversions,
      },
      {
        name: '转化率 (%)',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        itemStyle: { color: t.success },
        data: data.value.conversionRate,
      },
    ],
  }
})

function handleExport() {
  exportToCsv(`analytics-${range.value}`, data.value.channels, [
    { key: 'channel', label: '渠道' },
    { key: 'visits', label: '访问量' },
    { key: 'signups', label: '注册转化' },
    { key: 'rate', label: '转化率' },
    { key: 'revenue', label: '贡献营收' },
  ])
  appStore.notify('渠道分析报表已导出为 CSV', 'success')
}
</script>

<template>
  <div>
    <PageHeader title="数据分析" subtitle="多维度流量、转化率趋势与渠道效果分析">
      <template #actions>
        <v-btn-toggle v-model="range" mandatory color="primary">
          <v-btn value="7d">近 7 天</v-btn>
          <v-btn value="30d">近 30 天</v-btn>
          <v-btn value="90d">近 90 天</v-btn>
        </v-btn-toggle>
        <v-btn
          variant="outlined"
          color="secondary"
          prepend-icon="mdi-download-outline"
          @click="handleExport"
        >
          导出报表
        </v-btn>
      </template>
    </PageHeader>

    <v-card class="mb-4" :loading="loading">
      <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
        访问量与转化率趋势
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-3">
        <BaseChart :option="comboOption" height="300px" />
      </v-card-text>
    </v-card>

    <v-card>
      <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
        渠道转化明细
      </v-card-title>
      <v-divider />
      <v-table v-if="data.channels.length > 0">
        <thead>
          <tr>
            <th>渠道名称</th>
            <th class="text-right">访问量</th>
            <th class="text-right">注册转化</th>
            <th class="text-right">转化率</th>
            <th class="text-right">贡献营收</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in data.channels" :key="row.channel">
            <td class="font-weight-medium">{{ row.channel }}</td>
            <td class="text-right">{{ formatNumber(row.visits) }}</td>
            <td class="text-right">{{ formatNumber(row.signups) }}</td>
            <td class="text-right">
              <StatusChip color="success" :label="row.rate" />
            </td>
            <td class="text-right font-weight-medium">{{ row.revenue }}</td>
          </tr>
        </tbody>
      </v-table>
      <EmptyState v-else title="暂无渠道数据" description="当前时间范围内没有可展示的渠道转化明细" />
    </v-card>
  </div>
</template>
