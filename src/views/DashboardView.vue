<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useTheme } from 'vuetify'
import type { EChartsCoreOption } from 'echarts/core'
import PageHeader from '@/components/PageHeader.vue'
import BaseChart from '@/components/BaseChart.vue'
import { fetchDashboardApi, type DashboardSummary } from '@/api/dashboard'

interface StatCard {
  title: string
  value: string
  change: string
  positive: boolean
  icon: string
  color: string
}

interface ActivityItem {
  id: number
  user: string
  action: string
  module: string
  status: 'success' | 'warning' | 'info'
  time: string
}

const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)

const summary = ref<DashboardSummary>({
  months: [],
  revenue: [],
  orders: [],
  sources: [],
})

const stats: StatCard[] = [
  {
    title: '总用户数',
    value: '12,480',
    change: '+12.5%',
    positive: true,
    icon: 'mdi-account-group-outline',
    color: 'primary',
  },
  {
    title: '本月新增订单',
    value: '3,294',
    change: '+8.2%',
    positive: true,
    icon: 'mdi-cart-outline',
    color: 'success',
  },
  {
    title: '月度营收',
    value: '¥ 482,900',
    change: '+15.4%',
    positive: true,
    icon: 'mdi-currency-cny',
    color: 'info',
  },
  {
    title: '待处理工单',
    value: '18',
    change: '-4.1%',
    positive: false,
    icon: 'mdi-ticket-confirmation-outline',
    color: 'warning',
  },
]

const systemMetrics = [
  { label: 'API 服务可用率', value: 99.8, color: 'success' },
  { label: '存储空间使用率', value: 64, color: 'primary' },
  { label: '任务队列负载', value: 42, color: 'info' },
  { label: '缓存命中率', value: 91, color: 'accent' },
]

const activities: ActivityItem[] = [
  { id: 1, user: '张明', action: '创建了新角色「运营专员」', module: '权限管理', status: 'success', time: '5 分钟前' },
  { id: 2, user: '李雪', action: '导出了 11 月用户增长报表', module: '数据中心', status: 'info', time: '22 分钟前' },
  { id: 3, user: '王强', action: '更新了 Webhook 通知地址', module: '系统设置', status: 'warning', time: '1 小时前' },
  { id: 4, user: '陈静', action: '批量启用了 14 个用户账号', module: '用户管理', status: 'success', time: '2 小时前' },
]

const statusLabelMap: Record<ActivityItem['status'], string> = {
  success: '成功',
  warning: '变更',
  info: '记录',
}

const revenueChartOption = computed<EChartsCoreOption>(() => {
  const splitColor = isDark.value ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)'
  return {
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      textStyle: { color: isDark.value ? '#CBD5E1' : '#475569' },
    },
    grid: { left: 12, right: 16, top: 40, bottom: 12, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: summary.value.months,
      axisLine: { lineStyle: { color: splitColor } },
    },
    yAxis: {
      type: 'value',
      name: '万元',
      splitLine: { lineStyle: { color: splitColor } },
    },
    series: [
      {
        name: '月度营收 (万元)',
        type: 'line',
        smooth: true,
        symbolSize: 7,
        itemStyle: { color: '#2563EB' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(37, 99, 235, 0.28)' },
              { offset: 1, color: 'rgba(37, 99, 235, 0.02)' },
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
    textStyle: { color: isDark.value ? '#CBD5E1' : '#475569' },
  },
  color: ['#2563EB', '#0EA5E9', '#16A34A', '#F59E0B'],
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

onMounted(async () => {
  summary.value = await fetchDashboardApi()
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

    <v-row dense class="mb-3">
      <v-col v-for="stat in stats" :key="stat.title" cols="12" sm="6" lg="3">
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

    <v-row dense class="mb-3">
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
          <v-table density="comfortable">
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
              <tr v-for="item in activities" :key="item.id">
                <td class="font-weight-medium">{{ item.user }}</td>
                <td>{{ item.action }}</td>
                <td class="text-medium-emphasis">{{ item.module }}</td>
                <td>
                  <v-chip :color="item.status" size="x-small" variant="tonal">
                    {{ statusLabelMap[item.status] }}
                  </v-chip>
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
              v-for="(metric, idx) in systemMetrics"
              :key="metric.label"
              :class="{ 'mb-4': idx < systemMetrics.length - 1 }"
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
