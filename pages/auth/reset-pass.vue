<script setup lang="ts">
import { useAuthResetPasswordForm } from '~/composables/auth/useAuthResetPasswordForm'
import { useForm, useField } from 'vee-validate'
import type { ResetPasswordRequest } from '~/types/api/auth'
import { resetPasswordSchema } from '~/validations/auth/schemas'
import { applyValidationErrorsToForm } from '~/utils/apiValidation'

const route = useRoute()

const {
  apiError,
  successMessage,
  isSubmitting,
  onSubmit: submitReset
} = useAuthResetPasswordForm()

const { handleSubmit, setFieldValue, setErrors, errors } = useForm<ResetPasswordRequest>({
  validationSchema: resetPasswordSchema,
  initialValues: {
    email: '',
    token: '',
    password: '',
    password_confirmation: ''
  }
})

onMounted(() => {
  if (typeof route.query.email === 'string') setFieldValue('email', route.query.email)
  if (typeof route.query.token === 'string') setFieldValue('token', route.query.token)
})

const { value: email } = useField<string>('email')
const { value: token } = useField<string>('token')
const { value: password } = useField<string>('password')
const { value: passwordConfirmation } = useField<string>('password_confirmation')

const onSubmit = handleSubmit(async (values) => {
  try {
    await submitReset(values)
  } catch (e) {
    if (applyValidationErrorsToForm(e, setErrors)) return
  }
})
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="mx-auto flex min-h-screen max-w-md items-center px-6">
      <div class="w-full rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
        <h1 class="text-xl font-semibold">パスワードリセット</h1>
        <p class="mt-1 text-sm text-muted-foreground">新しいパスワードを設定します</p>

        <p v-if="apiError" class="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {{ apiError }}
        </p>

        <form class="mt-6 space-y-4" @submit.prevent="onSubmit">
          <div class="space-y-2">
            <UiLabel for="email">メールアドレス</UiLabel>
            <UiInput id="email" v-model="email" type="email" autocomplete="email" placeholder="name@example.com" />
            <p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p>
          </div>

          <div class="space-y-2">
            <UiLabel for="token">トークン</UiLabel>
            <UiInput id="token" v-model="token" autocomplete="one-time-code" placeholder="token" />
            <p v-if="errors.token" class="text-sm text-destructive">{{ errors.token }}</p>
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

          <UiButton class="w-full" type="submit" :disabled="isSubmitting">更新</UiButton>
        </form>

        <div class="mt-4 text-sm">
          <NuxtLink class="text-muted-foreground hover:text-foreground" to="/auth/login">ログインへ戻る</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
