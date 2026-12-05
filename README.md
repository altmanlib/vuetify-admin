# Vuetify Admin

基于 **Vue 3 + Vuetify 4 + Vite 8 + TypeScript + Pinia 4 + Vue Router 5 + Axios + ECharts 6** 的生产级管理后台脚手架项目。

## 内置特性

- **响应式布局与中文语言包**：桌面端可折叠 Rail 侧边栏、移动端抽屉、动态面包屑、浅色/深色主题持久化、Vuetify 内置 `zhHans` 中文组件文案
- **快捷交互体验**：全局 `⌘K / Ctrl+K` 命令面板（支持键盘导航跳页/切主题/切角色）、路由切换顶部进度条、全局命令式确认框 (`confirm()`)、全局 Snackbar 通知
- **请求层与 Mock 开关**：`axios` 拦截器封装（自动注入 Bearer Token、统一错误提示、401 自动登出），通过 `.env` 中的 `VITE_USE_MOCK=true/false` 一键切换演示数据或真实后端接口
- **RBAC 权限体系**：路由守卫 + 侧边栏菜单过滤 + `v-permission` 按钮指令 + `usePermission()` 组合式函数，支持登录页与顶栏随时切换演示角色（超级管理员 / 编辑人员 / 只读访客）
- **数据可视化与导出**：基于 `echarts` + `vue-echarts` 的主题自适应图表组件 `BaseChart`，以及带 UTF-8 BOM 的 CSV 导出工具
- **工程化与部署**：Vite `manualChunks` 拆包、`Vitest` 单元测试、`Dockerfile` + `nginx.conf`（已配置 SPA History 回退与静态资源缓存）

## 快速开始

```bash
bun install
bun run dev
```

默认访问地址：`http://localhost:3000`

## 常用命令

- `bun run dev`：启动本地开发服务器
- `bun run test`：运行 Vitest 单元测试
- `bun run typecheck`：运行 `vue-tsc` 类型检查
- `bun run build`：类型检查并构建生产包
- `bun run preview`：预览生产构建结果

## Docker 部署

```bash
docker build -t vuetify-admin .
docker run -d -p 8080:80 vuetify-admin
```

## 环境变量

复制 `.env.example` 为 `.env.local` 按需修改：

```env
VITE_APP_TITLE=Vuetify Admin
VITE_API_BASE_URL=/api
VITE_USE_MOCK=true
```
