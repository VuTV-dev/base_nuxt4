import type { ResetPasswordRequest } from '~/types/api/auth'
import { isApiValidationError } from '~/utils/apiValidation'

export function useAuthResetPasswordForm() {
  const auth = useAuth()

  const apiError = ref<string | null>(null)
  const successMessage = ref<string | null>(null)

  const isSubmitting = ref(false)

  const onSubmit = async (values: ResetPasswordRequest) => {
    apiError.value = null
    successMessage.value = null

    try {
      isSubmitting.value = true
      await auth.resetPassword(values)
      successMessage.value = 'パスワードを更新しました。ログインしてください。'
      await navigateTo('/auth/login')
    } catch (e: any) {
      if (isApiValidationError(e)) throw e
      apiError.value = e?.message ?? '更新に失敗しました'
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    apiError,
    successMessage,
    isSubmitting,
    onSubmit
  }
}
