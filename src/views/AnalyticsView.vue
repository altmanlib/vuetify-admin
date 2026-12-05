<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useTheme } from 'vuetify'
import type { EChartsCoreOption } from 'echarts/core'
import PageHeader from '@/components/PageHeader.vue'
import BaseChart from '@/components/BaseChart.vue'
import { fetchAnalyticsApi, type AnalyticsRangeData } from '@/api/dashboard'
import { exportToCsv } from '@/utils/export'
import { useAppStore } from '@/stores/app'

const theme = useTheme()
const appStore = useAppStore()
const isDark = computed(() => theme.global.current.value.dark)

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
  const splitColor = isDark.value ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)'
  return {
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      textStyle: { color: isDark.value ? '#CBD5E1' : '#475569' },
    },
    grid: { left: 12, right: 16, top: 44, bottom: 12, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.value.labels,
      axisLine: { lineStyle: { color: splitColor } },
    },
    yAxis: [
      {
        type: 'value',
        name: '访问/转化',
        splitLine: { lineStyle: { color: splitColor } },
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
        itemStyle: { color: '#2563EB', borderRadius: [6, 6, 0, 0] },
        data: data.value.visits,
      },
      {
        name: '转化数',
        type: 'bar',
        barMaxWidth: 28,
        itemStyle: { color: '#0EA5E9', borderRadius: [6, 6, 0, 0] },
        data: data.value.conversions,
      },
      {
        name: '转化率 (%)',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        itemStyle: { color: '#16A34A' },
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
        <v-btn-toggle
          v-model="range"
          mandatory
          density="compact"
          color="primary"
          style="height: 36px"
        >
          <v-btn value="7d" size="small">近 7 天</v-btn>
          <v-btn value="30d" size="small">近 30 天</v-btn>
          <v-btn value="90d" size="small">近 90 天</v-btn>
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
      <v-table density="comfortable">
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
            <td class="text-right">{{ row.visits.toLocaleString() }}</td>
            <td class="text-right">{{ row.signups.toLocaleString() }}</td>
            <td class="text-right">
              <v-chip color="success" size="x-small" variant="tonal">{{ row.rate }}</v-chip>
            </td>
            <td class="text-right font-weight-medium">{{ row.revenue }}</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </div>
</template>
