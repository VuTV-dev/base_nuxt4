<script setup lang="ts">
const route = useRoute()
await navigateTo({ path: '/auth/login', query: route.query })
</script>

<template>
  <div />
</template>
