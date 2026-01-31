<script setup lang="ts">
import { useAuthChangePasswordForm } from '~/composables/auth/useAuthChangePasswordForm'
import { useForm, useField } from 'vee-validate'
import type { ChangePasswordRequest } from '~/types/api/auth'
import { changePasswordSchema } from '~/validations/auth/schemas'
import { applyValidationErrorsToForm } from '~/utils/apiValidation'

definePageMeta({
  middleware: 'auth'
})

const {
  apiError,
  successMessage,
  isSubmitting,
  onSubmit: submitChange
} = useAuthChangePasswordForm()

const { handleSubmit, setErrors, errors } = useForm<ChangePasswordRequest>({
  validationSchema: changePasswordSchema,
  initialValues: {
    current_password: '',
    password: '',
    password_confirmation: ''
  }
})

const { value: currentPassword } = useField<string>('current_password')
const { value: password } = useField<string>('password')
const { value: passwordConfirmation } = useField<string>('password_confirmation')

const onSubmit = handleSubmit(async (values) => {
  try {
    await submitChange(values)
  } catch (e) {
    if (applyValidationErrorsToForm(e, setErrors)) return
  }
})
</script>

<template>
  <div class="max-w-md">
    <h1 class="text-2xl font-semibold">パスワード変更</h1>
    <p class="mt-1 text-sm text-muted-foreground">現在のパスワードと新しいパスワードを入力してください</p>

    <p v-if="successMessage" class="mt-4 rounded-md border border-border bg-muted p-3 text-sm">
      {{ successMessage }}
    </p>
    <p v-if="apiError" class="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
      {{ apiError }}
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="onSubmit">
      <div class="space-y-2">
        <UiLabel for="current_password">現在のパスワード</UiLabel>
        <UiInput id="current_password" v-model="currentPassword" type="password" autocomplete="current-password" placeholder="********" />
        <p v-if="errors.current_password" class="text-sm text-destructive">{{ errors.current_password }}</p>
      </div>

      <div class="space-y-2">
        <UiLabel for="password">新しいパスワード</UiLabel>
        <UiInput id="password" v-model="password" type="password" autocomplete="new-password" placeholder="********" />
        <p v-if="errors.password" class="text-sm text-destructive">{{ errors.password }}</p>
      </div>

      <div class="space-y-2">
        <UiLabel for="password_confirmation">新しいパスワード（確認）</UiLabel>
        <UiInput id="password_confirmation" v-model="passwordConfirmation" type="password" autocomplete="new-password" placeholder="********" />
        <p v-if="errors.password_confirmation" class="text-sm text-destructive">{{ errors.password_confirmation }}</p>
      </div>

      <UiButton type="submit" :disabled="isSubmitting">変更</UiButton>
    </form>
  </div>
</template>
