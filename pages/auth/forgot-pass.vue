<script setup lang="ts">
import { useAuthForgotPasswordForm } from '~/composables/auth/useAuthForgotPasswordForm'
import { useForm, useField } from 'vee-validate'
import type { ForgotPasswordRequest } from '~/types/api/auth'
import { forgotPasswordSchema } from '~/validations/auth/schemas'
import { applyValidationErrorsToForm } from '~/utils/apiValidation'

const { apiError, successMessage, isSubmitting, onSubmit: submitForgot } = useAuthForgotPasswordForm()

const { handleSubmit, setErrors, errors } = useForm<ForgotPasswordRequest>({
  validationSchema: forgotPasswordSchema,
  initialValues: { email: '' }
})

const { value: email } = useField<string>('email')

const onSubmit = handleSubmit(async (values) => {
  try {
    await submitForgot(values)
  } catch (e) {
    if (applyValidationErrorsToForm(e, setErrors)) return
  }
})
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="mx-auto flex min-h-screen max-w-md items-center px-6">
      <div class="w-full rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
        <h1 class="text-xl font-semibold">パスワードを忘れた</h1>
        <p class="mt-1 text-sm text-muted-foreground">リセットリンクをメールで送信します</p>

        <p v-if="successMessage" class="mt-4 rounded-md border border-border bg-muted p-3 text-sm">
          {{ successMessage }}
        </p>
        <p v-if="apiError" class="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {{ apiError }}
        </p>

        <form class="mt-6 space-y-4" @submit.prevent="onSubmit">
          <div class="space-y-2">
            <UiLabel for="email">メールアドレス</UiLabel>
            <UiInput id="email" v-model="email" type="email" autocomplete="email" placeholder="name@example.com" />
            <p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p>
          </div>

          <UiButton class="w-full" type="submit" :disabled="isSubmitting">送信</UiButton>
        </form>

        <div class="mt-4 text-sm">
          <NuxtLink class="text-muted-foreground hover:text-foreground" to="/auth/login">ログインへ戻る</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
