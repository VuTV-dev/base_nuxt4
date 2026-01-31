<script setup lang="ts">
import { useField } from 'vee-validate'
import type { RobotUpsertRequest } from '~/types/api/robot'
import { robotUpsertSchema } from '~/validations/robot/schemas'
import { useApiForm } from '~/composables/forms/useApiForm'
import { useRobotApi } from '~/composables/robot/useRobotApi'

definePageMeta({
  middleware: 'auth'
})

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
    await robotApi.create(values)
    await navigateTo('/admin/robots')
  }
})

const { apiError, errors, isSubmitting, onSubmit } = form

const { value: name } = useField<string>('name')
const { value: type } = useField<string>('type')
const { value: serialNumber } = useField<string>('serial_number')
const { value: status } = useField<number>('status')
</script>

<template>
  <div class="max-w-xl space-y-4">
    <div>
      <h1 class="text-2xl font-semibold">Robot 新規作成</h1>
      <p class="text-sm text-muted-foreground">/api/admin/robots</p>
    </div>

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
        <UiButton type="submit" :disabled="isSubmitting">保存</UiButton>
        <NuxtLink to="/admin/robots">
          <UiButton type="button" variant="outline">戻る</UiButton>
        </NuxtLink>
      </div>
    </form>
  </div>
</template>
