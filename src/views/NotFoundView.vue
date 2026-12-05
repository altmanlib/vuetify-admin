<template>
  <v-main class="d-flex align-center justify-center pa-4">
    <div class="text-center">
      <v-avatar color="primary" variant="tonal" size="72" class="mb-4">
        <v-icon icon="mdi-compass-off-outline" size="38" />
      </v-avatar>
      <h1 class="text-headline-medium font-weight-bold mb-2">404 · 页面不存在</h1>
      <p class="text-body-medium text-medium-emphasis mb-6">
        您访问的地址不存在或已被移除，请检查链接后重试。
      </p>
      <v-btn color="primary" prepend-icon="mdi-arrow-left" to="/dashboard">
        回到首页
      </v-btn>
    </div>
  </v-main>
</template>
