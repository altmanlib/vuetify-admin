import { describe, expect, it } from 'vitest'
import { buildCsvContent } from '../export'

describe('buildCsvContent', () => {
  it('prepends UTF-8 BOM and formats rows with custom formatters', () => {
    const rows = [
      { id: 1, name: '张明', active: true },
      { id: 2, name: '李"雪",测试', active: false },
    ]
    const csv = buildCsvContent(rows, [
      { key: 'id', label: 'ID' },
      { key: 'name', label: '姓名' },
      { key: 'active', label: '状态', format: (v) => (v ? '正常' : '禁用') },
    ])

    expect(csv.startsWith('\uFEFF')).toBe(true)
    const lines = csv.slice(1).split('\r\n')
    expect(lines).toEqual([
      'ID,姓名,状态',
      '1,张明,正常',
      '2,"李""雪"",测试",禁用',
    ])
  })
})
