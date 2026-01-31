<script setup lang="ts">
import { useRobotApi } from '~/composables/robot/useRobotApi'
import type { Robot } from '~/types/api/robot'

definePageMeta({
  middleware: 'auth'
})

const robotApi = useRobotApi()

const page = ref(1)
const perPage = ref(15)
const name = ref('')

const { data, pending, refresh, error } = await useAsyncData(
  () => `robots:${page.value}:${perPage.value}:${name.value}`,
  async () => {
    const query: Record<string, any> = {
      page: page.value,
      per_page: perPage.value
    }

    const trimmedName = name.value.trim()
    if (trimmedName) query.filter = { name: trimmedName }

    const res = await robotApi.search(query)
    return res
  },
  {
    watch: [page, perPage, name]
  }
)

const robots = computed<Robot[]>(() => data.value?.data ?? [])

const onDelete = async (id: number) => {
  const ok = confirm('削除してもよろしいですか？')
  if (!ok) return

  await robotApi.remove(id)
  await refresh()
}

const onSearch = async () => {
  page.value = 1
  await refresh()
}

const onClear = async () => {
  name.value = ''
  page.value = 1
  await refresh()
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Robots</h1>
        <p class="text-sm text-muted-foreground">Admin Robot CRUD</p>
      </div>

      <NuxtLink to="/admin/robots/new">
        <UiButton>新規作成</UiButton>
      </NuxtLink>
    </div>

    <AppFilterTable
      v-model:page="page"
      v-model:perPage="perPage"
      :pending="pending"
      :total="data?.total"
      :last-page="data?.last_page"
      @search="onSearch"
      @reset="onClear"
    >
      <template #filters>
        <div class="space-y-2">
          <UiLabel for="name">Search (Name)</UiLabel>
          <UiInput id="name" v-model="name" placeholder="Robot name" />
        </div>
      </template>

      <div v-if="error" class="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
        {{ String(error) }}
      </div>

      <div class="rounded-lg border bg-card text-card-foreground">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="border-b bg-muted/40">
              <tr>
                <th class="px-3 py-2 text-left font-medium">ID</th>
                <th class="px-3 py-2 text-left font-medium">Name</th>
                <th class="px-3 py-2 text-left font-medium">Type</th>
                <th class="px-3 py-2 text-left font-medium">Serial</th>
                <th class="px-3 py-2 text-left font-medium">Status</th>
                <th class="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="pending">
                <td class="px-3 py-3 text-muted-foreground" colspan="6">Loading...</td>
              </tr>

              <tr v-else-if="robots.length === 0">
                <td class="px-3 py-3 text-muted-foreground" colspan="6">No robots.</td>
              </tr>

              <tr v-for="r in robots" :key="r.id" class="border-b last:border-b-0">
                <td class="px-3 py-2">{{ r.id }}</td>
                <td class="px-3 py-2">{{ r.name }}</td>
                <td class="px-3 py-2">{{ r.type }}</td>
                <td class="px-3 py-2 font-mono">{{ r.serial_number }}</td>
                <td class="px-3 py-2">{{ r.status }}</td>
                <td class="px-3 py-2 text-right">
                  <div class="flex justify-end gap-2">
                    <NuxtLink :to="`/admin/robots/${r.id}`">
                      <UiButton variant="outline" size="sm">編集</UiButton>
                    </NuxtLink>
                    <UiButton variant="destructive" size="sm" @click="onDelete(r.id)">削除</UiButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </AppFilterTable>
  </div>
</template>
