<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const auth = useAuth()

const onLogout = async () => {
  await auth.apiLogout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-2xl font-semibold">Admin</h1>
    <p class="text-muted-foreground">ログイン済みユーザーのみアクセス可能</p>

    <div class="rounded-lg border bg-card p-4 text-card-foreground">
      <div class="text-sm">token: <span class="font-mono">{{ auth.token ?? 'null' }}</span></div>
    </div>

    <UiButton variant="outline" @click="onLogout">ログアウト</UiButton>
  </div>
</template>
