import { isMockEnabled, request } from '@/utils/request'

export interface DashboardStat {
  title: string
  value: string
  change: string
  positive: boolean
  icon: string
  color: string
}

export interface SystemMetric {
  label: string
  value: number
  color: string
}

export interface ActivityItem {
  id: number
  user: string
  action: string
  module: string
  status: 'success' | 'warning' | 'info'
  time: string
}

export interface DashboardSummary {
  stats: DashboardStat[]
  systemMetrics: SystemMetric[]
  activities: ActivityItem[]
  months: string[]
  revenue: number[]
  orders: number[]
  sources: Array<{ name: string; value: number }>
}

export interface AnalyticsRangeData {
  labels: string[]
  visits: number[]
  conversions: number[]
  conversionRate: number[]
  channels: Array<{ channel: string; visits: number; signups: number; rate: string; revenue: string }>
}

const ANALYTICS_MOCK: Record<'7d' | '30d' | '90d', AnalyticsRangeData> = {
  '7d': {
    labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    visits: [1820, 2140, 1980, 2560, 2890, 2310, 2640],
    conversions: [142, 168, 155, 210, 248, 190, 218],
    conversionRate: [7.8, 7.9, 7.8, 8.2, 8.6, 8.2, 8.3],
    channels: [
      { channel: '自然搜索', visits: 6420, signups: 540, rate: '8.4%', revenue: '¥ 124,600' },
      { channel: '直接访问', visits: 4180, signups: 342, rate: '8.2%', revenue: '¥ 86,200' },
      { channel: '内容推广', visits: 3290, signups: 268, rate: '8.1%', revenue: '¥ 63,800' },
      { channel: '合作伙伴', visits: 2450, signups: 181, rate: '7.4%', revenue: '¥ 41,900' },
    ],
  },
  '30d': {
    labels: ['第 1 周', '第 2 周', '第 3 周', '第 4 周'],
    visits: [14200, 16800, 15900, 19400],
    conversions: [1120, 1380, 1295, 1640],
    conversionRate: [7.9, 8.2, 8.1, 8.5],
    channels: [
      { channel: '自然搜索', visits: 25400, signups: 2180, rate: '8.6%', revenue: '¥ 482,900' },
      { channel: '直接访问', visits: 17600, signups: 1410, rate: '8.0%', revenue: '¥ 312,400' },
      { channel: '内容推广', visits: 13800, signups: 1090, rate: '7.9%', revenue: '¥ 248,100' },
      { channel: '合作伙伴', visits: 9500, signups: 755, rate: '7.9%', revenue: '¥ 169,500' },
    ],
  },
  '90d': {
    labels: ['10 月', '11 月', '12 月'],
    visits: [54200, 62800, 71400],
    conversions: [4210, 5120, 6080],
    conversionRate: [7.8, 8.2, 8.5],
    channels: [
      { channel: '自然搜索', visits: 76200, signups: 6520, rate: '8.6%', revenue: '¥ 1,420,000' },
      { channel: '直接访问', visits: 51400, signups: 4160, rate: '8.1%', revenue: '¥ 926,000' },
      { channel: '内容推广', visits: 38200, signups: 2980, rate: '7.8%', revenue: '¥ 684,000' },
      { channel: '合作伙伴', visits: 22600, signups: 1750, rate: '7.7%', revenue: '¥ 398,000' },
    ],
  },
}

export async function fetchDashboardApi(): Promise<DashboardSummary> {
  if (isMockEnabled) {
    return {
      stats: [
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
      ],
      systemMetrics: [
        { label: 'API 服务可用率', value: 99.8, color: 'success' },
        { label: '存储空间使用率', value: 64, color: 'primary' },
        { label: '任务队列负载', value: 42, color: 'info' },
        { label: '缓存命中率', value: 91, color: 'accent' },
      ],
      activities: [
        { id: 1, user: '张明', action: '创建了新角色「运营专员」', module: '权限管理', status: 'success', time: '5 分钟前' },
        { id: 2, user: '李雪', action: '导出了 11 月用户增长报表', module: '数据中心', status: 'info', time: '22 分钟前' },
        { id: 3, user: '王强', action: '更新了 Webhook 通知地址', module: '系统设置', status: 'warning', time: '1 小时前' },
        { id: 4, user: '陈静', action: '批量启用了 14 个用户账号', module: '用户管理', status: 'success', time: '2 小时前' },
      ],
      months: ['7 月', '8 月', '9 月', '10 月', '11 月', '12 月'],
      revenue: [28.4, 32.1, 35.8, 39.2, 43.6, 48.3],
      orders: [1920, 2180, 2410, 2690, 2980, 3294],
      sources: [
        { name: '自然搜索', value: 42 },
        { name: '直接访问', value: 26 },
        { name: '内容推广', value: 19 },
        { name: '渠道合作', value: 13 },
      ],
    }
  }
  return request<DashboardSummary>({ url: '/dashboard/summary', method: 'GET' })
}

export async function fetchAnalyticsApi(range: '7d' | '30d' | '90d'): Promise<AnalyticsRangeData> {
  if (isMockEnabled) {
    return ANALYTICS_MOCK[range]
  }
  return request<AnalyticsRangeData>({
    url: '/analytics/overview',
    method: 'GET',
    params: { range },
  })
}
