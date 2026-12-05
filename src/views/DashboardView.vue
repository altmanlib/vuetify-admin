<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { EChartsCoreOption } from 'echarts/core'
import PageHeader from '@/components/PageHeader.vue'
import BaseChart from '@/components/BaseChart.vue'
import StatusChip, { type StatusChipMeta } from '@/components/StatusChip.vue'
import {
  fetchDashboardApi,
  type ActivityItem,
  type DashboardSummary,
} from '@/api/dashboard'
import { useAsyncAction } from '@/composables/useAsyncAction'
import { useChartTokens } from '@/composables/useChartTokens'

const { tokens: chartTokens, hexToRgba } = useChartTokens()

const summary = ref<DashboardSummary>({
  stats: [],
  systemMetrics: [],
  activities: [],
  months: [],
  revenue: [],
  orders: [],
  sources: [],
})

const activityStatusMap: Record<ActivityItem['status'], StatusChipMeta> = {
  success: { label: '成功', color: 'success' },
  warning: { label: '变更', color: 'warning' },
  info: { label: '记录', color: 'info' },
}

const revenueChartOption = computed<EChartsCoreOption>(() => {
  const t = chartTokens.value
  return {
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
    },
    grid: { left: 12, right: 16, top: 40, bottom: 12, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: summary.value.months,
      axisLine: { lineStyle: { color: t.splitLineColor } },
    },
    yAxis: {
      type: 'value',
      name: '万元',
      splitLine: { lineStyle: { color: t.splitLineColor } },
    },
    series: [
      {
        name: '月度营收 (万元)',
        type: 'line',
        smooth: true,
        symbolSize: 7,
        itemStyle: { color: t.primary },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: hexToRgba(t.primary, 0.28) },
              { offset: 1, color: hexToRgba(t.primary, 0.02) },
            ],
          },
        },
        data: summary.value.revenue,
      },
    ],
  }
})

const sourceChartOption = computed<EChartsCoreOption>(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
  legend: {
    bottom: 0,
  },
  series: [
    {
      name: '流量来源',
      type: 'pie',
      radius: ['52%', '74%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      label: { show: false },
      data: summary.value.sources,
    },
  ],
}))

const { run: loadDashboard } = useAsyncAction(
  async () => {
    summary.value = await fetchDashboardApi()
  },
  { errorMessage: '获取仪表盘数据失败' },
)

onMounted(() => {
  void loadDashboard()
})
</script>

<template>
  <div>
    <PageHeader title="仪表盘" subtitle="查看核心业务指标、趋势图表与系统运行概览">
      <template #actions>
        <v-btn variant="outlined" color="secondary" prepend-icon="mdi-chart-areaspline" to="/analytics">
          数据分析
        </v-btn>
        <v-btn
          v-permission="'user:read'"
          color="primary"
          prepend-icon="mdi-account-group-outline"
          to="/users"
        >
          管理用户
        </v-btn>
      </template>
    </PageHeader>

    <v-row dense class="mb-4">
      <v-col v-for="stat in summary.stats" :key="stat.title" cols="12" sm="6" lg="3">
        <v-card class="pa-4">
          <div class="d-flex align-start justify-space-between">
            <div>
              <div class="text-body-small text-medium-emphasis">{{ stat.title }}</div>
              <div class="text-headline-small font-weight-bold mt-1">{{ stat.value }}</div>
            </div>
            <v-avatar :color="stat.color" variant="tonal" size="38" rounded="lg">
              <v-icon :icon="stat.icon" size="20" />
            </v-avatar>
          </div>
          <div class="d-flex align-center mt-3">
            <v-chip
              :color="stat.positive ? 'success' : 'warning'"
              size="x-small"
              variant="tonal"
              class="font-weight-medium"
            >
              {{ stat.change }}
            </v-chip>
            <span class="text-body-small text-medium-emphasis ml-2">较上月</span>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row dense class="mb-4">
      <v-col cols="12" lg="8">
        <v-card>
          <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
            近 6 个月营收趋势
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-3">
            <BaseChart :option="revenueChartOption" height="260px" />
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="h-100">
          <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
            用户流量来源占比
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-3">
            <BaseChart :option="sourceChartOption" height="260px" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row dense>
      <v-col cols="12" lg="8">
        <v-card>
          <v-card-title class="d-flex align-center justify-space-between px-4 py-3">
            <span class="text-title-small font-weight-bold">近期操作日志</span>
            <v-btn variant="text" size="small" color="primary" to="/users">
              查看全部
            </v-btn>
          </v-card-title>
          <v-divider />
          <v-table>
            <thead>
              <tr>
                <th>操作人</th>
                <th>内容</th>
                <th>模块</th>
                <th>状态</th>
                <th class="text-right">时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in summary.activities" :key="item.id">
                <td class="font-weight-medium">{{ item.user }}</td>
                <td>{{ item.action }}</td>
                <td class="text-medium-emphasis">{{ item.module }}</td>
                <td>
                  <StatusChip :value="item.status" :map="activityStatusMap" />
                </td>
                <td class="text-right text-medium-emphasis text-body-small">{{ item.time }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="h-100">
          <v-card-title class="px-4 py-3 text-title-small font-weight-bold">
            系统健康度
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-4">
            <div
              v-for="(metric, idx) in summary.systemMetrics"
              :key="metric.label"
              :class="{ 'mb-4': idx < summary.systemMetrics.length - 1 }"
            >
              <div class="d-flex justify-space-between text-body-medium mb-1">
                <span>{{ metric.label }}</span>
                <span class="font-weight-medium">{{ metric.value }}%</span>
              </div>
              <v-progress-linear
                :model-value="metric.value"
                :color="metric.color"
                height="8"
                rounded
              />
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>
