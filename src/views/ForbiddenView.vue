<template>
  <div class="d-flex flex-column align-center justify-center text-center py-16">
    <v-avatar color="warning" variant="tonal" size="72" class="mb-4">
      <v-icon icon="mdi-lock-alert-outline" size="38" />
    </v-avatar>
    <h1 class="text-headline-medium font-weight-bold mb-2">403 · 无权访问</h1>
    <p class="text-body-medium text-medium-emphasis mb-6" style="max-width: 420px">
      当前角色暂无权限访问该页面。您可以在右上角切换演示角色，或联系管理员开通相应权限。
    </p>
    <v-btn color="primary" prepend-icon="mdi-home-outline" to="/dashboard">
      返回仪表盘
    </v-btn>
  </div>
</template>
