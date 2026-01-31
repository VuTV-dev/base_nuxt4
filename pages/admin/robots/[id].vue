<script setup lang="ts">
import { useField, useFormContext } from 'vee-validate'
import type { Robot, RobotUpsertRequest } from '~/types/api/robot'
import { robotUpsertSchema } from '~/validations/robot/schemas'
import { useApiForm } from '~/composables/forms/useApiForm'
import { useRobotApi } from '~/composables/robot/useRobotApi'

definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const id = String(route.params.id)

const robotApi = useRobotApi()

const form = useApiForm<RobotUpsertRequest>({
  validationSchema: robotUpsertSchema,
  initialValues: {
    name: '',
    type: '',
    serial_number: '',
    status: 0
  },
  submit: async (values) => {
    await robotApi.update(id, values)
    await navigateTo('/admin/robots')
  }
})

const { apiError, errors, isSubmitting, onSubmit } = form

const { setFieldValue } = useFormContext<RobotUpsertRequest>()

const { value: name } = useField<string>('name')
const { value: type } = useField<string>('type')
const { value: serialNumber } = useField<string>('serial_number')
const { value: status } = useField<number>('status')

const loading = ref(true)
const robot = ref<Robot | null>(null)

onMounted(async () => {
  try {
    loading.value = true
    const data = await robotApi.getDetail(id)
    robot.value = data

    setFieldValue('name', data.name)
    setFieldValue('type', data.type)
    setFieldValue('serial_number', data.serial_number)
    setFieldValue('status', data.status)
  } finally {
    loading.value = false
  }
})

const onDelete = async () => {
  const ok = confirm('削除してもよろしいですか？')
  if (!ok) return

  await robotApi.remove(id)
  await navigateTo('/admin/robots')
}
</script>

<template>
  <div class="max-w-xl space-y-4">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold">Robot 編集</h1>
        <p class="text-sm text-muted-foreground">ID: {{ id }}</p>
      </div>

      <UiButton variant="destructive" :disabled="loading" @click="onDelete">削除</UiButton>
    </div>

    <div v-if="loading" class="text-sm text-muted-foreground">Loading...</div>

    <p v-if="apiError" class="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
      {{ apiError }}
    </p>

    <form class="space-y-4" novalidate @submit.prevent="onSubmit">
      <div class="space-y-2">
        <UiLabel for="name">Name</UiLabel>
        <UiInput id="name" v-model="name" placeholder="Robot name" />
        <p v-if="errors.name" class="text-sm text-destructive">{{ errors.name }}</p>
      </div>

      <div class="space-y-2">
        <UiLabel for="type">Type</UiLabel>
        <UiInput id="type" v-model="type" placeholder="Type" />
        <p v-if="errors.type" class="text-sm text-destructive">{{ errors.type }}</p>
      </div>

      <div class="space-y-2">
        <UiLabel for="serial_number">Serial Number</UiLabel>
        <UiInput id="serial_number" v-model="serialNumber" placeholder="SN-0001" />
        <p v-if="errors.serial_number" class="text-sm text-destructive">{{ errors.serial_number }}</p>
      </div>

      <div class="space-y-2">
        <UiLabel for="status">Status</UiLabel>
        <select
          id="status"
          v-model.number="status"
          class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option :value="0">0</option>
          <option :value="1">1</option>
        </select>
        <p v-if="errors.status" class="text-sm text-destructive">{{ errors.status }}</p>
      </div>

      <div class="flex gap-2">
        <UiButton type="submit" :disabled="isSubmitting">更新</UiButton>
        <NuxtLink to="/admin/robots">
          <UiButton type="button" variant="outline">戻る</UiButton>
        </NuxtLink>
      </div>
    </form>

    <div v-if="robot" class="rounded-lg border bg-card p-4 text-sm text-card-foreground">
      <div class="font-medium">Raw</div>
      <pre class="mt-2 overflow-auto text-xs">{{ robot }}</pre>
    </div>
  </div>
</template>
