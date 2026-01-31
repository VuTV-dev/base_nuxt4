<script setup lang="ts">
import { useAuthLoginForm } from '~/composables/auth/useAuthLoginForm'
import { useForm, useField } from 'vee-validate'
import type { LoginRequest } from '~/types/api/auth'
import { loginSchema } from '~/validations/auth/schemas'
import { applyValidationErrorsToForm } from '~/utils/apiValidation'

const { apiError, isSubmitting, onSubmit: submitLogin } = useAuthLoginForm()

const { handleSubmit, errors, setErrors } = useForm<LoginRequest>({
  validationSchema: loginSchema,
  initialValues: {
    email: '',
    password: ''
  }
})

const { value: email } = useField<string>('email')
const { value: password } = useField<string>('password')

const onSubmit = handleSubmit(async (values) => {
  try {
    await submitLogin(values)
  } catch (e) {
    if (applyValidationErrorsToForm(e, setErrors)) return
  }
})
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="mx-auto flex min-h-screen max-w-md items-center px-6">
      <div class="w-full rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
        <h1 class="text-xl font-semibold">ログイン</h1>
        <p class="mt-1 text-sm text-muted-foreground">管理画面にサインインしてください</p>

        <p v-if="apiError" class="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {{ apiError }}
        </p>

        <form class="mt-6 space-y-4" novalidate @submit.prevent="onSubmit">
          <div class="space-y-2">
            <UiLabel for="email">メールアドレス</UiLabel>

            <UiInput
              id="email"
              v-model="email"
              type="email"
              autocomplete="email"
              placeholder="name@example.com"
            />

            <p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p>
          </div>

          <div class="space-y-2">
            <UiLabel for="password">パスワード</UiLabel>

            <UiInput
              id="password"
              v-model="password"
              type="password"
              autocomplete="current-password"
              placeholder="********"
            />

            <p v-if="errors.password" class="text-sm text-destructive">{{ errors.password }}</p>
          </div>

          <UiButton class="w-full" type="submit" :disabled="isSubmitting">ログイン</UiButton>
        </form>

        <div class="mt-4 flex items-center justify-between text-sm">
          <NuxtLink class="text-muted-foreground hover:text-foreground" to="/auth/forgot-pass">パスワードを忘れた</NuxtLink>
          <NuxtLink class="text-muted-foreground hover:text-foreground" to="/auth/register">新規登録</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
